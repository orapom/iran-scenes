#!/usr/bin/env python3
"""Letters DRAWN after an original, stroke by stroke, not set from a font (README, "Drawn after the original").

A drawing is a text file. `= 99:4 word` opens a word; under it a line a stroke-group:   name | x,y[,breadth] x,y ... [/ the next stroke ...] | options
x runs along the band, y from its upper edge (0) to its lower (1000), so one unit is a thousandth of the band's height. The name is the letter (or sign) it draws: that is how
the text stays checkable. The points lie on the middle of the pen's way; `/` lifts the pen or turns a corner. Options: head (alif's head with its barb), barb (the same with a long, sharp barb), lam (a plain slanting head),
leaf (the pointed head of a short stroke), tip (the same without its barb),
whole (a sign fitted as one thing), fix (leave it where it was drawn),
area (the points are the corners of a filled shape), cut (an outline, taken as it is; further parts are its eyes; read off by hand: `x,y,1` at the corners, the rest is a calm curve), round (both ends round), pen=ivory|gold, melt (an ornament: its strokes run into each other with round corners and ends).
  draw.py fit   in.draw ink.npy out.draw [--level .5]  each middle line is moved to the middle of the photo's ink and its breadth measured (a guide: letters stay curves of ours)
  draw.py bake  lines.js id=a.draw+b.draw:x0:x1:w:h ...  our own broad nib is laid over the curves: outlines in the library's format ({ FORMS, LINES }, ink.js draws them), x0..x1 of the drawing
                                                       on w x h metres; strokes with pen=gold become the text <id>-gold, and so on (bandSheet's `under`)
  draw.py check out.draw ink.npy sheet.png --box x0 x1 share of ink within 3 % of the height, both ways, and the two laid over each other
"""
import math, re, sys
import numpy as np
from scipy.interpolate import CubicSpline, PchipInterpolator
from scipy.ndimage import distance_transform_edt, gaussian_filter1d, map_coordinates
from shapely.geometry import MultiPoint, Point, Polygon, box
from shapely.ops import unary_union

NIB = np.radians(57)                         # the nib's edge leans like "\" (57 degrees under the level line)
LEVEL = .47                                  # where the edge of the photo's ink is taken, between ground (0) and letter (1)
SMALL = ('fatha', 'kasra', 'damma', 'tanwin', 'shadda', 'sukun', 'hamza', 'hook', 'hah', 'alef-small', 'v', 'madda', 'dagger', 'drop', 'ring', 'seen-small', 'sad-small', 'ayn-small', 'meem-small', 'heh-small', 'kaf-small', 'ra-small')
base_of = lambda s: 12 if 'pen=gold' in s['opt'] else 9 if s['name'] == 'stem' else 17 if s['name'] == 'leaf' else 18 if small(s['name']) else 30      # the pen where nothing else is said
ROUND = ('drop', 'ring', 'v', 'hook', 'hah-v', 'damma', 'bud')      # small marks whose ends are round
GROUND = ('stem', 'leaf', 'bud')            # what lies behind the letters: there each stroke stands alone
ISDOT = lambda n: n.split('(')[0] in ('dot', 'dots')
small = lambda n: n.startswith(SMALL)

def read(path):
    words = []
    for ln in open(path, encoding='utf-8'):
        ln = ln.strip()
        if not ln or ln[0] == '#': continue
        if ln[0] == '=': ref, _, w = ln[1:].strip().partition(' '); words.append(dict(ref=ref, word=w, strokes=[])); continue
        p = [q.strip() for q in ln.split('|')]
        parts = [[[float(v) for v in q.split(',')] for q in s.split()] for s in p[1].split('/')]
        words[-1]['strokes'].append(dict(name=p[0], parts=parts, opt=set(p[2].split()) if len(p) > 2 else set()))
    for w in words:
        for s in w['strokes']: s['word'] = w['strokes']
    return words
