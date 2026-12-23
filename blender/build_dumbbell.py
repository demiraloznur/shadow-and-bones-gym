"""
Dumbbell modelini ve malzemelerini kurar, blender/dumbbell.blend olarak kaydeder.

Çalıştırma:  blender --background --factory-startup --python blender/build_dumbbell.py

1 birim = 1 metre. Sap X ekseninde, merkez (0, 0, 0). L = eksi X.
Ölçüler docs/plan.md, Görev 4 tablosundan gelir. Kodda kolay okunsun diye milimetre yazılır.
"""

import math
import os

import bmesh
import bpy
from mathutils import Matrix

MM = 0.001
SEGMENTS = 128  # bir turdaki dilim sayısı

# ad: (çap, kalınlık, merkezin X uzaklığı)
PLATES = {
    "plate_5": (210, 30, 90),
    "plate_2_5": (175, 25, 117.5),
    "plate_1_25": (140, 20, 140),
}
COLLAR = (55, 20, 160)
GRIP_DIAMETER, GRIP_LENGTH = 30, 130
STOP_DIAMETER, STOP_THICKNESS, STOP_X = 45, 10, 70
THREAD_DIAMETER, TOTAL_LENGTH = 25, 360
THREAD_PITCH = 4
# Bir dişin kesiti: (adımın oranı, dişin yüksekliği)
THREAD_PROFILE = [(0, 0), (0.10, 0), (0.18, 0.12), (0.34, 0.88), (0.42, 1), (0.66, 1), (0.74, 0.88), (0.90, 0.12)]
KNURL_AROUND, KNURL_STEP = 44, 0.0026  # tırtık: çevredeki sayısı, eksendeki adımı (metre)
RING_RADIUS, RING_WIDTH = 96, 3


# --- Geometri -----------------------------------------------------------------
# Her parça, X ekseni çevresinde dizilmiş halkalardan örülür.
# Halka: (x, yarıçap, malzeme). x ve yarıçap sayı ya da açıya göre değişen bir fonksiyon olabilir.


def loft(name, rings, materials):
    """Halkaları sırayla birbirine örer ve kapalı bir nesne döndürür."""
    mesh = bmesh.new()
    uv = mesh.loops.layers.uv.new("UVMap")
    angles = [2 * math.pi * j / SEGMENTS for j in range(SEGMENTS + 1)]

    def at(value, angle):
        return value(angle) if callable(value) else value

    points = [[(at(x, a), at(r, a)) for a in angles] for x, r, _ in rings]
    vertices = [
        [
            mesh.verts.new((x * MM, r * math.cos(a) * MM, r * math.sin(a) * MM))
            for (x, r), a in zip(row, angles)
        ]
        for row in points
    ]

    length = [0.0]
    for previous, row in zip(points, points[1:]):
        length.append(length[-1] + math.dist(previous[0], row[0]))

    for i in range(len(rings) - 1):
        for j in range(SEGMENTS):
            corners = [(i, j), (i, j + 1), (i + 1, j + 1), (i + 1, j)]
            face = mesh.faces.new([vertices[a][b] for a, b in corners])
            face.material_index = rings[i + 1][2]
            face.smooth = True
            for loop, (a, b) in zip(face.loops, corners):
                loop[uv].uv = (b / SEGMENTS, length[a] / length[-1])

    bmesh.ops.remove_doubles(mesh, verts=mesh.verts, dist=1e-6)
    bmesh.ops.dissolve_degenerate(mesh, edges=mesh.edges, dist=1e-6)
    bmesh.ops.recalc_face_normals(mesh, faces=mesh.faces)

    data = bpy.data.meshes.new(name)
    data["profile_mm"] = length[-1]  # UV'nin dikey yönü bu uzunluğa yayılır
    mesh.to_mesh(data)
    mesh.free()
    for material in materials:
        data.materials.append(material)
    return data


def thread_rings(x0, x1, radius, mat=0):
    """Vida dişi. Satırlar sarmalı izler: her satır bir turda bir diş adımı ilerler."""
    turns = math.ceil((x1 - x0) / THREAD_PITCH) + 1
    rings = []
    for turn in range(turns):
        for offset, height in THREAD_PROFILE:

            def x_at(angle, base=turn + offset - 1):
                return min(max(x0 + THREAD_PITCH * (base + angle / (2 * math.pi)), x0), x1)

            def r_at(angle, x_at=x_at, height=height):
                return radius(x_at(angle), height)

            rings.append((x_at, r_at, mat))
    core = radius(x1, 0)
    return [(x0, radius(x0, 0), mat), *rings, (x1, core, mat)]


