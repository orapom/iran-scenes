#!/usr/bin/env python3
"""A written band round a shaft (minaret, column, drum) laid flat from a photo taken from below, and two photos of one band made into one (README, "Drawn after the original", step 1). For looking and drawing only:
nothing this makes is shipped.
  shaft.py unroll photo.jpg flat.png --focal 4596 --ratio .756 --top "x,y x,y ..." --bottom "x,y ..." --left "x,y x,y" --right "x,y x,y" [--round 8316] [--span 80] [--check c.png]
      --focal   in pixels of this photo: millimetres / breadth of the sensor in millimetres x breadth of the whole photo in pixels (a cropped photo: --middle x,y says where its middle was)
      --ratio   the band's height in radii of the shaft;  --round: units of the whole round (its length / its height x 1000)
      --top, --bottom   8 or more points on the white lines above and below the band;  --left, --right: two points each on the shaft's own edges beside the band. Rough clicks do: the lines are then found
      flat.png: one pixel a unit, 1000 between the middles of the two lines, a margin of 40; its middle is the side that faces the camera. --check draws the found circles into the photo: look at it
  shaft.py mean a.png b.png out.png --shift s     b laid over a (its x + s = x in a, roughly: 200 off is still found) patch by patch, both evened out, their mean; out-b.png: b in the frame of a. Where a shows
      nothing b stands alone, up to 1300 units on both sides (the frame of out.png begins 1300 before that of a)
Tried on 23 Dec 2026 at Shiraz: two photos of one minaret, by day and by night, 60 degrees apart: 0.3 % of the height between them.
"""
import math, sys
import cv2
import numpy as np
from scipy.ndimage import gaussian_filter1d, map_coordinates
from scipy.optimize import least_squares, minimize
M, PAD = 40, 1300

# ---- the camera stands at 0, looks along z, y down. p: the upper circle's middle in the photo (x, y), its distance in radii, the shaft's leaning (x, z), the band's height in radii
def frame(p, f, c):
    a, b = math.sin(p[3]), math.sin(p[4]); d = np.array([a, math.sqrt(max(1e-6, 1 - a * a - b * b)), b]); C = np.array([(p[0] - c[0]) / f, (p[1] - c[1]) / f, 1]) * p[2]; e = d * (C @ d) - C; R = np.hypot(*(e @ np.linalg.svd(d[None])[2][1:].T)); n = e / R
    s = np.cross(d, n); return C, d, n, s if s[0] > 0 else -s, math.acos(min(1, 1 / R))      # n: toward the eye; the last: how far round one sees
def point(p, th, h, f, c): C, d, n, s, _ = frame(p, f, c); X = C + np.sin(th)[..., None] * s + np.cos(th)[..., None] * n + (h * p[5])[..., None] * d; return X[..., 0] / X[..., 2] * f + c[0], X[..., 1] / X[..., 2] * f + c[1]
def find(I, f, c, top, bot, L, R, H):
    def off(p):
        w = frame(p, f, c)[4]; T = np.linspace(-w, w, 400); o = []
        for P, h in ((top, 0.), (bot, 1.)): x, y = point(p, T, np.full(400, h), f, c); o.append(np.hypot(x - P[:, None, 0], y - P[:, None, 1]).min(1))
        for (a, b), t in ((L, -w), (R, w)): x, y = point(p, np.full(3, t), np.array([0, .5, 1.]), f, c); v = (b - a) / np.hypot(*(b - a)); o.append((x - a[0]) * v[1] - (y - a[1]) * v[0])
        return np.r_[tuple(o) + ((p[5] - H) * 20,)]
    m, r, best = top.mean(0), np.hypot(*(top[0] - top[-1])) / 2, None
    for a in (-.4, 0, .4):
        for b in (-.7, -.35, .35, .7):
            z = least_squares(off, [m[0], m[1] + r * .3, f / r, a, b, H], x_scale=[10, 10, 1, .05, .05, .02]); best = z if best is None or z.cost < best.cost else best
    print('clicks', np.round(best.x, 4), 'off by', round(float(np.abs(off(best.x)).mean()), 2), 'pixels')
    g = cv2.GaussianBlur(cv2.cvtColor(I.astype(np.uint8), cv2.COLOR_BGR2GRAY).astype(np.float32), (0, 0), .8); g = 255 * (g / 255) ** .6
    def dull(p):                             # how little the two circles lie on bright lines
        w = frame(p, f, c)[4]; t = np.linspace(-w * .88, w * .88, 320); s = 1.2 * (np.maximum(np.abs(off(p)[-7:-1]) - 1.5, 0) ** 2).sum() + 400 * (p[5] - H) ** 2
        for h in (0., 1.):
            x, y = point(p, t, np.full(320, h), f, c); u, v = np.gradient(x), np.gradient(y); n = np.hypot(u, v); F = lambda q: map_coordinates(g, [y + q * u / n, x - q * v / n], order=1, mode='nearest'); s -= np.minimum(2 * F(0) - F(2.2) - F(-2.2), 60).mean()
        return s
    rng = np.random.default_rng(1); b = (dull(best.x), best.x)
    for k in range(4000): p = b[1] + rng.normal(0, 1, 6) * [3, 3, .6, .03, .03, .01] * (.3 + .7 * rng.random()) * (1 if k < 2000 else .3); s = dull(p); b = (s, p) if s < b[0] else b
    z = minimize(dull, b[1], method='Nelder-Mead', options=dict(maxiter=4000, xatol=1e-4, fatol=1e-4)); print('lines ', np.round(z.x, 4)); return z.x
