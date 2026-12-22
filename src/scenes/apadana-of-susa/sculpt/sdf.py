"""Small signed-distance sculpting kit (numpy only): shapes, smooth joins, a surface-nets mesher, vertex AO.
Used by the sculpt-*.py generators of this folder; the meshes they write are decimated in Blender (decimate.py) and
packed into compact JavaScript modules (pack.py). Units are metres, y up."""
import numpy as np

def length(*c): return np.sqrt(sum(x * x for x in c))
def ellipsoid(p, c, r, rot=None):
    x, y, z = local(p, c, rot); k0 = length(x / r[0], y / r[1], z / r[2]); k1 = length(x / r[0]**2, y / r[1]**2, z / r[2]**2)
    return k0 * (k0 - 1) / np.maximum(k1, 1e-9)
def local(p, c, rot=None):
    x, y, z = p[0] - c[0], p[1] - c[1], p[2] - c[2]
    if rot is not None:   # rot: (axis, radians), one or several, undone in turn
        for ax, a in ([rot] if isinstance(rot[0], str) else rot):
            s, k = np.sin(-a), np.cos(-a)
            if ax == 'z': x, y = x * k - y * s, x * s + y * k
            elif ax == 'x': y, z = y * k - z * s, y * s + z * k
            else: z, x = z * k - x * s, z * s + x * k
    return x, y, z
def cone(p, a, b, ra, rb):
    """round cone from a to b"""
    a, b = np.array(a, float), np.array(b, float); d = b - a; L2 = d @ d
    q = [p[i] - a[i] for i in range(3)]; t = np.clip(sum(q[i] * d[i] for i in range(3)) / L2, 0, 1)
    return length(*[q[i] - t * d[i] for i in range(3)]) - (ra + (rb - ra) * t)
def path(p, pts, k=0.02):
    d = None
    for (a, ra), (b, rb) in zip(pts[:-1], pts[1:]): e = cone(p, a, b, ra, rb); d = e if d is None else smin(d, e, k)
    return d
def box(p, c, h, r=0.0, rot=None):
    x, y, z = local(p, c, rot); q = [np.abs(x) - h[0] + r, np.abs(y) - h[1] + r, np.abs(z) - h[2] + r]
    return length(*[np.maximum(v, 0) for v in q]) + np.minimum(np.maximum(np.maximum(q[0], q[1]), q[2]), 0) - r
def cyl(p, c, r, h, ax='y', e=0.0):
    x, y, z = local(p, c); u, w = {'y': (length(x, z), y), 'x': (length(y, z), x), 'z': (length(x, y), z)}[ax]
    a, b = u - r + e, np.abs(w) - h + e; return np.minimum(np.maximum(a, b), 0) + length(np.maximum(a, 0), np.maximum(b, 0)) - e
def smin(a, b, k): h = np.maximum(k - np.abs(a - b), 0) / k; return np.minimum(a, b) - h * h * k * 0.25
def smax(a, b, k): return -smin(-a, -b, k)
def step(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)

def mesh(f, lo, hi, h, chunk=48):
    """surface nets of f over the box lo..hi at voxel h; returns verts, quads-as-triangles"""
    n = [int(np.ceil((hi[i] - lo[i]) / h)) + 1 for i in range(3)]
    ax = [lo[i] + h * np.arange(n[i]) for i in range(3)]; V = np.empty(n, np.float32)
    for i in range(0, n[0], chunk):
        g = np.meshgrid(ax[0][i:i + chunk], ax[1], ax[2], indexing='ij'); V[i:i + chunk] = f(g)
    s = V < 0; c = np.zeros([k - 1 for k in n], np.int8)
    for a in (0, 1):
        for b in (0, 1):
            for d in (0, 1): c += s[a:n[0] - 1 + a, b:n[1] - 1 + b, d:n[2] - 1 + d]
    I = np.argwhere((c > 0) & (c < 8)); idx = -np.ones(c.shape, np.int64); idx[tuple(I.T)] = np.arange(len(I))
    P = np.zeros((len(I), 3)); W = np.zeros(len(I)); C = [(a, b, d) for a in (0, 1) for b in (0, 1) for d in (0, 1)]
    for a in C:
        for k in range(3):
            if a[k]: continue
            b = list(a); b[k] = 1; va = V[tuple((I + a).T)]; vb = V[tuple((I + b).T)]; m = (va < 0) != (vb < 0)
            t = np.where(m, va / np.where(m, va - vb, 1), 0); q = I + np.array(a, float); q[:, k] += t; P[m] += q[m]; W[m] += 1
    P = lo + h * P / W[:, None]; T = []
    for k in range(3):
        u, v = (k + 1) % 3, (k + 2) % 3; sl = [slice(None)] * 3; sl[k] = slice(0, n[k] - 1); s2 = list(sl); s2[k] = slice(1, n[k])
        E = np.argwhere(s[tuple(sl)] != s[tuple(s2)]); E = E[(E[:, u] > 0) & (E[:, v] > 0) & (E[:, u] < n[u] - 1) & (E[:, v] < n[v] - 1)]
        inside = s[tuple(E.T)]; q = []
        for du, dv in ((-1, -1), (0, -1), (0, 0), (-1, 0)): e = E.copy(); e[:, u] += du; e[:, v] += dv; q.append(idx[tuple(e.T)])
        q = np.stack(q, 1); q[~inside] = q[~inside][:, ::-1]; T += [q[:, [0, 1, 2]], q[:, [0, 2, 3]]]
    return P.astype(np.float32), np.concatenate(T).astype(np.int32)

def normals(f, P, e=0.006):
    g = np.stack([f([P[:, 0] + e * (k == 0), P[:, 1] + e * (k == 1), P[:, 2] + e * (k == 2)]) - f([P[:, 0] - e * (k == 0), P[:, 1] - e * (k == 1), P[:, 2] - e * (k == 2)]) for k in range(3)], 1)
    return g / np.maximum(np.linalg.norm(g, axis=1, keepdims=True), 1e-9)
def ao(f, P, N, ds=(0.02, 0.05, 0.11, 0.22)):
    o = np.zeros(len(P))
    for i, d in enumerate(ds): q = P + N * d; o += np.clip((d - f([q[:, 0], q[:, 1], q[:, 2]])) / d, 0, 1) * (0.42, 0.28, 0.18, 0.12)[i]
    return np.clip(1 - 0.95 * o, 0.12, 1)
