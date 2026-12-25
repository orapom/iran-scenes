# The body as measured: a field of distances to the stone (survey.npz: 1 cm steps for the body, 6 mm for the head, no picture in it), worked out from
# 16 photos with solved cameras by comparing them patch by patch over the older volumes (figure.py, head.py), which fill in what no photo shows: most of
# the back. How it was done and how good it is: places/shapur-cave/NOTES.md "The statue measured".
import numpy as np, os
import figure
from sdfkit import Vol, HERE, sstep
BAND = .025
def fine(f, lo, c, X):
    """trilinear reading of a grid along three axes of new points (all combinations)"""
    f = f.astype(np.float32)
    for ax in range(3):
        u = np.clip((X[ax] - lo[ax]) / c, 0, f.shape[ax] - 1.001); i = u.astype(int); t = (u - i).astype(np.float32).reshape([-1 if k == ax else 1 for k in range(3)])
        a, b = np.take(f, i, ax), np.take(f, i + 1, ax); a += (b - a) * t; f = a
    return f
def forearm(v):
    """the right forearm, whose middle the sweep lost: thick from the turned-up elbow to the waist, its top just under the coat's seam (st-hk1, st-hk3, st-hk6, st-2015)"""
    figure.cut(v, (-.93, 3.935, -.17), (-.75, .60, .1), .34, .03, 7, 21); figure.cut(v, (-.92, 3.985, -.20), (-.1, .98, -.1), .30, .03, 7, 23)
    v.tube([(-.94, 3.875, -.20, .142, .140), (-.885, 3.785, -.13, .150, .148), (-.80, 3.70, -.04, .160, .160), (-.70, 3.655, .07, .172, .165), (-.58, 3.64, .17, .180, .16), (-.47, 3.62, .25, .165, .13), (-.38, 3.59, .30, .12, .09)], .025, side=(0, 1, 0))
    v.tube([(-.58, 3.54, .235, .075, .09), (-.45, 3.475, .335, .055, .055), (-.36, 3.43, .375, .035, .035)], .02, side=(0, 1, 0))      # what is left of the hand's edge
def hip(v):
    """his right hip runs further back than the sweeps gave: its outline against the dark in st-hk3 and st-2015"""
    v.tube([(-.42, 3.88, -.10, .13), (-.48, 3.70, -.13, .15), (-.52, 3.45, -.13, .155), (-.585, 3.15, -.09, .155), (-.62, 2.98, -.06, .14)], .05)
def thigh(v):
    """the grey block of his left thigh: a round drum, where the sweep left a pit on its dark inner side (st-hk1)"""
    v.tube([(.335, 2.60, .115, .215, .205), (.335, 2.45, .095, .205, .185), (.33, 2.33, .085, .19, .165)], .03, side=(1, 0, 0), p=2.4)
def strays(v):
    """crumbs the sweep made that no photo shows: over the left wing of the crown and on the right hair"""
    for c, r in (((.505, 6.70, .15), (.09, .10, .14)), ((-.725, 5.955, .36), (.055, .06, .09)), ((-.455, 6.215, .27), (.04, .035, .06))): v.ell(c, r, .008, 'cut')
def load(cell):
    z = np.load(os.path.join(HERE, 'survey.npz')); q = float(z['step']); v = Vol((-1.70, -.06, -.80), (1.62, 7.0, .92), cell, BAND)
    X = [v.lo[i] + cell * np.arange(v.n[i]) for i in range(3)]
    def part(nm, ys):
        f, lo, c = z[nm], z[nm + '_lo'], float(z[nm + '_cell']); k = [np.nonzero((X[i] >= lo[i]) & (X[i] <= lo[i] + c * (f.shape[i] - 1)) & ((X[1] >= ys[0]) & (X[1] <= ys[1]) if i == 1 else True))[0] for i in range(3)]
        g = np.full((len(X[0]), len(k[1]), len(X[2])), BAND, np.float32); g[k[0][0]:k[0][-1] + 1, :, k[2][0]:k[2][-1] + 1] = fine(f, lo, c, [X[i][k[i]] for i in range(3)]) * q; return k[1], g
    ky, a = part('body', (-1, 5.38)); v.f[:, ky] = a; ky, b = part('head', (5.12, 9)); w = sstep(5.14, 5.34, X[1][ky])[None, :, None].astype(np.float32); v.f[:, ky] = v.f[:, ky] * (1 - w) + b * w
    # seen by too few photos to come out whole: the thick forearm across the hip, the belt's knot with its loop, the thickness of the crown's side walls

    hip(v); forearm(v); thigh(v); strays(v)
    v.ell((.525, 3.345, .388), (.040, .036, .036), .015); v.tube([(.555, 3.35, .388, .024, .026), (.60, 3.338, .372, .034, .030), (.65, 3.325, .350, .040, .032)], .012, side=(0, 1, 0), p=2.6)      # the belt's knot and its short blunt loop
    i = np.nonzero(X[1] > 6.36)[0]; g = v.f[:, i]; t = (.014 * sstep(6.36, 6.44, X[1][i])[None, :, None] * sstep(.36, .44, np.abs(X[0]))[:, None, None]).astype(np.float32); v.f[:, i] = np.where(np.abs(g) < BAND * .999, np.maximum(g - t, -BAND), g); return v
