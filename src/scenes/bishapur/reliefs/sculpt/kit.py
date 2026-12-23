# A chisel for flat reliefs: a height map in metres over a panel, built up out of rounded limbs, swollen outlines, ridges and grooves.
# u runs right, v up, both in metres on the panel; a Body joins its pieces softly, bodies lie over one another with a hard edge.
import numpy as np
from scipy import ndimage as nd

RES = 0.005
rng = np.random.default_rng(260)

def spline(P, n=10, closed=False):
    P = np.asarray(P, float)
    if len(P) < 3: return P
    if closed: Q = np.vstack([P[-1], P, P[0], P[1]])
    else: Q = np.vstack([2 * P[0] - P[1], P, 2 * P[-1] - P[-2]])
    out = []; t = np.linspace(0, 1, n, endpoint=False)[:, None]
    for i in range(1, len(Q) - 2):
        a, b, c, d = Q[i - 1:i + 3]
        out.append(0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t ** 2 + (3 * b - a - 3 * c + d) * t ** 3))
    out = np.vstack(out)
    return out if closed else np.vstack([out, P[-1]])

def smax(a, b, k):
    if k <= 0: return np.maximum(a, b)
    h = np.clip(k - np.abs(a - b), 0, None) / k
    return np.maximum(a, b) + h * h * k * 0.25

class Panel:
    def __init__(s, w, h):
        s.w, s.h = w, h; s.nx, s.ny = int(round(w / RES)), int(round(h / RES)); s.H = np.zeros((s.ny, s.nx), np.float32); s.last = None
    def win(s, u0, u1, v0, v1):   # rows run down from the top edge
        i0, i1 = max(0, int(u0 / RES)), min(s.nx, int(u1 / RES) + 2); j0, j1 = max(0, int((s.h - v1) / RES)), min(s.ny, int((s.h - v0) / RES) + 2)
        if i1 <= i0 or j1 <= j0: return None
        u = (np.arange(i0, i1) + 0.5) * RES; v = s.h - (np.arange(j0, j1) + 0.5) * RES
        return (slice(j0, j1), slice(i0, i1)), *np.meshgrid(u, v)

def line_dist(U, V, P):   # to a line whose third number is a radius: the smallest d/r with its r, and where along it (0..1)
    best = np.full(U.shape, 1e9); rad = np.ones(U.shape); along = np.zeros(U.shape); L = np.r_[0, np.cumsum(np.hypot(*(P[1:, :2] - P[:-1, :2]).T))]; T = L[-1] or 1
    for i in range(len(P) - 1):
        a, b = P[i], P[i + 1]; dx, dy = b[0] - a[0], b[1] - a[1]; l2 = dx * dx + dy * dy or 1e-9
        t = np.clip(((U - a[0]) * dx + (V - a[1]) * dy) / l2, 0, 1); r = a[2] + (b[2] - a[2]) * t; q = np.hypot(U - a[0] - dx * t, V - a[1] - dy * t) / r; m = q < best
        best[m] = q[m]; rad[m] = r[m]; along[m] = ((L[i] + (L[i + 1] - L[i]) * t) / T)[m]
    return best, rad, along

def inside(U, V, P):
    c = np.zeros(U.shape, bool); n = len(P)
    for i in range(n):
        (x0, y0), (x1, y1) = P[i][:2], P[(i + 1) % n][:2]
        if y0 == y1: continue
        m = (V > min(y0, y1)) & (V <= max(y0, y1)); c ^= m & (U < (V - y0) * (x1 - x0) / (y1 - y0) + x0)
    return c