def write(words, path, head=''):
    f = lambda q: ','.join(f'{v:.1f}'.rstrip('0').rstrip('.') for v in q); o = [head] if head else []
    for w in words:
        o.append(f"= {w['ref']} {w['word']}")
        o += [' | '.join([s['name'], ' / '.join(' '.join(map(f, p)) for p in s['parts'])] + ([' '.join(sorted(s['opt']))] if s['opt'] else [])) for s in w['strokes']]
    open(path, 'w', encoding='utf-8').write('\n'.join(o) + '\n')

def curve(P, step=4.0):                      # a smooth way through the points (columns: x, y and whatever else)
    P = np.asarray(P, float); d = np.hypot(*np.diff(P[:, :2], axis=0).T); keep = np.r_[True, d > 1e-6]; P = P[keep]
    if len(P) < 2: return P
    t = np.r_[0, np.cumsum(np.sqrt(np.hypot(*np.diff(P[:, :2], axis=0).T)))]; L = np.hypot(*np.diff(P[:, :2], axis=0).T).sum(); s = np.linspace(0, t[-1], max(3, int(L / step) + 1) * 3)
    if len(P) == 2: Q = P[0] + (P[1] - P[0]) * (s / t[-1])[:, None]
    else: Q = np.c_[CubicSpline(t, P[:, :2], bc_type='natural')(s), *[PchipInterpolator(t, P[:, i])(s) for i in range(2, P.shape[1])]]
    a = np.r_[0, np.cumsum(np.hypot(*np.diff(Q[:, :2], axis=0).T))]; u = np.linspace(0, a[-1], max(3, int(round(a[-1] / step)) + 1)); return np.c_[tuple(np.interp(u, a, Q[:, i]) for i in range(Q.shape[1]))]
def thin(Q, tol=0.7):                        # as few points as give the same curve
    keep = [0, len(Q) - 1]
    while len(keep) < len(Q):
        C = curve(Q[keep], 2.0); d = np.sqrt(((Q[:, None, :2] - C[None, :, :2]) ** 2).sum(2)); j = d.argmin(1); e = np.maximum(d.min(1), np.abs(Q[:, 2] - C[j, 2]) * .5); i = int(e.argmax())
        if e[i] < tol or i in keep: break
        keep = sorted(keep + [i])
    return Q[keep]
def calm(V, tol):                            # as smooth as it can be without leaving its place by more than tol: a hand draws calmer than a photo's edge
    S = V
    for g in (2, 4, 8, 16):
        if g * 2 > len(V): break
        n = 4 * g; pad = np.r_[2 * S[0] - S[n:0:-1], S, 2 * S[-1] - S[-2:-n - 2:-1]] if len(S) > n + 1 else None
        T = gaussian_filter1d(pad, g, axis=0)[n:-n] if pad is not None else gaussian_filter1d(S, g, axis=0, mode='nearest'); d = np.sqrt(((T - V) ** 2).sum(1)); w = np.clip(1.6 - d / tol, 0, 1); w = gaussian_filter1d(np.minimum(w, gaussian_filter1d(w, g, mode='nearest')), g / 2, mode='nearest')[:, None]; S = S * (1 - w) + T * w
    return S
def normals(Q): t = np.gradient(gaussian_filter1d(Q[:, :2], 1.2, axis=0, mode='nearest'), axis=0); t /= np.hypot(*t.T)[:, None] + 1e-9; return np.c_[-t[:, 1], t[:, 0]]

