#!/usr/bin/env python3
"""Bakes relief I (relief_1.py) and packs it for the scene.
  build.py <work-dir> [today|complete|bedrock] [--mm 4] [--look] [--photo flat.png] [--pack]
The rock the carving fell back to is not drawn: rock() lays broken beds of limestone over the place given by relief_1_today.RAW, dipping to the right as the
photos show, and a thinner skin of the same over what is weathered of the figures. --photo measures one colour for each paint line (relief.py colours)."""
import os, sys, subprocess
from pathlib import Path
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter, distance_transform_edt
from scipy.spatial import cKDTree
HERE = Path(__file__).resolve().parent; LIB = HERE.parents[3] / 'lib/relief/bake'; sys.path[:0] = [str(HERE), str(LIB)]
import relief as R
from relief_1_today import RAW, HIDE
a = sys.argv[1:]; W = Path(a[0]); eras = [e for e in a[1:4] if e in ('today', 'complete', 'bedrock')] or ['today', 'complete']; opt = lambda n, d: type(d)(a[a.index(n) + 1]) if n in a else d; MM = opt('--mm', 4.0)
poly = lambda s: np.array([[float(v) for v in q.split(',')[:2]] for q in s.split()])

def blocks(u, v, cu, cv, rng, tilt=.5, soft=.0):        # broken faces: cells cu by cv along and across the beds, each its own height and tilt; sharp where they meet
    U, V = u / cu, v / cv; lo, hi = (U.min() - 1, V.min() - 1), (U.max() + 1, V.max() + 1); n = int((hi[0] - lo[0]) * (hi[1] - lo[1])) + 4
    S = np.c_[rng.uniform(lo[0], hi[0], n), rng.uniform(lo[1], hi[1], n)]; d, i = cKDTree(S).query(np.c_[U.ravel(), V.ravel()], k=2, workers=2); b = rng.uniform(-1, 1, n); k = rng.normal(0, tilt, (n, 2)); k[:, 1] -= tilt * .45   # each leans out towards its lower edge: a ledge
    q = np.stack([U.ravel(), V.ravel()], 1); f = lambda j: b[i[:, j]] + ((q - S[i[:, j]]) * k[i[:, j]]).sum(1); w = np.clip((d[:, 1] - d[:, 0]) / .10, 0, 1); return (f(0) * (.5 + .5 * w) + f(1) * (.5 - .5 * w)).reshape(u.shape), np.clip(1 - (d[:, 1] - d[:, 0]) / .07, 0, 1).reshape(u.shape)
def cover(shape, p, rng, rag, soft):
    m = R.fill(R.way(p, 6, True), shape, MM); s = np.where(m, distance_transform_edt(m), -distance_transform_edt(~m)) * MM; return np.clip((s + rag * R.noise(shape, 90, rng, MM) + rag * .5 * R.noise(shape, 28, rng, MM)) / soft + .5, 0, 1)
