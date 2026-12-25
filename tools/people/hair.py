# Hair and beard as strands: narrow ribbons grown from the skin, combed by a direction field, lying over one another.
import numpy as np, math
from sdfkit import sstep, fbm, vnoise
def sample(P, F, w, n, seed=1):
    R = np.random.default_rng(seed); a, b, c = P[F[:, 0]], P[F[:, 1]], P[F[:, 2]]; A = np.linalg.norm(np.cross(b - a, c - a), axis=1) * w[F].mean(1); p = np.cumsum(A); i = np.searchsorted(p, R.random(n) * p[-1]).clip(0, len(F) - 1); u, v = R.random(n), R.random(n); k = u + v > 1; u[k], v[k] = 1 - u[k], 1 - v[k]
    return F[i], np.stack([1 - u - v, u, v], 1), R
def onskull(q, rise, c=np.array([0, 32., -88]), r=np.array([75, 85, 95.]), off=None):
    d = q - c; k = np.linalg.norm(d / r, axis=1); s = c + d / k[:, None]; u = d / np.linalg.norm(d, axis=1)[:, None]; return s + u * (rise + (0 if off is None else off))[:, None]
def grow(name, mm, N, F, w, n, dirf, length, lift, width, seg=5, seed=1, clump=.35, curl=0., col=(.012, .008, .006), colvar=.5, ground=None):
    """strands in the head's millimetres. dirf(X, N) -> combing direction; length(X), lift(X) in mm; returns a ribbon part (still in mm)"""
    f, b, R = sample(mm, F, w, n, seed); X = (mm[f] * b[:, :, None]).sum(1); M = (N[f] * b[:, :, None]).sum(1); M /= np.linalg.norm(M, axis=1)[:, None]; D = dirf(X, M); D = D + fbm(X / 9, 2, seed) [:, None] * np.cross(M, D) * clump + R.normal(0, .10, X.shape); D -= M * (D * M).sum(1)[:, None]; D /= np.linalg.norm(D, axis=1)[:, None]
    L = length(X) * R.uniform(.72, 1.08, n); H = lift(X) * R.uniform(.35, 1.0, n); C = [X - M * .6]; S = np.cross(M, D); t = np.linspace(0, 1, seg + 1); c = R.uniform(-1, 1, n) * curl; p = X.copy(); 
    for i in range(1, seg + 1):
        s = t[i]; rise = H * np.sin(np.minimum(s * 1.35, 1) * math.pi / 2); fwd = L * s; q = X + D * fwd[:, None] + M * rise[:, None] + S * (np.sin(s * 5 + c * 3) * c * L * .25)[:, None]
        if ground is not None:
            g0 = off0 if i > 1 else None
            if i == 1: d0 = X - np.array([0, 32., -88]); k0 = np.linalg.norm(d0 / np.array([75, 85, 95.]), axis=1); off0 = np.linalg.norm(d0, axis=1) * (1 - 1 / k0)
            q = ground(q, rise, off=off0)
        C.append(q)
    C = np.stack(C, 1); m = seg + 1; Tn = np.gradient(C, axis=1); Tn /= np.maximum(np.linalg.norm(Tn, axis=2), 1e-9)[..., None]; W = width * (1 - .75 * t ** 2)[None, :, None] * R.uniform(.75, 1.2, n)[:, None, None]
    V = np.stack([C, C], 2); side = np.array([-1., 1.]); V = V.reshape(n, m * 2, 3); T2 = np.repeat(Tn, 2, 1); a = np.arange(seg) * 2; q = np.concatenate([np.stack([a, a + 1, a + 2], 1), np.stack([a + 1, a + 3, a + 2], 1)]); I = (np.arange(n)[:, None, None] * m * 2 + q[None]).reshape(-1, 3)
    shade = (1 + colvar * (R.random(n) - .5))[:, None] * np.array(col)[None]; root = np.repeat(t, 2)[None, :].repeat(n, 0); ws = np.repeat(W[:, :, 0], 2, 1) * np.tile(side, m)[None]
    return dict(mmP=V.reshape(-1, 3), mmT=T2.reshape(-1, 3), mmN=np.repeat(M, m * 2, 0), F=I, C=np.c_[np.repeat(shade, m * 2, 0), np.full(n * m * 2, .4)], U=np.stack([ws.ravel(), root.ravel(), np.repeat(R.random(n), m * 2), np.zeros(n * m * 2)], 1), name=name, root=np.repeat(f[:, 0], m * 2))
