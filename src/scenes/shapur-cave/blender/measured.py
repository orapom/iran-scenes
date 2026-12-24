# The body as measured: a field of distances to the stone (survey.npz: 1 cm steps for the body, 6 mm for the head, no picture in it), worked out from
# 16 photos with solved cameras by comparing them patch by patch over the older volumes (figure.py, head.py), which fill in what no photo shows: most of
# the back. How it was done and how good it is: places/shapur-cave/NOTES.md "The statue measured".
import numpy as np, os
from sdfkit import Vol, HERE, sstep
BAND = .025
def fine(f, lo, c, X):
    """trilinear reading of a grid along three axes of new points (all combinations)"""
    f = f.astype(np.float32)
    for ax in range(3):
        u = np.clip((X[ax] - lo[ax]) / c, 0, f.shape[ax] - 1.001); i = u.astype(int); t = (u - i).astype(np.float32).reshape([-1 if k == ax else 1 for k in range(3)])
        a, b = np.take(f, i, ax), np.take(f, i + 1, ax); a += (b - a) * t; f = a
    return f
def load(cell):
    z = np.load(os.path.join(HERE, 'survey.npz')); q = float(z['step']); v = Vol((-1.70, -.06, -.80), (1.62, 7.0, .92), cell, BAND)
    X = [v.lo[i] + cell * np.arange(v.n[i]) for i in range(3)]
    def part(nm, ys):
        f, lo, c = z[nm], z[nm + '_lo'], float(z[nm + '_cell']); k = [np.nonzero((X[i] >= lo[i]) & (X[i] <= lo[i] + c * (f.shape[i] - 1)) & ((X[1] >= ys[0]) & (X[1] <= ys[1]) if i == 1 else True))[0] for i in range(3)]
        g = np.full((len(X[0]), len(k[1]), len(X[2])), BAND, np.float32); g[k[0][0]:k[0][-1] + 1, :, k[2][0]:k[2][-1] + 1] = fine(f, lo, c, [X[i][k[i]] for i in range(3)]) * q; return k[1], g
    ky, a = part('body', (-1, 5.38)); v.f[:, ky] = a; ky, b = part('head', (5.12, 9)); w = sstep(5.14, 5.34, X[1][ky])[None, :, None].astype(np.float32); v.f[:, ky] = v.f[:, ky] * (1 - w) + b * w
    # seen by too few photos to come out whole: the thick forearm across the hip, the belt's knot with its loop, the thickness of the crown's side walls
    import figure
    figure.forearm(v, 'today', cuffs=False); figure.cut(v, (-.965, 3.955, -.15), (-.62, .75, -.2), .3, .05, 6, 21); v.ell((.525, 3.345, .405), (.045, .042, .045), .015); v.tube([(.55, 3.35, .400, .022, .03), (.63, 3.35, .370, .036, .04), (.70, 3.335, .330, .034, .04), (.735, 3.325, .305, .02)], .012, side=(0, 1, 0)); v.tube([(.51, 3.36, .405, .02), (.47, 3.40, .415, .026), (.45, 3.42, .41, .014)], .012)
    i = np.nonzero(X[1] > 6.36)[0]; g = v.f[:, i]; t = (.014 * sstep(6.36, 6.44, X[1][i])[None, :, None] * sstep(.36, .44, np.abs(X[0]))[:, None, None]).astype(np.float32); v.f[:, i] = np.where(np.abs(g) < BAND * .999, np.maximum(g - t, -BAND), g); return v
