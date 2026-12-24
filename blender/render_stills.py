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

import bmesh
import bpy
import numpy as np
from mathutils import Matrix

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import render_previews as previews  # noqa: E402
from build_dumbbell import PLATES, Nodes, mix_color, srgb  # noqa: E402

TARGET = os.path.join(HERE, "..", "public", "renders")
LOADS = ("plate_5", "plate_2_5", "plate_1_25")
LOAD_VIEW = dict(size=(1200, 760), turn=30, tilt=8, roll=0, distance=1.8, frame=0.44, power=1.5, front_boost=5)


def load_view(count):
    """İlk `count` plaka takılı; kilit son plakaya dayanır. Kamera, ışık ve ölçek üçünde de aynı."""
    plates = LOADS[:count]
    last = PLATES[plates[-1]]
    collar_at = (last[2] + last[1] / 2 + 10) / 1000  # kilidin yarı kalınlığı 10 mm
    only = ("handle", "collar_L", "collar_R", *(f"{name}_{side}" for name in plates for side in "LR"))
    return dict(LOAD_VIEW, only=only, collar_at=collar_at)


# frame, matın çevresinde sönen zemin ışığını da alır; light_span ışıkların yerini kareden bağımsız tutar.
REST_VIEW = dict(size=(1200, 840), turn=-32, tilt=14, roll=0, distance=1.8, frame=0.80, power=1.9, light_span=0.56)
MAT = (0.44, 0.32, 0.016)  # boy, en, kalınlık (metre)
FLOOR_POWER = 75
FLOOR_CENTER = -0.16  # matın ortası, karenin ortasından bu kadar aşağıda (yarım boya oranla)
MAT_DENT = 0.005  # plakaların matı ezdiği derinlik; daha derini plakanın altını örter, canlı modelde örtülemez

# Yük görselleri ana girişteki canlı modelle aynı kauçuk gibi görünür: yüzler düz koyu, pütür ince.
LOAD_RUBBER = dict(dust=0.04, bump=0.7, roughness=0.62)
# scale: sitedeki en büyük boyutuna göre çözünürlük çarpanı; limit: KB; small: telefon sürümünün genişliği
STILLS = {
    "hero": dict(view=previews.VIEWS["hero"], scale=1.25, limit=150, small=900),
    "exploded": dict(view=previews.VIEWS["exploded"], scale=1.0, limit=120),
    "plate-front": dict(view=previews.VIEWS["plate"], scale=0.9, limit=120, light="plate", rubber=dict(dust=0.04, bump=0.45, roughness=0.52)),
    "rest": dict(view=REST_VIEW, scale=1.3, limit=150, mat=True, crop=False),
    # rest'in dumbbell'sız hâli: yalnızca zemin, mat ve üstlerine düşen gölge. Canlı model bunun üstüne iner.
    "rest-floor": dict(view=REST_VIEW, scale=1.3, limit=110, mat=True, crop=False, shadow_only=True),
    "load-1": dict(view=load_view(1), scale=1.0, limit=120, crop=False, rubber=LOAD_RUBBER),
    "load-2": dict(view=load_view(2), scale=1.0, limit=120, crop=False, rubber=LOAD_RUBBER),
    "load-3": dict(view=load_view(3), scale=1.0, limit=120, crop=False, rubber=LOAD_RUBBER),
}


def soften_rubber(dust, bump, roughness):
    """
    Plakanın yüzü kameraya dönükse toz kadife gibi, pütür kaba durur. Yalnızca `rubber` yazan görsellerde azaltılır.
    dust, bump: tozun ve pütürün kalan oranı; roughness: tepe ve çukurun ortak matlığı (benek kalmaz)
    """
    tree = bpy.data.materials["rubber"].node_tree
    dust_node = tree.nodes["toz"]
    less = tree.nodes.new("ShaderNodeMath")
    less.operation, less.inputs[1].default_value = "MULTIPLY", dust
    targets = [link.to_socket for link in dust_node.outputs[0].links]
    tree.links.new(dust_node.outputs[0], less.inputs[0])
    for target in targets:
        tree.links.new(less.outputs[0], target)
    tree.nodes["pütür"].inputs["Strength"].default_value *= bump
    socket = next(n for n in tree.nodes if n.type == "BSDF_PRINCIPLED").inputs["Roughness"]
    tree.links.remove(socket.links[0])
    socket.default_value = roughness


