"""
Web için hafif modeli kurar, dokularını bake eder ve public/models/dumbbell.glb olarak yazar.

Ölçüler ve malzemeler build_dumbbell.py'den gelir; burada yalnızca halka sayısı azaltılır.
Dokular karo gibi döşenir: küçük bir parça bake edilir, yüzeyde tekrar eder. Böylece küçük dosyada net kalırlar.

Çalıştırma:  blender --background --factory-startup --python blender/export_glb.py
"""

import json
import math
import os
import struct
import sys
from collections import defaultdict

import bpy
import numpy as np
from mathutils import Vector
from mathutils.bvhtree import BVHTree

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import build_dumbbell as source  # noqa: E402

TARGET = os.path.join(HERE, "..", "public", "models", "dumbbell.glb")
MM = source.MM
# mm; bir halka silinince çizgi en fazla bu kadar kayabilir. Plakada düşük: dudak ve kalıp izi kalsın.
TOLERANCE, PLATE_TOLERANCE = 0.35, 0.25
LIGHT_THREAD = [(0, 0), (0.36, 1), (0.64, 1)]
HANDLE_SEGMENTS, COLLAR_SEGMENTS, PLATE_SEGMENTS = 40, 84, 60

KNURL_CELLS = 4  # bir karodaki baklava sayısı; KNURL_AROUND'u tam bölmeli
RUBBER_TILE = 0.12  # metre
STEEL_TILE = 0.04

SHADE_RAYS, SHADE_REACH = 48, 0.35  # köşe başına ışın sayısı ve ışının boyu (metre)


# --- Hafif geometri -----------------------------------------------------------


def simplify(rings, tolerance):
    """Düz giden halkaları atar. Dişler, yıldız kollar ve malzeme sınırları olduğu gibi kalır."""

    def distance(p, a, b):
        dx, dy = b[0] - a[0], b[1] - a[1]
        size = math.hypot(dx, dy)
        if size == 0:
            return math.dist(p[:2], a[:2])
        t = max(0, min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / size**2))
        return math.hypot(p[0] - a[0] - t * dx, p[1] - a[1] - t * dy)

    def reduce(run):
        if len(run) < 3:
            return run
        far = max(range(1, len(run) - 1), key=lambda k: distance(run[k], run[0], run[-1]))
        if distance(run[far], run[0], run[-1]) <= tolerance:
            return [run[0], run[-1]]
        return reduce(run[: far + 1])[:-1] + reduce(run[far:])

    result, run = [], []
    for k, ring in enumerate(rings):
        if callable(ring[0]) or callable(ring[1]):
            result += reduce(run) + [ring]
            run = []
            continue
        run.append(ring)
        if k + 1 < len(rings) and rings[k + 1][2] != ring[2]:
            result += reduce(run)
            run = []
    return result + reduce(run)


def light_mesh(name, rings, materials, segments, tolerance=TOLERANCE):
    source.SEGMENTS = segments
    return source.loft(name, simplify(rings, tolerance), materials)


def set_uv(data):
    """Dokuların gerçek ölçüde döşenmesi için UV yazar (1 birim = 1 karo)."""
    uv = data.uv_layers[0].data
    length = data["profile_mm"] * MM
    for face in data.polygons:
        kind = data.materials[face.material_index].name
        corners = [(i, data.vertices[data.loops[i].vertex_index].co) for i in face.loop_indices]
        if kind == "rubber":
            flat = abs(face.normal.x) > 0.7
            around = round(2 * math.pi * 0.0875 / RUBBER_TILE)
            for i, p in corners:
                uv[i].uv = (p.y / RUBBER_TILE, p.z / RUBBER_TILE) if flat else (uv[i].uv[0] * around, p.x / RUBBER_TILE)
        else:
            repeat, tile = (source.KNURL_AROUND / KNURL_CELLS, KNURL_CELLS * source.KNURL_STEP) if kind == "steel_knurled" else (1, STEEL_TILE)
            for i, _ in corners:
                uv[i].uv = (uv[i].uv[0] * repeat, uv[i].uv[1] * length / tile)


# --- Dokular ------------------------------------------------------------------


