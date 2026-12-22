"""
Sitedeki sekiz görseli saydam zeminle çizer, boşluğunu kırpar ve public/renders/ içine WebP olarak yazar.

Poz, kamera ve ışık render_previews.py'den gelir; burada yalnızca siteye özgü açılar var.

Çalıştırma:
  blender --background --factory-startup --python blender/render_stills.py -- --engine cycles --samples 128 --scale 100
  --views hero,load-1   yalnızca bunları çiz
  --draft               blender/onizleme/ içine yaz, public/ klasörüne dokunma
"""

import math
import os
import sys

import bpy
import numpy as np
from mathutils import Matrix

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import render_previews as previews  # noqa: E402
from build_dumbbell import PLATES, Nodes, srgb  # noqa: E402

TARGET = os.path.join(HERE, "..", "public", "renders")
LOADS = ("plate_5", "plate_2_5", "plate_1_25")
LOAD_VIEW = dict(size=(1200, 760), turn=30, tilt=8, roll=0, distance=1.8, frame=0.44)


def load_view(count):
    """İlk `count` plaka takılı; kilit son plakaya dayanır. Kamera, ışık ve ölçek üçünde de aynı."""
    plates = LOADS[:count]
    last = PLATES[plates[-1]]
    collar_at = (last[2] + last[1] / 2 + 10) / 1000  # kilidin yarı kalınlığı 10 mm
    only = ("handle", "collar_L", "collar_R", *(f"{name}_{side}" for name in plates for side in "LR"))
    return dict(LOAD_VIEW, only=only, collar_at=collar_at)


REST_VIEW = dict(size=(1200, 900), turn=-32, tilt=14, roll=0, distance=1.8, frame=0.56, power=1.9)

# scale: sitedeki en büyük boyutuna göre çözünürlük çarpanı; limit: KB; small: telefon sürümünün genişliği
STILLS = {
    "hero": dict(view=previews.VIEWS["hero"], scale=1.25, limit=150, small=900),
    "exploded": dict(view=previews.VIEWS["exploded"], scale=1.0, limit=120),
    "plate-front": dict(view=previews.VIEWS["plate"], scale=0.9, limit=120, light="plate"),
    "rest": dict(view=REST_VIEW, scale=1.0, limit=120, floor=True),
    # rest'in dumbbell'sız hâli: yalnızca zemin ve üstüne düşen gölge. Canlı model bunun üstüne iner.
    "rest-floor": dict(view=REST_VIEW, scale=1.0, limit=80, floor=True, shadow_only=True),
    "load-1": dict(view=load_view(1), scale=1.0, limit=120, crop=False),
    "load-2": dict(view=load_view(2), scale=1.0, limit=120, crop=False),
    "load-3": dict(view=load_view(3), scale=1.0, limit=120, crop=False),
}


def add_floor(view):
    """Plakaların altına koyu kauçuk zemin koyar. Kenarı sayfanın siyahına doğru saydamlaşır."""
    n = Nodes("floor")
    where = n.position()
    grain = n.noise(where, 260, 6, 0.7)
    n.set(
        Base_Color=srgb("#0B0B0B"),
        Roughness=n.remap(n.noise(where, 30, 6, 0.6), 0.3, 0.7, 0.72, 0.85),
        Specular_IOR_Level=0.2,  # arkadan gelen kenar ışığı zemini dumbbell'dan parlak yapmasın
        Normal=n.bump(grain, 0.0004, 0.8),
    )
    bpy.ops.mesh.primitive_plane_add(size=3)
    floor = bpy.context.object
    floor.name = "zemin"
    floor.data.materials.append(n.material)
    turn = Matrix.Rotation(math.radians(view["tilt"]), 4, "X")
    floor.matrix_world = turn @ Matrix.Translation((0, 0, -0.105))


def pixels_of(path):
    image = bpy.data.images.load(path, check_existing=False)
    image.colorspace_settings.name = "Non-Color"
    data = np.empty(len(image.pixels), np.float32)
    image.pixels.foreach_get(data)
    width, height = image.size
    bpy.data.images.remove(image)
    return data.reshape(height, width, 4)


