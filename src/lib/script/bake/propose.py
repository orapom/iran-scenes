#!/usr/bin/env python3
"""Proposes a drawing from a photo whose words are known, so that a person only corrects it (README, "Drawn after the original", step 0). Nothing of the photo is shipped: what is, is our curves.
  propose.py flat photo.jpg flat.png --at "x,y x,y x,y x,y" [--w 4800]           the written field (corners from the upper left, clockwise; along long edges more points: "x,y;x,y;x,y" for each of the upper
                                                                         and lower edge) laid flat: 1000 pixels high and a margin of 60; --w its breadth in the same measure
  propose.py ink  flat.png ink.npy --letter "#4a5596" --ground "#c9a08c #6d3a22 #5fb7b0"    how much letter there is at each place, by colour (--lightness .15: counts light and dark less, for shining relief);
                                                                         or --dark / --pale: by light alone
  propose.py draw ink.npy out.draw --words words.txt [--as strokes|outline|wedges] [--level .5] [--soft 1.6] [--least 60] [--sheet s.png]    words.txt: a line a word from right to left, `2:285 آمَنَ` (`said ...`, `poem ...`)
      (the sheet shows the proposal over the ink, each piece with its number)
      strokes   thin lines of the ink, split at crossings, joined where the pen runs on, with their breadth: under our nib, small marks by their edge. For photos of 100 to 400 pixels a line; then `draw.py fit` and `check`
      outline   the edge of the ink itself, calmed: for sharp photos (400 pixels and more) of a pen whose breadth turns all the time (nastaliq), for relief and for worn stone
      wedges    cuneiform: each wedge and hook as its own cut
  propose.py name in.draw out.draw --words words.txt --say "3=چا@2 5=dots@2 -7"    puts right by number: this piece is چا of the word 2 (counted from 0); 7 is not writing
It names every joined piece after the letters the known words demand at that place (from right to left), counts dots, and says where picture and words disagree: LOOK there. Interlaced lines and strokes of two
words that touch are named wrong or together: put the names right by hand in the drawing (tools/check-texts.mjs proves them).
"""
import math, re, sys
import cv2
import numpy as np
from scipy.ndimage import distance_transform_edt, gaussian_filter, gaussian_filter1d, map_coordinates
from shapely.geometry import LinearRing, Polygon
import draw
M = 60

def flat(src, out, at, w):
    im = cv2.imread(src); P = [[tuple(map(float, q.split(','))) for q in e.split(';')] for e in at.split()]
    if len(P) == 4: up, lo = [P[0][0], P[1][0]], [P[3][0], P[2][0]]
    else: up, lo = P                         # two edges of several points, both from left to right
    side = lambda e: np.r_[0, np.cumsum(np.hypot(*np.diff(np.array(e), axis=0).T))]
    if not w: w = int(1000 * (side(up)[-1] + side(lo)[-1]) / (math.dist(up[0], lo[0]) + math.dist(up[-1], lo[-1])))
    if len(up) == 2 == len(lo): H = cv2.getPerspectiveTransform(np.float32([[0, 0], [w, 0], [w, 1000], [0, 1000]]), np.float32([up[0], up[1], lo[1], lo[0]])); X, Y = np.meshgrid(np.arange(-M, w + M), np.arange(-M, 1000 + M)); d = H[2, 0] * X + H[2, 1] * Y + H[2, 2]; U, V = (H[0, 0] * X + H[0, 1] * Y + H[0, 2]) / d, (H[1, 0] * X + H[1, 1] * Y + H[1, 2]) / d
    else:
        t = np.linspace(0, 1, w + 1); E = [np.c_[tuple(np.interp(t, side(e) / side(e)[-1], np.array(e)[:, i]) for i in (0, 1))] for e in (up, lo)]; x = np.arange(-M, w + M); A, B = (np.c_[tuple(np.interp(x, np.arange(w + 1), e[:, i]) for i in (0, 1))] for e in E); v = (np.arange(-M, 1000 + M) / 1000)[:, None]; U, V = A[None, :, 0] * (1 - v) + B[None, :, 0] * v, A[None, :, 1] * (1 - v) + B[None, :, 1] * v
    cv2.imwrite(out, cv2.remap(im, U.astype(np.float32), V.astype(np.float32), cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE)); print(out, w, 'units broad')

