# The colossal statue of Shapur I, from volumes to the shipped model (Blender 5.3, headless, about 6-10 minutes an era):
#   blender -b -P build.py -- <outdir> [era=complete] [--fast]
# 1. measured.py: the stone as measured (survey.npz; figure.py + head.py filled in what no photo shows); whole.py: what was lost, for 270
# 2. relief.py: the fine relief from the photos' tones; sculpt.py: irons, back, wear   3. paint.py: colour by rules
# 4. bake.py: ~52k and ~11k triangle meshes, normal, occlusion and colour maps.   Then ../models/pack.py <outdir>.
# Frame: metres, y up from the feet's base, he faces +z, his left is +x, x = 0 between the legs. 6.7 m high as it stands.
import bpy, sys, os, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from sdfkit import Skin
import measured, whole, sculpt, paint, look, bake, relief
argv = sys.argv[sys.argv.index('--') + 1:]; OUT = argv[0]; FAST = '--fast' in argv; ERA = 'complete' if 'era=complete' in argv else 'today'; os.makedirs(OUT, exist_ok=True); T0 = time.time()
log = lambda *a: print(f'[build {time.time() - T0:6.1f}s]', *a, flush=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
v = measured.load(relief.CELL if ERA == 'today' else .005); log('measured field', v.f.shape)
if ERA == 'complete': whole.restore(v); log('made whole')
b = Skin(*v.polys()); del v; log('mesh', len(b.P)); sculpt.carve(b, ERA); c = paint.paint(b, ERA); log('carved')
hb = look.mesh('high', b.P, b.Q, c); print('height', b.P[:, 1].max() - b.P[:, 1].min()); del b
bake.ship('statue', [(hb, .012, 52000, 1.0)], 11000, OUT, 1024 if FAST else 4096, log, cut=(5.30, 1.5))
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(OUT, 'statue.blend')) if '--keep' in argv else None
