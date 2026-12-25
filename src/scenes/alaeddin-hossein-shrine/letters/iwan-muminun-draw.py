"""The white medallion over a side iwan's door: iwan-muminun-notes.txt -> iwan-muminun.draw, finished outlines (cut) in a box of 1100 x 1000, and prints the rim for inscription()'s `outline`.
  python3 iwan-muminun-draw.py      from the repo's root"""
import math, sys
import numpy as np
sys.path.insert(0, 'src/lib/script/bake')
import draw
from scipy.interpolate import splev, splprep
from shapely import affinity
from shapely.geometry import LinearRing, Point, Polygon
from shapely.ops import unary_union
D = 'src/scenes/alaeddin-hossein-shrine/letters/iwan-muminun'
C, S, T, K = (640, 652), .95, math.radians(-5), 1.3          # middle of the medallion in the notes; units a point; the last turn; how much larger the pen works
def at(x, y): x, y = x - C[0], y - C[1]; return (x * math.cos(T) - y * math.sin(T)) * S + 550, (x * math.sin(T) + y * math.cos(T)) * S + 500
CUSP = [((690, 143), (690, 143), 10), ((845, 247), (505, 215), 34), ((1010, 375), (320, 280), 40), ((1145, 555), (185, 440), 66), ((1130, 815), (128, 715), 46), ((1000, 1002), (232, 902), 36), ((790, 1080), (410, 1025), 12), ((575, 1160), (575, 1160), 0)]      # corners of the rim right and left, how far the lobe after each swells
def rim():                                   # both halves are one: the mean of right and left
    P = [((at(*r)[0] - at(*l)[0]) / 2, (at(*r)[1] + at(*l)[1]) / 2, b * S) for r, l, b in CUSP]; out = []
    for (x0, y0, b), (x1, y1, _) in zip(P, P[1:]):
        nx, ny = (y1 - y0), -(x1 - x0); n = math.hypot(nx, ny)
        out += [(x0 + (x1 - x0) * t + nx / n * b * math.sin(math.pi * t) ** .8, y0 + (y1 - y0) * t + ny / n * b * math.sin(math.pi * t) ** .8) for t in np.linspace(0, 1, 17)[:-1]]
    out.append(P[-1][:2]); return [(550 + x, y) for x, y in out] + [(550 - x, y) for x, y in out[-2:0:-1]]
def loop(P): t, _ = splprep(np.array([q[:2] for q in P[:-1]] + [P[0][:2]]).T, s=len(P) * 2, per=1); return LinearRing(np.c_[tuple(splev(np.linspace(0, 1, 49)[:-1], t))]).buffer(np.mean([q[2] for q in P]) / 2)
def rings(g): return ' / '.join(' '.join(f'{x:.1f},{y:.1f}' for x, y in list(r.coords)[:-1]) for r in [g.exterior, *g.interiors])
def main():
    words, eyes = [], []
    for ln in open(D + '-notes.txt', encoding='utf-8'):
        ln = ln.strip()
        if not ln or ln[0] == '#': continue
        if ln[0] == '=': words.append((ln, [])); continue
        p = [q.strip() for q in ln.split('|')]
        if p[0] == 'eye': x, y, a, b, r = map(float, p[1].split(',')); eyes.append(affinity.rotate(affinity.scale(Point(at(x, y)).buffer(1, 24), a * S, b * S), r - 5)); continue
        words[-1][1].append(dict(name=p[0], opt=set(p[2].split()) if len(p) > 2 else set(), parts=[[[*(v * K for v in at(*q[:2])), *(b * S * K for b in q[2:])] for q in (list(map(float, z.split(','))) for z in s.split())] for s in p[1].split('/')]))
    area = lambda s: unary_union([Polygon([q[:2] for q in draw.curve([[*q[:2]] for q in p + p[:1]], 3.0)]).buffer(0) for p in s['parts']]); down = lambda g: affinity.scale(g, 1 / K, 1 / K, origin=(0, 0))
    form = lambda s: area(s) if 'area' in s['opt'] else draw.shape(s); big = lambda s: not draw.small(s['name']) and not draw.ISDOT(s['name']) and 'pen=gold' not in s['opt']
    for _, W in words:
        for s in W: s['word'] = W
    U = down(unary_union([form(s) for _, W in words for s in W if big(s)])).buffer(3, 12).buffer(-4.6, 12).buffer(1.6, 12); U = unary_union([Polygon(g.exterior, [r for r in g.interiors if Polygon(r).area > 60]) for g in getattr(U, 'geoms', [U])]).difference(unary_union(eyes))
    out = ['# iwan-muminun: «الصلوة نور المؤمن», white medallion over a side iwan\'s door, Shiraz; drawn after a near photo and a film (iwan-muminun-notes.txt, iwan-muminun-draw.py). Units: thousandths of the box\'s height']
    for w, W in words:
        out.append(w)
        for s in W:
            if draw.ISDOT(s['name']): out.append(f"{s['name']} | " + ' '.join(f'{q[0] / K:.1f},{q[1] / K:.1f},{q[2] / K:.1f}' for p in s['parts'] for q in p)); continue
            if big(s): g = U.intersection(down(form(s)).buffer(3.5))
            elif 'area' in s['opt']: g = down(area(s))
            else:
                R = [q for q in s['parts'] if len(q) > 4 and math.dist(q[0][:2], q[-1][:2]) < 14 * K]; g = down(unary_union([loop(q) for q in R] + ([draw.shape({**s, 'parts': [q for q in s['parts'] if q not in R]})] if len(R) < len(s['parts']) else [])))
            for j, q in enumerate(sorted((q for q in getattr(g, 'geoms', [g]) if q.area > 20), key=lambda q: -q.area)): out.append((s['name'] if j == 0 or not big(s) else s['name'].split('(')[0].rstrip('~') + '~') + ' | ' + rings(q.simplify(.15)) + ' | cut' + (' pen=gold' if 'pen=gold' in s['opt'] else ''))
    out.append('= said …')
    for e in eyes: out.append('fill(eye) | ' + rings(e.buffer(3)) + ' | cut pen=gold')
    R = Polygon(rim()); out.append('fill(rim) | ' + rings(R.difference(R.buffer(-17, join_style=2)).simplify(.2)) + ' | cut pen=rim')
    open(D + '.draw', 'w', encoding='utf-8').write('\n'.join(out) + '\n')
    print('outline', [[round(x / 1100, 4), round(1 - y / 1000, 4)] for x, y in R.buffer(19, join_style=2).simplify(1).exterior.coords[:-1]])
main()