def follow(g, y0, w):                        # a bright line near the row y0, by the best way through the picture
    a = max(0, y0 - w); q = g[a:y0 + w].astype(np.float32); r = 2 * cv2.GaussianBlur(q, (0, 0), 6) - 2 * cv2.GaussianBlur(q, (0, 0), 22); C = cv2.resize(r, (q.shape[1] // 8, q.shape[0]), interpolation=cv2.INTER_AREA).astype(float); n, m = C.shape; B = np.zeros((n, m), int)
    for i in range(1, m): P = np.stack([np.r_[np.full(k, -1e9), C[:n - k, i - 1]] if k >= 0 else np.r_[C[-k:, i - 1], np.full(-k, -1e9)] for k in range(-3, 4)]) - np.abs(np.arange(-3, 4))[:, None]; j = P.argmax(0); C[:, i] += P.max(0); B[:, i] = j - 3
    y = np.zeros(m, int); y[-1] = C[:, -1].argmax()
    for i in range(m - 1, 0, -1): y[i - 1] = y[i] - B[y[i], i]
    return gaussian_filter1d(np.interp(np.arange(q.shape[1]), np.arange(m) * 8 + 4, y + a), 40)
def unroll(src, out, f, c, H, turn, span, clicks, check):
    I = cv2.imread(src).astype(np.float32); c = c or (I.shape[1] / 2, I.shape[0] / 2); p = find(I, f, c, *clicks, H); w = math.degrees(frame(p, f, c)[4]); span = min(span, w - 1); k = turn / 2 / math.pi; th = np.arange(int(-math.radians(span) * k), int(math.radians(span) * k)) / k; m = 160
    x, y = point(p, *np.meshgrid(th, (np.arange(1000 + 2 * m) - m) / 1000), f, c); F = np.stack([map_coordinates(I[..., i], [y, x], order=3, mode='nearest') for i in range(3)], -1)
    g = F.min(2); t, b = follow(g, m, 85), follow(g, 1000 + m, 115); X, Y = np.meshgrid(np.arange(len(th)), np.arange(1000 + 2 * M)); y = t[None] + (Y - M) / 1000 * (b - t)[None]      # the lens bends a little too: straight along the two lines
    cv2.imwrite(out, np.stack([map_coordinates(F[..., i], [y, X], order=1, mode='nearest') for i in range(3)], -1).clip(0, 255).astype(np.uint8)); print(out, len(th), 'units, the middle at', len(th) // 2)
    if check:
        q = I.copy()
        for h in (0., 1.): cv2.polylines(q, [np.round(np.c_[point(p, np.linspace(-math.radians(w), math.radians(w), 300), np.full(300, h), f, c)] * 16).astype(np.int32)], False, (255, 255, 0), 1, cv2.LINE_AA, 4)
        P = np.vstack(clicks); a, b = np.maximum(P.min(0) - 60, 0).astype(int), P.max(0).astype(int) + 60; cv2.imwrite(check, cv2.resize(q[a[1]:b[1], a[0]:b[0]], None, fx=3, fy=3, interpolation=cv2.INTER_CUBIC))

def even(P): q = cv2.GaussianBlur(np.log(P.min(2) + 6), (0, 0), 3); m = cv2.GaussianBlur(q, (0, 0), 70); return (q - m) / (np.sqrt(cv2.GaussianBlur((q - m) ** 2, (0, 0), 70)) + .03)
def mean(fa, fb, out, shift):
    D, N = cv2.imread(fa).astype(np.float32), cv2.imread(fb).astype(np.float32); a, b = (cv2.resize(even(v), None, fx=.25, fy=.25, interpolation=cv2.INTER_AREA).astype(np.float32) for v in (D, N)); base = lambda x, y: np.c_[np.ones_like(x), x, y, x * x, x * y, x ** 3]; co = [np.r_[shift, 0, 0, 0, 0, 0], np.zeros(6)]
    for it, (w, rad) in enumerate(((60, 50), (45, 18), (36, 10), (30, 7))):
        P = []
        for y in range(150, 1000, 90):
            for x in range(120, N.shape[1] - 120, 60):
                X, Y = (float((base(np.array([x / 1000]), np.array([y / 1000])) @ q)[0]) + v for q, v in zip(co, (x, y))); u, v = x // 4, y // 4; T = b[max(0, v - w):v + w, max(0, u - w):u + w]; oy, ox, ry = v - max(0, v - w), u - max(0, u - w), min(rad, 8); r, l = round(Y / 4) - oy - ry, round(X / 4) - ox - rad; d, e = r + T.shape[0] + 2 * ry, l + T.shape[1] + 2 * rad
                if l < 0 or e > a.shape[1] or d < 1 or r >= a.shape[0]: continue
                Z = cv2.copyMakeBorder(a[max(0, r):min(d, a.shape[0]), l:e], max(0, -r), max(0, d - a.shape[0]), 0, 0, cv2.BORDER_REPLICATE); _, s, _, q = cv2.minMaxLoc(cv2.matchTemplate(Z, T, cv2.TM_CCOEFF_NORMED)); P.append((x, y, (l + q[0] + ox) * 4 - x, (r + q[1] + oy) * 4 - y, s))
        Q = np.array(P); Q = Q[Q[:, 4] > (.45 if it else .35)]
        for _ in range(12):
            G = base(Q[:, 0] / 1000, Q[:, 1] / 1000); k = Q[:, 4]; co = [np.linalg.lstsq(np.r_[G * k[:, None], np.diag([0, 0, 0, .6, .6, .6]) * (1 if it else 6)], np.r_[Q[:, 2 + i] * k, np.zeros(6)], rcond=None)[0] for i in (0, 1)]; e = np.hypot(G @ co[0] - Q[:, 2], G @ co[1] - Q[:, 3]); lim = max(10, np.median(e) * 2.5)
            if (e < lim).all() or (e < lim).sum() < 15: break
            Q = Q[e < lim]
    print(len(Q), 'patches of', len(P), 'agree, beside the field by', round(float(e.mean()), 1), 'units; alike', round(float(Q[:, 4].mean()), 2), '(below 0.5: not the same writing, or --shift is wrong)')
    X, Y = np.meshgrid(np.arange(D.shape[1] + 2 * PAD) - PAD, np.arange(1000 + 2 * M)); u, v = X - co[0][0], Y.astype(float)
    for _ in range(8): G = base(u.ravel() / 1000, v.ravel() / 1000); u, v = X - (G @ co[0]).reshape(X.shape), Y - (G @ co[1]).reshape(X.shape)
    take = lambda P, c: np.stack([map_coordinates(P[..., i], c, order=1, cval=0) for i in range(3)], -1); B, A = take(N, [v, u]), take(D, [Y, X]); cv2.imwrite(out.replace('.png', '-b.png'), B.clip(0, 255).astype(np.uint8)); ha, hb = ((cv2.GaussianBlur((P.max(2) > 0).astype(np.float32), (0, 0), 25) - .5).clip(0, .5) for P in (A, B))
    cv2.imwrite(out, (95 + 62 * (even(A) * ha + even(B) * hb) / (ha + hb + 1e-6)).clip(0, 255).astype(np.uint8))

if __name__ == '__main__':
    a = sys.argv[1:]; opt = lambda n, d=None: a[a.index(n) + 1] if n in a else d; pts = lambda s: np.array([[float(v) for v in q.split(',')] for q in s.split()])
    if a and a[0] == 'unroll': unroll(a[1], a[2], float(opt('--focal')), tuple(pts(opt('--middle'))[0]) if opt('--middle') else None, float(opt('--ratio')), float(opt('--round', 8316)), float(opt('--span', 80)), [pts(opt(n)) for n in ('--top', '--bottom', '--left', '--right')], opt('--check'))
    elif a and a[0] == 'mean': mean(a[1], a[2], a[3], float(opt('--shift', 0)))
    else: sys.exit(__doc__)
