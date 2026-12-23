# The colossal statue of Shapur I, from volumes to the shipped model (Blender 5.3, headless, about 6-10 minutes an era):
#   blender -b -P build.py -- <outdir> [era=complete] [--fast]
# 1. figure.py + head.py (+ whole.py): volumes   2. sculpt.py: folds, belts, breaks, wear   3. paint.py: colour by rules
# 4. bake.py: ~45k and ~9k triangle meshes, normal, occlusion and colour maps.   Then ../models/pack.py <outdir>.
# Frame: metres, y up from the feet's base, he faces +z, his left is +x, x = 0 between the legs. 6.7 m high as it stands.
import bpy, sys, os, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from sdfkit import Skin
import figure, head, sculpt, paint, look, bake
argv = sys.argv[sys.argv.index('--') + 1:]; OUT = argv[0]; FAST = '--fast' in argv; ERA = 'complete' if 'era=complete' in argv else 'today'; os.makedirs(OUT, exist_ok=True); T0 = time.time()
log = lambda *a: print(f'[build {time.time() - T0:6.1f}s]', *a, flush=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
b = Skin(*figure.build(.012 if FAST else .0065, ERA).polys()); log('body', len(b.P)); sculpt.body(b, ERA); cb = paint.paint(b, ERA); log('body carved')
h = Skin(*head.build(.009 if FAST else .0042, ERA).polys()); log('head', len(h.P)); sculpt.head(h, ERA); ch = paint.paint(h, ERA, 'head'); log('head carved')
hb, hh = look.mesh('high_body', b.P, b.Q, cb), look.mesh('high_head', h.P, h.Q, ch); del b, h
print('height', max(v.co.y for v in hh.data.vertices) - min(v.co.y for v in hb.data.vertices))
bake.ship('statue', [(hb, .017, 24000, 1.0), (hh, .014, 21000, 1.45)], 9000, OUT, 1024 if FAST else 2048, log)
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(OUT, 'statue.blend')) if '--keep' in argv else None
