"""Sura 112 round its star: iwan-ikhlas-notes.txt -> iwan-ikhlas.draw, the finished outlines (cut) in thousandths of the navy disc's diameter, middle 500, 500; our own pen, laid down three times as large and made small again.
  python3 iwan-ikhlas-draw.py                 from the repo's root
The flat picture and how it was laid: the notes."""
import math, sys
import numpy as np
sys.path.insert(0, 'src/lib/script/bake')
import draw
from shapely import affinity
from shapely.geometry import LinearRing, Point, Polygon
from shapely.ops import unary_union
D = 'src/scenes/alaeddin-hossein-shrine/letters/iwan-ikhlas'
DISC, K, OFF = 1131.0, 2.7, (4, 3)          # the disc in the notes' units; how much larger the pen works; the star's middle on the picture lies this much off 600, 600
UP = {'R': [(700, 602, 11), (674, 632, 13), (673, 700, 14), (673, 800, 14)], 'L': [(500, 602, 11), (526, 632, 13), (527, 700, 14), (527, 800, 14)]}
def back(phi, x, y, seen=True):              # a point of a turned part -> the disc, thousandths
    t = math.radians(phi - 90); x, y = x - 600, y - 600; o = OFF if seen else (0, 0)
    X, Y = x * math.cos(t) - y * math.sin(t), x * math.sin(t) + y * math.cos(t); return (X + o[0]) / DISC * 1000 + 500, (Y + o[1]) / DISC * 1000 + 500
def loop(P):
    from scipy.interpolate import splev, splprep
    t, _ = splprep(np.array([q[:2] for q in P[:-1]] + [P[0][:2]]).T, s=len(P) * 4, per=1); return LinearRing(np.c_[tuple(splev(np.linspace(0, 1, 49)[:-1], t))]).buffer(np.mean([q[2] for q in P]) / 2)
