# The fine relief of the stone: folds, lids, curls, belts, breaks, as survey/9-relief.py reads them out of the tones of six full-size photos
# (relief.npz: heights only, in steps of .3 mm, one for every vertex of the measured mesh at CELL; no picture in it).
# Made anew whenever measured.py changes: survey/README.md, step 9.
import numpy as np, os
from sdfkit import Skin, HERE, sstep
CELL = .0035; STEP = .0003
def read():
    z = np.load(os.path.join(HERE, 'relief.npz')); return z['d'].astype(np.float32) * STEP, z['sure'].astype(np.float32) / 255
def smoothed(s, r, it0=None):
    it = max(1, int(round((r / CELL) ** 2 * 2))); s.relax(.5, it)
def today(s):
    """lay the relief on the measured mesh; keeps in s.sure how well each place is known"""
    d, sure = read(); assert len(d) == len(s.P), f'relief.npz is for another mesh ({len(d)} against {len(s.P)}): run survey/9-relief.py again'
    import sculpt; c = sculpt.conc(s.P) * (1 - sculpt.plaster(s.P)); d = d * (1 - .75 * c); s.relax(.5 * c, 40)      # the concrete is a smooth cast: seen aslant, its stains had come out as lumps along both edges
    P = s.P.copy(); smoothed(s, .013); N = s.N.copy(); s.P = P; s.normals(); smoothed(s, .007); s.base = s.P.copy(); s.sure = sure; s.P = s.P + N * (d * (1.20 + .25 * sstep(5.45, 5.25, P[:, 1])))[:, None]; s.normals()
class Grid:
    """the relief by place, for another mesh over the same stone (the statue made whole): cells of 4 mm, each the mean of what lies in it"""
    def __init__(g, base, d, sure, q=.004):
        g.q = q; g.lo = base.min(0) - 3 * q; g.n = np.ceil((base.max(0) + 3 * q - g.lo) / q).astype(np.int64); k = g.key(base); u, i = np.unique(k, return_inverse=True); c = np.bincount(i)
        g.u, g.d, g.s = u, np.bincount(i, d) / c, np.bincount(i, sure) / c; g.p = np.stack([np.bincount(i, base[:, j]) / c for j in range(3)], 1)
    def key(g, P): i = np.clip(np.floor((P - g.lo) / g.q).astype(np.int64), 0, g.n - 1); return (i[:, 0] * g.n[1] + i[:, 1]) * g.n[2] + i[:, 2]
    def at(g, P, reach=.010):
        """height and sureness at any points: the cells round each, by nearness; 0 where the old stone is not there"""
        W = np.zeros(len(P)); D = np.zeros(len(P)); S = np.zeros(len(P)); near = np.full(len(P), 9.0)
        for a in range(-2, 3):
            for b in range(-2, 3):
                for c in range(-2, 3):
                    k = g.key(P + np.array([a, b, c]) * g.q); j = np.minimum(np.searchsorted(g.u, k), len(g.u) - 1); ok = g.u[j] == k; r = np.linalg.norm(g.p[j] - P, axis=1); near = np.where(ok, np.minimum(near, r), near); w = ok * np.exp(-(r / .0035) ** 2); W += w; D += w * g.d[j]; S += w * g.s[j]
        W = np.maximum(W, 1e-9); return D / W, S / W * (1 - sstep(reach * .5, reach, near))