def tile_nodes(width, height):
    """build_dumbbell malzemelerini düz bir karoya taşıyan Nodes. Gürültü halka üzerinde dolaşır, karo dikişsiz olur."""

    class TileNodes(source.Nodes):
        def turns(self):
            axes = self.add("ShaderNodeSeparateXYZ", {0: self.add("ShaderNodeTexCoord").outputs["UV"]}).outputs
            return [self.math("MULTIPLY", axes[k], 2 * math.pi) for k in (0, 1)]

        def position(self):
            u, v = self.turns()
            ru, rv = width / (2 * math.pi), height / (2 * math.pi)
            circle = [
                self.math("MULTIPLY", self.math(kind, angle), radius)
                for angle, radius in ((u, ru), (v, rv))
                for kind in ("COSINE", "SINE")
            ]
            vector = self.add("ShaderNodeCombineXYZ", {k: circle[k] for k in range(3)}).outputs[0]
            self.fourth = {vector.node.name: circle[3]}
            return vector

        def close_loop(self, output, vector, setting):
            """Deseni dördüncü boyutta da döndürür; yoksa karonun bir yönünde uzar."""
            if vector.node.name in getattr(self, "fourth", {}):
                setattr(output.node, setting, "4D")
                self.put(output.node.inputs["W"], self.fourth[vector.node.name])
            return output

        def noise(self, vector, scale, detail=4.0, roughness=0.55):
            return self.close_loop(super().noise(vector, scale, detail, roughness), vector, "noise_dimensions")

        def cells(self, vector, scale):
            return self.close_loop(super().cells(vector, scale), vector, "voronoi_dimensions")

        def cylinder(self):
            u, v = self.turns()
            return self.math("MULTIPLY", v, height / (2 * math.pi)), 0.0, u

        def brush_vector(self, x, radius, angle):
            around = [self.math("MULTIPLY", self.math(kind, angle), 1.5) for kind in ("COSINE", "SINE")]
            return self.add("ShaderNodeCombineXYZ", {0: self.math("MULTIPLY", x, 5000), 1: around[0], 2: around[1]}).outputs[0]

    return TileNodes