def rnd(g): return [[f'{x:.1f},{y:.1f}' for x, y in list(r.coords)[:-1]] for r in [g.exterior, *g.interiors]]
def main():
    phi, words, eyes = 0, [], []
    for ln in open(D + '-notes.txt', encoding='utf-8'):
        ln = ln.strip()
        if not ln or ln[0] == '#': continue
        if ln[0] == '@': phi = float(ln[1:]); seen = phi not in (45, 90, 135); continue
        if ln[0] == '=': words.append((ln, [])); continue
        p = [q.strip() for q in ln.split('|')]; n, _, up = p[0].partition(' up:'); opt = set(p[2].split()) if len(p) > 2 else set()
        if 'skip' in opt: continue
        if n == 'eye':
            x, y, a, b, r = map(float, p[1].split(',')); X, Y = back(phi, x, y, seen); s = 1000 / DISC; eyes.append(affinity.rotate(affinity.scale(Point(X, Y).buffer(1, 24), a * s, b * s), phi - 90 + r)); continue
        P = [[list(map(float, q.split(','))) for q in s.split()] for s in p[1].split('/')]
        if n not in ('dot', 'dots') and 'area' not in opt and all(q[2] < 1 for s in P for q in s): continue
        fixed = [False] * len(P)
        if up: P = [[list(q) for q in UP[up]] + P[0]] + P[1:]
        T = []
        for k, s in enumerate(P):
            t = []
            for i, q in enumerate(s):
                X, Y = back(phi, q[0], q[1], seen and not (up and k == 0 and i < 4)); t.append([X * K, Y * K] + [b * 1000 / DISC * K for b in q[2:]])
            T.append(t)
        words[-1][1].append(dict(name=n, parts=T, opt=opt - {'ours'}))
    out = ['# iwan-ikhlas: sura 112 in a roundel round a star, back wall of a side iwan, Shiraz; drawn after a picture of the shrine\'s own channel (upper half) and in the same hand (lower half) (iwan-ikhlas-notes.txt, iwan-ikhlas-draw.py). Units: thousandths of the disc\'s diameter']
    E = unary_union(eyes); disc = Point(500, 500).buffer(494, 128)
    sura = [('112:1', 'قُلْ'), ('112:1', 'هُوَ'), ('112:1', 'اللَّهُ'), ('112:1', 'أَحَدٌ'), ('112:2', 'اللَّهُ'), ('112:2', 'الصَّمَدُ'), ('112:3', 'لَمْ'), ('112:3', 'يَلِدْ'), ('112:3', 'وَلَمْ'), ('112:3', 'يُولَدْ'), ('112:4', 'وَلَمْ'), ('112:4', 'يَكُنْ'), ('112:4', 'لَّهُ'), ('112:4', 'كُفُوًا'), ('112:4', 'أَحَدٌ')]
    words.sort(key=lambda w: sura.index(tuple(w[0][1:].split()))); assert [tuple(w[0][1:].split()) for w in words] == sura
    out.append('# as the original 112:2 الصَّمَدُ: the writing runs round; turned upright its shadda stands over the sad')
    big = lambda s: not draw.small(s['name']) and not draw.ISDOT(s['name']) and 'pen=mauve' not in s['opt']
    def form(s):
        if 'area' in s['opt']: return unary_union([Polygon([q[:2] for q in draw.curve([[*q[:2]] for q in p + p[:1]], 3.0)]).buffer(0) for p in s['parts']])
        return draw.shape(s)
    for _, S in words:
        for s in S: s['word'] = S
    U = affinity.scale(unary_union([form(s) for _, S in words for s in S if big(s)]), 1 / K, 1 / K, origin=(0, 0)).buffer(2.2, 12).buffer(-3.1, 12).buffer(.9, 12)      # where strokes meet: no steps, no slivers
    U = unary_union([Polygon(g.exterior, [r for r in g.interiors if Polygon(r).area > 40]) for g in getattr(U, 'geoms', [U])]).difference(E).intersection(disc)
    for w, S in words:
        for s in S: s['word'] = S
        out.append(w)
        for s in S:
            if draw.ISDOT(s['name']): g = unary_union([draw.dot(*q[:2], q[2] * 1.28 / 2 * 1.12) for p in s['parts'] for q in p])
            elif 'pen=mauve' in s['opt']: g = unary_union([Polygon([q[:2] for q in draw.curve([[*q[:2]] for q in p + p[:1]], 3.0)]).buffer(0) for p in s['parts']])
            elif big(s): g = form(s)
            else:
                C = [q for q in s['parts'] if len(q) > 4 and math.dist(q[0][:2], q[-1][:2]) < 9 * K and draw.small(s['name'])]      # a closed ring: one round line, no seam
                g = unary_union([loop(q) for q in C] + ([draw.shape({**s, 'parts': [q for q in s['parts'] if q not in C]})] if len(C) < len(s['parts']) else []))
            g = affinity.scale(g, 1 / K, 1 / K, origin=(0, 0)).intersection(disc)
            if big(s): g = U.intersection(g.buffer(2.6))
            G = [q for q in sorted(getattr(g, 'geoms', [g]), key=lambda q: -q.area) if q.area > 6]
            for j, q in enumerate(G):
                o = 'cut' + ''.join(' ' + v for v in s['opt'] if v.startswith('pen=')); same = draw.ISDOT(s['name']) and j == 0
                if draw.ISDOT(s['name']):
                    if j == 0: out.append(f"{s['name']} | " + ' '.join(f"{p[0] / K:.1f},{p[1] / K:.1f},{p[2] / K * .72:.1f}" for z in s['parts'] for p in z))
                    continue
                out.append((s['name'] if j == 0 else (s['name'].split('(')[0].rstrip('~') + '~' if not draw.small(s['name']) else s['name'].split('(')[0])) + ' | ' + ' / '.join(' '.join(r) for r in rnd(q.simplify(.12))) + ' | ' + o)
    out += star()
    open(D + '.draw', 'w', encoding='utf-8').write('\n'.join(out) + '\n')
def star():                                  # the star's turquoise field with its small dark triangles, and the flower of eight petals
    f = lambda P: ' '.join(f'{x:.1f},{y:.1f}' for x, y in P); s = 1000 / DISC; at = lambda r, a: (500 + r * s * math.cos(math.radians(a)), 500 + r * s * math.sin(math.radians(a))); o = ['= said …']
    o.append('fill(star) | ' + f([at(190 if i % 2 else 103, i * 22.5) for i in range(16)]) + ' | cut pen=teal')
    for i in range(8):
        a = 22.5 + i * 45; o.append('fill(tri) | ' + f([at(130, a), at(113, a - 7), at(113, a + 7)]) + ' | cut pen=dark')
    ro = unary_union([Point(at(32, i * 45)).buffer(15.5 * s, 16) for i in range(8)] + [Point(500, 500).buffer(30 * s, 24)]); o.append('fill(rosette) | ' + f(list(ro.simplify(.1).exterior.coords)[:-1]) + ' | cut pen=dark')
    for i in range(8): o.append('fill(petal) | ' + f(list(Point(at(32, i * 45)).buffer(10.2 * s, 8).exterior.coords)[:-1]) + ' | cut')
    o.append('fill(petal) | ' + f(list(Point(500, 500).buffer(9.5 * s, 8).exterior.coords)[:-1]) + ' | cut'); return o
main()
