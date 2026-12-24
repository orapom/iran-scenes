"""The stone of the drawn reliefs of Tang-e Chogan: broken beds where a carving fell back to rock, the bevel that keeps steep sides from fraying, the
honeycomb of holes water eats into limestone, and the way a drawing is baked with them. Used by build.py (relief I) and build_4.py (relief IV)."""
import sys
from pathlib import Path
import numpy as np
from scipy.ndimage import gaussian_filter, distance_transform_edt
from scipy.spatial import cKDTree
HERE = Path(__file__).resolve().parent; LIB = HERE.parents[3] / 'lib/relief/bake'; sys.path[:0] = [str(HERE), str(LIB)]
import relief as R
MM = 4.0
RAW, HIDE, HOLES, BANDS = [], (), (), ()            # places of broken rock, of flaked skin (polygon, share, depth), of honeycomb (polygon, cell, depth), of a worn bed (polygon, how much of the carving is gone, how deep, how softly it begins): set by the caller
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
    for p, gone, deep, soft in () if bare else BANDS:     # what ran along here wore the bodies down and the ground in, both together
        q = R.fill(R.way(poly(p), 6, True), F.shape, MM); q = np.where(q, distance_transform_edt(q), -distance_transform_edt(~q)) * MM; q = np.clip((q + 12 * n(140) + 7 * n(50)) / soft + .35, 0, 1); q = q * q * (3 - 2 * q); F.H = F.H * (1 - gone * q) - deep * q
    m = np.ones(F.shape) if bare else np.max([cover(F.shape, poly(p), rng, 26, 70) for p in RAW], 0); F.H = F.H + m * (H - pits); F.wear = m
    for p, k, deep in () if bare else HIDE:                                   # the figures' own skin, flaked along the same beds
        q = cover(F.shape, poly(p), rng, 40, 90) * (1 - m); F.H = F.H + q * k * (15 * B * flat + 11 * C * flat + 4 * D * flat * where - 4 * c2 * flat - 3 * c3 * flat - (.7 + deep) * pits - deep * 15 * np.clip(n(26) + .6 * n(80) + .9 * n(330) - 1.25, 0, 1) + 4 * n(60) * where); F.wear = np.maximum(F.wear, q * k)
    for p, cell, deep in () if bare else HOLES: holes(F, cover(F.shape, poly(p), rng, 40, 110), cell, deep, rng)
    return F
def holes(F, m, cell, deep, rng):                       # a honeycomb: round pits of all sizes, crowded here, scattered there, thin sharp walls between them
    h, w = F.shape; X, Y = np.meshgrid((np.arange(w) + .5) * MM, (np.arange(h) + .5) * MM); j = m > .02
    if not j.any(): return
    q = np.c_[X[j] + 8 * R.noise(F.shape, 40, rng, MM)[j], Y[j] + 8 * R.noise(F.shape, 40, rng, MM)[j]]; lo, hi = q.min(0) - cell, q.max(0) + cell; D = np.zeros(len(q)); crowd = np.clip(.5 + 1.1 * R.noise(F.shape, 520, rng, MM)[j] + .4 * R.noise(F.shape, 150, rng, MM)[j], 0, 1)
    for c, k in ((cell, 1.0), (cell * .5, .6)):
        n = int(np.prod((hi - lo) / c) * 1.1) + 3; S = np.c_[rng.uniform(lo[0], hi[0], n), rng.uniform(lo[1], hi[1], n)]; r = c * rng.uniform(.25, .75, n); keep = rng.uniform(0, 1, n); d, i = cKDTree(S).query(q, k=1); D = np.maximum(D, k * r[i] / (.75 * c) * np.clip(1 - (d / r[i]) ** 2, 0, 1) ** .6 * (keep[i] < crowd))
    F.H[j] -= deep * D * m[j]
def massive(F):                                         # the grey-brown face of the cliff itself: broad worn swellings, few long cracks, crowds of small pits; no beds, no fibres
    rng = np.random.default_rng(23); n = lambda c, an=(1, 1): R.noise(F.shape, c, rng, MM, an); h, w = F.shape; X, Y = np.meshgrid((np.arange(w) + .5) * MM, (np.arange(h) + .5) * MM)
    A, _ = blocks(X + 60 * n(300), Y + 60 * n(300), 900, 620, rng, .16); F.H = F.H + 16 * gaussian_filter(A, 40 / MM) + 26 * n(700) + 11 * n(240) + 4.5 * n(90) + 2 * n(34) + 1.2 * n(14); crack = np.zeros(F.shape)
    S = np.c_[rng.uniform(-900, F.w + 900, 34), rng.uniform(-900, F.h + 900, 34)]; q = np.stack([(X + 60 * n(260) + 14 * n(60)).ravel(), ((Y + 60 * n(260) + 14 * n(60)) * 1.3).ravel()], 1); S[:, 1] *= 1.3; d, _ = cKDTree(S).query(q, k=2, workers=2); g = (d[:, 1] - d[:, 0]).reshape(F.shape); crack = np.clip(1 - g / 15, 0, 1) * np.clip(-.2 + 1.5 * n(420), 0, 1)
    F.H = F.H - 17 * crack; F.crack = crack; F.wear = np.ones(F.shape); holes(F, np.ones(F.shape), 46, 15, rng); holes(F, np.clip(.2 + n(500), 0, 1), 95, 22, rng); return F
def meet(v, n):                                         # a sheet whose edges meet
    for ax in (0, 1):
        v = np.moveaxis(v, ax, 0); k = np.linspace(0, 1, n).reshape(-1, *[1] * (v.ndim - 1)); k = k * k * (3 - 2 * k); v = np.moveaxis(np.concatenate([v[:n] * k + v[-n:] * (1 - k), v[n:-n]]), 0, ax)
    return v
def bake(path, today, bare=False, face=False):
    f = R.noise; seen = {}
    if today:                                           # the rock comes between the drawing and its weather and colours, so that dust, lichen and light follow it
        old = R.gaussian_filter; done = []
        def seed(*k):
            if k and k[0] == 'skin' and not done: done.append(1); massive(seen['F']) if face else rock(seen['F'], bare)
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