def fit(words, ink, x0=0, rounds=8):
    at = lambda x, y: map_coordinates(ink, [y, x - x0], order=1, mode='nearest')
    for w in words:
        for s in w['strokes']:
            if s['opt'] & {'fix', 'cut'}: continue
            if 'whole' in s['opt']: settle(s, ink, x0); continue
            if ISDOT(s['name']):
                for p in s['parts']:
                    for q in p:
                        for _ in range(4):
                            X, Y = np.meshgrid(np.arange(-19, 20), np.arange(-19, 20)); m = (np.abs(X) + np.abs(Y) < 27) * np.clip(at(q[0] + X, q[1] + Y) - .25, 0, .75); q[0] += (m * X).sum() / (m.sum() + 1e-6); q[1] += (m * Y).sum() / (m.sum() + 1e-6)
                continue
            base = base_of(s); S = np.arange(-30, 30.5, .5); mid = 60
            for k, p in enumerate(s['parts']):
                given = all(len(q) > 2 for q in p); Q = curve([[*q[:2], q[2] if given else base] for q in p]); total = np.zeros(len(Q)); say = [(q[0], q[1], q[2]) for q in p if len(q) > 2]
                for r in range(rounds):
                    N = normals(Q); V = at(Q[:, None, 0] + N[:, None, 0] * S, Q[:, None, 1] + N[:, None, 1] * S); off, wid, ok = np.zeros(len(Q)), np.zeros(len(Q)), np.zeros(len(Q))
                    for i, v in enumerate(V):
                        a = max(range(mid - 18, mid + 19), key=lambda j: (v[j] > LEVEL, -abs(j - mid)))
                        if v[a] <= LEVEL: continue
                        l = a
                        while l > 0 and v[l] > LEVEL: l -= 1
                        h = a
                        while h < len(S) - 1 and v[h] > LEVEL: h += 1
                        if l == 0 or h == len(S) - 1: continue
                        l_, h_ = S[l] + .5 * (LEVEL - v[l]) / (v[l + 1] - v[l] + 1e-6), S[h] - .5 * (LEVEL - v[h]) / (v[h - 1] - v[h] + 1e-6); b = h_ - l_
                        if not base * .25 < b < base * (1.42 if base > 20 else 1.7): continue
                        off[i], wid[i], ok[i] = (l_ + h_) / 2, b * np.clip(v[l:h + 1].max(), .6, 1), 1      # a hairline is blurred broader and paler than it is
                    if ok.sum() < 3: break
                    if len(Q) > 20: med = np.array([np.median(wid[max(0, i - 20):i + 21][ok[max(0, i - 20):i + 21] > 0]) if ok[max(0, i - 20):i + 21].any() else base for i in range(len(Q))]); bad = (wid > med * 1.36) & (ok > 0); bad = np.convolve(bad, np.ones(5), 'same') > 0; ok[bad] = 0      # where something crosses the line shows nothing
                    if ok.sum() < 3: break
                    sm = lambda v, g: gaussian_filter1d(v * ok, g, mode='nearest') / (gaussian_filter1d(ok, g, mode='nearest') + .02); o = sm(off, 3.0 if r > 1 else 5.0); o = np.clip(o, -16 - total, 16 - total); total += o; Q[:, :2] += N * o[:, None]
                    if not given: med = np.median(wid[ok > 0]); g = 7 if len(Q) > 40 else 4; Q[:, 2] = (gaussian_filter1d(wid * ok, g, mode='nearest') + .05 * med) / (gaussian_filter1d(ok, g, mode='nearest') + .05)
                    Q = curve(Q)
                    if len(Q) != len(total): total = np.interp(np.linspace(0, 1, len(Q)), np.linspace(0, 1, len(total)), total)
                if not given: md = np.median(Q[:, 2]); Q[:, 2] = md + (Q[:, 2] - md) * 1.3      # a photo's blur levels thick and thin; this gives them back
                if not given:                # breadths said by hand rule near their points
                    for x, y, b in say: d = np.hypot(Q[:, 0] - x, Q[:, 1] - y); d -= d.min(); f = np.exp(-(d / 14) ** 2); Q[:, 2] = Q[:, 2] * (1 - f) + b * f
                if len(Q) > 12 and not given: Q[:, :2], Q[:, 2:] = calm(Q[:, :2], 2.6), calm(Q[:, 2:], 3.0)
                s['parts'][k] = thin(Q, 1.2 if len(Q) > 40 else .8).tolist()
    return words

