# Shaping loop: blender -b -P shape.py -- <outdir> <body cell> <head cell> [era=complete] [sculpt] [view ...]
import bpy, sys, os, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import importlib, look
from sdfkit import Skin
a = sys.argv[sys.argv.index('--') + 1:]; OUT, cb, ch = a[0], float(a[1]), float(a[2]); era = 'complete' if 'era=complete' in a else 'today'; views = [x for x in a[3:] if x in look.VIEWS]
os.makedirs(OUT, exist_ok=True); bpy.ops.wm.read_factory_settings(use_empty=True); t = time.time(); import figure, head
col = [None, None]; S = []
if cb: S.append(Skin(*figure.build(cb, era).polys())); print('body', len(S[-1].P), round(time.time() - t), flush=True)
if ch: S.append(Skin(*head.build(ch, era).polys())); print('head', len(S[-1].P), round(time.time() - t), flush=True)
painted = False
if 'sculpt' in a:
    import sculpt, paint; painted = 'paint' in a
    if cb: sculpt.body(S[0], era)
    if ch: sculpt.head(S[-1], era)
    print('sculpted', round(time.time() - t), flush=True)
    if painted: col = [paint.paint(s, era, None) for s in S]
for s, c in zip(S, col): look.mesh('m', s.P, s.Q, c)
look.setup(look.clay(painted))
for v in (['t0', 't1', 't2', 't3'] if 'turn' in a else []):
    o, yaw = {'t0': ((0, 3.9, 13), 0), 't1': ((9.2, 3.9, 9.2), .7854), 't2': ((-9.2, 3.9, 9.2), -.7854), 't3': ((0, 3.9, -13), 3.1416)}[v]; look.shoot(dict(W=800, H=1100, o=list(o), yaw=yaw, pitch=0, roll=0, f=1600), (0, 0, 800, 1100), os.path.join(OUT, v + '.png'), 1100, (180, 40) if v == 't3' else (-25, 48))
for v in views: cam, crop = look.VIEWS[v]; look.shoot(cam, crop, os.path.join(OUT, v + '.png'), 1100, look.SUN.get(v, (-25, 48)))
print('shape done', round(time.time() - t), flush=True)
