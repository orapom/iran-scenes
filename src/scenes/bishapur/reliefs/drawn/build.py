#!/usr/bin/env python3
"""Bakes relief I (relief_1.py) and packs it for the scene.
  build.py <work-dir> [today|complete|bedrock] [--mm 4] [--look] [--photo flat.png] [--pack]
The rock the carving fell back to is not drawn: rock() (stone.py) lays broken beds of limestone over the place given by relief_1_today.RAW, dipping to the right as the
photos show, and a thinner skin of the same over what is weathered of the figures. --photo measures one colour for each paint line (relief.py colours)."""
import os, sys, subprocess
from pathlib import Path
import numpy as np
from PIL import Image
HERE = Path(__file__).resolve().parent; LIB = HERE.parents[3] / 'lib/relief/bake'; sys.path[:0] = [str(HERE), str(LIB)]
import relief as R
from relief_1_today import RAW, HIDE
a = sys.argv[1:]; W = Path(a[0]); eras = [e for e in a[1:4] if e in ('today', 'complete', 'bedrock')] or ['today', 'complete']; opt = lambda n, d: type(d)(a[a.index(n) + 1]) if n in a else d; MM = opt('--mm', 4.0)
import stone as K; K.RAW, K.HIDE, K.MM = [RAW], HIDE, MM; from stone import bake, ease, save

subprocess.run([sys.executable, HERE / 'relief_1.py', W], check=True)
def bedrock():                                          # the bare rock round the panel: a sheet of 6 x 3 m whose edges meet, laid over the brow, the pier and the ledge by gorge/relief-1-rock.js
    w, h, o = 6000, 3000, 600; src = W / 'bedrock.relief'; src.write_text(f'''panel {w + o} {h + o}
form all-rock | -90,-90 {w + o + 90},-90 {w + o + 90},{h + o + 90} -90,{h + o + 90} | top=120 edge=120 plain
rough | all | a=0.8
paint | all | col=#cfc0ab a=1.2 cloud=0.5
spots | all | col=#5f5a55 a=0.55 n=0.26 r=17
spots | all | col=#6a645c a=0.45 n=0.13 r=8
spots | all | col=#efe9dc a=0.45 n=0.2 r=24
paint | all | col=#6f5f49 a=0.35 low
paint | all | col=#efe6d4 a=0.3 high
'''); F = ease(bake(src, True, True)); n = int(o / MM); H, col, skin, gr = F.H - 120, F.col, F.skin, F.grain
    def meet(v):
        for ax in (0, 1):
            v = np.moveaxis(v, ax, 0); k = np.linspace(0, 1, n).reshape(-1, *[1] * (v.ndim - 1)); k = k * k * (3 - 2 * k); v = np.concatenate([v[:n] * k + v[-n:] * (1 - k), v[n:-n]]); v = np.moveaxis(v, 0, ax)
        return v
    F.H, F.col, F.skin, F.grain = meet(H), meet(col), meet(skin), meet(gr); F.id = np.zeros(F.H.shape, np.int16); save(F, W / 'bedrock.npz'); print('bedrock', F.H.shape, F.H.min().round(), F.H.max().round())
    subprocess.run([sys.executable, LIB / 'pack.py', W / 'bedrock.npz', HERE / 'bedrock.js', '--mm', '5', '--q', '46'], check=True)
if 'bedrock' in eras: eras.remove('bedrock'); bedrock()
for e in eras:
    src = W / f'relief-1-{e}.relief'
    if e == 'today':
        t = src.read_text(); fig, col = t.split('# BODIES'); src.write_text(fig + '\n'.join(R.bodies(R.read(src))) + col)
        if '--photo' in a:                              # one colour a line, measured as with a colour chart
            F0 = bake(src, True); L = R.look(F0.H.astype(float), F0.col, MM, (0, 70), 1.0, .12); Image.fromarray((L * 255).astype(np.uint8)).save(W / 'render.png'); keep = R.bake; R.bake = lambda D, mm=1.0, log=False: keep(D, mm)
            D = R.colours(R.read(src), opt('--photo', ''), str(W / 'render.png'), 8.0, keep=.3); R.bake = keep
            C = [it for it in D['items'] if it['kind'] == 'paint']; rgb = np.array([[int(it['opt'].get('col', '#a08a6a')[i:i + 2], 16) for i in (1, 3, 5)] for it in C], float); mean = np.median(rgb, 0); target = np.array([222, 206, 180.])     # the photo's own contrast holds its shadows too: hues kept, spread halved
            for it, q in zip(C, rgb): v = target + (q - mean) * np.where(q.mean() < mean.mean(), .95, .45); it['opt']['col'] = '#%02x%02x%02x' % tuple(int(x) for x in v.clip(20, 240))
            R.write(D, src, src)
    F = ease(bake(src, e == 'today')); save(F, W / f'{e}.npz'); print(e, F.H.shape, F.H.min().round(), F.H.max().round())
    if '--look' in a:
        for k, c in (('clay', np.full((*F.shape, 3), .62)), ('col', F.col)): Image.fromarray((R.look(F.H.astype(float), c, MM, (-45, 40)) * 255).astype(np.uint8)).resize((2000, 1239)).save(W / f'{e}-{k}.jpg', quality=88)
    if '--pack' in a:
        for d, mm, q in (('near', '4', '58'), ('far', '14', '60')): subprocess.run([sys.executable, LIB / 'pack.py', W / f'{e}.npz', HERE / f'relief-1-{e}-{d}.js', '--mm', mm, '--q', q if e == 'complete' else '46'], check=True)