def settle(s, ink, x0):                      # a small sign, drawn with its breadths: moved, stretched and made bolder as one thing until it lies best on the ink
    from PIL import Image, ImageDraw
    C = np.array([q[:2] for p in s['parts'] for q in p]).mean(0); org = s['parts']
    def put(v): return [[[C[0] + v[0] + (x - C[0]) * v[2], C[1] + v[1] + (y - C[1]) * v[3], b * v[4]] for x, y, b in p] for p in org]
    def score(v):
        if abs(v[0]) > 14 or abs(v[1]) > 14 or not all(.8 < q < 1.25 for q in v[2:]): return -1e9
        G = shape({**s, 'parts': put(v), 'word': []}); a, b, c, d = [int(q) for q in G.bounds]; a -= 2; b -= 2; im = Image.new('L', (c - a + 4, d - b + 4)); D = ImageDraw.Draw(im)
        for r in rings(G):
            D.polygon([(x - a, y - b) for x, y in r[0]], fill=1)
            for h in r[1:]: D.polygon([(x - a, y - b) for x, y in h], fill=0)
        m = np.asarray(im); I = ink[max(b, 0):b + m.shape[0], a - int(x0):a - int(x0) + m.shape[1]]; m = m[max(-b, 0):][:I.shape[0], :I.shape[1]]; return float((m * (I - LEVEL)).sum())
    v = [0, 0, 1, 1, 1]; best = score(v); st = [6, 6, .08, .08, .1]
    while st[0] > .6:
        moved = False
        for i in range(5):
            for q in (1, -1):
                t = list(v); t[i] += q * st[i]; e = score(t)
                if e > best + .3: v, best, moved = t, e, True
        if not moved: st = [q / 2 for q in st]
    s['parts'] = put(v)

# ---- the pen
def sweep(P, soft, free=(True, True), slant=.42):                          # the line laid down by a broad nib: two calm edges, and ends cut at the nib's own slant
    Q = curve(P, 2.5); N = normals(Q); T = np.c_[N[:, 1], -N[:, 0]]; d = np.r_[0, np.cumsum(np.hypot(*np.diff(Q[:, :2], axis=0).T))]; h = np.maximum(Q[:, 2], 2) / 2; e = np.array([np.cos(NIB), np.sin(NIB)]); a, b = h.copy() * 0, h.copy() * 0
    for i, u, f in ((0, d, free[0]), (-1, d[-1] - d, free[1])):
        if not f: continue
        w = 2 * h[i]; c = float(e @ T[i]) / (float(e @ N[i]) or 1e-6); k = np.clip(h[i] * c, -slant * w, slant * w) * np.clip(1 - u / min(1.3 * w + 1, d[-1] / 2 + .1), 0, 1); a += k; b -= k
    L, R = Q[:, :2] + N * h[:, None] + T * a[:, None], Q[:, :2] - N * h[:, None] + T * b[:, None]
    caps = [Point(*(Q[i, :2] + g * T[i] * h[i] * .6)).buffer(h[i] * .95, 10) for i, f, g in ((0, free[0], 1), (-1, free[1], -1)) if f is False]      # a round shoulder, drawn in
    return unary_union([MultiPoint(np.r_[L[i:i + 2], R[i:i + 2]]).convex_hull for i in range(len(Q) - 1)] + caps).buffer(min(soft, 1) * .8, 6)