def ink(src, out, letter, ground, how, blur, light):
    im = cv2.GaussianBlur(cv2.imread(src), (0, 0), blur).astype(np.float32) / 255; L = cv2.cvtColor(im, cv2.COLOR_BGR2LAB)
    if letter:
        lab = lambda h: cv2.cvtColor(np.float32([[[int(h[i:i + 2], 16) / 255 for i in (5, 3, 1)]]]), cv2.COLOR_BGR2LAB)[0, 0]; k = np.float32([light, 1, 1]); d = lambda h: np.sqrt((((L - lab(h)) * k) ** 2).sum(2)); a, b = np.min([d(h) for h in letter.split()], 0), np.min([d(h) for h in ground.split()], 0); I = b / (a + b + 1e-3)
    else:
        v = L[..., 0]; lo, hi = np.percentile(v, 2), gaussian_filter(cv2.dilate(v, np.ones((61, 61))) if how == 'dark' else v * 0 + np.percentile(v, 98), 30); I = (v - lo) / (hi - lo + 1e-3); I = 1 - I if how == 'dark' else I
    I = I.clip(0, 1).astype(np.float32); np.save(out, I); print('share of the field above one half:', round(float((I[M:-M, M:-M] > .5).mean()), 3))

def thinned(m):                              # the middle lines of a black and white picture (Zhang and Suen)
    m = np.pad(m, 1).astype(np.uint8)
    while True:
        n = 0
        for s in (0, 1):
            p = [np.roll(m, o, (0, 1)) for o in ((1, 0), (1, -1), (0, -1), (-1, -1), (-1, 0), (-1, 1), (0, 1), (1, 1))]; b = sum(p); a = sum(((p[i] == 0) & (p[(i + 1) % 8] == 1)).astype(np.uint8) for i in range(8))
            c = (p[0] * p[2] * p[4] == 0) & (p[2] * p[4] * p[6] == 0) if s == 0 else (p[0] * p[2] * p[6] == 0) & (p[0] * p[4] * p[6] == 0); k = (m == 1) & (b >= 2) & (b <= 6) & (a == 1) & c; n += int(k.sum()); m[k] = 0
        if not n: return m[1:-1, 1:-1]
def ways(sk, D):                             # middle lines -> stretches between ends and crossings
    pts = {(y, x) for y, x in zip(*np.nonzero(sk))}; nb = lambda p: [q for q in ((p[0] + i, p[1] + j) for i in (-1, 0, 1) for j in (-1, 0, 1) if (i or j) and not (i and j and ((p[0] + i, p[1]) in pts or (p[0], p[1] + j) in pts))) if q in pts]; deg = {p: len(nb(p)) for p in pts}; knot = {p for p in pts if deg[p] != 2}; seen, out = set(), []
    for k in sorted(knot):
        for q in nb(k):
            if (k, q) in seen: continue
            w = [k, q]; seen.add((k, q))
            while w[-1] not in knot:
                n = [r for r in nb(w[-1]) if r != w[-2] and r not in w[-4:]]
                if not n: break
                w.append(next((r for r in n if r in knot), n[0]))
            seen.add((w[-1], w[-2])); out.append(w)
    left = pts - {p for w in out for p in w}
    while left:                              # a closed ring without a crossing
        s = left.pop(); w = [s]
        while True:
            n = [r for r in nb(w[-1]) if r in left]
            if not n: break
            w.append(n[0]); left.discard(n[0])
        if len(w) > 8: out.append(w + [s])
    return out
