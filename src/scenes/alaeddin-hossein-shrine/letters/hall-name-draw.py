"""The great hall's name, drawn after the photos dh-hall-end and dh-hall-end-whole (never committed): hall-name-notes.txt holds every letter's outline, read off by eye on a grid over the two photos laid flat on each other.
Here each outline becomes one calm curve between its corners, and a run of joined letters is parted where its letters meet, so that each stroke bears its letter's name.
  python3 hall-name-draw.py      from the repo's root, -> hall-name.draw"""
import sys, numpy as np
from scipy.interpolate import CubicSpline
from shapely.geometry import Polygon, box
D = 'src/scenes/alaeddin-hossein-shrine/letters/'
def ring(t, step=5):
    P = [(*map(float, q.strip('!').split(',')), q.endswith('!')) for q in t.split()]; k = [i for i, p in enumerate(P) if p[2]]
    if k: P = P[k[0]:] + P[:k[0]]
    P.append(P[0]); k = [i for i, p in enumerate(P) if p[2]] or [0]; k = sorted({0, *k, len(P) - 1}); o = []; xy = np.array([p[:2] for p in P])
    for a, b in zip(k, k[1:]):
        q = xy[a:b + 1]; t = np.r_[0, np.cumsum(np.sqrt(np.hypot(*np.diff(q, axis=0).T)))]; n = max(2, int(np.hypot(*np.diff(q, axis=0).T).sum() / step)); u = np.linspace(0, t[-1], n + 1)[:-1]
        o.append(q[:1] if len(q) == 2 else CubicSpline(t, q, bc_type='periodic' if not any(p[2] for p in P) else 'natural')(u))
    return np.vstack(o)
def shape(t): r = [Polygon(ring(q)).buffer(0) for q in t.split('/')]; g = r[0]; [g := g.difference(h) for h in r[1:]]; return g
out = lambda g: ' / '.join(' '.join(f'{x:.1f},{y:.1f}' for x, y in list(r.coords)[:-1]) for r in [g.exterior, *g.interiors])
big = lambda g: max(getattr(g, 'geoms', [g]), key=lambda q: q.area)
RUN = {}; O = ["# hall-name: the great hall's name, Shiraz, shrine of Sayyid Ala al-Din Husayn; drawn after two photos (hall-name-notes.txt, hall-name-draw.py). Units: thousandths of the gold frame's height; x from its left edge, 5600 in all"]
for l in open(D + 'hall-name-notes.txt', encoding='utf-8'):
    l = l.strip()
    if not l or l[0] == '#': continue
    if l[0] == '=': O.append(l); continue
    n, *p = [q.strip() for q in l.split('|')]
    if n.startswith('run'): RUN[n.split()[1]] = shape(p[0])
    elif n.startswith('slice'):
        for s in p: a, x0, x1 = s.split(); O.append(f'{a} | {out(big(RUN[n.split()[1]].intersection(box(float(x0) - 1, -99, float(x1) + 1, 1099))))} | cut')
    elif n.startswith('dot'): O += [f"dot | {' '.join(q.split())} | cut" for q in p[0].split('/')]
    else: O.append(f'{n} | {out(big(shape(p[0])))} | cut')
open(D + 'hall-name.draw', 'w', encoding='utf-8').write('\n'.join(O) + '\n')