def head(P, kind):                           # the head of an upright: the pen set down slanting, and for alif the small barb on the right where it is lifted
    (x, y, b), Q = P[0], curve(P, 4.0); i = min(len(Q) - 1, 18); X = lambda yy: np.interp(yy, Q[:i + 8, 1], Q[:i + 8, 0]); h = Q[min(i, len(Q) - 1), 2] / 2; r = (x * .618) % 1; d, e = 6 + 3 * r, 8 * r      # no two barbs are quite alike
    top = [(X(y + 28) - h - 1, y + 28), (X(y + 8) - .75 * h, y + 9), (X(y) + .1 * h, y - 1), (X(y) + .5 * h, y - 1)]
    side = [(X(y + 24) + h * .95, y + 22), (X(y + 66) + h + d, y + 62 + e), (X(y + 72) + h + d - 1, y + 67 + e), (X(y + 80) + h - 1, y + 74 + e)] if kind == 'head' else [(X(y + 8) + h * .95, y + 1), (X(y + 60) + h, y + 60)]
    if kind == 'barb': top, side = [(X(y + 34) - h - 1, y + 34), (X(y) + .3 * h, y - 3), (X(y) + .55 * h, y - 2)], [(X(y + 84) + h + 15 + 4 * r, y + 82 + e), (X(y + 84) + h + 10 + 4 * r, y + 85 + e), (X(y + 52) + h - 1, y + 50 + e)]      # a sharp peak and a long barb: bands whose uprights stand alone
    return Polygon(top + side + [(X(y + 95) + h - 2, y + 95), (X(y + 95) - h + 2, y + 95)]).buffer(0).buffer(1.2, 4)
def leaf(P, barb=True):                      # the head of a short stroke: a point that swells on the left and has its barb on the right
    Q = curve(P, 2.0); N = normals(Q); at = lambda d, e: tuple(Q[min(int(d / 2), len(Q) - 1), :2] + N[min(int(d / 2), len(Q) - 1)] * e); h = Q[min(23, len(Q) - 1), 2] / 2
    return Polygon([at(0, 1.5), at(10, h * .62), at(28, h + 2.5), at(48, h), at(48, -h), at(40, -h + .5), at(35, -h - (2.5 if barb else 0)), at(12, -h * .55), at(0, -2.5)]).buffer(0).buffer(1.2, 4)
def luck(x, y, n):                           # n numbers from -1 to 1 that belong to this place: no two dots or marks are quite alike, and every bake gives the same
    return [2 * ((math.sin(round(x / 24) * 12.9898 + round(y / 24) * 78.233 + i * 37.719) * 43758.5453) % 1) - 1 for i in range(n)]
def dot(x, y, r=21):                         # a square set on its point by a broad pen and cut out of tile: rounded corners, sides a little full, never twice the same
    t = luck(x, y, 7); r *= 1 + .05 * t[0]; c, n = math.cos(.09 * t[1]), math.sin(.09 * t[1]); q = [(-.05 + .07 * t[2], -1.02), (.99, -.12 + .08 * t[3]), (.14 + .07 * t[4], 1.02), (-.99, .15 + .08 * t[5])]; P = []
    for (a, b), (e, f) in zip(q, q[1:] + q[:1]): P += [(a, b), ((a + e) / 2 * (1.09 + .03 * t[6]), (b + f) / 2 * 1.09)]
    return Polygon([(x + (a * c - b * n) * (r - 4.5), y + (a * n + b * c) * (r - 4.5)) for a, b in P]).buffer(4.5, 8)
def alive(g, s):                             # a small mark leans, stretches and swells a little of its own, as cut by hand
    from shapely import affinity
    if g.is_empty: return g
    o = g.centroid; t = luck(o.x, o.y, 4); return affinity.rotate(affinity.scale(g, 1 + .07 * t[0], 1 + .07 * t[1], origin=o), 7 * t[2], origin=o).buffer(.9 * t[3], 6)
def rounded(P):                              # an outline read off by hand: `x,y,1` is a corner, the other points lie on a calm curve; without any corner the points are taken as they stand
    c = [i for i, q in enumerate(P) if len(q) > 2 and q[2]]; n = len(P); out = []
    if not c: return [q[:2] for q in P]
    for a, b in zip(c, c[1:] + [c[0] + n]): out += (curve([P[i % n][:2] for i in range(a, b + 1)], 2.0)[:-1].tolist() if b - a > 1 else [P[a][:2]])
    return out