def rock(F, bare=False):
    rng = np.random.default_rng(11); h, w = F.shape; X, Y = np.meshgrid((np.arange(w) + .5) * MM, (np.arange(h) + .5) * MM); n = lambda c, an=(1, 1): R.noise(F.shape, c, rng, MM, an)
    u = X + 40 * n(900); v = Y - .11 * X - .000006 * X * X + 60 * n(1900)                                  # beds sink to the right, more so there
    A, c1 = blocks(u, v, 950, 430, rng, .34); B, c2 = blocks(u, v, 330, 175, rng, .34); C, c3 = blocks(u, v + 5 * n(160), 150, 88, rng, .36); D, c4 = blocks(u + .5 * v, v, 64, 44, rng, .4)
    broken = np.clip(.38 + 1.2 * n(480) + .5 * n(150), 0, 1) ** 1.5; broken2 = np.clip(.35 + 1.1 * n(260) + .4 * n(90), 0, 1)      # broken deep in places, flat old faces between them
    H = 36 * A + (4 + 24 * broken) * B + 13 * broken * C + 5 * broken * broken2 * D - 7 * c1 - 5 * broken * c2 - 3 * broken * c3 + 30 * n(420) + 9 * n(140) + 3.5 * n(48)
    crack = np.zeros(F.shape)                           # hair cracks: the edges of a net of cells, open here and there
    for c, k in ((900, 1.0), (380, .5)):
        S = np.c_[rng.uniform(-300, F.w + 300, int((F.w + 600) * (F.h + 600) / c / c * 1.3)), rng.uniform(-300, F.h + 300, int((F.w + 600) * (F.h + 600) / c / c * 1.3))]; q = np.stack([(X + 16 * n(110) + 6 * n(35)).ravel(), ((Y - .11 * X) * 1.45 + 16 * n(110) + 6 * n(35)).ravel()], 1); S[:, 1] = (S[:, 1] - .05 * S[:, 0]) * 1.45; d, _ = cKDTree(S).query(q, k=2, workers=2); g = (d[:, 1] - d[:, 0]).reshape(F.shape); crack = np.maximum(crack, k * np.clip(1 - g / 9, 0, 1) * np.clip(-.35 + 1.7 * n(330), 0, 1))
    pits = np.clip(n(17, (1.3, .8)) + 1.1 * n(420) + .4 * n(120) - 2.0, 0, 1) * 9 + 11 * crack; F.crack = crack; flat, where = broken, broken2
    m = np.ones(F.shape) if bare else cover(F.shape, poly(RAW), rng, 26, 70); F.H = F.H + m * (H - pits); F.wear = m
    for p, k, deep in () if bare else HIDE:                                   # the figures' own skin, flaked along the same beds
        q = cover(F.shape, poly(p), rng, 40, 90) * (1 - m); F.H = F.H + q * k * (15 * B * flat + 11 * C * flat + 4 * D * flat * where - 4 * c2 * flat - 3 * c3 * flat - (.7 + deep) * pits - deep * 15 * np.clip(n(26) + .6 * n(80) + .9 * n(330) - 1.25, 0, 1) + 4 * n(60) * where); F.wear = np.maximum(F.wear, q * k)
    return F
def bake(path, today, bare=False):
    f = R.noise; seen = {}
    if today:                                           # the rock comes between the drawing and its weather and colours, so that dust, lichen and light follow it
        old = R.gaussian_filter; done = []
        def seed(*k):
            if k and k[0] == 'skin' and not done: done.append(1); rock(seen['F'], bare)
            return orig(*k)
        orig, R.seed = R.seed, seed; Field = R.Field
        class Kept(Field):
            def __init__(s, *q): super().__init__(*q); seen['F'] = s
        R.Field = Kept
        try: F = R.bake(R.read(path), MM)
        finally: R.seed, R.Field = orig, Field
        return F
    return R.bake(R.read(path), MM)
def ease(F, slope=3.4, lip=36):                         # no side steeper than the sheet can show: from a hand's breadth under its lip it runs out into a bevel, or it frays
    G = F.H.copy(); step = MM
    for k in range(int(120 / MM)):                      # a cone of that slope let down from every height
        for dy, dx, d in ((0, 1, 1), (0, -1, 1), (1, 0, 1), (-1, 0, 1)) if k % 2 else ((1, 1, 1.414), (1, -1, 1.414), (-1, 1, 1.414), (-1, -1, 1.414)):
            q = np.full_like(G, -1e9); q[max(dy, 0):G.shape[0] + min(dy, 0), max(dx, 0):G.shape[1] + min(dx, 0)] = G[max(-dy, 0):G.shape[0] + min(-dy, 0), max(-dx, 0):G.shape[1] + min(-dx, 0)] - slope * step * d; np.maximum(G, q, out=G)
    B = np.maximum(F.H, G - lip); w = np.clip((B - F.H) / 12, 0, 1); F.H = B + (gaussian_filter(B, 6 / MM) - B) * gaussian_filter(w, 5 / MM); return F
def save(F, p): np.savez_compressed(p, H=F.H.astype(np.float32), col=(F.col * 255).astype(np.uint8), mm=F.mm, id=F.id, skin=F.skin.astype(np.float32), grain=(np.clip(F.grain / 1.8, 0, 1) * 255).astype(np.uint8))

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
