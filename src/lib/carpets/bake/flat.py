#!/usr/bin/env python3
"""Lay a carpet (or a tile panel, a painted ceiling: anything symmetrical) flat from ONE slanting photo in which it is partly hidden or cut off.
Two corners must be seen; the other two are found from the pattern's own symmetry and from points known to lie on an edge.
  flat.py photo.jpg out.png --size 3,4 --px 500 --corners "488,92 1300,70 2030,542 545,640" [--know TL,BL]
      --across "858,240 1225,285"  --along "978,185 1118,345; 957,160 1150,385"  --edge "top 900,80; right 1450,175; bottom 1200,597"
      [--view 0,0.5,0.5,1]  [--save H.npy]
size: metres across, along. corners: upper left, upper right, lower right, lower left, as the carpet lies; those not in --know (default TL,BL) are only a first guess.
across / along: pairs of points that mirror each other over the middle line, left and right / upper and lower. edge: points on an edge that is seen where its corner is not.
view: the part to draw, in shares of the whole (may go past 0 and 1: the next carpet lies in the same plane). Prints how far each hint is off; more than 0.02 is a wrong hint.
Then check the size: a border must be equally broad on facing sides. For looking and measuring only: what it writes never goes into the repo. Needs opencv, numpy, scipy."""
import argparse, sys
import cv2, numpy as np
from scipy.optimize import least_squares
a = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
for k in ('photo', 'out'): a.add_argument(k)
for k, d in (('size', '3,4'), ('px', '500'), ('corners', None), ('know', 'TL,BL'), ('across', ''), ('along', ''), ('edge', ''), ('view', '0,0,1,1'), ('save', '')): a.add_argument('--' + k, default=d, required=d is None)
o = a.parse_args(); P = lambda s: [tuple(map(float, q.split(','))) for q in s.split()]; W, L = map(float, o.size.split(',')); names = ['TL', 'TR', 'BR', 'BL']; C = P(o.corners); free = [i for i, n in enumerate(names) if n not in o.know.split(',')]
unit = np.float32([[0, 0], [1, 0], [1, 1], [0, 1]]); pairs = lambda s: [P(q) for q in s.split(';') if q.strip()]; side = {'left': (0, 0), 'right': (0, 1), 'top': (1, 0), 'bottom': (1, 1)}; edges = [(side[q.split()[0]], P(q.split()[1])[0]) for q in o.edge.split(';') if q.strip()]
def H(v):
    c = list(C)
    for j, i in enumerate(free): c[i] = (v[2 * j], v[2 * j + 1])
    return cv2.getPerspectiveTransform(np.float32(c), unit)
def at(h, p): q = h @ np.array([*p, 1.]); return q[:2] / q[2]
def off(v):
    h, r = H(v), []
    for k, S in ((0, pairs(o.across)), (1, pairs(o.along))):
        for p, q in S: A, B = at(h, p), at(h, q); r += [A[k] + B[k] - 1, A[1 - k] - B[1 - k]]
    for (k, w), p in edges: r.append(2 * (at(h, p)[k] - w))
    return np.array(r) * 10
v = np.array([x for i in free for x in C[i]], float)
if free:
    if len(off(v)) < len(v): sys.exit(f'{len(v)} unknowns but only {len(off(v))} hints: give more pairs or edge points')
    v = least_squares(off, v, diff_step=1e-3).x
    for j, i in enumerate(free): print(f'{names[i]}: {v[2 * j]:.0f},{v[2 * j + 1]:.0f}')
    print('hints off by', np.round(off(v) / 10, 3))
h = H(v); u0, v0, u1, v1 = map(float, o.view.split(',')); n = float(o.px)
if o.save: np.save(o.save, h)
M = np.array([[n * W, 0, -u0 * n * W], [0, n * L, -v0 * n * L], [0, 0, 1.]]) @ h; size = (round((u1 - u0) * W * n), round((v1 - v0) * L * n)); cv2.imwrite(o.out, cv2.warpPerspective(cv2.imread(o.photo), M, size, flags=cv2.INTER_CUBIC)); print(o.out, *size)