def shape(s):
    if 'cut' in s['opt']:                    # an outline laid down as it is: the first ring, the others are its eyes (propose.py)
        G = Polygon(rounded(s['parts'][0])).buffer(0)
        for p in s['parts'][1:]: G = G.difference(Polygon(rounded(p)).buffer(0))
        return G
    if ISDOT(s['name']): return unary_union([dot(*q[:3]) if len(q) > 2 else dot(*q[:2]) for p in s['parts'] for q in p])
    if 'area' in s['opt']: return unary_union([Polygon([q[:2] for q in p]).buffer(-1).buffer(2, 6) for p in s['parts']])
    base = base_of(s); out = []; ALL = [[[*q[:2], q[2] if len(q) > 2 else base] for q in p] for p in s['parts']]
    near = [] if small(s['name']) or s['name'] in GROUND else [[[*q[:2], q[2] if len(q) > 2 else base_of(o)] for q in p] for o in s.get('word', []) if o is not s and not small(o['name']) and not ISDOT(o['name']) and 'area' not in o['opt'] for p in o['parts']]
    for k, P in enumerate(ALL):
        P, free = tucked(P, [q for j, q in enumerate(ALL) if j != k] + near, k == 0 and s['opt'] & {'head', 'lam', 'barb', 'leaf', 'tip'}) if not small(s['name']) else (P, (not s['name'].startswith(ROUND),) * 2); free = (False, False) if s['opt'] & {'melt', 'round'} else (True, True) if 'pen=gold' in s['opt'] else free; kind = 'barb' if 'barb' in s['opt'] else 'head' if 'head' in s['opt'] else 'lam' if 'lam' in s['opt'] else 'leaf' if 'leaf' in s['opt'] else 'tip' if 'tip' in s['opt'] else None
        if k == 0 and kind and P[0][1] < P[-1][1]:
            Q = curve(P, 4.0)
            if kind in ('leaf', 'tip'): out += [sweep(Q[min(9, len(Q) // 3):], 2.0, (False, free[1])), leaf(P, kind == 'leaf')]; continue
            out.append(sweep(Q[min(5, len(Q) // 3):], 2.0, (False, free[1]))); out.append(head(Q, kind))
        else: out.append(sweep(P, 2.0 if not small(s['name']) else 1.6, free, 0 if any(o.startswith('pen=') for o in s['opt']) else .55 if small(s['name']) else .42))
    if not small(s['name']):                 # two parts that meet end on end: the corner between them is filled straight across
        E = []
        for P in ALL + near:
            if len(P) > 1:
                Q = curve(P, 2.5); N = normals(Q); E.append([(Q[i, :2], [Q[j, :2] + g * N[j] * Q[j, 2] * .48 for j in (i, k) for g in (1, -1)]) for i, k in ((0, min(2, len(Q) - 1)), (len(Q) - 1, max(len(Q) - 3, 0)))])
        out += [MultiPoint(np.array(a[1] + b[1])).convex_hull for i, A in enumerate(E[:sum(len(P) > 1 for P in ALL)]) for B in E[i + 1:] for a in A for b in B if np.hypot(*(a[0] - b[0])) <= 14]
    return unary_union(out).buffer(.8).buffer(-.8) if small(s['name']) or any(o.startswith('pen=') for o in s['opt']) else unary_union(out).buffer(4, 8).buffer(-5.5, 8).buffer(1.5, 8)      # ink runs round in the corners, and a hand has no tremor
def tucked(P, others, headed):               # where a stroke begins or ends inside another one, its end is drawn in and not cut slanting, so that no corner looks out; -> the stroke, which ends are free
    if len(P) < 2: return P, (True, True)
    Q = curve(P, 4.0); n = len(Q); free = [True, True]
    lo, hi = Q[:, :2].min(0) - 60, Q[:, :2].max(0) + 60; C = [curve(o, 4.0) for o in others if len(o) > 1 and any((lo < q[:2]).all() and (hi > q[:2]).all() for q in np.asarray(o, float))]
    if n < 8 or not C: return P, free
    for m, end in enumerate((0, n - 1)):
        if end == 0 and headed: continue
        d = min(float((np.hypot(c[:, 0] - Q[end, 0], c[:, 1] - Q[end, 1]) - c[:, 2] / 2).min()) for c in C)
        if d < 1:
            free[m] = False; corner = min(min(np.hypot(*(c[0, :2] - Q[end, :2])), np.hypot(*(c[-1, :2] - Q[end, :2]))) for c in C) <= 14; k = min(5, n / 3); free[m] = None if corner else False
            if not corner: Q[:, 2] *= 1 - .25 * np.clip(1 - np.abs(np.arange(n) - end) / k, 0, 1)      # (end on end: a corner, kept full)
    return Q.tolist(), free
def pieces(W):                               # what is laid down for a word: pen, outline. `melt`: strokes of an ornament that run into each other, their corners filled and rounded
    pen = lambda s: next((o[4:] for o in s['opt'] if o.startswith('pen=')), 'ivory'); melt = {}
    for s in W['strokes']:
        if 'melt' in s['opt']: melt.setdefault(pen(s), []).append(shape(s)); continue
        g = shape(s); yield pen(s), alive(g, s) if s['name'].split('-')[0] in ('drop', 'ring', 'v', 'hook', 'bud') else g
    for p, g in melt.items(): yield from ((p, q) for q in (lambda u: getattr(u, 'geoms', [u]))(unary_union(g).buffer(3, 8).buffer(-5.5, 8).buffer(2.5, 8)))
def rings(g): return [[list(p.exterior.coords)[:-1]] + [list(r.coords)[:-1] for r in p.interiors if Polygon(r).area > 12] for p in getattr(g, 'geoms', [g]) if not p.is_empty and p.area > 12]

def bake(out, jobs):                         # jobs: name, [drawings], x0, x1, metres broad, metres high; every pen of a drawing is a text of its own: <name>, <name>-<pen>
    import json
    FORMS, LINES, seen = [], {}, {}
    for id, files, a, b, w, h in jobs:
        words = [W for f in files for W in read(f)]; pens = ['ivory'] + sorted({o[4:] for W in words for s in W['strokes'] for o in s['opt'] if o.startswith('pen=')} - {'ivory'}); y1 = 1000
        g = {q: [] for q in pens}; k = [w / (b - a) * 1e6, h / y1 * 1e6]
        for W in words:
            for q, G in pieces(W):
                if G.is_empty: continue
                if G.bounds[0] < a or G.bounds[2] > b: G = G.intersection(box(a, -60, b, 1060))      # a stretch of a band ends at its frame
                if G.is_empty: continue
                G = G.simplify(.45 if q in ('ivory', 'gold') else 1)
                if G.bounds[2] < a or G.bounds[0] > b: continue
                ox, oy = round(G.bounds[0]), round(G.bounds[1]); t = (lambda v: f'{v:.1f}'.rstrip('0').rstrip('.').replace('-0', '0') if abs(v) < .05 else f'{v:.1f}'.rstrip('0').rstrip('.')) if q in ('ivory', 'gold') else lambda v: str(int(round(v)))      # the ground, half hidden and pale, in whole units
                f = ';'.join('/'.join(' '.join(f'{t(x - ox)} {t(oy - y)}' for x, y in r) for r in p) for p in rings(G))
                if f not in seen: seen[f] = len(FORMS); FORMS.append(f)
                g[q] += [seen[f], ox - a, y1 - oy]
        for q in pens:
            if g[q]: LINES[id + ('' if q == 'ivory' else '-' + q)] = dict(w=w, h=h, k=[round(v, 3) for v in k], g=g[q])
    open(out, 'w', encoding='utf-8').write('// made by src/lib/script/bake/draw.py: letters drawn stroke by stroke after the original, laid down with our own pen; do not edit\nexport const FORMS = ' + json.dumps(FORMS).replace('", "', '",\n"') + ';\nexport const LINES = ' + json.dumps(LINES, separators=(',', ':')) + ';\n')
    print(len(FORMS), 'forms', out)

def raster(words, x0, x1, k=1, pen='ivory', m=0):
    from PIL import Image, ImageDraw
    im = Image.new('L', (int((x1 - x0) * k * 3), int((1000 + 2 * m) * k * 3))); D = ImageDraw.Draw(im)
    for W in words:
        for q, G in pieces(W):
            if q != pen: continue
            for p in rings(G):
                P = [[((x - x0) * k * 3, (y + m) * k * 3) for x, y in r] for r in p]
                if len(P) == 1: D.polygon(P[0], fill=255)
                else:
                    from PIL import ImageChops
                    b = [int(v) for v in (min(x for x, _ in P[0]) - 2, min(y for _, y in P[0]) - 2, max(x for x, _ in P[0]) + 3, max(y for _, y in P[0]) + 3)]; t = Image.new('L', (b[2] - b[0], b[3] - b[1])); d = ImageDraw.Draw(t); sh = lambda r: [(x - b[0], y - b[1]) for x, y in r]; d.polygon(sh(P[0]), fill=255)
                    for r in P[1:]: d.polygon(sh(r), fill=0)
                    im.paste(255, (b[0], b[1]), t)
    return np.asarray(im.resize((im.width // 3, im.height // 3), Image.LANCZOS)).astype(np.float32) / 255
def check(words, ink, x0, x1, sheet, tol=0.03, ix=0):
    from PIL import Image
    A = ink[26:974, int(x0 - ix):int(x1 - ix)] > .5; B = raster(words, x0, x1)[26:974] > .5; n = min(A.shape[1], B.shape[1]); A, B = A[:, :n], B[:, :n]
    res = []
    for t in (tol, .01, .005): r = t * 1000; res.append(((distance_transform_edt(~B)[A] <= r).mean(), (distance_transform_edt(~A)[B] <= r).mean()))
    iou = (A & B).sum() / (A | B).sum(); im = np.zeros((*A.shape, 3), np.uint8); im[A & ~B] = (255, 70, 60); im[B & ~A] = (60, 150, 255); im[A & B] = (245, 240, 225); Image.fromarray(im).save(sheet)
    print('share of the photo\'s ink near ours / of ours near the photo\'s: ' + '; '.join(f'{100 * t:g} %: {a:.3f} / {b:.3f}' for t, (a, b) in zip((tol, .01, .005), res)) + f'; common area {iou:.3f}; ink share photo {A.mean():.3f}, ours {B.mean():.3f}'); return res[0]

if __name__ == '__main__':
    a = sys.argv[1:]
    if '--level' in a: LEVEL = float(a[a.index('--level') + 1])
    opt = lambda n, d=None, c=1: (lambda i: a[i + 1:i + 1 + c])(a.index(n)) if n in a else d
    if a[0] == 'fit': ink = np.load(a[2]); m = int((opt('--m') or [0])[0]); write(fit(read(a[1]), ink[m:ink.shape[0] - m] if m else ink), a[3], '# fitted by draw.py from ' + a[1].split('/')[-1] + ': name | x,y,breadth ... in thousandths of the band\'s height')
    elif a[0] == 'check': ink = np.load(a[2]); m = int((opt('--m') or [0])[0]); x0, x1 = map(float, opt('--box', c=2)); check(read(a[1]), ink[m:ink.shape[0] - m] if m else ink, x0, x1, a[3])
    elif a[0] == 'bake': bake(a[1], [(lambda n, v: (n, v[0].split('+'), *map(float, v[1:])))(j.split('=')[0], j.split('=')[1].split(':')) for j in a[2:]])
