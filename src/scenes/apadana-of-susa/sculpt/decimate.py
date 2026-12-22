"""Blender: decimate a mesh (npz with P, T) to several triangle counts.  Blender -b -t 4 -P decimate.py -- in.npz out.npz 20000,4000"""
import bpy, sys, numpy as np
a, b, counts = sys.argv[sys.argv.index('--') + 1:]
d = np.load(a); P, T = d['P'], d['T']; out = {}
for k, n in enumerate(int(x) for x in counts.split(',')):
    m = bpy.data.meshes.new('m'); m.from_pydata(P.tolist(), [], T.tolist()); o = bpy.data.objects.new('o', m); bpy.context.collection.objects.link(o)
    q = o.modifiers.new('d', 'DECIMATE'); q.ratio = min(1, n / len(T)); q.use_collapse_triangulate = True
    e = o.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh(); e.calc_loop_triangles()
    v = np.empty(len(e.vertices) * 3, np.float32); e.vertices.foreach_get('co', v); t = np.empty(len(e.loop_triangles) * 3, np.int32); e.loop_triangles.foreach_get('vertices', t)
    out[f'P{k}'] = v.reshape(-1, 3); out[f'T{k}'] = t.reshape(-1, 3); bpy.data.objects.remove(o)
np.savez(b, **out)