def fade_edges(data):
    """Zeminin alfasını elips biçiminde söndürür; karenin kenarında tam sıfır olur."""
    height, width = data.shape[:2]
    y, x = np.mgrid[0:height, 0:width]
    radius = np.hypot((x + 0.5) / width * 2 - 1, (y + 0.5) / height * 2 - 1)
    t = np.clip((0.98 - radius) / 0.60, 0, 1)
    data[..., 3] *= t * t * (3 - 2 * t)
    return data


def visible_box(data):
    """Boş kenarların içinde kalan kutu (satır ve sütun aralığı)."""
    ys, xs = np.nonzero(data[..., 3] > 0.03)
    return slice(ys.min(), ys.max() + 1), slice(xs.min(), xs.max() + 1)


def hide_dumbbell():
    """Parçalar kameraya görünmez, ama gölgeleri ve yansımaları kalır."""
    for part in bpy.data.objects:
        if part.type == "MESH" and part.name != "zemin":
            part.visible_camera = False


def save_webp(data, path, limit):
    """Sınırın altında kalan en yüksek kaliteyle yazar."""
    height, width = data.shape[:2]
    image = bpy.data.images.new("cikti", width, height, alpha=True)
    image.colorspace_settings.name = "Non-Color"
    image.alpha_mode = "STRAIGHT"
    image.pixels.foreach_set(data.astype(np.float32).ravel())
    image.file_format = "WEBP"
    image.filepath_raw = path
    for quality in (90, 85, 80, 75, 70, 60, 50):
        image.save(quality=quality)
        size = os.path.getsize(path) / 1024
        if size <= limit:
            break
    else:
        raise SystemExit(f"SORUN: {path} {size:.0f} KB, sınır {limit} KB")
    print(f"WEBP {os.path.basename(path)}: {width}x{height}, {size:.0f} KB, kalite {quality}", flush=True)
    bpy.data.images.remove(image)


def save_small(path, width):
    """Telefonlar için aynı görselin küçüğünü yanına yazar: hero.webp -> hero-900.webp"""
    image = bpy.data.images.load(path, check_existing=False)
    image.colorspace_settings.name = "Non-Color"
    image.scale(width, round(image.size[1] * width / image.size[0]))
    image.file_format = "WEBP"
    image.filepath_raw = path.replace(".webp", f"-{width}.webp")
    image.save(quality=85)
    print(f"WEBP {os.path.basename(image.filepath_raw)}: {os.path.getsize(image.filepath_raw) / 1024:.0f} KB", flush=True)
    bpy.data.images.remove(image)


if __name__ == "__main__":
    parser = previews.options_parser(STILLS)
    parser.add_argument("--draft", action="store_true")
    options = parser.parse_args(previews.script_arguments())
    folder = previews.FOLDER if options.draft else os.path.abspath(TARGET)
    base_scale = options.scale
    for name in options.views.split(","):
        still = STILLS[name]
        options.scale = round(base_scale * still["scale"])
        bpy.ops.wm.open_mainfile(filepath=os.path.join(HERE, "dumbbell.blend"))
        previews.stage(still.get("light", name), still["view"], options)
        if still.get("floor"):
            add_floor(still["view"])
        scene = bpy.context.scene
        scene.render.film_transparent = True
        scene.render.image_settings.color_mode = "RGBA"
        raw = os.path.join(bpy.app.tempdir, name + ".png")

        def draw():
            previews.write(name, raw)
            data = pixels_of(raw)
            return fade_edges(data) if still.get("floor") else data

        box = None
        if still.get("shadow_only"):
            # Kutu, dumbbell'lı görüntüden alınır: iki görsel sayfada piksel piksel üst üste gelir.
            scene.cycles.samples = 1
            box = visible_box(draw())
            scene.cycles.samples = options.samples
            hide_dumbbell()
        data = draw()
        if still.get("crop", True):
            box = box or visible_box(data)
            print("KUTU", name, box, flush=True)
            data = data[box]
        path = os.path.join(folder, options.prefix + name + ".webp")
        save_webp(data, path, still["limit"])
        if "small" in still:
            save_small(path, still["small"])