def bake_tile(name, make, width, height, pixels, shrink=2):
    """Malzemeyi gerçek ölçüsündeki düz bir karoya kurar; normal, roughness ve renk görüntülerini döndürür."""
    original = source.Nodes
    source.Nodes = tile_nodes(width, height)
    material = make()
    source.Nodes = original
    tree = material.node_tree

    plane = bpy.data.meshes.new("karo")
    plane.from_pydata([(0, 0, 0), (width, 0, 0), (width, height, 0), (0, height, 0)], [], [(0, 1, 2, 3)])
    layer = plane.uv_layers.new(name="UVMap")
    for i, corner in enumerate([(0, 0), (1, 0), (1, 1), (0, 1)]):
        layer.data[i].uv = corner
    plane.materials.append(material)
    tile = bpy.data.objects.new("karo", plane)
    bpy.context.collection.objects.link(tile)
    bpy.context.view_layer.objects.active = tile
    tile.select_set(True)

    shader = next(n for n in tree.nodes if n.type == "BSDF_PRINCIPLED")
    output = next(n for n in tree.nodes if n.type == "OUTPUT_MATERIAL")
    target = tree.nodes.new("ShaderNodeTexImage")
    tree.nodes.active = target
    images = {}
    for kind, bake in [("normal", "NORMAL"), ("roughness", "ROUGHNESS"), ("color", "EMIT")]:
        # Roughness ve renk yumuşak geçişlidir; küçüğü yeter. Tırtığın rengi her baklavayı çizer, küçülmez.
        soft = kind == "roughness" or (kind == "color" and name != "knurl")
        size = [n // shrink for n in pixels] if soft else pixels
        image = bpy.data.images.new(f"{name}_{kind}", *size)
        image.colorspace_settings.name = "sRGB" if kind == "color" else "Non-Color"
        target.image = image
        if bake == "EMIT":
            glow = tree.nodes.new("ShaderNodeEmission")
            tree.links.new(shader.inputs["Base Color"].links[0].from_socket, glow.inputs[0])
            tree.links.new(glow.outputs[0], output.inputs[0])
        bpy.ops.object.bake(type=bake, margin=0)
        image.file_format = "JPEG"
        image.filepath_raw = os.path.join(bpy.app.tempdir, image.name + ".jpg")
        bpy.context.scene.render.image_settings.quality = 72
        image.save(quality=72)
        image.pack()
        images[kind] = image
    bpy.data.objects.remove(tile)
    return images


def web_material(name, images, metallic):
    """Yalnızca görüntü dokuları olan, GLB'ye aktarılabilen malzeme."""
    n = source.Nodes(name)

    def texture(kind):
        return n.add("ShaderNodeTexImage", image=images[kind]).outputs[0]

    channels = n.add("ShaderNodeSeparateColor", {0: texture("roughness")})
    normal = n.add("ShaderNodeNormalMap", {"Color": texture("normal")})
    n.set(
        Base_Color=texture("color"),
        Metallic=metallic,
        Roughness=channels.outputs[1],
        Normal=normal.outputs[0],
    )
    return n.material


# --- Gölge --------------------------------------------------------------------


def ray_directions():
    """Yukarı bakan yarım küreye eşit dağılmış, dik açılara ağırlık veren yönler."""
    golden = (1 + math.sqrt(5)) / 2
    directions = []
    for i in range(SHADE_RAYS):
        z = math.sqrt(1 - (i + 0.5) / SHADE_RAYS)
        r, angle = math.sqrt(1 - z * z), 2 * math.pi * i / golden
        directions.append(Vector((r * math.cos(angle), r * math.sin(angle), z)))
    return directions


def surface_of(parts):
    """Işınların çarpabileceği yüzey: parçaların sahnedeki bütün üçgenleri."""
    points, faces = [], []
    for part in parts:
        start = len(points)
        points += [part.matrix_world @ v.co for v in part.data.vertices]
        faces += [[start + k for k in face.vertices] for face in part.data.polygons]
    return BVHTree.FromPolygons(points, faces)


def openness(surface, point, normal, directions):
    """Noktanın ne kadar açıkta olduğu: 0 tamamen kapalı, 1 tamamen açık."""
    turn = Vector((0, 0, 1)).rotation_difference(normal)
    origin = point + normal * 0.0004
    free = sum(surface.ray_cast(origin, turn @ d, SHADE_REACH)[0] is None for d in directions)
    return free / len(directions)


def ring_key(point, normal):
    """Aynı halkada duran ve aynı yöne bakan köşelerin ortak adı."""
    radius = math.hypot(point.y, point.z)
    outward = (normal.y * point.y + normal.z * point.z) / radius
    return round(point.x, 5), round(radius, 5), round(normal.x, 1), round(outward, 1)


def add_shade(parts):
    """İkinci UV kanalına açıklık yazar: u birleşik dumbbell içinde, v parça tek başınayken."""
    bpy.context.view_layer.update()
    directions = ray_directions()
    together = surface_of(parts)
    for part in parts:
        alone = surface_of([part])
        mesh = part.data
        corners = [(mesh.vertices[c.vertex_index].co, n.vector) for c, n in zip(mesh.loops, mesh.corner_normals)]
        keys = [(*(round(k, 5) for k in p), *(round(k, 2) for k in n)) for p, n in corners]
        shade = {}
        for key, (point, normal) in zip(keys, corners):
            if key not in shade:
                world = part.matrix_world @ point
                shade[key] = [openness(surface, world, normal, directions) for surface in (together, alone)]
        if part.name.startswith("plate"):
            # Plaka yuvarlaktır: halka boyunca ortalama, az sayıda ışının bıraktığı ışınsal çizgileri siler.
            rings = defaultdict(dict)
            for key, corner in zip(keys, corners):
                rings[ring_key(*corner)][key] = shade[key]
            for ring in rings.values():
                shade.update(dict.fromkeys(ring, np.mean(list(ring.values()), axis=0)))
        layer = mesh.uv_layers.new(name="Shade", do_init=False)
        for i, key in enumerate(keys):
            u, v = shade[key]
            layer.data[i].uv = (u, 1 - v)  # glTF dikey ekseni çevirir


def compact(path):
    """Normalleri ve gölge kanalını 16 bite indirir. Konumlara dokunmaz, parça merkezleri kaymaz."""
    with open(path, "rb") as file:
        raw = file.read()
    json_size = struct.unpack_from("<I", raw, 12)[0]
    doc, data = json.loads(raw[20 : 20 + json_size]), raw[28 + json_size :]
    views = [data[v.get("byteOffset", 0) :][: v["byteLength"]] for v in doc["bufferViews"]]

    used = {(kind, i) for m in doc["meshes"] for p in m["primitives"] for kind, i in p["attributes"].items()}
    for kind, index in used:
        if kind not in ("NORMAL", "TEXCOORD_1"):
            continue
        accessor = doc["accessors"][index]
        view = doc["bufferViews"][accessor["bufferView"]]
        size = 3 if kind == "NORMAL" else 2
        values = np.frombuffer(views[accessor["bufferView"]], "<f4").reshape(-1, size)
        assert len(values) == accessor["count"], "her veri kendi bölümünde olmalı"
        if kind == "NORMAL":
            packed = np.zeros((len(values), 4), "<i2")  # dördüncü sayı yalnızca hizalama içindir
            packed[:, :3] = np.round(np.clip(values, -1, 1) * 32767)
            view["byteStride"] = 8
            accessor["componentType"] = 5122
        else:
            packed = np.round(np.clip(values, 0, 1) * 65535).astype("<u2")
            accessor["componentType"] = 5123
        accessor["normalized"] = True
        accessor.pop("min", None)
        accessor.pop("max", None)
        views[accessor["bufferView"]] = packed.tobytes()

    body = b""
    for view, content in zip(doc["bufferViews"], views):
        view["byteOffset"], view["byteLength"] = len(body), len(content)
        body += content + bytes(-len(content) % 4)
    doc["buffers"][0]["byteLength"] = len(body)
    for field in ("extensionsUsed", "extensionsRequired"):
        doc[field] = sorted({*doc.get(field, []), "KHR_mesh_quantization"})
    head = json.dumps(doc, separators=(",", ":")).encode()
    head += b" " * (-len(head) % 4)
    with open(path, "wb") as file:
        file.write(struct.pack("<4sII", b"glTF", 2, 28 + len(head) + len(body)))
        file.write(struct.pack("<I4s", len(head), b"JSON") + head)
        file.write(struct.pack("<I4s", len(body), b"BIN\0") + body)


# --- Kurulum ------------------------------------------------------------------


def build_light():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    scene.render.engine = "CYCLES"
    scene.cycles.device = "CPU"
    scene.cycles.samples = 4

    around = 2 * math.pi * source.GRIP_DIAMETER / 2 * MM * KNURL_CELLS / source.KNURL_AROUND
    maps = {
        "rubber": bake_tile("rubber", source.rubber_material, RUBBER_TILE, RUBBER_TILE, (1024, 1024), shrink=4),
        "steel": bake_tile("steel", source.steel_material, 0.08, STEEL_TILE, (128, 1024)),
        "steel_knurled": bake_tile("knurl", knurl_tile, around, KNURL_CELLS * source.KNURL_STEP, (512, 512)),
    }
    for material in list(bpy.data.materials):
        bpy.data.materials.remove(material)
    rubber = web_material("rubber", maps["rubber"], 0.0)
    steel = web_material("steel", maps["steel"], 1.0)
    knurl = web_material("steel_knurled", maps["steel_knurled"], 1.0)
    neon = source.neon_material()

    source.THREAD_PROFILE = LIGHT_THREAD
    handle = light_mesh("handle", source.handle_rings(), [steel, knurl], HANDLE_SEGMENTS)
    set_uv(handle)
    source.finish_normals(source.add_part("handle", source.both_halves(handle), 0))

    parts = {
        name: (light_mesh(name, source.plate_rings(d, t, name == "plate_5"), [rubber, steel, neon], PLATE_SEGMENTS, PLATE_TOLERANCE), x)
        for name, (d, t, x) in source.PLATES.items()
    }
    parts["collar"] = (light_mesh("collar", source.collar_rings(), [steel], COLLAR_SEGMENTS), source.COLLAR[2])
    for name, (data, x) in parts.items():
        set_uv(data)
        # Sol parça dönmüş geometriyle gelir: düğümlerin dönüşü sıfır, merkezi kendi ortasında kalır.
        for side, mesh in ((1, data), (-1, source.turned(data))):
            part = source.add_part(f"{name}_{'R' if side == 1 else 'L'}", mesh, x)
            part.location.x = side * x * MM
            source.finish_normals(part)
    add_shade([o for o in bpy.context.scene.objects if o.type == "MESH"])


def knurl_tile():
    """Tırtığın karosu: açı, bütün çevre yerine KNURL_CELLS baklavayı dolaşır."""
    whole = source.KNURL_AROUND
    source.KNURL_AROUND = KNURL_CELLS
    material = source.steel_material(True)
    source.KNURL_AROUND = whole
    return material


if __name__ == "__main__":
    build_light()
    os.makedirs(os.path.dirname(TARGET), exist_ok=True)
    bpy.ops.export_scene.gltf(
        filepath=os.path.abspath(TARGET),
        export_format="GLB",
        export_yup=True,
        export_apply=True,
        export_animations=False,
        export_image_format="AUTO",
    )
    compact(TARGET)
    counts = {o.name: sum(len(f.vertices) - 2 for f in o.data.polygons) for o in bpy.data.objects if o.type == "MESH"}
    print("UCGEN", counts, "toplam", sum(counts.values()))
    print("BOYUT", round(os.path.getsize(TARGET) / 1024), "KB")