class Body:
    """pieces that grow into one another; z: how far its edge stands out of what lies behind the relief"""
    def __init__(s, p, z=0.04, k=0.03): s.p, s.z, s.k, s.L = p, z, k, []; s.mask = ((slice(0, 0), slice(0, 0)), np.zeros((0, 0), bool))   # (stays empty when a piece lies off the panel)
    def tube(s, P, f=0.7, z=0.0, smooth=True):   # a limb: [(u, v, r), ...]
        P = spline(P) if smooth else np.asarray(P, float); P[:, 2] = np.maximum(P[:, 2], 0.004); r = P[:, 2].max(); s.L.append(('t', P, f, z, (P[:, 0].min() - r, P[:, 0].max() + r, P[:, 1].min() - r, P[:, 1].max() + r))); return s
    def swell(s, P, h=0.08, r=0.08, z=0.0, smooth=True):   # an outline, rounded up to h within r of its edge
        P = spline(P, closed=True) if smooth else np.asarray(P, float); s.L.append(('s', P, h, z, (P[:, 0].min(), P[:, 0].max(), P[:, 1].min(), P[:, 1].max()), r)); return s
    def egg(s, u, v, a, b, h, turn=0.0, z=0.0): s.L.append(('e', (u, v, a, b, turn), h, z, (u - max(a, b), u + max(a, b), v - max(a, b), v + max(a, b)))); return s
    def put(s, join=0.0):
        B = np.array([q[4] for q in s.L]); w = s.p.win(B[:, 0].min() - 0.02, B[:, 1].max() + 0.02, B[:, 2].min() - 0.02, B[:, 3].max() + 0.02)
        if w is None: return s
        sl, U, V = w; h = np.full(U.shape, -1.0)
        for q in s.L:
            if q[0] == 't': d, r, _ = line_dist(U, V, q[1]); g = np.where(d < 1, q[2] * r * np.sqrt(np.clip(1 - d * d, 0, 1)) + s.z + q[3], -1)
            elif q[0] == 'e':
                (u, v, a, b, t) = q[1]; c, e = np.cos(t), np.sin(t); x = ((U - u) * c + (V - v) * e) / a; y = (-(U - u) * e + (V - v) * c) / b; d = x * x + y * y; g = np.where(d < 1, q[2] * np.sqrt(np.clip(1 - d, 0, 1)) + s.z + q[3], -1)
            else:
                m = np.pad(inside(U, V, q[1]), 1); d = nd.distance_transform_edt(m)[1:-1, 1:-1] * RES; e = np.clip(d / q[5], 0, 1); g = np.where(d > 0, q[2] * np.sqrt(1 - (1 - e) ** 2) + s.z + q[3], -1)
            h = np.where(h < -0.5, g, np.where(g < -0.5, h, smax(h, g, s.k)))
        H = s.p.H[sl]; n = h > (H if join <= 0 else H - join); s.p.H[sl] = np.where(h > -0.5, smax(H, h, join), H); s.mask = (sl, n & (h > -0.5)); s.p.last = s.mask; return s

def stroke(p, P, d, w=None, mask=None, sharp=1.0, smooth=True, taper=True):
    """a ridge (d > 0) or a groove (d < 0) along a line [(u, v[, half width])]; kept to the body cut last if a mask is given"""
    P = np.asarray(P, float); P = np.c_[P, np.full(len(P), w or 0.012)] if P.shape[1] == 2 else P; P = spline(P, 8) if smooth else P; r = P[:, 2].max() * 2.2
    q = p.win(P[:, 0].min() - r, P[:, 0].max() + r, P[:, 1].min() - r, P[:, 1].max() + r)
    if q is None: return
    sl, U, V = q; e, _, t = line_dist(U, V, P); g = np.exp(-np.abs(e) ** (2 * sharp)) * (np.clip(np.minimum(t, 1 - t) * 7 + 0.15, 0, 1) if taper else 1)
    if mask is not None: a = np.zeros(p.H.shape, bool); a[mask[0]] = mask[1]; g = g * a[sl]
    p.H[sl] += (d * g).astype(np.float32)

