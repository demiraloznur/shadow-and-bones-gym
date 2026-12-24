"""
Onay için önizleme render'ları alır. Sitede kullanılacak son render'lar bunlar değildir.

Çalıştırma:
  blender --background blender/dumbbell.blend --python blender/render_previews.py -- [seçenekler]
  --engine eevee|cycles   --samples 96   --scale 100   --views hero,exploded,plate,closeup
"""

import argparse
import math
import os
import sys
import time

import bpy
from mathutils import Matrix, Vector

FOLDER = os.path.join(os.path.dirname(os.path.abspath(__file__)), "onizleme")
# Tam açılmış hâlde kayma, metre (docs/plan.md, Görev 5)
EXPLODE = {"plate_5": 0.154, "plate_2_5": 0.2185, "plate_1_25": 0.274, "collar": 0.313}
# Açılırken iki yandaki parçalar kameraya doğru döner (derece); neon dış yüzler iki yanda da görünür.
FAN = 24
COLD = (0.93, 0.97, 1.0)
WARM = (1.0, 0.97, 0.93)

# Kamera -Y tarafından bakar: X sağ, Z yukarı.
# turn: dikey eksende dönüş, tilt: öne eğim, roll: ekranda saat yönünde dönüş (derece)
VIEWS = {
    "hero": dict(size=(1600, 1100), turn=20, tilt=0, roll=25, distance=1.8, frame=0.47),
    "exploded": dict(size=(1920, 700), turn=0, tilt=4, roll=0, distance=3.0, frame=1.04, power=0.8, explode=1),
    "plate": dict(size=(1100, 1100), turn=-90, tilt=0, roll=0, distance=1.5, frame=0.24, only=("plate_5_R",), center=0.09),
    "closeup": dict(size=(1600, 1000), turn=-34, tilt=14, roll=0, distance=0.75, frame=0.19, power=0.36, only=("handle", "collar_R"), center=0.105, collar_at=0.135),
}


def area(name, location, target, size, power, color=COLD):
    data = bpy.data.lights.new(name, "AREA")
    data.shape = "RECTANGLE"
    data.size, data.size_y = size
    data.energy = power
    data.color = color
    light = bpy.data.objects.new(name, data)
    light.location = location
    light.rotation_euler = (Vector(target) - Vector(location)).to_track_quat("-Z", "Y").to_euler()
    light.visible_camera = False
    bpy.context.collection.objects.link(light)


def lights(view, span, power=1.0, front_boost=1.0):
    """
    Üst soldan yumuşak ana ışık, arkada soğuk beyaz kenar ışıkları.
    s: sahnenin büyüklüğü; front_boost: yalnızca önden gelen ışığın çarpanı, kenar ışıkları değişmez
    """
    s = span / 0.46
    p = s * s * power
    o = (0, 0, 0)
    closeup = view == "closeup"
    front = p if closeup else 0.45 * p  # geniş açılarda ön ışık kısık: lastik siyah kalır
    front *= front_boost
    side_power = (9 if closeup else 5) * p
    if view == "plate":
        # Ana ışık öbür görsellerdeki gibi sol üstten ve yatık gelir: pütürler gölge düşürür.
        # Karşısındaki zayıf ışık, plaka sayfada dönerken alt yarının kararmasını önler.
        area("ana", (-0.42, -0.30, 0.50), o, (0.35, 0.35), 26, WARM)
        area("dolgu", (0.46, -0.30, -0.42), o, (0.35, 0.35), 8, WARM)
        for k in range(4):
            b = math.radians(90 * k)
            area(f"kenar{k}", (0.45 * math.cos(b), 0.28, 0.45 * math.sin(b)), o, (0.5, 0.12), 14)
        return
    area("ana", (-0.55 * s, -0.70 * s, 0.85 * s), o, (0.45 * s, 0.45 * s), 10 * front, WARM)
    area("dolgu", (0.75 * s, -0.95 * s, 0.05 * s), o, (0.20 * s, 0.9 * s), 2 * front, WARM)
    area("arka_ust", (0, 0.55 * s, 0.75 * s), o, (1.5 * s, 0.18 * s), 24 * p)
    area("arka_alt", (0, 0.55 * s, -0.70 * s), o, (1.5 * s, 0.18 * s), 24 * p)
    area("arka_sol", (-0.85 * s, 0.50 * s, 0), o, (0.18 * s, 1.1 * s), side_power)
    area("arka_sag", (0.85 * s, 0.50 * s, 0), o, (0.18 * s, 1.1 * s), side_power)
    if view == "exploded":
        # Kameranın iki yanında simetrik, yumuşak ön ışık: sap ve plaka yüzleri okunur.
        for side in (-1, 1):
            area(f"on{side}", (side * 0.9, -1.6, 0.5), (side * 0.25, 0, 0), (0.5, 0.9), 22, WARM)


