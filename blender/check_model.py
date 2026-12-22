"""
Modeli docs/plan.md, Görev 4 tablosuyla karşılaştırır. Fark ya da iç içe geçme varsa hata koduyla biter.

Çalıştırma:  blender --background blender/dumbbell.blend --python-exit-code 1 --python blender/check_model.py
"""

from itertools import combinations

import bpy
from mathutils.bvhtree import BVHTree

TOLERANCE = 0.05  # mm
# ad: (çap, kalınlık ya da boy, merkezin X uzaklığı) — plan tablosundan elle yazıldı, build_dumbbell.py'den alınmadı
PLAN = {
    "handle": (45, 360, 0),
    "plate_5": (210, 30, 90),
    "plate_2_5": (175, 25, 117.5),
    "plate_1_25": (140, 20, 140),
    "collar": (55, 20, 160),
}
problems = []


def points(part):
    return [part.matrix_world @ v.co * 1000 for v in part.data.vertices]


def compare(label, measured, expected):
    ok = abs(measured - expected) <= TOLERANCE
    print(f"  {label:<34}{expected:>9.2f}{measured:>10.2f}  {'tamam' if ok else 'FARKLI'}")
    if not ok:
        problems.append(label)


def diameter(items):
    return 2 * max((p.y**2 + p.z**2) ** 0.5 for p in items)


bpy.context.view_layer.update()
parts = {o.name: o for o in bpy.data.objects if o.type == "MESH"}
expected_names = {"handle"} | {f"{n}_{s}" for n in PLAN if n != "handle" for s in "LR"}
print("Parça adları:", "tamam" if set(parts) == expected_names else f"FARKLI {set(parts) ^ expected_names}")
if set(parts) != expected_names:
    problems.append("adlar")

print(f"  {'ölçü (mm)':<34}{'plan':>9}{'model':>10}")
for name, part in sorted(parts.items()):
    size, length, x = PLAN[name.removesuffix("_L").removesuffix("_R")]
    items = points(part)
    low, high = min(p.x for p in items), max(p.x for p in items)
    compare(f"{name} çap", diameter(items), size)
    compare(f"{name} kalınlık/boy", high - low, length)
    compare(f"{name} merkez X", (low + high) / 2, -x if name.endswith("_L") else x)

handle = points(parts["handle"])
compare("tutma yeri çap", diameter([p for p in handle if abs(p.x) < 64]), 30)
stop = [p.x for p in handle if p.x > 0 and (p.y**2 + p.z**2) ** 0.5 > 16]
compare("tutma yeri boy (durdurucular arası)", 2 * min(stop), 130)
compare("iç durdurucu kalınlık", max(stop) - min(stop), 10)
compare("iç durdurucu merkez X", (max(stop) + min(stop)) / 2, 70)
compare("vidalı uç çap", diameter([p for p in handle if p.x > 76]), 25)

plate = parts["plate_5_R"].data
neon = [i for i, m in enumerate(plate.materials) if m.name.startswith("neon")]
faces = [f for f in plate.polygons if f.material_index in neon]
radii = [(plate.vertices[v].co.y ** 2 + plate.vertices[v].co.z ** 2) ** 0.5 * 1000 for f in faces for v in f.vertices]
compare("neon halka yarıçap (orta)", (min(radii) + max(radii)) / 2, 96)
compare("neon halka genişlik", max(radii) - min(radii), 3)
on_outside = all(f.center.x > 0 for f in faces)
others = [n for n, o in parts.items() if not n.startswith("plate_5") and any(o.data.materials[f.material_index].name.startswith("neon") for f in o.data.polygons)]
print("Neon yalnızca plate_5 dış yüzünde:", "tamam" if on_outside and not others else "FARKLI")
if not on_outside or others:
    problems.append("neon yeri")

# Komşu parçalar birbirine tam değer. Değen yüzler çakışma sayılmasın diye
# sıradaki her parça dışa doğru 0,01 mm kaydırılır; gerçek iç içe geçme yine yakalanır.
ORDER = ["handle", "plate_5", "plate_2_5", "plate_1_25", "collar"]
trees = {}
for name, part in parts.items():
    step = ORDER.index(name.removesuffix("_L").removesuffix("_R")) * 1e-5 * (-1 if name.endswith("_L") else 1)
    moved = [part.matrix_world @ v.co for v in part.data.vertices]
    for p in moved:
        p.x += step
    trees[name] = BVHTree.FromPolygons(moved, [tuple(f.vertices) for f in part.data.polygons])
hits = [(a, b, len(trees[a].overlap(trees[b]))) for a, b in combinations(sorted(trees), 2) if trees[a].overlap(trees[b])]
print("İç içe geçen parça:", hits or "yok")
problems += hits

print("Üçgen sayısı:", {n: sum(len(f.vertices) - 2 for f in o.data.polygons) for n, o in sorted(parts.items()) if not n.endswith("_L")})
if problems:
    raise SystemExit(f"SORUN: {problems}")
print("SONUÇ: model plan tablosuna uyuyor.")
