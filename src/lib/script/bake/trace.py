#!/usr/bin/env python3
"""Helps to draw letters after an original (draw.py; README, "Drawn after the original"). The photo laid flat is a picture of one pixel a unit: 1000 units from the upper to the lower edge of the
written field, and a margin of --m pixels (60) above and below. Nothing this makes is shipped.
  trace.py ink  flat.png ink.npy [--m 60]                    how much letter there is at each place, 0..1, evened out along the band
  trace.py grid flat.png out.png --box x0 breadth [--k 1.9] [--over f.draw]    an enlarged piece with a grid of 50 units, to read points off; --over: our outlines on it
  trace.py raw  notes.txt out.draw [--k 1.9]                 points noted in the pixels of such pieces -> units. `@ x0` before the points of a piece; the strokes of a word may stand in several
                                                             pieces: write its `= ref word` again (`#2` behind a word that comes twice). Short names for small marks: drop | x,y   ring | x,y[,r]   shad | x,y[,size]
"""
import math, sys
import cv2
import numpy as np
from scipy.ndimage import gaussian_filter1d
import draw

def ink(src, out, m):
    C = cv2.GaussianBlur(cv2.imread(src).astype(np.float32).min(2), (0, 0), 2); C = 2 * C - cv2.GaussianBlur(C, (0, 0), 9); W = C.shape[1]; xs = np.arange(0, W, 20)
    q = np.array([np.percentile(C[m + 40:m + 960, max(0, x - 250):x + 251:4], [25, 95]) for x in xs]); lo, hi = (np.interp(np.arange(W), xs, gaussian_filter1d(q[:, i], 8)) for i in (0, 1))
    I = ((C - lo) / (hi - lo)).clip(0, 1.15).astype(np.float32); np.save(out, I); print('share of the field above one half:', round(float((I[m + 30:m + 970] > .5).mean()), 3))

def grid(src, out, x0, w, k, m, over=None):
    q = cv2.GaussianBlur(cv2.imread(src)[m:m + 1000, x0:x0 + w].astype(np.float32), (0, 0), 1.5); q = ((q - 15) * (225 / np.percentile(q, 97))).clip(0, 255).astype(np.uint8); q = cv2.resize(q, None, fx=k, fy=k, interpolation=cv2.INTER_CUBIC)
    for W in draw.read(over) if over else []:
        for s in W['strokes']:
            g = draw.shape(s)
            if g.bounds[2] < x0 or g.bounds[0] > x0 + w: continue
            for p in draw.rings(g):
                for r in p: cv2.polylines(q, [np.round((np.array(r) - (x0, 0) + .5) * k).astype(np.int32)], True, (255, 255, 0) if draw.small(s['name']) or draw.ISDOT(s['name']) else (60, 60, 255), 1, cv2.LINE_AA)
    t = lambda s, x, y: cv2.putText(q, str(s), (x, y), 0, .5, (80, 255, 80), 1, cv2.LINE_AA); c = lambda v: (60, 150, 60) if v % 100 == 0 else (110, 90, 40)
    for x in range(-(-x0 // 50) * 50, x0 + w, 50): X = int((x - x0) * k); cv2.line(q, (X, 0), (X, q.shape[0]), c(x), 1); t(x, X + 2, 14)
    for y in range(0, 1000, 50): Y = int(y * k); cv2.line(q, (0, Y), (q.shape[1], Y), c(y), 1); t(y, 2, Y - 3)
    cv2.imwrite(out, q)

def raw(src, out, k):
    X0, W, cur = 0.0, {}, None; j = lambda P: ' '.join(','.join(f'{v:.1f}' for v in q) for q in P)
    for l in open(src, encoding='utf-8'):
        l = l.strip()
        if not l or l[0] == '#': continue
        if l[0] == '@': X0 = float(l[1:]); continue
        if l[0] == '=': cur = l; W.setdefault(cur, []); continue
        p = [q.strip() for q in l.split('|')]; n, o = p[0], p[2] if len(p) > 2 else ''; S = [[tuple(map(float, q.split(','))) for q in s.split()] for s in p[1].split('/')]; a = S[0][0]; x, y = X0 + a[0] / k, a[1] / k; whole = 'whole'
        if n == 'drop': P = j([(x + 11, y - 15, 4), (x + 4, y - 6, 13), (x - 2, y + 3, 22), (x - 3, y + 8, 20)])
        elif n == 'ring': r = (a[2] if len(a) > 2 else 20) * .64; P = j([(x + r * .85 * math.cos(i * math.pi / 4), y + r * 1.06 * math.sin(i * math.pi / 4), r * .66) for i in range(9)])
        elif n == 'shad': n, g, f = 'shadda', a[2] if len(a) > 2 else 1, lambda *v: (x + v[0] * g, y + v[1] * g, v[2] * g ** .5); P = j([f(-30, -24, 12), f(-28, 4, 12), f(-24, 20, 11), f(-8, 19, 11), f(0, 12, 11), f(0, -16, 10)]) + ' / ' + j([f(0, 12, 10), f(8, 20, 11), f(24, 18, 11), f(30, 4, 12), f(30, -24, 11)])
        else: P = ' / '.join(j([(X0 + q[0] / k, q[1] / k, *q[2:]) for q in s]) for s in S); whole = 'whole' if all(len(q) > 2 for s in S for q in s) else ''
        W[cur].append(' | '.join([n, P] + ([o or whole] if o or whole else [])))
    open(out, 'w', encoding='utf-8').write('\n'.join('\n'.join([w.split('#')[0]] + v) for w, v in W.items()) + '\n')

if __name__ == '__main__':
    a = sys.argv[1:]; opt = lambda n, d, c=1: a[a.index(n) + 1:a.index(n) + 1 + c] if n in a else d; m, k = int(opt('--m', [60])[0]), float(opt('--k', [1.9])[0])
    if a[0] == 'ink': ink(a[1], a[2], m)
    elif a[0] == 'grid': b = opt('--box', None, 2); grid(a[1], a[2], int(b[0]), int(b[1]), k, m, opt('--over', [None])[0])
    elif a[0] == 'raw': raw(a[1], a[2], k)
