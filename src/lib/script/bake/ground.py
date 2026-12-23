#!/usr/bin/env python3
"""The scrolls behind the letters (README, "The ground"): leaves, stems and buds noted off the photo become one growing plant.
A leaf is a curved half palmette: slim at its stem, full past the middle, its tip drawn out and bent on. Each leaf is tied to the nearest stem by a slim shoot that leaves it in its own direction; shoots
and stems run on behind the letters, so nothing lies loose.
  ground.py notes.draw out.draw [--seed 1]
      notes.draw: a drawing (draw.py) with strokes named stem, leaf, bud, read off by hand.
  ground.py grow map.npy letters.draw out.draw x0 x1 [--count 24] [--seed 1]
      for a long band: map.npy (0..1, 1000 rows, a column a unit) says how much scroll the photos let see at each place. Our own strokes, stems first and then leaves of three sizes, each a bent
      line with a slant and bend of its own, are laid one after the other where the map has most of it and nothing is drawn yet; then they are tied into one plant as above. --count: leaves in 100 units.
"""
import math, sys
import numpy as np
import draw

SLIM, FULL = 9.0, 25.0                       # breadth of a stem, of a leaf (thousandths of the band's height), measured at Shiraz
def on(P, e, L, n=4):                        # a line drawn on beyond its end, with the bend it has there
    Q = draw.curve(np.c_[np.asarray(P, float)[:, :2], np.zeros(len(P))], 3.0)[:, :2]; Q = Q if e else Q[::-1]; k = min(12, len(Q) - 1); a, b = Q[-1] - Q[-1 - k // 2], Q[-1 - k // 2] - Q[-1 - k]
    A = math.atan2(a[1], a[0]); t = (A - math.atan2(b[1], b[0]) + math.pi) % (2 * math.pi) - math.pi; t = np.clip(t / max(k / 2 * 3, 1), -.022, .022); p, out = Q[-1].copy(), []
    for _ in range(n): A += t * L / n; p = p + L / n * np.array([math.cos(A), math.sin(A)]); out.append(p.copy())
    return out
def leaf(P, heel, full=None, r=.5):          # heel: which end grows from the stem (0 or 1); r: 0..1, so that no two are alike
    P = [np.array(q[:2], float) for q in P]; P = P if heel == 0 else P[::-1]; L = sum(np.hypot(*(a - b)) for a, b in zip(P, P[1:])); tip = on(P, 1, min(10 + .1 * L, 24) * (.8 + .5 * r)); W = full or min(max(12 + .13 * L, 15), FULL + 5) * (.9 + .2 * r)
    Q = draw.curve(np.array([[*q, 0] for q in P + tip]), 2.0)[:, :2]; n = 6 if L < 110 else 8; Q = Q[np.linspace(0, len(Q) - 1, n).round().astype(int)]; f = np.linspace(0, 1, n)
    return [[*q, w] for q, w in zip(Q, W * np.interp(f, [0, .16, .42 + .1 * r, .72, .9, 1], [.36, .68, 1, .74, .34, .12]))]
def shoot(a, u, b, v, w0=SLIM * .9, w1=SLIM * .8):      # from a in the direction u to b, arriving in the direction v
    L = np.hypot(*(b - a)); c, d = a + u * L * .4, b - v * L * .35; t = np.linspace(0, 1, 5)[:, None]; Q = (1 - t) ** 3 * a + 3 * t * (1 - t) ** 2 * c + 3 * t * t * (1 - t) * d + t ** 3 * b; return [[*q, w0 + (w1 - w0) * i / 4] for i, q in enumerate(Q)]
def plant(words, seed=1, reach=135, tone=None):      # tone: the map; a leaf the photo shows brightly gets the pen `pale`, a faint one `blue`, the others stay `teal`
    rng = np.random.default_rng(seed); S = [s for w in words for s in w['strokes']]; out = []; line = lambda P: draw.curve(np.array([[*q[:2], 0] for q in P]), 6.0)[:, :2]
    stems = [line(p) for s in S if s['name'] == 'stem' for p in s['parts']]; tie = lambda q, all: min(((float(d[i]), k, int(i)) for k, c in enumerate(all) for d in [np.hypot(*(c - q).T)] for i in [d.argmin()]), default=(1e9, 0, 0))
    for s in S:
        if s['name'] == 'stem': out += [('stem', [[*q[:2], SLIM * (1 + .14 * math.sin(i * 1.7 + p[0][0]))] for i, q in enumerate(p)]) for p in s['parts']]
    todo = [p for s in S if s['name'] == 'leaf' for p in s['parts']]; todo = [(min(tie(np.array(p[e][:2]), stems)[0] for e in (0, -1)), i, p) for i, p in enumerate(todo)]; known = list(stems)
    for _, i, p in sorted(todo, key=lambda q: q[0]):         # the nearest first: a leaf may also spring from the foot of another
        d = [tie(np.array(p[e][:2]), known) for e in (0, -1)]; h = 0 if d[0][0] <= d[1][0] else 1; out.append(('leaf', leaf(p, h, None, rng.random()))); D, k, j = d[h]; a = np.array(p[-h][:2], float)
        body = line(p); foot = body[:max(3, len(body) // 3)] if h == 0 else body[-max(3, len(body) // 3):]
        if 8 < D < reach:
            u = np.array(on(p, 0 if h == 0 else 1, 10, 2)[-1]) - a; u /= np.hypot(*u) + 1e-9; c = known[k]; b = c[j]; t = c[min(j + 1, len(c) - 1)] - c[max(j - 1, 0)]; t /= np.hypot(*t) + 1e-9; best = max((1, -1), key=lambda g: float(g * t @ (b - a)))
            if float(u @ (b - a)) < -.3 * D: u = (b - a) / D       # never straight back over itself
            q = shoot(a, u, b, t * best); out.append(('stem', q)); known.append(line(q))
        known.append(foot)
    for s in S:
        if s['name'] == 'bud':
            for p in s['parts']: x, y = np.mean([q[:2] for q in p], 0); r = 9 + 3 * rng.random(); g = rng.random() * .8 - .2; out.append(('bud', [[x - r * math.cos(g), y - r * math.sin(g), r * 1.1], [x, y, r * 2.2], [x + r * math.cos(g), y + r * math.sin(g), r * 1.0]]))
    if tone is None: pen = lambda n, p: 'rust' if n == 'bud' else 'teal'
    else:
        see = lambda p: float(np.mean([tone[min(max(int(y), 0), 999), min(max(int(x), 0), tone.shape[1] - 1)] for x, y, _ in p[1:-1] or p])) + rng.normal(0, .07); v = np.array([see(p) for n, p in out if n == 'leaf']); lo, hi = np.quantile(v, [.38, .8])
        for n, p in out:                     # finer than what is read off by hand: there are far more of them
            for q in p: q[2] *= .68 if n == 'stem' else .62 + .14 * rng.random()
        pen = lambda n, p: 'blue' if n == 'stem' else (lambda x: 'blue' if x < lo else 'pale' if x > hi else 'teal')(see(p))
    return [dict(ref='ground', word='vine', strokes=[dict(name=n, parts=[p], opt={'fix', 'pen=' + pen(n, p)}) for n, p in out])]

def bent(L, th, k, n=9):                     # a line of the length L with the slant th and the bend k (radians along it), its middle at 0, 0
    a = th + k * (np.linspace(0, 1, n) - .5); d = np.c_[np.cos(a), np.sin(a)]; p = np.r_[[[0, 0]], np.cumsum((d[1:] + d[:-1]) / 2 * L / (n - 1), 0)]; return p - p[n // 2]
def grow(M, letters, x0, x1, count=24, seed=1, s=3):
    import cv2
    from scipy.fft import irfft2, next_fast_len, rfft2
    rng = np.random.default_rng(seed); out = []
    for X in range(x0, x1, 900):             # stretch by stretch, with a margin on both sides
        a, b = max(X - 150, 0), min(X + 1050, M.shape[1]); m = cv2.resize(M[:, a:b].astype(np.float32), None, fx=1 / s, fy=1 / s, interpolation=cv2.INTER_AREA); A = cv2.resize(letters[:, a:b].astype(np.float32), (m.shape[1], m.shape[0]), interpolation=cv2.INTER_AREA)
        free = 1 - np.clip(A * 1.5, 0, 1); m = m * free + .12 * (1 - free); m[:20 // s] = m[-50 // s:] = 0; done = np.zeros_like(m); H, W = m.shape; h, w = next_fast_len(H + 90), next_fast_len(W + 90); left = min(X + 900, x1) - X
        for name, sizes, broad, many, least in (('stem', (230, 170), 7, 1.1, .16), ('leaf', (92, 66), 15, count * .30, .2), ('leaf', (44, 32), 11, count * .42, .16), ('leaf', (24,), 9, count * .28, .12)):
            T = []
            for L in sizes:
                for th in np.arange(0, math.pi, math.pi / (16 if L > 60 else 10)):
                    for k in ((-2.4, -1.5, -.7, .7, 1.5, 2.4) if L > 100 else (-1.15, -.5, .5, 1.15) if L > 40 else (-.6, .6)):
                        P = bent(L, th + rng.normal(0, .07), k * rng.uniform(.85, 1.15)); K, wide = np.zeros((90, 90), np.float32), np.zeros((90, 90), np.float32); q = np.round((P / s + 45) * 16).astype(np.int32)
                        cv2.polylines(wide, [q], False, 1, max(3, round((broad + 22) / s)), shift=4); cv2.polylines(K, [q], False, 1, max(1, round(broad / s)), shift=4); side = np.clip(wide - K, 0, 1)
                        T.append((P, rfft2(np.pad((K / K.sum() - .6 * side / side.sum())[::-1, ::-1], ((0, h - 90), (0, w - 90))), (h, w))))
            goal, got = int(round(many * left / 100)), 0
            for turn in range(6):
                if got >= goal: break
                R = rfft2(np.pad(np.where(done > 0, -.5, m), ((0, h - H), (0, w - W))), (h, w)); S = np.stack([irfft2(R * t[1], (h, w))[44:44 + H, 44:44 + W] for t in T]); best, which = S.max(0) + rng.normal(0, .012, (H, W)), S.argmax(0); here = 0
                for i in np.argsort(best.ravel())[::-1][:H * W // 3]:
                    y, x = divmod(int(i), W)
                    if best[y, x] < least or got >= goal or here > goal * .45 + 3: break
                    P = T[which[y, x]][0] + (x * s + a, y * s)
                    if not X <= P[4][0] < X + left or P[:, 1].min() < 12 or P[:, 1].max() > 988: continue
                    q = np.round((P - (a, 0)) / s).astype(int); q = q[(q[:, 0] >= 0) & (q[:, 0] < W)]
                    if done[q[:, 1], q[:, 0]].mean() > (.3 if name == 'stem' else .12) or (name == 'leaf' and A[q[:, 1], q[:, 0]].mean() > .55): continue
                    out.append(dict(name=name, parts=[(P if rng.random() < .5 else P[::-1])[::2].tolist()], opt={'fix'})); cv2.polylines(done, [np.round((P - (a, 0)) / s).astype(np.int32)], False, 1, max(1, round((broad + (8 if name == 'stem' else 11)) / s))); got += 1; here += 1
    return [dict(ref='ground', word='vine', strokes=out)]

if __name__ == '__main__' and sys.argv[1] == 'grow':
    a = sys.argv[1:]; o = lambda n, d: float(a[a.index(n) + 1]) if n in a else d; M = np.load(a[1]); x0, x1 = int(a[4]), int(a[5]); A = draw.raster(draw.read(a[2]), 0, M.shape[1], 1)[:1000]
    G = plant(grow(M, A, x0, x1, o('--count', 24), int(o('--seed', 1))), int(o('--seed', 1)), 90, M)
    for q in G[0]['strokes']: q['parts'] = [[[round(v) for v in z] for z in p] for p in q['parts']]
    draw.write(G, a[3], '# the ground: stems and leaves; name | x,y,breadth ... in thousandths of the band\'s height'); s = G[0]['strokes']; print({k: sum(q['name'] == k for q in s) for k in ('stem', 'leaf', 'bud')})
elif __name__ == '__main__':
    a = sys.argv[1:]; G = plant(draw.read(a[0]), int(a[a.index('--seed') + 1]) if '--seed' in a else 1)
    draw.write(G, a[1], '# the ground: stems, leaves, buds; name | x,y,breadth ... in thousandths of the band\'s height'); s = G[0]['strokes']; print({k: sum(q['name'] == k for q in s) for k in ('stem', 'leaf', 'bud')})
