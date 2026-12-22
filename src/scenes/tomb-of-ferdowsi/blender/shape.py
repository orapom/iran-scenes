# Quick look at the forms:  blender -b -P shape.py -- <outdir> <body-cell> <head-cell> [views,comma]
# Renders from the solved cameras of the photos (c1 front, c9 right three-quarter, c3, c7, r left side).
import bpy, sys, os, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import importlib, numpy as np
from sdfkit import *
import figure, head, look
a = sys.argv[sys.argv.index('--') + 1:]; out, cb, ch = a[0], float(a[1]), float(a[2]); views = a[3].split(',') if len(a) > 3 else ['c1', 'c9', 'r', 'c3']
os.makedirs(out, exist_ok=True); t = time.time()
bpy.ops.wm.read_factory_settings(use_empty=True)
P, Q_ = figure.build(cb).polys(); b = Skin(P, Q_); print('body', len(P), time.time() - t, flush=True)
P, Q_ = head.build(ch).polys(); h = Skin(head.world(P), Q_); print('head', len(P), time.time() - t, flush=True)
if 'raw' not in a:
    import sculpt; sculpt.body(b); sculpt.head(h, P)
print('sculpted', time.time() - t, flush=True)
for n, s in (('body', b), ('head', h)): look.mesh(n, s.P, s.Q)
look.setup()
for v in views: look.shoot(v, os.path.join(out, v + '.png'))
print('done', time.time() - t)