def plate_rings(diameter, thickness, has_ring):
    """Kauçuk plaka: çelik göbek, kabarık orta, içe göçük yüz, dış dudak."""
    RUBBER, STEEL, NEON = 0, 1, 2
    r, half = diameter / 2, thickness / 2
    depth = thickness * 0.17
    hole, hub, boss = 13.25, 19.5, 31 if diameter > 150 else 27
    lip = r - (16 if diameter > 200 else 13 if diameter > 150 else 12)
    bevel = 3

    def face(ring):
        """Göbekten dış kenara tek yüz, x dışa doğru artı."""
        rows = [
            (half - 0.8, hole, STEEL),
            (half - 0.25, hole + 0.25, STEEL),
            (half, hole + 0.8, STEEL),
            (half, hub - 0.4, STEEL),
            (half - 0.4, hub, STEEL),  # çelikle kauçuk arasındaki ince oluk
            (half - 0.4, hub + 0.3, RUBBER),
            (half, hub + 0.8, RUBBER),
            (half, boss - 1.5, RUBBER),
            (half - 0.45, boss - 0.45, RUBBER),
            (half - 1.5, boss + 0.1, RUBBER),
            (half - depth + 1.5, boss + 0.8, RUBBER),
            (half - depth + 0.4, boss + 1.4, RUBBER),
            (half - depth, boss + 2.6, RUBBER),
            (half - depth, lip - 6, RUBBER),
            (half - depth + 0.4, lip - 4.6, RUBBER),
            (half - 1.1, lip - 1.2, RUBBER),
            (half - 0.3, lip - 0.3, RUBBER),
            (half, lip + 0.8, RUBBER),
        ]
        if ring:
            a, b = RING_RADIUS - RING_WIDTH / 2, RING_RADIUS + RING_WIDTH / 2
            rows += [
                (half, a - 0.3, RUBBER),
                (half - 0.3, a, RUBBER),
                (half - 0.15, a + 0.15, NEON),
                (half - 0.15, b - 0.15, NEON),
                (half - 0.3, b, NEON),
                (half, b + 0.3, RUBBER),
            ]
        # dış kenar pahı
        for k in range(7):
            t = math.radians(90 * k / 6)
            rows.append((half - bevel + bevel * math.cos(t), r - bevel + bevel * math.sin(t), RUBBER))
        return rows

    outer = face(has_ring)
    inner = [(-x, radius, mat) for x, radius, mat in face(False)]
    seam = [(0.7, r, RUBBER), (0.25, r - 0.35, RUBBER), (-0.25, r - 0.35, RUBBER), (-0.7, r, RUBBER)]  # kalıp izi
    back = inner[::-1]
    # Malzeme, yüzün geldiği halkaya bakar; ters sırada bir kaydırılır.
    back = [(x, radius, inner[::-1][max(i - 1, 0)][2]) for i, (x, radius, _) in enumerate(back)]
    return [*outer, *seam, *back, (half - 0.8, hole, STEEL)]


def star_radius(inset=0.0):
    """Yıldız kilidin dış çizgisi: altı kollu, aralarında yuvarlak oyuklar."""
    outer, notch, distance, lobes = COLLAR[0] / 2, 8.0, 31.5, 6
    count = 720

    def raw(angle):
        phi = (angle + math.pi / lobes) % (2 * math.pi / lobes) - math.pi / lobes
        side = distance * math.sin(phi)
        if abs(side) >= notch:
            return outer
        return min(outer, distance * math.cos(phi) - math.sqrt(notch**2 - side**2))

    table = [raw(2 * math.pi * k / count) for k in range(count)]
    window = 9  # keskin köşeleri yuvarlar
    smooth = [
        sum(table[(k + d) % count] for d in range(-window, window + 1)) / (2 * window + 1)
        for k in range(count)
    ]
    return lambda angle: smooth[round(angle / (2 * math.pi) * count) % count] - inset


