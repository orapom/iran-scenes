# Makes the fine lion light and packs it: decimated, its normals and its shade (occlusion) taken from the fine mesh, int16 places, int8 normals, in base64 (../lion-mesh.js). See lion.mjs.
import bpy, sys, numpy as np, base64, math
from mathutils.bvhtree import BVHTree
from mathutils import Vector
a = sys.argv[sys.argv.index('--') + 1:]; D, OUT, TRI = a[0], a[1], int(a[2]) if len(a) > 2 else 15000
P = np.fromfile(D + '/lion.pos', np.float32).reshape(-1, 3); I = np.fromfile(D + '/lion.idx', np.uint32).reshape(-1, 3)
bpy.ops.wm.read_factory_settings(use_empty=True)
def mesh(n, p, i): m = bpy.data.meshes.new(n); m.from_pydata(p.tolist(), [], i.tolist()); m.validate(); o = bpy.data.objects.new(n, m); bpy.context.scene.collection.objects.link(o); return o
hi = mesh('hi', P, I); s = hi.modifiers.new('s', 'SMOOTH'); s.factor = 0.5; s.iterations = 1; dg = bpy.context.evaluated_depsgraph_get(); m2 = bpy.data.meshes.new_from_object(hi.evaluated_get(dg)); hi.modifiers.clear(); hi.data = m2
lo = hi.copy(); lo.data = hi.data.copy(); bpy.context.scene.collection.objects.link(lo); d = lo.modifiers.new('d', 'DECIMATE'); d.ratio = TRI / len(m2.polygons); dg = bpy.context.evaluated_depsgraph_get(); m = bpy.data.meshes.new_from_object(lo.evaluated_get(dg)); m.calc_loop_triangles()
v = np.array([q.co for q in m.vertices], np.float32); f = np.array([t.vertices for t in m.loop_triangles], np.uint32)
co = [q.co.copy() for q in m2.vertices]; bvh = BVHTree.FromPolygons(co, [tuple(p.vertices) for p in m2.polygons]); fn = [q.normal.copy() for q in m2.vertices]; pol = [tuple(p.vertices) for p in m2.polygons]
nr = np.zeros_like(v); ao = np.zeros(len(v)); G = [(math.acos(1 - (k + .5) / 40), k * 2.39996) for k in range(40)]
for i, p in enumerate(v):
    q, n, ix, _ = bvh.find_nearest(Vector(p)); w = sum((fn[j] / (1e-5 + (co[j] - q).length) for j in pol[ix]), Vector()); w.normalize(); nr[i] = w
    t = w.orthogonal().normalized(); b = w.cross(t); hit = 0; tot = 0
    for th, ph in G:
        c = math.cos(th); r = (w * c + (t * math.cos(ph) + b * math.sin(ph)) * math.sin(th)); tot += c; h = bvh.ray_cast(q + w * 0.004, r, 0.35)
        if h[0] is not None: hit += c * (1 - h[3] / 0.35) ** 0.5
    ao[i] = max(0.22, 1 - 0.95 * hit / tot)
order = np.argsort(np.bincount(f[:, 0], minlength=len(v)) * 0 + np.arange(len(v))); lo3, hi3 = v.min(0), v.max(0); q = np.round((v - lo3) / (hi3 - lo3) * 65535).astype(np.uint16); n8 = np.round(nr * 127).astype(np.int8); a8 = np.round(ao * 255).astype(np.uint8); b64 = lambda x: base64.b64encode(x.tobytes()).decode()
open(OUT, 'w').write('// The marble lion, packed: made by blender/lion.mjs and lion.py (do not edit). Places in 65535ths of the box lo..hi, normals in 127ths, shade in 255ths.\nexport const LION = { lo: %s, hi: %s, p: "%s", n: "%s", a: "%s", i: "%s" };\n' % ([round(float(x), 5) for x in lo3], [round(float(x), 5) for x in hi3], b64(q), b64(n8), b64(a8), b64(f.astype(np.uint16))))
print('LION', len(v), 'vertices', len(f), 'triangles', 'js KB', len(open(OUT).read()) // 1024)