def strokes(mask, D):                        # one piece of ink -> its strokes: points with breadths
    q = max(1, int(D.max() / 9)); E = [np.array(w, float) * q + (q - 1) / 2 for w in ways(thinned(cv2.resize(mask, (max(3, mask.shape[1] // q), max(3, mask.shape[0] // q)), interpolation=cv2.INTER_AREA) > 0), D)]; lim = np.array(D.shape) - 1; E = [np.minimum(w, lim) for w in E]; b = lambda p: 2 * D[int(p[0]), int(p[1])]
    size = lambda w: np.hypot(*np.diff(w, axis=0).T).sum()
    if not E: return []
    E = joined(E, 0, q)
    while True:                              # spurs no longer than half the stroke is broad are the shape of its edge, not a stroke
        ends = [tuple(q) for w in E for q in (w[0], w[-1])]; bad = [i for i, w in enumerate(E) if len(E) > 1 and (ends.count(tuple(w[0])) == 1) != (ends.count(tuple(w[-1])) == 1) and size(w) < .62 * max(b(w[0]), b(w[-1]))]
        if not bad: break
        E.pop(min(bad, key=lambda i: size(E[i])))
        E = joined(E, 0, q)
    return joined(E, 1, q)
def joined(E, cross, step=2):                        # stretches that meet and run on into each other become one stroke
    E = list(E)
    while True:
        T = [(i, f, (w[::-1] if f else w)) for i, w in enumerate(E) for f in (0, 1)]; Z = np.array([w[-1] for *_, w in T]); U = np.array([w[-1] - w[-1 - min(max(3, 26 // step), len(w) - 1)] for *_, w in T]); U /= np.hypot(*U.T)[:, None] + 1e-9; best = None      # T: every stretch both ways, its last point and the way it runs there
        near = np.hypot(Z[:, None, 0] - Z[None, :, 0], Z[:, None, 1] - Z[None, :, 1]) < 1.6 * step + .1
        for x, y in np.argwhere(near):
            if T[x][0] >= T[y][0]: continue
            c, n = float(-U[x] @ U[y]), int(near[x].sum())
            if (n == 2 and not cross) or (cross and c > (.2 if n == 2 else .72)): best = max(best or (-2, 0, 0), (c, x, y))
        if not best: return E
        _, x, y = best; E = [e for k, e in enumerate(E) if k not in (T[x][0], T[y][0])] + [np.r_[T[x][2], T[y][2][::-1][1:]]]

JOINS = set('بتثجحخسشصضطظعغفقكلمنهيئپچکگیـ'); SIGN = re.compile('[\u0610-\u061a\u064b-\u065f\u0670\u06d6-\u06ed]'); DOTS = {**dict.fromkeys('بجخذزضظغفن', 1), **dict.fromkeys('تقةي', 2), **dict.fromkeys('ثشپچژ', 3)}
def groups(words):                           # the joined pieces the words are written in, from right to left
    out = []
    for i, (ref, w) in enumerate(words):
        g = ''
        for c in SIGN.sub('', w).replace('…', '').replace('\u200c', '|'):
            if c == '|': (out.append((i, g)) if g else None); g = ''; continue
            g += c
            if c not in JOINS: out.append((i, g)); g = ''
        if g: out.append((i, g))
    return out
def edge(m, x0, y0, soft):                   # the calmed edge of a piece, as rings
    G = gaussian_filter(m, soft); cs, h = cv2.findContours((G > .5).astype(np.uint8), cv2.RETR_CCOMP, cv2.CHAIN_APPROX_NONE); out = []
    for c, q in zip(cs, h[0] if h is not None else []):
        P = c[:, 0].astype(float)
        if len(P) < 12: continue
        for _ in range(4):                   # onto the half-way line itself, between the pixels
            gy, gx = np.gradient(G); s = lambda A: map_coordinates(A, [P[:, 1], P[:, 0]], order=1, mode='nearest'); a, b, v = s(gx), s(gy), s(G) - .5; n = a * a + b * b + 1e-5; st = np.clip(v / n, -8, 8); L = np.hypot(st * a, st * b); f = np.minimum(1, .7 / (L + 1e-6)); P -= np.c_[st * a * f, st * b * f]
        P = gaussian_filter1d(P, 1.6, axis=0, mode='wrap'); w = min(48, len(P)); P = draw.calm(np.r_[P[-w:], P, P[:w]], 1.1 * soft)[w:-w];      # as calm as it can be without leaving its place
        P = np.array(LinearRing(P).simplify(.3).coords)[:-1]; out.append((P + (x0, y0), q[3] >= 0))
    return out

def propose(src, out, words, how, sheet, least, soft, level):
    I = np.load(src)[M:-M, M:-M]; I = gaussian_filter(I, soft) if how == 'strokes' else I; I = I - level + .5; B = (I > .5).astype(np.uint8); n, lab, st, mid = cv2.connectedComponentsWithStats(B, connectivity=8); C = [dict(i=i, x=st[i][0], y=st[i][1], w=st[i][2], h=st[i][3], a=st[i][4]) for i in range(1, n) if st[i][4] >= least]; D = distance_transform_edt(np.pad(B, 1))[1:-1, 1:-1]
    pen = float(np.median([D[lab == c['i']].max() * 2 for c in sorted(C, key=lambda c: -c['a'])[:12]])); G = groups(words); lines = []; put = lambda name, P, o: lines.append(f"{name} | " + ' / '.join(' '.join(','.join(f'{v:.1f}' for v in q) for q in p) for p in P) + f' | {o}')
    for c in C: c['b'] = 2 * D[lab == c['i']].max()
    C = [c for c in C if c['b'] > (.27 if max(c['w'], c['h']) > 1.1 * pen and c['a'] > .25 * pen * pen else .36) * pen or how == 'wedges']      # specks, and thin lines of the ground
    for c in C:
        fill = c['a'] / (c['w'] * c['h']); big = max(c['w'], c['h']); (_, _), (u, v), _ = cv2.minAreaRect(np.argwhere(lab[c['y']:c['y'] + c['h'], c['x']:c['x'] + c['w']] == c['i']).astype(np.float32)); c['dot'] = big < 2.6 * pen and c['a'] > .35 * pen * pen and fill > .42 and max(u, v) < 1.45 * min(u, v) and c['a'] > (.72 if how == 'outline' else .84) * u * v; 
        if not c['dot'] and big < 2.9 * pen and c['a'] > .8 * pen * pen:      # two or three dots run together: they fall apart when pared
            e = cv2.erode((lab[c['y']:c['y'] + c['h'], c['x']:c['x'] + c['w']] == c['i']).astype(np.uint8), cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (int(c['b'] * .55) | 1,) * 2), borderValue=0); k, _, t, _ = cv2.connectedComponentsWithStats(e); t = [q for q in t[1:] if q[4] > .02 * pen * pen]; c['n'] = len(t) if len(t) in (2, 3) and min(q[4] for q in t) > .45 * max(q[4] for q in t) and max(max(q[2], q[3]) for q in t) < .9 * pen else 1; c['dot'] = c['n'] > 1
        c['main'] = not c['dot'] and (c['a'] > 1.3 * pen * pen or (big > 1.25 * pen and c['a'] > .5 * pen * pen))
    main = sorted([c for c in C if c['main']], key=lambda c: -(c['x'] + c['w'])); print(f'{len(C)} pieces of ink, pen {pen:.0f} units; {len(main)} letters\' pieces, the words want {len(G)}' + ('' if len(main) == len(G) or how == 'wedges' else ': LOOK'))
    def dots(c, name):                       # dots are squares set on a corner by the pen: straight sides, sharp corners, also where two of them touch
        m = np.pad((lab[c['y']:c['y'] + c['h'], c['x']:c['x'] + c['w']] == c['i']).astype(np.uint8), 4); r = int(c['b'] * .55) // 2 if c.get('n', 1) > 1 else 0; e = cv2.erode(m, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * r + 1,) * 2)) if r else m
        k, L, t, _ = cv2.connectedComponentsWithStats(e)
        for i in range(1, k):
            if t[i][4] < .02 * pen * pen: continue
            (x, y), (w, h), a = cv2.minAreaRect(np.argwhere(L == i)[:, ::-1].astype(np.float32)); 
            if how == 'strokes': put('dot', [[(x + c['x'] - 4, y + c['y'] - 4)]], ''); continue
            f = 1.0 if r else math.sqrt(min(1, t[i][4] / (w * h)) * 1.04); w, h = (w + 1.45 * r) * f, (h + 1.45 * r) * f; q = Polygon(cv2.boxPoints(((x + c['x'] - 4, y + c['y'] - 4), (w * .98, h * .98), a))).buffer(-.07 * pen).buffer(.07 * pen, 3); put(name, [list(q.exterior.coords)[:-1]], 'cut')
    def shapes(c, name):
        m = (lab[c['y']:c['y'] + c['h'], c['x']:c['x'] + c['w']] == c['i']); p = 6; x0, y0 = c['x'] - p, c['y'] - p
        if how == 'outline' or (how == 'strokes' and not c['main'] and not c['dot']):      # (small marks are too short for a middle line)
            y1, x1 = min(I.shape[0], c['y'] + c['h'] + p), min(I.shape[1], c['x'] + c['w'] + p); a, b = max(0, y0), max(0, x0); own = cv2.dilate((lab[a:y1, b:x1] == c['i']).astype(np.uint8), np.ones((5, 5))); J = cv2.morphologyEx((I[a:y1, b:x1] * own).astype(np.float32), cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (int(pen * .13) | 1,) * 2)) if c['main'] else I[a:y1, b:x1] * own; R = edge(np.pad(J, 4), b - 4, a - 4, soft)
            outer = [r for r, hole in R if not hole]; holes = [r for r, hole in R if hole and (not c['main'] or cv2.contourArea(r.astype(np.float32)) > .12 * pen * pen)]      # (a worn spot in a broad stroke is no eye)
            for k, r in enumerate(outer): put(name if k == 0 else name + '~' if name[0] > '\u0600' else name, [r] + [q for q in holes if cv2.pointPolygonTest(r.astype(np.float32), tuple(map(float, q.mean(0))), False) > 0], 'cut')
            return
        m2 = gaussian_filter(np.pad(m, p).astype(np.float32), max(1.5, pen * .07)) > .5; m2 = cv2.morphologyEx(m2.astype(np.uint8), cv2.MORPH_CLOSE, np.ones((int(pen * .12) | 1,) * 2)); k_, l_, s_, _ = cv2.connectedComponentsWithStats(1 - m2); m2[np.isin(l_, [i for i in range(1, k_) if s_[i][4] < .12 * pen * pen])] = 1; d = distance_transform_edt(m2); S = strokes(m2, d)
        if not S: dots(c, name); return
        S.sort(key=lambda s: -s[:, 1].max())
        for k, s in enumerate(S):
            if s[0][1] < s[-1][1] if abs(s[0][1] - s[-1][1]) > abs(s[0][0] - s[-1][0]) else s[0][0] > s[-1][0]: s = s[::-1]      # from above, from the right
            if s[0][0] > s[-1][0] and abs(s[0][0] - s[-1][0]) > abs(s[0][1] - s[-1][1]): s = s[::-1]
            br = 2 * d[s[:, 0].astype(int), s[:, 1].astype(int)]; w = np.median(br); s = draw.curve(s, 2.0) if len(s) > 2 else s; br = 2 * d[s[:, 0].astype(int), s[:, 1].astype(int)]; br = np.minimum(br, w * 1.3); g = min(6, max(1, len(s) / 6)); s = gaussian_filter1d(s, g, axis=0, mode='nearest'); br = gaussian_filter1d(br, min(22, max(1, len(br) / 5)), mode='nearest')
            if len(s) > 12: s = draw.calm(s, .13 * pen)      # a stem is one movement of the hand
            for e, nx in ((0, min(12, len(s) - 1)), (-1, -min(13, len(s)))):      # thinning stops half a breadth before the end of the ink
                v = s[e] - s[nx]; s[e] = s[e] + v / (np.hypot(*v) + 1e-6) * br[e] * .42
            P = draw.thin(np.c_[s[:, 1] + x0, s[:, 0] + y0, br], .05 * pen); put(name if k == 0 else name + ('~' if name[0] > '\u0600' else ''), [P], '')
    if how == 'wedges':
        lines.append(f'= {words[0][0]} {words[0][1]}' if words else '= wedges cuneiform')
        for c in sorted(C, key=lambda c: (round(c['y'] / 200), c['x'])): shapes(c, 'wedge')
    else:
        last = None
        for k, c in enumerate(main):
            i, g = G[k] if k < len(G) else (len(words) - 1, '?')
            if i != last: lines.append('= ' + ' '.join(words[i])); last = i
            near = [q for q in C if q['dot'] and min(main, key=lambda m: max(m['x'] - q['x'] - q['w'] / 2, q['x'] + q['w'] / 2 - m['x'] - m['w'], 0) * 3 + abs(m['y'] + m['h'] / 2 - q['y'])) is c]; shapes(c, g); want = sum(DOTS.get(ch, 0) for ch in g[:-1]) + (0 if g[-1] in 'يی' else DOTS.get(g[-1], 0))
            for q in near: dots(q, 'dot-ink')
            have = sum(q.get('n', 1) for q in near)
            if have != want: print(f'  {g}: {have} dots of ink, the letters have {want}' + (' (dots may run together)' if have < want else ': LOOK'))
        lines.append('= mark signs')
        for c in C:
            if not c['main'] and not c['dot']: shapes(c, 'mark')
    open(out, 'w', encoding='utf-8').write("# proposed by propose.py, to be looked over; name | points in thousandths of the height\n" + '\n'.join(lines) + '\n'); print(out, len(lines), 'lines')
    if sheet:
        im = cv2.cvtColor((40 + 150 * (1 - I)).astype(np.uint8), cv2.COLOR_GRAY2BGR)
        k = 0
        for W in draw.read(out):
            for s in W['strokes']:
                P = np.array([q[:2] for q in s['parts'][0]]); cv2.putText(im, str(k), (int(P[:, 0].mean()) - 20, int(P[:, 1].max()) + 48), 0, 1.4, (0, 110, 0), 4, cv2.LINE_AA); k += 1
                for p in draw.rings(draw.shape(s)):
                    for r in p: cv2.polylines(im, [np.round(np.array(r)).astype(np.int32)], True, (60, 60, 255), 2, cv2.LINE_AA)
        cv2.imwrite(sheet, im)

def name(src, out, words, say):              # the numbers of the sheet put right: 3=چا@2 (the piece چا of the third word, counted from 0), 5=dots@2, -7 (not writing); what is not named keeps its name and word
    S = [(w, s) for w, W in enumerate(draw.read(src)) for s in W['strokes']]; W0 = draw.read(src); at = {i: next((k for k, x in enumerate(words) if x[1] == W0[w]['word'] and x[0] == W0[w]['ref']), None) for i, (w, _) in enumerate(S)}; gone = set()
    for t in say:
        if t[0] == '-': gone.add(int(t[1:])); continue
        k, v = t.split('='); n, _, w = v.partition('@'); S[int(k)][1]['name'] = n; at[int(k)] = int(w) if w else at[int(k)]
    L = [dict(ref=r, word=w, strokes=[s for i, (_, s) in enumerate(S) if at[i] == k and i not in gone]) for k, (r, w) in enumerate(words)]; rest = [s for i, (_, s) in enumerate(S) if at[i] is None and i not in gone]; draw.write([q for q in L if q['strokes']] + ([dict(ref='mark', word='signs', strokes=rest)] if rest else []), out, '# proposed by propose.py, looked over by hand'); print(out)

if __name__ == '__main__':
    a = sys.argv[1:]; opt = lambda n, d=None: a[a.index(n) + 1] if n in a else d
    if not a: sys.exit(__doc__)
    wl = lambda: [tuple(l.strip().split(' ', 1)) for l in open(opt('--words'), encoding='utf-8') if l.strip()] if opt('--words') else []
    if a[0] == 'flat': flat(a[1], a[2], opt('--at'), int(opt('--w', 0)))
    elif a[0] == 'ink': ink(a[1], a[2], opt('--letter'), opt('--ground'), 'dark' if '--dark' in a else 'pale', float(opt('--blur', 1.5)), float(opt('--lightness', .45)))
    elif a[0] == 'draw': propose(a[1], a[2], wl(), opt('--as', 'strokes'), opt('--sheet'), int(opt('--least', 60)), float(opt('--soft', 1.6)), float(opt('--level', .5)))
    elif a[0] == 'name': name(a[1], a[2], wl(), [t for t in opt('--say').split()])