def collar_rings():
    half = COLLAR[1] / 2
    flange, boss = 3, 18

    def female(x, height):
        return 14.0 if abs(x) >= half - 1 else 14.0 - 1.2 * height

    rings = thread_rings(-half + 1, half - 1, female)
    rings += [(half - 0.3, 14.4, 0), (half, 15, 0), (half, boss - 1.5, 0), (half - 0.45, boss - 0.45, 0)]
    rings += [(half - 1.5, boss, 0), (flange + 1.2, boss, 0), (flange + 0.35, boss + 0.35, 0), (flange, boss + 1.2, 0)]
    for x, inset in ((flange, 2), (flange - 0.25, 1), (flange - 0.9, 0.3), (flange - 2, 0)):
        rings.append((x, star_radius(inset), 0))
    for x, inset in ((-half + 2, 0), (-half + 0.9, 0.3), (-half + 0.25, 1), (-half, 2)):
        rings.append((x, star_radius(inset), 0))
    rings += [(-half, 15, 0), (-half + 0.3, 14.4, 0), (-half + 1, 14.0, 0)]
    return rings


def handle_rings():
    """Sapın sağ yarısı: tutma yeri, iç durdurucu, vidalı uç. Sol yarı bunun 180 derece dönmüşüdür."""
    STEEL, KNURL = 0, 1
    grip, stop, end = GRIP_DIAMETER / 2, STOP_DIAMETER / 2, TOTAL_LENGTH / 2
    stop_in, stop_out = STOP_X - STOP_THICKNESS / 2, STOP_X + STOP_THICKNESS / 2
    major, depth = THREAD_DIAMETER / 2, 1.5
    thread_start, thread_end = stop_out - 0.5, end - 1.2

    def male(x, height):
        limit = major - depth + max(0.0, thread_end - x)  # uçta diş incelerek biter
        return min(major - depth * (1 - height), limit)

    knurl_end = GRIP_LENGTH / 2 - 4
    rings = [(0, grip, KNURL), (knurl_end, grip, KNURL), (knurl_end + 0.4, grip - 0.5, STEEL)]
    rings += [(stop_in - 1, grip - 0.5, STEEL), (stop_in - 0.3, grip - 0.2, STEEL), (stop_in, grip + 0.6, STEEL)]
    rings += [(stop_in, stop - 2, STEEL), (stop_in + 0.27, stop - 1, STEEL), (stop_in + 1, stop - 0.27, STEEL), (stop_in + 2, stop, STEEL)]
    rings += [(stop_out - 2, stop, STEEL), (stop_out - 1, stop - 0.27, STEEL), (stop_out - 0.27, stop - 1, STEEL), (stop_out, stop - 2, STEEL)]
    rings += [(stop_out, 12.8, STEEL), (stop_out - 0.5, 12.6, STEEL)]
    rings += thread_rings(thread_start, thread_end, male, STEEL)
    core = major - depth
    rings += [(end - 0.9, core - 0.1, STEEL), (end - 0.25, core - 0.5, STEEL), (end, core - 1.2, STEEL)]
    rings += [(end, 2.2, STEEL), (end - 1.6, 0, STEEL)]  # tornada açılan merkez deliği
    return rings


# --- Malzemeler ---------------------------------------------------------------


