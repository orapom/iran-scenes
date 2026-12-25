# A small sculpting kit for headless Blender (numpy + the bundled openvdb): volumes blended smoothly on a distance grid,
# cloth sheets from control nets, and brush strokes traced in the pixel coordinates of the reference photos' solved
# cameras (photo-cams.json: camera poses and landmarks only, no image data).
import numpy as np, json, os, math
import openvdb as vdb

HERE = os.path.dirname(os.path.abspath(__file__))
CAMS = json.load(open(os.path.join(HERE, 'photo-cams.json')))['cams']

# ---------------------------------------------------------------------------------------------------- photo cameras
# position (metres, the statue's frame), yaw/pitch/roll, focal length in pixels; 'pano' is an equirectangular picture
def cam_axes(c):
    y, p, ro = c['yaw'], c['pitch'], c['roll']; f = np.array([-math.sin(y) * math.cos(p), math.sin(p), -math.cos(y) * math.cos(p)])
    r = np.array([math.cos(y), 0, -math.sin(y)]); u = np.cross(r, f); cr, sr = math.cos(ro), math.sin(ro)
    return np.array(c['o'], float), r * cr + u * sr, u * cr - r * sr, f
def project(name, P):
    """points (N,3) -> pixels (N,2) and depth"""
    c = CAMS[name]; d = np.asarray(P, float) - np.array(c['o'])
    if name == 'pano':
        lon = np.arctan2(d[:, 0], -d[:, 2]); hz = np.hypot(d[:, 0], d[:, 2]); lat = np.arctan2(d[:, 1], hz)
        return np.stack([9300 + c['f'] * (np.mod(lon - c['yaw'] + math.pi, 2 * math.pi) - math.pi), c['pitch'] * 1000 - c['f'] * lat], 1), np.hypot(hz, d[:, 1])
    o, r, u, f = cam_axes(c); z = np.maximum(d @ f, .05); a, b = (d @ r) / z, -(d @ u) / z; q = c['f'] * (1 + c.get('k', 0) * (a * a + b * b)); x0, y0 = c.get('pp', (0, 0)); return np.stack([c['W'] / 2 + x0 + q * a, c['H'] / 2 + y0 + q * b], 1), z

def unproject(name, px, py, z):
    """the points seen at a photo's pixels, on the planes z = const"""
    c = CAMS[name]; o, r, u, f = cam_axes(c); px, py, z = (np.asarray(v, float) for v in (px, py, z))
    x0, y0 = c.get('pp', (0, 0)); A, B = (px - c['W'] / 2 - x0) / c['f'], (py - c['H'] / 2 - y0) / c['f']; a, b = A, B
    for _ in range(5): q = 1 + c.get('k', 0) * (a * a + b * b); a, b = A / q, B / q
    d = f + r * a[:, None] - u * b[:, None]; return o + d * ((z - o[2]) / d[:, 2])[:, None]
# ---------------------------------------------------------------------------------------------------- noise
def _h(ix, iy, iz, s):
    v = np.sin(ix * 127.1 + iy * 311.7 + iz * 74.7 + s * 19.19) * 43758.5453
    return (v - np.floor(v)) * 2 - 1
def vnoise(p, seed=0):
    i = np.floor(p); f = p - i; f = f * f * (3 - 2 * f); x, y, z = i.T; u, v, w = f.T; L = lambda a, b, t: a + (b - a) * t
    c = [[[_h(x + a, y + b, z + e, seed) for e in (0, 1)] for b in (0, 1)] for a in (0, 1)]
    return L(L(L(c[0][0][0], c[1][0][0], u), L(c[0][1][0], c[1][1][0], u), v), L(L(c[0][0][1], c[1][0][1], u), L(c[0][1][1], c[1][1][1], u), v), w)
def fbm(p, octv=4, seed=0):
    s, a, t = 0, 1, 0
    for k in range(octv): s = s + a * vnoise(p * 2.0 ** k, seed + k); t += a; a *= .5
    return s / t
