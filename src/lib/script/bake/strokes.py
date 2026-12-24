#!/usr/bin/env python3
"""Writing cut in stone (Middle Persian, Parthian, Greek), noted stroke by stroke over a photo, made ready for inscription({ look: 'carved', worn }) (README, "Cut in stone, from strokes").
  strokes.py column photo.jpg flat.png --focal 5600 --left "x,y x,y" --right "x,y x,y" --row 900 --height 3.2 [--taper .014] [--px 1100] [--round 1.3] [--check c.png]
      a shaft's photo unrolled: the camera is solved from the shaft's two outlines (two points each). --focal in pixels of this photo; --row: the photo's row that becomes 0;
      --height: how far down from it, in radii; --taper: how much thicker the shaft gets a radius farther down, in radii (0: a true cylinder); --px: pixels a radius; --round: radians shown to each side
  strokes.py snap strokes.js flat.png out.js --scale .0003 --x0 1430 --y0 200 [--reach 12] [--unit .0002]
      every stroke moved onto the middle of its cut (the dark line of the photo), as a whole first, then point by point, never farther than --reach pixels; --scale: metres a radius / --px gives metres a pixel
  strokes.py pack out.js id=strokes.js:x0:y0:x1:y1 ... [--nib .0056] [--unit .0002] [--worn .5] [--lines M1,M2]
      the cuts' outlines as packed writing, x0..y1 the field in metres; a stroke's clearness k makes it narrower, and so shallower: 1 - worn * (1 - k)
A strokes file: `export default` a text: a line's name, under it its strokes between " / ", points x,y in units of 0.2 mm (x to the right, y down), " :0.9" how clearly the photo shows it.
"""
import math, re, sys, pathlib
import numpy as np
sys.path.insert(0, str(pathlib.Path(__file__).parent))

def load(path): return re.search(r'`(.*?)`', open(path, encoding='utf-8').read(), re.S).group(1)
def strokes(text, unit):
    out, line = [], ''
    for l in text.split('\n'):
        if re.fullmatch(r'[A-Za-z]+\d*', l): line = l; continue
        for s in filter(None, l.split(' / ')):
            q, _, k = s.partition(' :'); out.append([line, np.array([[float(v) for v in p.split(',')] for p in q.split()]) * unit, float(k or 1)])
    return [s for s in out if len(s[1]) > 1]