class Nodes:
    """Malzeme düğümlerini kısa yazmak için küçük yardımcı."""

    def __init__(self, name):
        self.material = bpy.data.materials.new(name)
        self.material.use_nodes = True
        self.tree = self.material.node_tree
        self.shader = next(n for n in self.tree.nodes if n.type == "BSDF_PRINCIPLED")

    def add(self, kind, inputs=None, **settings):
        node = self.tree.nodes.new(kind)
        for key, value in settings.items():
            setattr(node, key, value)
        for key, value in (inputs or {}).items():
            self.put(node.inputs[key], value)
        return node

    def put(self, socket, value):
        if isinstance(value, bpy.types.NodeSocket):
            self.tree.links.new(value, socket)
        else:
            socket.default_value = value

    def math(self, operation, a, b=0.0, c=0.0):
        return self.add("ShaderNodeMath", {0: a, 1: b, 2: c}, operation=operation).outputs[0]

    def noise(self, vector, scale, detail=4.0, roughness=0.55):
        node = self.add(
            "ShaderNodeTexNoise",
            {"Vector": vector, "Scale": scale, "Detail": detail, "Roughness": roughness},
        )
        return node.outputs[0]

    def cells(self, vector, scale):
        """Hücre deseni: merkezde 0, hücrelerin birleştiği yerde 1'e yakın."""
        node = self.add("ShaderNodeTexVoronoi", {"Vector": vector, "Scale": scale}, feature="SMOOTH_F1")
        self.put(node.inputs["Smoothness"], 0.35)
        return node.outputs["Distance"]

    def remap(self, value, a, b, c, d):
        node = self.add(
            "ShaderNodeMapRange",
            {"Value": value, "From Min": a, "From Max": b, "To Min": c, "To Max": d},
        )
        return node.outputs[0]

    def bump(self, height, distance, strength=1.0, normal=None):
        inputs = {"Height": height, "Distance": distance, "Strength": strength}
        if normal is not None:
            inputs["Normal"] = normal
        return self.add("ShaderNodeBump", inputs).outputs[0]

    def position(self):
        return self.add("ShaderNodeTexCoord").outputs["Object"]

    def cylinder(self):
        """X ekseni çevresinde (x, yarıçap, açı)."""
        axes = self.add("ShaderNodeSeparateXYZ", {0: self.position()}).outputs
        radius = self.math("SQRT", self.math("ADD", self.math("MULTIPLY", axes[1], axes[1]), self.math("MULTIPLY", axes[2], axes[2])))
        return axes[0], radius, self.math("ARCTAN2", axes[2], axes[1])

    def brush_vector(self, x, radius, angle):
        """Fırça izi: çevre boyunca uzun, eksen boyunca çok ince çizgiler."""
        inputs = {0: self.math("MULTIPLY", x, 5000), 1: self.math("MULTIPLY", radius, 5000), 2: self.math("MULTIPLY", angle, 1.5)}
        return self.add("ShaderNodeCombineXYZ", inputs).outputs[0]

    def set(self, **inputs):
        for key, value in inputs.items():
            self.put(self.shader.inputs[key.replace("_", " ")], value)


def srgb(hex_color):
    channels = [int(hex_color[i : i + 2], 16) / 255 for i in (1, 3, 5)]
    return (*[c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4 for c in channels], 1.0)


def mix_color(nodes, factor, a, b):
    node = nodes.add("ShaderNodeMix", data_type="RGBA")
    nodes.put(node.inputs[0], factor)
    nodes.put(node.inputs[6], a)
    nodes.put(node.inputs[7], b)
    return node.outputs[2]


def rubber_material():
    n = Nodes("rubber")
    where = n.position()
    smudge = n.noise(where, 60, 10, 0.72)  # avuç izi değil, ince toz ve sürtünme
    grain = n.noise(where, 1100, 3, 0.6)
    # Kalıptan çıkan pütür: 2-3 mm'lik düzensiz tümsekler, aralarında toz tutan çukurlar.
    valley = n.remap(n.cells(where, 400), 0.25, 0.75, 0.0, 1.0)
    dust = n.math("MULTIPLY", valley, n.remap(smudge, 0.35, 0.70, 0.05, 0.55))
    dust.node.name = "toz"
    normal = n.bump(n.math("SUBTRACT", 1.0, valley), 0.0003, 0.8, n.bump(grain, 0.00006, 0.6))
    normal.node.name = "pütür"
    n.set(
        Base_Color=mix_color(n, dust, srgb("#0A0A0A"), srgb("#3A3B3A")),
        Metallic=0.0,
        Roughness=n.math("ADD", n.remap(valley, 0.0, 1.0, 0.42, 0.62), n.remap(smudge, 0.30, 0.70, -0.04, 0.08)),
        Normal=normal,
    )
    return n.material