def cells(p, seed=0):
    i = np.floor(p); best = np.full(len(p), 9.0)
    for a in (-1, 0, 1):
        for b in (-1, 0, 1):
            for c in (-1, 0, 1):
                q = i + np.array([a, b, c]); j = np.stack([_h(*q.T, seed + s) * .45 + .5 for s in (1, 2, 3)], 1)
                best = np.minimum(best, np.linalg.norm(q + j - p, axis=1))
    return best
def facets(p, seed=0, tilt=.55):
    """struck stone: every jittered cell a flat face with its own tilt and height, meeting its neighbours in sharp edges"""
    i = np.floor(p); best = np.full(len(p), 9.0); out = np.zeros(len(p))
    for a in (-1, 0, 1):
        for b in (-1, 0, 1):
            for c in (-1, 0, 1):
                q = i + np.array([a, b, c]); j = np.stack([_h(*q.T, seed + s) * .45 + .5 for s in (1, 2, 3)], 1); r = p - q - j; d = np.linalg.norm(r, axis=1); k = d < best; best[k] = d[k]
                t = np.stack([_h(*q[k].T, seed + s) for s in (4, 5, 6)], 1); out[k] = tilt * (r[k] * t).sum(1) + .35 * _h(*q[k].T, seed + 7)
    return out
def hewn(p, seed=0, octv=3):
    """broken stone without gaps: hollows meeting in edges, -.5 .. .5"""
    s, a, t = 0, 1, 0
    for k in range(octv): s = s + a * (np.abs(vnoise(p * 2.1 ** k + 3.7 * k, seed + k)) * 1.9 - .5); t += a; a *= .5
    return -s / t
def sstep(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)

# ---------------------------------------------------------------------------------------------------- curves
def spline(pts, n):
    """Catmull-Rom through rows of any width, n samples evenly in parameter"""
    P = np.asarray(pts, float); m = len(P)
    if m == 1: return np.repeat(P, n, 0)
    if m == 2: t = np.linspace(0, 1, n)[:, None]; return P[0] * (1 - t) + P[1] * t
    Q = np.vstack([2 * P[0] - P[1], P, 2 * P[-1] - P[-2]]); u = np.linspace(0, m - 1, n); i = np.minimum(u.astype(int), m - 2); t = (u - i)[:, None]
    a, b, c, d = Q[i], Q[i + 1], Q[i + 2], Q[i + 3]
    return .5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t ** 2 + (3 * b - a - 3 * c + d) * t ** 3)