def pose(view):
    explode = view.get("explode", 0)
    center = view.get("center", 0)
    turn = Matrix.Rotation(math.radians(view["turn"]), 4, "Z")
    tilt = Matrix.Rotation(math.radians(view["tilt"]), 4, "X")
    roll = Matrix.Rotation(math.radians(view["roll"]), 4, "Y")
    placement = roll @ tilt @ turn @ Matrix.Translation((-center, 0, 0))
    for part in [o for o in bpy.data.objects if o.type == "MESH"]:
        base, side = part.name.rsplit("_", 1) if part.name != "handle" else ("handle", "R")
        shift = EXPLODE.get(base, 0) * explode * (1 if side == "R" else -1)
        if base == "collar" and "collar_at" in view:
            shift = (view["collar_at"] - abs(part.location.x)) * (1 if side == "R" else -1)
        part.hide_render = "only" in view and part.name not in view["only"]
        direction = 0 if base == "handle" else -1 if side == "R" else 1
        fan = Matrix.Rotation(math.radians(FAN * explode * direction), 4, "Z")
        center_x = Matrix.Translation((part.location.x, 0, 0))  # parça kendi merkezinde döner
        part.matrix_world = placement @ Matrix.Translation((shift, 0, 0)) @ center_x @ fan @ center_x.inverted() @ part.matrix_world


def stage(name, view, options):
    """Açık sahneye pozu, kamerayı, ışığı ve render ayarlarını kurar. render_stills.py de bunu kullanır."""
    scene = bpy.context.scene
    bpy.context.view_layer.update()
    pose(view)

    camera = bpy.data.objects.new("kamera", bpy.data.cameras.new("kamera"))
    camera.location = (0, -view["distance"], 0)
    camera.rotation_euler = (math.pi / 2, 0, 0)
    camera.data.sensor_width = 36
    camera.data.lens = 36 * view["distance"] / view["frame"]  # frame: karenin metre olarak genişliği
    camera.data.clip_start = 0.01
    bpy.context.collection.objects.link(camera)
    scene.camera = camera

    world = bpy.data.worlds.new("siyah")
    next(n for n in world.node_tree.nodes if n.type == "BACKGROUND").inputs[0].default_value = (0, 0, 0, 1)
    scene.world = world
    lights(name, view.get("light_span", view["frame"]), view.get("power", 1.0), view.get("front_boost", 1.0))

    scene.render.resolution_x, scene.render.resolution_y = view["size"]
    scene.render.resolution_percentage = options.scale
    scene.view_settings.view_transform = options.transform
    scene.view_settings.exposure = options.exposure
    if options.engine == "cycles":
        scene.render.engine = "CYCLES"
        scene.cycles.device = "CPU"
        scene.cycles.samples = options.samples
        scene.cycles.use_adaptive_sampling = True
        scene.cycles.adaptive_threshold = 0.02
        scene.cycles.use_denoising = True
        scene.cycles.max_bounces = 6
        scene.render.threads_mode = "FIXED"
        scene.render.threads = max(1, (os.cpu_count() or 2) - 1)  # bilgisayar kullanılabilir kalsın
    else:
        scene.render.engine = "BLENDER_EEVEE"
        scene.eevee.taa_render_samples = options.samples
        scene.eevee.use_raytracing = True
    scene.render.image_settings.file_format = "PNG"


def write(name, path):
    bpy.context.scene.render.filepath = path
    started = time.time()
    bpy.ops.render.render(write_still=True)
    print(f"RENDER {name}: {time.time() - started:.0f} sn -> {path}", flush=True)


def options_parser(views):
    parser = argparse.ArgumentParser()
    parser.add_argument("--engine", choices=("eevee", "cycles"), default="eevee")
    parser.add_argument("--samples", type=int, default=32)
    parser.add_argument("--scale", type=int, default=50)
    parser.add_argument("--views", default=",".join(views))
    parser.add_argument("--prefix", default="")
    parser.add_argument("--transform", default="Khronos PBR Neutral")
    parser.add_argument("--exposure", type=float, default=0.0)
    return parser


def script_arguments():
    return sys.argv[sys.argv.index("--") + 1 :] if "--" in sys.argv else []


if __name__ == "__main__":
    parser = options_parser(VIEWS)
    parser.add_argument("--glb", help="dumbbell.blend yerine bu GLB dosyasını çiz")
    options = parser.parse_args(script_arguments())
    for view_name in options.views.split(","):
        if options.glb:
            bpy.ops.wm.read_factory_settings(use_empty=True)
            bpy.ops.import_scene.gltf(filepath=os.path.abspath(options.glb))
        else:
            bpy.ops.wm.open_mainfile(filepath=os.path.join(os.path.dirname(FOLDER), "dumbbell.blend"))
        stage(view_name, VIEWS[view_name], options)
        write(view_name, os.path.join(FOLDER, options.prefix + view_name + ".png"))
