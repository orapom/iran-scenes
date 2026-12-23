# Small vectorised 3-D noise for the generators of the Shapur cave (numpy only).
import numpy as np
def _h(i, j, k, s):
    n = (i.astype(np.int64) * 374761393 + j.astype(np.int64) * 668265263 + k.astype(np.int64) * 2147483647 + s * 1274126177) & 0xffffffff
    n = ((n ^ (n >> 13)) * 1274126177) & 0xffffffff; n = ((n ^ (n >> 16)) * 2246822519) & 0xffffffff
    return ((n ^ (n >> 15)) & 0xffffff) / 0xffffff
def vnoise(p, s=0):
    i = np.floor(p).astype(np.int64); f = p - i; f = f * f * f * (f * (f * 6 - 15) + 10); r = 0
    for a in (0, 1):
        for b in (0, 1):
            for c in (0, 1):
                w = (f[..., 0] if a else 1 - f[..., 0]) * (f[..., 1] if b else 1 - f[..., 1]) * (f[..., 2] if c else 1 - f[..., 2])
                r = r + w * _h(i[..., 0] + a, i[..., 1] + b, i[..., 2] + c, s)
    return r * 2 - 1
def fbm(p, o=4, s=0, g=.5):
    r = 0; a = 1; t = 0
    for k in range(o): r = r + a * vnoise(p * 2.03 ** k + 17.3 * k, s + k); t += a; a *= g
    return r / t
def ridge(p, o=4, s=0):
    r = 0; a = 1; t = 0
    for k in range(o): r = r + a * (1 - 2 * np.abs(vnoise(p * 2.03 ** k + 9.1 * k, s + k))); t += a; a *= .5
    return r / t
def worley(p, s=0):   # distance to the nearest and the second nearest point, and the nearest cell's own number
    i = np.floor(p).astype(np.int64); d1 = np.full(p.shape[:-1], 9.); d2 = d1.copy(); idn = np.zeros(p.shape[:-1])
    for a in (-1, 0, 1):
        for b in (-1, 0, 1):
            for c in (-1, 0, 1):
                q = i + np.array([a, b, c]); o = np.stack([_h(q[..., 0], q[..., 1], q[..., 2], s + k) for k in (0, 1, 2)], -1)
                d = np.linalg.norm(q + o - p, axis=-1); n = d < d1; d2 = np.where(n, d1, np.minimum(d2, d)); idn = np.where(n, o[..., 0], idn); d1 = np.where(n, d, d1)
    return d1, d2, idn
def smooth(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