# ---------------------------------------------------------------------------------------------------- the volume
class Vol:
    """a distance field on a grid; add/cut blend new shapes in with a smooth radius k. xf maps the world into the
    volume's own frame (the head is carved in its own frame)."""
    def __init__(s, lo, hi, cell, band=.05):
        s.lo = np.array(lo, float); s.cell = cell; s.n = np.ceil((np.array(hi) - s.lo) / cell).astype(int) + 1
        s.band = band; s.f = np.full(s.n, band, np.float32)
    def win(s, lo, hi, pad):
        a = np.clip(np.floor((np.array(lo) - pad - s.lo) / s.cell).astype(int), 0, s.n); b = np.clip(np.ceil((np.array(hi) + pad - s.lo) / s.cell).astype(int) + 1, 0, s.n)
        sl = tuple(slice(i, j) for i, j in zip(a, b)); ax = [(s.lo[i] + s.cell * np.arange(a[i], b[i])).astype(np.float32) for i in range(3)]
        return sl, np.meshgrid(*ax, indexing='ij')
    def put(s, sl, d, k, op):
        # k stays below the band (.05): a wider blend lifts the stone all over the shape's box, and the box shows as an edge
        g = s.f[sl]; d = np.clip(d, -s.band, s.band).astype(np.float32)
        if op == 'cut': d = -d; h = np.maximum(k - np.abs(g - d), 0) / k if k else 0; s.f[sl] = np.maximum(g, d) + (h * h * k * .25 if k else 0)
        else: h = np.maximum(k - np.abs(g - d), 0) / k if k else 0; s.f[sl] = np.minimum(g, d) - (h * h * k * .25 if k else 0)
    def tube(s, pts, k=.02, op='add', side=(1, 0, 0), p=2.0, n=None):
        """a swept shape: rows (x, y, z, a[, b]) along a spline; a across `side`, b the other way; p = squareness"""
        R = np.array([list(q) + ([q[3]] if len(q) == 4 else []) for q in pts], float)
        L = np.linalg.norm(np.diff(R[:, :3], axis=0), axis=1).sum()
        m = n or max(2, min(40, int(L / max(R[:, 3:].min() * .5, .004)) + 2)); R = spline(R, m) if len(R) > 1 else R
        C, a, b = R[:, :3], np.maximum(R[:, 3], .0005), np.maximum(R[:, 4], .0005); mx = np.maximum(a, b)
        sl, X = s.win((C - mx[:, None]).min(0), (C + mx[:, None]).max(0), k + s.cell * 2)
        best = np.full(X[0].shape, np.float32(9.0), np.float32); side = np.array(side, float)
        if len(C) == 1: C = np.vstack([C, C + [0, 1e-5, 0]]); a = np.repeat(a, 2); b = np.repeat(b, 2)
        pad = mx.max() + k + s.cell * 3; o = np.array([X[j][0, 0, 0] for j in range(3)]) if best.size else None
        for i in range(len(C) - 1 if best.size else 0):
            p0, d = C[i], C[i + 1] - C[i]; l2 = max(d @ d, 1e-12); T = d / math.sqrt(l2)
            # only the cells near this piece of the sweep
            a0 = np.clip(np.floor((np.minimum(C[i], C[i + 1]) - pad - o) / s.cell).astype(int), 0, best.shape); a1 = np.clip(np.ceil((np.maximum(C[i], C[i + 1]) + pad - o) / s.cell).astype(int) + 1, 0, best.shape)
            w_ = tuple(slice(u, v) for u, v in zip(a0, a1))
            if (a1 <= a0).any(): continue
            sd = side if abs(side @ T) < .97 * np.linalg.norm(side) else np.array([0, 1., 0]) if abs(T[1]) < .9 else np.array([1., 0, 0])
            U = sd - T * (sd @ T); U /= max(np.linalg.norm(U), 1e-6); V = np.cross(T, U); f4 = np.float32
            q = [X[j][w_] - f4(p0[j]) for j in range(3)]; t = np.clip((q[0] * f4(d[0]) + q[1] * f4(d[1]) + q[2] * f4(d[2])) / f4(l2), 0, 1)
            q = [q[j] - t * f4(d[j]) for j in range(3)]; ra = f4(a[i]) + f4(a[i + 1] - a[i]) * t; rb = f4(b[i]) + f4(b[i + 1] - b[i]) * t; rm = np.minimum(ra, rb)
            u, v, w = (np.abs(q[0] * f4(e[0]) + q[1] * f4(e[1]) + q[2] * f4(e[2])) for e in (U, V, T)); u /= ra; v /= rb; w /= rm
            k1 = np.sqrt((u / ra) ** 2 + (v / rb) ** 2 + (w / rm) ** 2); k0 = np.sqrt(u * u + v * v + w * w) if p == 2 else (u ** p + v ** p + w ** p) ** (1 / p)
            best[w_] = np.minimum(best[w_], np.where(k0 > 1e-4, k0 * (k0 - 1) / np.maximum(k1, 1e-6), -rm))
        s.put(sl, best, k, op)
    def ell(s, c, r, k=.02, op='add', rot=None):
        c = np.array(c, float); r = np.array(r, float); m = r.max(); sl, X = s.win(c - m, c + m, k + s.cell * 2); q = [X[j] - c[j] for j in range(3)]
        if rot is not None: M = np.array(rot, float); q = [M[0, j] * q[0] + M[1, j] * q[1] + M[2, j] * q[2] for j in range(3)]
        k0 = np.sqrt(sum((q[j] / r[j]) ** 2 for j in range(3))); k1 = np.sqrt(sum((q[j] / r[j] ** 2) ** 2 for j in range(3)))
        s.put(sl, np.where(k0 > 1e-4, k0 * (k0 - 1) / np.maximum(k1, 1e-6), -r.min()), k, op)
    def box(s, c, h, rot=None, rnd=.004, k=.0, op='add'):
        """a box with half sizes h, rounded edges, turned by rot (columns = its axes)"""
        c = np.array(c, float); h = np.array(h, float); m = np.linalg.norm(h); sl, X = s.win(c - m, c + m, k + s.cell * 2); q = [X[j] - c[j] for j in range(3)]
        if rot is not None: M = np.array(rot, float); q = [M[0, j] * q[0] + M[1, j] * q[1] + M[2, j] * q[2] for j in range(3)]
        e = [np.abs(q[j]) - h[j] + rnd for j in range(3)]
        s.put(sl, np.sqrt(sum(np.maximum(v, 0) ** 2 for v in e)) + np.minimum(np.maximum(np.maximum(e[0], e[1]), e[2]), 0) - rnd, k, op)
    def sheet(s, net, th=.008, k=.01, nu=90, nv=60, op='add', edge=1.0):
        """a cloth sheet: a net of control points [row][col] = (x, y, z), smooth both ways, th thick (half), the rim
        rounded; `th` may be a function of (u, v)"""
        G = np.asarray(net, float); A = np.stack([spline(G[i], nv) for i in range(len(G))]); B = np.stack([spline(A[:, j], nu) for j in range(nv)], 1)
        du = np.gradient(B, axis=0); dv = np.gradient(B, axis=1); N = np.cross(du, dv); N /= np.maximum(np.linalg.norm(N, axis=2), 1e-9)[..., None]
        uu, vv = np.meshgrid(np.linspace(0, 1, nu), np.linspace(0, 1, nv), indexing='ij'); T = (th(uu, vv) if callable(th) else np.full(uu.shape, th))[..., None]
        V = np.concatenate([(B + N * T).reshape(-1, 3), (B - N * T).reshape(-1, 3)]); m = nu * nv; F = []
        i, j = np.meshgrid(np.arange(nu - 1), np.arange(nv - 1), indexing='ij'); a = (i * nv + j).ravel(); q = np.stack([a, a + nv, a + nv + 1, a + 1], 1)
        F += [q, q[:, ::-1] + m]
        rim = np.concatenate([np.arange(nv), np.arange(1, nu) * nv + nv - 1, (nu - 1) * nv + np.arange(nv - 2, -1, -1), np.arange(nu - 2, 0, -1) * nv])
        r2 = np.roll(rim, -1); F.append(np.stack([rim, r2, r2 + m, rim + m], 1)); F = np.concatenate(F)
        s.mesh(V, F, k, op)
    def mesh(s, V, F, k=.01, op='add'):
        pad = max(k, s.cell * 3); hw = min(pad / s.cell + 2, 14)
        sl, X = s.win(V.min(0), V.max(0), pad); dim = X[0].shape; o = np.array([X[j][0, 0, 0] for j in range(3)])
        g = vdb.FloatGrid.createLevelSetFromPolygons(((V - o) / s.cell).astype(np.float32), quads=F.astype(np.uint32), transform=vdb.createLinearTransform(1.0), halfWidth=float(hw))
        d = np.empty(dim, np.float32); g.copyToArray(d); s.put(sl, d * s.cell, k, op)
    def field(s, fn, lo, hi, k=.0, op='add'):
        """any distance function fn(x, y, z) inside the box lo..hi"""
        sl, X = s.win(lo, hi, 0); s.put(sl, fn(*X), k, op)
    def clip(s, fn, lo, hi, k=.0):
        """cut away where fn(x, y, z) < 0 inside the box lo..hi (fn in metres, e.g. y - hem(x))"""
        sl, X = s.win(lo, hi, 0); s.put(sl, fn(*X), k, 'cut')
    def warp(s, fn):
        X = np.meshgrid(*[(s.lo[i] + s.cell * np.arange(s.n[i])).astype(np.float32) for i in range(3)], indexing='ij'); s.f += fn(*X)
    def smooth(s, it=1):
        for _ in range(it):
            for ax in range(3): a = np.roll(s.f, 1, ax); b = np.roll(s.f, -1, ax); s.f = s.f * .5 + (a + b) * .25
    def polys(s):
        g = vdb.FloatGrid(s.band); g.gridClass = vdb.GridClass.LEVEL_SET; g.copyFromArray(s.f); P, Q = g.convertToQuads(isovalue=0.0)
        return P.astype(np.float64) * s.cell + s.lo, Q[:, ::-1].astype(np.int64)