def mat_material():
    """Köpük mat: gözenekli, mat yüzey; üstünde gri ve az sayıda lime benek."""
    n = Nodes("mat")
    where = n.position()
    grain = n.noise(where, 700, 4, 0.7)
    pores = n.remap(n.cells(where, 430), 0.12, 0.45, 0.0, 1.0)  # 0: gözeneğin dibi
    cushion = n.noise(where, 38, 2, 0.5)  # süngerin hafif dalgası
    grey = n.remap(n.noise(where, 330, 1, 0.4), 0.66, 0.70, 0.0, 1.0)
    lime = n.remap(n.noise(n.add("ShaderNodeVectorMath", {0: where, 1: (3, 5, 7)}).outputs[0], 300, 1, 0.4), 0.72, 0.75, 0.0, 1.0)
    foam = mix_color(n, pores, srgb("#0B0C0B"), srgb("#3A3C39"))
    n.set(
        Base_Color=mix_color(n, lime, mix_color(n, grey, foam, srgb("#6E716B")), srgb("#A9CC30")),
        Roughness=0.95,
        Specular_IOR_Level=0.15,  # arkadan gelen kenar ışığı matı dumbbell'dan parlak yapmasın
        Normal=n.bump(cushion, 0.004, 0.5, n.bump(pores, 0.0013, 1.0, n.bump(grain, 0.0004, 0.6))),
    )
    return n.material


def mat_mesh():
    """
    Köşeleri ve kenarları yastık gibi yuvarlanan levha. Üst yüzü plakaların altında MAT_DENT kadar çöker.
    z = 0, ezilmiş yüzeydir: plakalar tam buraya değer.
    """
    length, width, height = MAT
    corner, soft = 0.034, 0.007  # köşe yarıçapı; üst kenarın yumuşak yuvarlanması
    plate_x, half = PLATES["plate_5"][2] * 0.001, PLATES["plate_5"][1] * 0.0005

    def edge_distance(x, y):
        """Noktanın levha kenarından içeri uzaklığı (dışarıda eksi)."""
        dx, dy = abs(x) - (length / 2 - corner), abs(y) - (width / 2 - corner)
        return corner - math.hypot(max(dx, 0), max(dy, 0)) - min(max(dx, dy), 0)

    def top(x, y):
        beside = max(abs(abs(x) - plate_x) - half, 0)
        dent = MAT_DENT * math.exp(-((y / 0.040) ** 2) - (beside / 0.026) ** 2)
        inside = min(max(edge_distance(x, y), 0) / soft, 1)
        return MAT_DENT - dent - soft * (1 - math.sqrt(1 - (1 - inside) ** 2))

    # Levha, kenar çizgisinin içe doğru küçülen kopyalarından örülür.
    outline = []
    for quarter in range(4):
        cx = (length / 2 - corner) * (1 if quarter in (0, 3) else -1)
        cy = (width / 2 - corner) * (1 if quarter in (0, 1) else -1)
        for k in range(17):
            a = math.radians(90 * (quarter + k / 16))
            outline.append((cx, cy, math.cos(a), math.sin(a)))
    # Köşe yayları arasındaki düz kenarları sık böler.
    points = []
    for (cx, cy, ca, sa), (nx, ny, na, nb) in zip(outline, outline[1:] + outline[:1]):
        steps = 60 if (cx, cy) != (nx, ny) else 1
        points += [(cx + (nx - cx) * k / steps, cy + (ny - cy) * k / steps, ca, sa) for k in range(steps)]

    mesh = bmesh.new()
    rings = []
    bottom = MAT_DENT - height
    for inset, z in ((soft * 0.5, bottom), (soft * 0.15, bottom + soft * 0.15), (0, bottom + soft * 0.5)):
        rings.append([mesh.verts.new((x + (corner - inset) * c, y + (corner - inset) * s, z)) for x, y, c, s in points])
    for k in range(13):
        inset = soft * (1 - math.cos(math.radians(90 * k / 12)))
        row = [(x + (corner - inset) * c, y + (corner - inset) * s) for x, y, c, s in points]
        rings.append([mesh.verts.new((x, y, top(x, y))) for x, y in row])
    shrink = 70
    inner = [(v.co.x, v.co.y) for v in rings[-1]]
    for k in range(1, shrink):
        rings.append([mesh.verts.new((x * (1 - k / shrink), y * (1 - k / shrink), top(x * (1 - k / shrink), y * (1 - k / shrink)))) for x, y in inner])
    for a, b in zip(rings, rings[1:]):
        for k in range(len(points)):
            j = (k + 1) % len(points)
            mesh.faces.new((a[k], a[j], b[j], b[k]))
    mesh.faces.new(rings[-1])
    mesh.faces.new(rings[0][::-1])
    bmesh.ops.recalc_face_normals(mesh, faces=mesh.faces)
    for face in mesh.faces:
        face.smooth = True
    data = bpy.data.meshes.new("mat")
    mesh.to_mesh(data)
    mesh.free()
    return data


