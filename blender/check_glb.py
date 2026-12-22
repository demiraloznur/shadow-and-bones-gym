"""
public/models/dumbbell.glb dosyasını boş sahneye yükler; adları, ölçüleri, merkezleri, üçgenleri ve dokuları ve gölge kanalını denetler.

Çalıştırma:  blender --background --factory-startup --python-exit-code 1 --python blender/check_glb.py
"""

import os
import runpy

import bpy

HERE = os.path.dirname(os.path.abspath(__file__))
FILE = os.path.abspath(os.path.join(HERE, "..", "public", "models", "dumbbell.glb"))
MAX_TRIANGLES, MAX_BYTES = 60_000, 1_500_000
problems = []


def check(label, ok, value):
    print(f"  {label:<34}{value}  {'tamam' if ok else 'FARKLI'}")
    if not ok:
        problems.append(label)


bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=FILE)
bpy.context.view_layer.update()
parts = [o for o in bpy.data.objects if o.type == "MESH"]

size = os.path.getsize(FILE)
check("dosya boyutu", size <= MAX_BYTES, f"{size / 1024:.0f} KB")
total = sum(len(f.vertices) - 2 for o in parts for f in o.data.polygons)
check("toplam üçgen", total <= MAX_TRIANGLES, total)

for part in sorted(parts, key=lambda o: o.name):
    corners = [v.co for v in part.data.vertices]
    middle = [(min(c[k] for c in corners) + max(c[k] for c in corners)) * 500 for k in range(3)]
    turned = max(abs(a) for a in part.matrix_world.to_euler())
    check(f"{part.name} merkezi kendi ortasında", max(map(abs, middle)) < 0.05 and turned < 1e-4, f"sapma {max(map(abs, middle)):.3f} mm")

    # İkinci UV: u birleşikken, v (glTF ekseniyle) tek başınayken açıklık. Ayrılan parça daha kapalı olamaz.
    shade = part.data.uv_layers[1] if len(part.data.uv_layers) > 1 else None
    if shade is None:
        check(f"{part.name} gölgesi", False, "ikinci UV yok")
        continue
    together = [c.uv[0] for c in shade.data]
    alone = [1 - c.uv[1] for c in shade.data]
    inside = min(together + alone) > -1e-3 and max(together + alone) < 1.001
    opens = all(b >= a - 0.03 for a, b in zip(together, alone))
    mean = [sum(k) / len(k) for k in (together, alone)]
    check(f"{part.name} gölgesi", inside and opens and max(alone) > 0.9, f"birleşik {mean[0]:.2f}, tek {mean[1]:.2f}")

for material in bpy.data.materials:
    images = {n.image.name: tuple(n.image.size) for n in material.node_tree.nodes if n.type == "TEX_IMAGE" and n.image}
    expected = 0 if material.name == "neon" else 3 if material.name == "steel_knurled" else 2
    check(f"{material.name} dokuları", len(images) == expected, images)

if problems:
    raise SystemExit(f"SORUN: {problems}")
runpy.run_path(os.path.join(HERE, "check_model.py"), run_name="__main__")