def largest(P, Q):
    """the biggest connected piece only: no loose chips beside the stone, no closed hollows inside it"""
    L = np.arange(len(P)); a, b = Q.ravel(), np.roll(Q, 1, 1).ravel()
    while True:
        M = L.copy(); np.minimum.at(M, a, L[b]); np.minimum.at(M, b, L[a]); np.minimum.at(M, L, M); M = M[M]; M = M[M]
        if (M == L).all(): break
        L = M
    k = L == np.bincount(L).argmax(); n = np.cumsum(k) - 1; return P[k], n[Q[k[Q[:, 0]]]]
# ---------------------------------------------------------------------------------------------------- the mesh brushes
class Skin:
    def __init__(s, P, Q):
        P, Q = largest(P, Q); s.P, s.Q = P, Q; e = np.concatenate([Q[:, [0, 1]], Q[:, [1, 2]], Q[:, [2, 3]], Q[:, [3, 0]]]); e.sort(1); s.E = np.unique(e, axis=0)
        s.deg = np.maximum(np.bincount(s.E.ravel(), minlength=len(P)), 1); s.vis = {}; s.near = {}; s.normals(); s.D = np.zeros(len(P))
    def normals(s):
        a, b, c, d = (s.P[s.Q[:, i]] for i in range(4)); n = np.cross(c - a, d - b); N = np.zeros_like(s.P)
        for i in range(4):
            for j in range(3): N[:, j] += np.bincount(s.Q[:, i], n[:, j], len(s.P))
        s.N = N / np.maximum(np.linalg.norm(N, axis=1), 1e-12)[:, None]
    def relax(s, w, it):
        w = np.broadcast_to(w, len(s.P))[:, None] if np.ndim(w) == 0 else w[:, None]
        for _ in range(it):
            A = np.stack([np.bincount(s.E[:, 0], s.P[s.E[:, 1], j], len(s.P)) + np.bincount(s.E[:, 1], s.P[s.E[:, 0], j], len(s.P)) for j in range(3)], 1)
            s.P = s.P + (A / s.deg[:, None] - s.P) * w
        s.normals()
    def seen(s, cam):
        """pixels of every vertex in a photo, and how much each is seen there (facing it, nothing in front)"""
        if cam in s.vis: return s.vis[cam]
        px, z = project(cam, s.P); c = CAMS[cam]; v = np.array(c['o']) - s.P; D = float(np.median(z)); v /= np.linalg.norm(v, axis=1)[:, None]; face = (v * s.N).sum(1)
        mm = c['f'] / D; g = max(mm * .014, .8); ij = np.floor(px / g).astype(np.int64); ij -= ij.min(0); W = ij[:, 0].max() + 1; key = ij[:, 1] * W + ij[:, 0]
        zb = np.full(key.max() + 1, 1e9); np.minimum.at(zb, key, z); s.vis[cam] = (px / mm, sstep(.0, .22, face) * (z < zb[key] + .07), mm); return s.vis[cam]
    def share(s, cams):
        """how much each of several photos has to say at every vertex: the one that sees it squarest and nearest says all, so nothing is cut twice"""
        S = {}
        for c in cams: px, vis, mm = s.seen(c); v = np.array(CAMS[c]['o']) - s.P; f = np.maximum((v * s.N).sum(1) / np.linalg.norm(v, axis=1), 0); S[c] = vis * f ** 1.5 * min(mm, 900) ** .8
        top = np.maximum(np.max(list(S.values()), 0), 1e-9); return {c: sstep(.72, .97, S[c] / top) for c in S}
    def trace(s, cam, pts, R):
        """the vertices within R of a stroke drawn in a photo's pixels: their index, distance, place along it (0..1), side"""
        px, vis, mm = s.seen(cam); C = spline(np.array(pts, float), max(8, len(pts) * 8)) / mm
        if cam not in s.near:       # what this photo sees, sorted by its x: a stroke then looks at its own strip only
            i = np.nonzero(vis > 0)[0]; i = i[np.argsort(px[i, 0], kind='stable')]; s.near[cam] = (i, px[i, 0], px[i, 1])
        i, X, Y = s.near[cam]; lo, hi = C.min(0) - R, C.max(0) + R; a, b = np.searchsorted(X, [lo[0], hi[0]]); idx = i[a:b][(Y[a:b] > lo[1]) & (Y[a:b] < hi[1])]
        p = px[idx]; best = np.full(len(idx), 9.0); tt = np.zeros(len(idx)); sg = np.zeros(len(idx)); m = len(C) - 1
        for i in range(m):
            d = C[i + 1] - C[i]; q = p - C[i]; l2 = max(d @ d, 1e-12); t = np.clip(q @ d / l2, 0, 1); r = q - t[:, None] * d; dist = np.linalg.norm(r, axis=1); k = dist < best
            best[k] = dist[k]; tt[k] = (i + t[k]) / m; sg[k] = np.sign(d[1] * q[k, 0] - d[0] * q[k, 1])
        return idx, best, tt, sg, vis[idx]
    def stroke(s, cam, pts, w=.006, amp=-.004, kind='line', taper=.5, w2=None, by=None):
        """a brush stroke in a photo's pixels, w = half width and amp = height in metres. 'line': a rounded groove or ridge;
        'step': an edge, raised on the left of the stroke's direction, fading over w2; 'fold': a crested fold, steep on the
        left of its direction with a groove under it, sloping off gently on the right"""
        idx, b, tt, sg, vis = s.trace(cam, pts, max(w * 3.2, (w2 or 0) * 1.05))
        if not len(idx): return
        e = np.clip(np.sin(np.pi * np.clip(tt, .001, .999)), 0, 1) ** taper if taper else 1.0
        if kind == 'line': f = np.exp(-(b / w) ** 2)
        elif kind == 'groove': f = np.exp(-(b / w) ** 2) - .55 * np.exp(-((b - 2.0 * w) / (.85 * w)) ** 2)      # the cloth swells up on both sides of the cut
        elif kind == 'fold': f = np.where(sg > 0, np.exp(-(b / (w * .45)) ** 2) - .5 * np.exp(-((b - w * 1.1) / (w * .5)) ** 2), np.exp(-(b / (w * 1.5)) ** 2))
        else: f = np.where(sg > 0, sstep(0, w, b) * (1 - sstep(w, w2 or w * 4, b)), 0) - .35 * np.where(sg <= 0, np.exp(-(b / w) ** 2), 0)
        s.D[idx] += amp * f * e * (vis if by is None else vis * by[idx])
    def band(s, cam, top, low, rise, edge=.007):
        """a flat strap between two lines drawn left to right in a photo's pixels, `rise` high with crisp edges"""
        px, vis, mm = s.seen(cam); T, L = (spline(np.array(q, float), 40) / mm for q in (top, low)); x, y = px.T
        a = np.minimum(y - np.interp(x, T[:, 0], T[:, 1]), np.interp(x, L[:, 0], L[:, 1]) - y); e = np.minimum(x - max(T[0, 0], L[0, 0]), min(T[-1, 0], L[-1, 0]) - x); a = np.where(e < -.02, -9, a); vis = vis * sstep(-.02, .12, e)
        s.D += rise * sstep(-edge, edge, a) * vis - .35 * rise * np.exp(-((a + edge * 1.6) / edge) ** 2) * vis
    def ladder(s, cam, pts, half, n, rise=.02, rib=.012):
        """a pleated ribbon end: raised along pts (photo pixels), `half` metres to each side, with n cross ridges"""
        idx, b, tt, sg, vis = s.trace(cam, pts, half * 1.4); w = 1 - sstep(half * .8, half * 1.05, b); u = tt * n; ends = sstep(0, .03, tt) * (1 - sstep(.97, 1, tt))
        s.D[idx] += vis * w * (rise + rib * (np.abs(np.sin(np.pi * u)) ** .7 * 2 - 1)) * np.maximum(ends, .0)
    def apply(s):
        s.P = s.P + s.N * s.D[:, None]; s.D[:] = 0; s.normals()
    def frame(s, name, uv, n):
        """a brush frame other than a photo: uv (N,2) in metres, n = how much each vertex faces it"""
        s.vis[name] = (uv, n, 1.0)