def steel_material(knurled=False):
    n = Nodes("steel_knurled" if knurled else "steel")
    x, radius, angle = n.cylinder()
    brush = n.noise(n.brush_vector(x, radius, angle), 1.0, 3, 0.6)
    where = n.position()
    wear = n.noise(where, 55, 8, 0.7)  # el değen ve matlaşan bölgeler
    pits = n.remap(n.noise(where, 900, 3, 0.6), 0.62, 0.76, 0.0, 1.0)  # çeliğin ince gözenekleri
    scuff = n.remap(wear, 0.42, 0.68, 0.0, 1.0)
    roughness = n.math("ADD", n.remap(brush, 0.3, 0.7, 0.20, 0.38), n.math("ADD", n.math("MULTIPLY", scuff, 0.14), n.math("MULTIPLY", pits, 0.12)))
    normal = n.bump(n.math("SUBTRACT", 1.0, pits), 0.00005, 0.6, n.bump(brush, 0.00005, 0.5))
    tone = n.math("ADD", n.math("MULTIPLY", scuff, 0.45), n.math("MULTIPLY", pits, 0.35))
    color = mix_color(n, tone, srgb("#C6C7C8"), srgb("#77756F"))

    if knurled:
        # Çapraz iki sarmal oluğun kesişimi: sivri küçük baklavalar.
        around = n.math("MULTIPLY", angle, KNURL_AROUND / (2 * math.pi))
        along = n.math("DIVIDE", x, KNURL_STEP)
        first = n.math("PINGPONG", n.math("ADD", around, along), 0.5)
        second = n.math("PINGPONG", n.math("SUBTRACT", around, along), 0.5)
        height = n.math("MULTIPLY", n.math("MINIMUM", first, second), 2.0)
        height = n.math("MINIMUM", height, 0.8)  # tepeler hafif aşınmış
        normal = n.bump(height, 0.0008, 1.0)
        color = mix_color(n, n.remap(height, 0.0, 0.45, 0.0, 1.0), srgb("#262625"), color)
        roughness = n.math("ADD", n.remap(height, 0.0, 0.8, 0.52, 0.28), n.math("MULTIPLY", scuff, 0.10))

    n.set(Base_Color=color, Metallic=1.0, Roughness=roughness, Normal=normal)
    return n.material


def neon_material():
    n = Nodes("neon")
    n.set(Base_Color=srgb("#C9F23A"), Metallic=0.0, Roughness=0.5)  # boya: ışıma yok
    return n.material


# --- Kurulum ------------------------------------------------------------------


def add_part(name, data, x, side=1):
    """Parçayı merkezinden yerleştirir. Sol taraf aynalanmaz, 180 derece döndürülür; diş yönü doğru kalır."""
    part = bpy.data.objects.new(name, data)
    bpy.context.collection.objects.link(part)
    part.location.x = side * x * MM
    part.rotation_euler.z = 0 if side == 1 else math.pi
    return part


def finish_normals(part):
    """Geniş düz yüzler düz, yalnızca pahlar yuvarlak görünsün."""
    modifier = part.modifiers.new("normals", "WEIGHTED_NORMAL")
    modifier.keep_sharp = True
    with bpy.context.temp_override(object=part, active_object=part, selected_objects=[part]):
        bpy.ops.object.modifier_apply(modifier=modifier.name)


def turned(data):
    """Parçanın sol tarafa takılan kopyası: dikey eksende 180 derece dönmüş."""
    copy = data.copy()
    copy.transform(Matrix.Rotation(math.pi, 4, "Z"))
    return copy


def both_halves(right):
    """Sapın sağ yarısına dönmüş kopyasını ekler."""
    left = turned(right)
    mesh = bmesh.new()
    mesh.from_mesh(right)
    mesh.from_mesh(left)
    bmesh.ops.remove_doubles(mesh, verts=mesh.verts, dist=1e-6)
    mesh.to_mesh(right)
    mesh.free()
    bpy.data.meshes.remove(left)
    return right


def build():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    rubber, steel, knurl, neon = rubber_material(), steel_material(), steel_material(True), neon_material()

    right = both_halves(loft("handle", handle_rings(), [steel, knurl]))
    finish_normals(add_part("handle", right, 0))

    parts = {name: (loft(name, plate_rings(d, t, name == "plate_5"), [rubber, steel, neon]), x) for name, (d, t, x) in PLATES.items()}
    parts["collar"] = (loft("collar", collar_rings(), [steel]), COLLAR[2])
    for name, (data, x) in parts.items():
        finish_normals(add_part(f"{name}_R", data, x, 1))
        add_part(f"{name}_L", data, x, -1)


if __name__ == "__main__":
    build()
    target = os.path.join(os.path.dirname(os.path.abspath(__file__)), "dumbbell.blend")
    bpy.context.preferences.filepaths.save_version = 0
    bpy.ops.wm.save_as_mainfile(filepath=target)
    print("KAYDEDILDI", target)
