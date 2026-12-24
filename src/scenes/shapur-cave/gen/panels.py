#!/usr/bin/env python3
"""The two written panels of the cave's west wall: letters/army.txt and letters/shapur.txt -> letters/panels.js (packed for src/lib/script's inscription()).
  python3 src/scenes/shapur-cave/gen/panels.py [proof.png]        needs numpy, scipy, shapely (and opencv for the proof)
The .txt files are the drawing, made by hand over the photos laid flat (places/bishapur/NOTES.md, "Inscriptions"): tenths of a millimetre on the panel's face, x from its left edge, y down.
  s x,y,b x,y,b ...   one movement of the chisel, b the cut's breadth there      d x,y,b   a dot: a pyramid cut in, standing on a corner      o x,y,r,b   a ring      f x,y   a flower of eight petals
The ruling and the frames stand in RULES below, measured on the same pictures."""
import math, pathlib, sys
import numpy as np
from scipy.interpolate import CubicSpline
from shapely.geometry import LineString, Point, Polygon
from shapely.ops import unary_union
HERE = pathlib.Path(__file__).resolve().parent.parent; sys.path.insert(0, str(HERE.parent.parent / 'lib/script/bake'))
import pack as K

SIZE = {'army': (13200, 21800), 'shapur': (13000, 16470)}
def army():
    X0, X1, k = 100 * 4.4, 2905 * 4.4, lambda y: (1.026 * y - 61.6) * 4.4; L = []
    R = [(70, 72), (677, 690), (1030, 1040), (1385, 1387), (1657, 1665), (1938, 1938), (2210, 2215), (2487, 2495), (2763, 2770), (3037, 3045), (3318, 3330), (3597, 3610), (3872, 3885), (4148, 4158), (4430, 4440)]
    for i, (a, b) in enumerate(R): L.append(([X0, k(a)], [X1, k(b)], 62 if i else 74))
    L += [([X0, k(70)], [X0, k(4430)], 74), ([X1, k(72)], [X1, k(4440)], 74)]
    for x in (1218, 1912): L.append(([(x - 60) * 4.4, k(1385)], [(x - 60) * 4.4, k(1660)], 62))
    l, r, b = 712 * 4.4, 2288 * 4.4, k(4712); L += [([l, k(4432)], [l, b], 70), ([r, k(4438)], [r, b], 70), ([l, b], [r, b], 70)]
    l, r, t, b = 1553 * 4.4, 1836 * 4.4, k(1668), k(1936); L += [([l, t], [l, b], 26), ([r, t], [r, b], 26)]        # a square let in, line 5
    return L
def shapur():
    q = 13000 / 3000; X0, X1 = 60 * q, 2940 * q; L = [([X0, 40 * q], [X1, 40 * q], 44), ([X0, 40 * q], [X0, 3741 * q], 44), ([X1, 40 * q], [X1, 3741 * q], 44)]
    for y in (574, 832, 1095, 1356, 1619, 1886, 2153, 2415, 2681, 2946, 3211, 3478): L.append(([X0, y * q], [X1, y * q], 44))
    L += [([500 * q, 1095 * q], [500 * q, 1356 * q], 44), ([2440 * q, 1095 * q], [2440 * q, 1356 * q], 44)]
    return L

def line(P, j):
    P = np.array(P, float); d = np.hypot(*np.diff(P[:, :2], axis=0).T); P = P[np.r_[True, d > 1e-6]]
    if len(P) < 2: return Point(*P[0, :2]).buffer(P[0, 2] / 2)
    t = np.r_[0, np.cumsum(np.sqrt(np.hypot(*np.diff(P[:, :2], axis=0).T)))]; L = np.hypot(*np.diff(P[:, :2], axis=0).T).sum(); n = max(5, int(L / 14)); z = np.linspace(0, t[-1], n)
    Q = CubicSpline(t, P[:, :2], bc_type='natural')(z) if len(P) > 2 else P[0, :2] + (P[-1, :2] - P[0, :2]) * (z / t[-1])[:, None]; r = np.interp(z, t, P[:, 2]) / 2
    e = np.minimum(np.linspace(0, L, n), np.linspace(L, 0, n)); r = np.maximum(5, r * np.minimum(1, .45 + e / np.maximum(r, 1) * .4))        # it runs out thin where the chisel goes in and out
    B = [Point(*q).buffer(a, 6) for q, a in zip(Q, r)]; return unary_union([a.union(b).convex_hull for a, b in zip(B, B[1:])])
def shape(l, j):
    v = l.split(); P = [[float(x) for x in q.split(',')] for q in v[1:]]
    if v[0] == 's': return line(P, j)
    if v[0] == 'd':
        x, y, b = P[0]; r = b / 2; a = .06 * math.sin(j * 7.1); w = 1 + .06 * math.sin(j * 3.3); return Polygon([(x + r * w * math.sin(a + i * math.pi / 2), y - r / w * math.cos(a + i * math.pi / 2)) for i in range(4)])
    if v[0] == 'o': x, y, r, b = P[0]; return Point(x, y).buffer(r + b / 2).difference(Point(x, y).buffer(r - b / 2))
    x, y = P[0][:2]; c = Point(x, y).buffer(95).difference(Point(x, y).buffer(66)); return unary_union([c] + [Polygon([(x + 100 * math.sin(a - .27), y - 100 * math.cos(a - .27)), (x + 205 * math.sin(a), y - 205 * math.cos(a)), (x + 100 * math.sin(a + .27), y - 100 * math.cos(a + .27))]) for a in np.arange(8) * math.pi / 4 + .2])

T = {}
for id, rules in (('army', army()), ('shapur', shapur())):
    W, H = SIZE[id]; S = [shape(l, j) for j, l in enumerate((HERE / f'letters/{id}.txt').read_text().split('\n')) if l and l[0] in 'sdof']
    S += [LineString([a, b]).buffer(w / 2, cap_style=3) for a, b, w in rules]; from shapely.affinity import scale
    G = scale(unary_union(S), .5, .5, origin=(0, 0)).simplify(.4); R = K.pack(G, .9, 2); R.sort(key=lambda p: (round(p[0][0][0][1] / 700), p[0][0][0][0]))
    T[id] = dict(w=W / 1e4, h=H / 1e4, u=[W, H], pens=['ink'], recs=[(0, p, 0, 0) for p in R], share=False); print(id, len(S), 'cuts,', len(R), 'pieces')
out = HERE / 'letters/panels.js'; K.save(out, K.write(T)); K.proof(out, T); print(out.stat().st_size, 'bytes')