def floor_material():
    n = Nodes("floor")
    where = n.position()
    grain = n.noise(where, 260, 6, 0.7)
    n.set(
        Base_Color=srgb("#0B0B0B"),
        Roughness=n.remap(n.noise(where, 30, 6, 0.6), 0.3, 0.7, 0.72, 0.85),
        Specular_IOR_Level=0.2,  # arkadan gelen kenar ışığı zemini dumbbell'dan parlak yapmasın
        Normal=n.bump(grain, 0.0004, 0.8),
    )
    return n.material


def add_mat(view):
    """Plakaların altına yumuşak bir mat, onun altına koyu kauçuk zemin koyar. Zemini döndürür."""
    contact = -PLATES["plate_5"][0] / 2000  # en büyük plakanın alt noktası
    tilt = Matrix.Rotation(math.radians(view["tilt"]), 4, "X")
    turn = Matrix.Rotation(math.radians(view["turn"]), 4, "Z")
    mat = bpy.data.objects.new("mat", mat_mesh())
    mat.data.materials.append(mat_material())
    bpy.context.collection.objects.link(mat)
    mat.matrix_world = tilt @ turn @ Matrix.Translation((0, 0, contact))

    bpy.ops.mesh.primitive_plane_add(size=3)
    floor = bpy.context.object
    floor.name = "zemin"
    floor.data.materials.append(floor_material())
    floor.matrix_world = tilt @ Matrix.Translation((0, 0, contact + MAT_DENT - MAT[2]))
    light_floor(floor)
    return floor


def light_floor(floor):
    """
    Yalnızca zemini aydınlatan yumuşak üst ışık. Sahnenin ışığı arkadan gelir ve matın önünü karanlık bırakır;
    mat o zaman havada durur gibi görünür. Mat bu ışığı keser ve dibinde temas gölgesi oluşur.
    """
    previews.area("zemin_isigi", (0, -0.45, 0.75), (0, 0, -0.12), (0.7, 0.5), FLOOR_POWER, previews.WARM)
    only_floor = bpy.data.collections.new("yalnizca_zemin")
    only_floor.objects.link(floor)
    bpy.data.objects["zemin_isigi"].light_linking.receiver_collection = only_floor


def pixels_of(path):
    image = bpy.data.images.load(path, check_existing=False)
    image.colorspace_settings.name = "Non-Color"
    data = np.empty(len(image.pixels), np.float32)
    image.pixels.foreach_get(data)
    width, height = image.size
    bpy.data.images.remove(image)
    return data.reshape(height, width, 4)


def fade_floor(data, solid):
    """Zeminin alfasını elips biçiminde söndürür; karenin kenarında tam sıfır olur. solid: hiç sönmeyen parçaların alfası."""
    height, width = data.shape[:2]
    y, x = np.mgrid[0:height, 0:width]
    # Işığın ortası matın ortasıdır, karenin değil: matın önünde de arkasındaki kadar zemin görünür.
    rise = (y + 0.5) / height * 2 - 1 - FLOOR_CENTER
    rise /= np.where(rise < 0, 1 + FLOOR_CENTER, 1 - FLOOR_CENTER)
    radius = np.hypot((x + 0.5) / width * 2 - 1, rise)
    t = np.clip((0.98 - radius) / 0.60, 0, 1)
    data[..., 3] *= np.maximum(t * t * (3 - 2 * t), solid)
    return data


def visible_box(data):
    """Boş kenarların içinde kalan kutu (satır ve sütun aralığı)."""
    ys, xs = np.nonzero(data[..., 3] > 0.03)
    return slice(ys.min(), ys.max() + 1), slice(xs.min(), xs.max() + 1)


def hide_dumbbell():
    """Parçalar kameraya görünmez, ama gölgeleri ve yansımaları kalır."""
    for part in bpy.data.objects:
        if part.type == "MESH" and part.name not in ("mat", "zemin"):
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
        if "rubber" in still:
            soften_rubber(**still["rubber"])
        floor = add_mat(still["view"]) if still.get("mat") else None
        if still.get("shadow_only"):
            hide_dumbbell()
        scene = bpy.context.scene
        scene.render.film_transparent = True
        scene.render.image_settings.color_mode = "RGBA"
        raw = os.path.join(bpy.app.tempdir, name + ".png")

        def draw():
            previews.write(name, raw)
            return pixels_of(raw)

        solid = None
        if floor:
            # Zemin gizliyken alınan alfa, matın ve dumbbell'ın yerini verir.
            floor.visible_camera = False
            scene.cycles.samples = 16
            solid = draw()[..., 3]
            floor.visible_camera = True
            scene.cycles.samples = options.samples
        data = draw()
        if floor:
            data = fade_floor(data, solid)
        if still.get("crop", True):
            box = visible_box(data)
            print("KUTU", name, box, flush=True)
            data = data[box]
        path = os.path.join(folder, options.prefix + name + ".webp")
        save_webp(data, path, still["limit"])
        if "small" in still:
            save_small(path, still["small"])