def fan(p, A, B, n, d=0.012, w=0.012, mask=None, wob=0.006, bend=0.0, jump=0.0):
    """folds: n lines between two guide lines A and B (as many points each), a ridge and a groove by turns; bend: they sag that much midway"""
    A, B = spline(np.asarray(A, float), 6), spline(np.asarray(B, float), 6); m = max(len(A), len(B)); f = lambda P: np.c_[np.interp(np.linspace(0, 1, m), np.linspace(0, 1, len(P)), P[:, 0]), np.interp(np.linspace(0, 1, m), np.linspace(0, 1, len(P)), P[:, 1])]; A, B = f(A), f(B)
    for i in range(n):
        t = np.clip((i + 0.5 + rng.uniform(-0.22, 0.22)) / n, 0, 1); a = A[int(t * (m - 1))]; b = B[int(np.clip(t + rng.uniform(-1, 1) * jump, 0, 1) * (m - 1))]; c = (a + b) / 2 + rng.normal(0, wob, 2) + [0, -bend]
        q = rng.uniform(0.8, 1.25); stroke(p, [a, (a + c) / 2 + rng.normal(0, wob, 2) + [0, -bend * 0.25], c, (b + c) / 2 + rng.normal(0, wob, 2) + [0, -bend * 0.25], b], -d * q, w, mask); s = np.r_[b - a]; o = np.array([-s[1], s[0]]) / (np.hypot(*s) + 1e-9) * w * 1.6; stroke(p, [a + o, c + o, b + o], d * 0.7 * q, w, mask)

def curls(p, u, v, a, b, r=0.035, z=0.06, h=0.9, seed=1):
    """a bunch of ball curls, each with its own coil"""
    g = np.random.default_rng(seed); pts = []
    for y in np.arange(-b, b + 1e-6, r * 1.55):
        for x in np.arange(-a, a + 1e-6, r * 1.75):
            x1 = x + (int(round(y / (r * 1.55))) % 2) * r * 0.87
            if (x1 / a) ** 2 + (y / b) ** 2 <= 1.02: pts.append((u + x1 + g.normal(0, r * 0.1), v + y + g.normal(0, r * 0.1)))
    Body(p, z * 0.8, 0.02).egg(u, v, a + r * 0.6, b + r * 0.6, 0.025).put()
    for x, y in pts:
        e = 1 - 0.45 * (((x - u) / a) ** 2 + ((y - v) / b) ** 2); q = r * g.uniform(0.92, 1.12); B = Body(p, z + 0.02 * e, 0).egg(x, y, q, q, q * h).put()
        for s in (0.62, 0.28): th = np.linspace(0.4, 5.6, 9) + g.uniform(0, 6); stroke(p, np.c_[x + np.cos(th) * q * s, y + np.sin(th) * q * s], -0.0035, 0.0045, B.mask)