# ---- the shaft: C + h d, its radius 1 + taper h (h down); the camera at 0 looks along z, y down
def column(src, out, f, L, R, row, height, taper, px, rnd, check):
    import cv2
    from scipy.ndimage import map_coordinates
    from scipy.optimize import least_squares
    I = cv2.imread(src).astype(np.float32); c = np.array([I.shape[1] / 2, I.shape[0] / 2]); T = np.linspace(-math.pi, math.pi, 1441)
    def frame(p):
        d = np.array([p[2], 1, p[3]]); d /= np.linalg.norm(d); C = np.array([(p[0] - c[0]) / f, (row - c[1]) / f, 1]) * p[1]; n = d * (C @ d) - C; n /= np.linalg.norm(n); s = np.cross(d, n); return C, d, n, s if s[0] > 0 else -s
    def point(p, th, h): C, d, n, s = frame(p); r = 1 + taper * h; X = C + (np.sin(th) * r)[..., None] * s + (np.cos(th) * r)[..., None] * n + h[..., None] * d; return X[..., 0] / X[..., 2] * f + c[0], X[..., 1] / X[..., 2] * f + c[1]
    def off(p):                              # the outlines touch every ring of the shaft
        o = []
        for (a, b), sg in ((L, 1), (R, -1)):
            v = b - a; v = v / np.linalg.norm(v); v = v if v[1] > 0 else -v
            for h in (0., height): x, y = point(p, T, np.full(len(T), h)); q = sg * ((x - a[0]) * v[1] - (y - a[1]) * v[0]); o.append(q.min())
        return np.array(o)
    at = lambda P: P[0][0] + (row - P[0][1]) / (P[1][1] - P[0][1]) * (P[1][0] - P[0][0]); l, r = at(L), at(R); best = None
    for b in (-1.2, -.6, -.2, .2, .6, 1.2):
        z = least_squares(off, [(l + r) / 2, 2 * f / (r - l), 0, b], x_scale=[10, 1, .05, .05]); best = z if best is None or z.cost < best.cost else best
    p = best.x; C, d, n, s = frame(p); print(f'middle {p[0]:.1f}, {p[1]:.2f} radii away, the eye looks {math.degrees(math.asin(-d[2] if d[2] < 0 else d[2])):.1f} degrees along the shaft; outlines missed by {np.abs(best.fun).max():.2f} pixels')
    th = np.arange(-int(rnd * px), int(rnd * px)) / px; X, Y = np.meshgrid(th, np.arange(int(height * px)) / px); x, y = point(p, X, Y); cv2.imwrite(out, np.stack([map_coordinates(I[..., i], [y, x], order=3, mode='constant') for i in range(3)], -1).clip(0, 255).astype(np.uint8)); print(out, X.shape[1], 'x', X.shape[0], 'the middle at', X.shape[1] // 2)
    if check:
        q = I.copy()
        for h in np.linspace(0, height, 8): w = np.linspace(-1.5, 1.5, 200); cv2.polylines(q, [np.round(np.c_[point(p, w, np.full(200, h))] * 16).astype(np.int32)], False, (255, 0, 0), 3, cv2.LINE_AA, 4)
        cv2.imwrite(check, q)

def snap(text, flat, unit, scale, x0, y0, reach):
    import cv2
    from scipy.ndimage import map_coordinates
    g = cv2.cvtColor(cv2.imread(flat), cv2.COLOR_BGR2GRAY).astype(np.float32); w = 2.2; V = cv2.GaussianBlur(g, (0, 0), 9) - cv2.GaussianBlur(g, (0, 0), w); V = V / (np.sqrt(cv2.GaussianBlur(V * V, (0, 0), 40)) + 1); out, moved = [], []       # high where a dark line runs
    val = lambda P: map_coordinates(V, [P[:, 1], P[:, 0]], order=1, mode='nearest')
    def dense(P): d = np.r_[0, np.cumsum(np.hypot(*np.diff(P, axis=0).T))]; t = np.linspace(0, d[-1], max(4, int(d[-1] / 2))); return np.c_[np.interp(t, d, P[:, 0]), np.interp(t, d, P[:, 1])]
    S = [(a, b) for a in range(-reach, reach + 1, 2) for b in range(-reach, reach + 1, 2) if math.hypot(a, b) <= reach]
    for l in text.split('\n'):
        if not l or re.fullmatch(r'[A-Za-z]+\d*', l): out.append(l); continue
        o = []
        for s in l.split(' / '):
            q, _, _ = s.partition(' :'); P0 = np.array([[float(v) for v in p.split(',')] for p in q.split()]) * unit / scale + [x0, y0]; D = dense(P0); a = max(S, key=lambda v: val(D + v).mean() - .02 * math.hypot(*v)); P = P0 + a
            for _ in range(2):               # each point across its own way, held by its neighbours
                t = np.gradient(P, axis=0) if len(P) > 2 else np.repeat(P[1:] - P[:1], len(P), 0); n = np.c_[-t[:, 1], t[:, 0]] / (np.hypot(*t.T)[:, None] + 1e-6); e = np.arange(-4, 4.5, .5); m = np.array([e[np.argmax([val((P[i] + n[i] * k)[None])[0] - .05 * abs(k) for k in e])] for i in range(len(P))]); m = np.convolve(np.r_[m[0], m, m[-1]], [.25, .5, .25], 'valid'); P = P + n * m[:, None]
            v = P - P0; r = np.hypot(*v.T); P = P0 + v * np.minimum(1, reach / np.maximum(r, 1e-6))[:, None]; moved.append(np.hypot(*(P - P0).T).mean()); k = float(np.clip((val(dense(P)).mean() + .2) / 1.4, 0, 1)); o.append(' '.join(f'{x:.0f},{y:.0f}' for x, y in (P - [x0, y0]) * scale / unit) + f' :{k:.2f}')
        out.append(' / '.join(o))
    print(len(moved), 'strokes, moved by', round(float(np.mean(moved)), 1), 'pixels on the average'); return '\n'.join(out)

# ---- a chisel's cut: broad where it was struck, running out thin at the end, never quite even
def outline(P, w, j):
    from scipy.interpolate import CubicSpline
    from shapely.geometry import MultiPoint, Point
    from shapely.ops import unary_union
    if len(P) == 2: P = np.array([P[0], (P[0] + P[1]) / 2, P[1]])
    d = np.hypot(*np.diff(P, axis=0).T); P = P[np.r_[True, d > 1e-6]]
    if len(P) < 2: return Point(*P[0]).buffer(w / 2)
    t = np.r_[0, np.cumsum(np.sqrt(np.hypot(*np.diff(P, axis=0).T)))]; L = np.hypot(*np.diff(P, axis=0).T).sum(); z = np.linspace(0, 1, max(4, int(L / (w * .35)))); Q = CubicSpline(t, P, bc_type='natural')(z * t[-1]) if len(P) > 2 else P[0] + (P[-1] - P[0]) * z[:, None]
    e = np.sin(j * 7.3 + z * 9) * .13 + np.sin(j * 3.1 + z * 23) * .07; r = w / 2 * np.maximum(.25, 1.08 - .16 * z + e * .7) * np.minimum(1, .72 + (1 - z) * L / w * .5) * np.minimum(1, .8 + z * L / w * .5)
    B = [Point(*q).buffer(a, 10) for q, a in zip(Q, r)]; return unary_union([a.union(b).convex_hull for a, b in zip(B, B[1:])])
def pack(out, jobs, nib, unit, worn, only):
    import pack as K
    from shapely.affinity import affine_transform
    from shapely.geometry import box
    from shapely.ops import unary_union
    T = {}; one = nib / 28                   # metres in a unit: a cut is some 28 units broad, as a pen's stroke is in a band
    for id, path, x0, y0, x1, y1 in jobs:
        F = box(0, 0, (x1 - x0) / one, (y1 - y0) / one); G = []
        for j, (line, P, k) in enumerate(strokes(load(path), unit)):
            if only and line not in only: continue
            g = outline((P - [x0, y0]) / one, 28 * (1 - worn * (1 - k)), j).intersection(F)
            if not g.is_empty: G.append(g)
        R = K.pack(unary_union(G).simplify(.05), .85, 2); R.sort(key=lambda p: (round(p[0][0][0][1] / 700), p[0][0][0][0])); T[id] = dict(w=x1 - x0, h=y1 - y0, u=[round((x1 - x0) / one * 2), round((y1 - y0) / one * 2)], pens=['ink'], recs=[(0, p, 0, 0) for p in R], share=False); print(f'  {id}: {len(G)} strokes')
    D = K.write(T); K.save(out, D); K.proof(out, T); print(out, pathlib.Path(out).stat().st_size, 'bytes')

if __name__ == '__main__':
    a = sys.argv[1:]; opt = lambda n, d=None: (lambda i: (a.pop(i), a.pop(i))[1])(a.index(n)) if n in a else d; pts = lambda s: np.array([[float(v) for v in q.split(',')] for q in s.split()])
    if a and a[0] == 'column': column(a[1], a[2], float(opt('--focal')), pts(opt('--left')), pts(opt('--right')), float(opt('--row', 0)), float(opt('--height', 3)), float(opt('--taper', 0)), int(opt('--px', 1100)), float(opt('--round', 1.3)), opt('--check'))
    elif a and a[0] == 'snap':
        kw = dict(unit=float(opt('--unit', .0002)), scale=float(opt('--scale')), x0=float(opt('--x0', 0)), y0=float(opt('--y0', 0)), reach=int(opt('--reach', 12))); src = open(a[1], encoding='utf-8').read(); t = load(a[1]); open(a[3], 'w', encoding='utf-8').write(src.replace(t, snap(t, a[2], **kw)))
    elif a and a[0] == 'pack':
        nib, unit, worn, only = float(opt('--nib', .0056)), float(opt('--unit', .0002)), float(opt('--worn', .5)), opt('--lines'); pack(a[1], [(lambda n, v: (n, v[0], *map(float, v[1:])))(*(lambda k: (k[0], k[1].split(':')))(j.split('=', 1))) for j in a[2:]], nib, unit, worn, only and only.split(','))
    else: sys.exit(__doc__)