FACE = np.array([(-.02, .02), (.24, -.03), (.35, .0), (.40, .06), (.385, .12), (.425, .165), (.405, .205), (.435, .25), (.42, .295), (.52, .335), (.50, .385), (.415, .50), (.43, .57), (.40, .70), (.31, .87), (.12, .985), (-.14, .985), (-.36, .84), (-.45, .6), (-.40, .36), (-.26, .16)])
def head(p, u, v, s=0.3, d=-1, beard=0.0, z=0.09, tilt=0.0, hair='bob', age=0):
    """a head seen from the side, chin at (u, v), s high, looking left (d = -1) or right; hair: bob, bun, hood, hat, tall, wreath, none"""
    ct, st = np.cos(tilt), np.sin(tilt); T = lambda P: np.array([(u + (d * (q[0] * ct - q[1] * st) - d * .12) * s, v + (q[0] * st + q[1] * ct) * s) for q in P])
    L = lambda P, k, w, m=None: stroke(p, T(P), k * s, w * s, m); E = lambda B, x, y, a, b, h, zz=0.0: (lambda q: B.egg(q[0], q[1], a * s, b * s, h * s, 0, zz * s))(T([(x, y)])[0])
    Body(p, z * 0.7, 0.02).tube([(*T([(-.08, .2)])[0], .25 * s), (*T([(-.12, -.22)])[0], .27 * s)], 0.5).put()   # neck
    B = Body(p, z, 0.02).swell(T(FACE), 0.23 * s, 0.24 * s); E(B, .20, .27, .17, .15, .05, .20); E(B, .27, .60, .15, .10, .04, .20); B.put(); m = B.mask
    L([(.44, .36), (.36, .46), (.35, .52)], .035, .035, m)                                   # the nose's side
    L([(.40, .335), (.355, .35), (.36, .385)], -.03, .02, m)                                 # nostril
    L([(.14, .47), (.26, .43), (.37, .47)], -.05, .07, m)                                    # the socket
    Body(p, 0, 0); q = T([(.265, .475)])[0]; sl = p.win(q[0] - .1 * s, q[0] + .1 * s, q[1] - .1 * s, q[1] + .1 * s)
    if sl: w, U, V = sl; r2 = ((U - q[0]) / (.085 * s)) ** 2 + ((V - q[1]) / (.045 * s)) ** 2; p.H[w] += (.05 * s * np.sqrt(np.clip(1 - r2, 0, 1))).astype(np.float32)
    L([(.15, .475), (.25, .53), (.37, .49)], .03, .016, m); L([(.16, .455), (.26, .425), (.36, .455)], .018, .013, m)   # lids
    L([(.10, .545), (.25, .605), (.42, .565)], .045, .03, m); L([(.28, .213), (.36, .205), (.44, .21)], -.05, .017, m)   # brow, mouth
    L([(.30, .175), (.41, .175)], .02, .022, m)
    if beard:
        Q = [(.44, .225), (.415, .14), (.43, .02), (.38 - .03 * beard, -.16 * beard - .02), (.22, -.27 * beard), (.06, -.12 * beard), (-.04, .14), (-.03, .36), (.08, .33), (.16, .19)]; B = Body(p, z, 0.01).swell(T(Q), 0.27 * s, 0.13 * s).put(); g = np.random.default_rng(int(u * 1000))
        for i in range(9):
            k = i / 8; a = T([(.0 + .36 * k, .30 - .16 * k)])[0]; b = T([(.05 + .32 * k, -.16 * beard + .02 * k)])[0]; x = (a + b) / 2 + g.normal(0, .02 * s, 2); stroke(p, [a, x, b], -.028 * s, .017 * s, B.mask)
        L([(.24, .235), (.36, .265), (.45, .25)], .045, .028); L([(.30, .20), (.40, .198)], -.045, .016)
    f = np.random.default_rng(int(u * 991 + v * 77))
    if hair in ('bob', 'wreath', 'bun', 'none'):
        Q = [(.40, .70), (.43, .78), (.32, .95), (.1, 1.06), (-.2, 1.05), (-.46, .86), (-.55, .55), (-.50, .30), (-.36, .18), (-.22, .24), (-.13, .42), (-.02, .55), (.02, .66), (.2, .69)]
        if hair != 'none':
            B = Body(p, z, 0.012).swell(T(Q), 0.25 * s, 0.16 * s).put()
            for i in range(13):
                k = i / 12; a = T([(.40 - .5 * k, .74 + .28 * np.sin(k * 2.2))])[0]; b = T([(.30 - .75 * k, .71 - .5 * k ** 1.5)])[0]; c = (a + b) / 2 + np.array([-d * .03 * s, .02 * s]) + f.normal(0, .012 * s, 2); stroke(p, [a, c, b], -.035 * s, .02 * s, B.mask)
        if hair == 'bob':   # rolled out at the nape
            x, y = T([(-.55, .30)])[0]; B = Body(p, z, 0.01).egg(x, y, .24 * s, .15 * s, .22 * s, d * .5).put(); [stroke(p, T([(-.38, .30 + .07 * i), (-.55, .36 + .05 * i), (-.74, .26 + .06 * i)]), -.03 * s, .018 * s, B.mask) for i in (-2, -1, 0, 1)]
        if hair == 'wreath':
            for k in range(11): x, y = T([(.43 - .092 * k, .70 - .012 * k + .02 * np.sin(k))])[0]; Body(p, z + .2 * s, 0).egg(x, y, .075 * s, .045 * s, .07 * s, d * (.6 if k % 2 else -.5)).put()
    if hair in ('bun', 'tall', 'hat'): x, y = T([(-.62, .28)])[0]; curls(p, x, y, .24 * s, .24 * s, .085 * s, z * 0.8, 0.9, int(u * 100))
    if hair in ('tall', 'hat'):
        t = 1.62 if hair == 'tall' else 1.30; Q = [(.45, .66), (.47, .80), (.44, 1.0), (.40, t - .06), (.25, t), (-.12, t + .02), (-.33, t - .06), (-.43, 1.0), (-.47, .70), (-.45, .5), (-.25, .52), (.0, .62)]; B = Body(p, z, 0.01).swell(T(Q), 0.29 * s, 0.22 * s).put()
        L([(.46, .72), (.1, .69), (-.46, .60)], .035, .03, B.mask); L([(.47, .66), (.1, .625), (-.46, .53)], -.035, .018, B.mask); L([(-.42, .56), (-.6, .52), (-.78, .56)], .05, .035)
    if hair == 'hood':
        Q = [(.38, .66), (.44, .80), (.36, .98), (.12, 1.10), (-.18, 1.09), (-.46, .92), (-.58, .6), (-.66, .2), (-.86, -.16), (-1.02, -.36), (-.8, -.52), (-.55, -.44), (-.30, -.18), (-.12, .10), (-.05, .42), (.06, .62), (.22, .68)]
        B = Body(p, z + .02, 0.012).swell(T(Q), 0.25 * s, 0.17 * s).put(); L([(.36, .70), (.05, .66), (-.08, .42), (-.16, .10), (-.34, -.18), (-.6, -.42)], .03, .025, B.mask)
        for i in range(4): L([(-.30 - .08 * i, .75), (-.38 - .07 * i, .3), (-.60 - .10 * i, -.15)], -.02, .02, B.mask)
    return T

def hand(p, u, v, s=0.1, a=0.0, d=1, z=0.09, point=False, fist=False):
    """a hand from the wrist (u, v) on, pointing along a (radians), s long; d: the side of the thumb"""
    c, e = np.cos(a), np.sin(a); T = lambda x, y: (u + (x * c - y * d * e) * s, v + (x * e + y * d * c) * s)
    Body(p, z, 0.01).egg(*T(.32, 0), .36 * s, .27 * s, .22 * s, a).put()
    for i in range(4):
        y = .21 - .14 * i; n = (.55 if fist else 1.0 - .07 * abs(i - 1)); n = 1.12 if point and i == 0 else (.5 if point else n); b = 0.0 if not fist else -.12
        B = Body(p, z + .10 * s, 0).tube([(*T(.40, y), .078 * s), (*T(.40 + (n - .4) * .55, y * 1.05), .075 * s), (*T(n, y * 1.1 + b), .058 * s)], 1.0).put()
    Body(p, z + .10 * s, 0).tube([(*T(.12, .20), .085 * s), (*T(.38, .36), .08 * s), (*T(.58, .33 if not fist else .15), .06 * s)], 0.9).put()

def noise(shape, cell, seed=0, octaves=4):
    g = np.random.default_rng(seed); out = np.zeros(shape, np.float32); amp = 0.5
    for o in range(octaves):
        c = max(1.0, cell / 2 ** o); n = (int(shape[0] / c) + 5, int(shape[1] / c) + 5); a = g.random(n).astype(np.float32); y, x = np.mgrid[0:shape[0], 0:shape[1]].astype(np.float32); out += amp * nd.map_coordinates(a, [y / c + 1, x / c + 1], order=3 if o < 2 else 1, mode='nearest', prefilter=o < 2); amp *= 0.5
    return out / (1 - 0.5 ** octaves)
