#!/usr/bin/env python3
"""Photos for a drawing (they stay outside the repo; ../README.md).
  photos.py flat best.jpg out.png --corners x,y x,y x,y x,y --size w h [--others b.jpg c.jpg ...]   the panel laid flat, 1 pixel a millimetre: the best photo by its corners (upper left, upper right, lower
                                                                                                   right, lower left; pixels), the others by matching them to it -> out-b.png, out-c.png
  photos.py grid flat.png out.png x y w h [--k 2]       a piece enlarged under a 5 cm grid, to read points off
  photos.py bands photo.png render.png                  contrast band by band, both the same piece and the same size: where they differ, the grain is wrong"""
import sys
from pathlib import Path
import cv2
import numpy as np
a = sys.argv[1:]
def opt(n, c=None):
    if n not in a: return []
    i = a.index(n) + 1; j = i
    while j < len(a) and not a[j].startswith('--') and (c is None or j < i + c): j += 1
    return a[i:j]
def flat():
    w, h = map(int, opt('--size', 2)); src = np.float32([[float(v) for v in q.split(',')] for q in opt('--corners', 4)]); im = cv2.imread(a[1]); M = cv2.getPerspectiveTransform(src, np.float32([[0, 0], [w, 0], [w, h], [0, h]])); cv2.imwrite(a[2], cv2.warpPerspective(im, M, (w, h), flags=cv2.INTER_AREA))
    cl, sf = cv2.createCLAHE(3, (8, 8)), cv2.SIFT_create(15000, contrastThreshold=.008)
    def feat(i): g = cv2.cvtColor(i, cv2.COLOR_BGR2GRAY); s = min(1, 2000 / max(g.shape)); k, d = sf.detectAndCompute(cl.apply(cv2.resize(g, None, fx=s, fy=s, interpolation=cv2.INTER_AREA)), None); return np.float32([q.pt for q in k]) / s, d
    P0, d0 = feat(im); P0 = cv2.perspectiveTransform(P0[None], M)[0]; near = (P0 > -300).all(1) & (P0[:, 0] < w + 300) & (P0[:, 1] < h + 300); P0, d0 = P0[near], d0[near]
    for f in opt('--others'):
        i = cv2.imread(f); P, d = feat(i); g = [m for m, n in cv2.BFMatcher().knnMatch(d, d0, k=2) if m.distance < .8 * n.distance]
        if len(g) < 14: print(f, 'no match'); continue
        H, ok = cv2.findHomography(P[[m.queryIdx for m in g]], P0[[m.trainIdx for m in g]], cv2.USAC_MAGSAC, 25); n = int(ok.sum()) if ok is not None else 0; print(f, n, 'points agree' + ('' if n >= 25 else ': too few, look at it'))
        if H is not None: o = Path(a[2]); cv2.imwrite(str(o.with_name(o.stem + '-' + Path(f).stem + '.png')), cv2.warpPerspective(i, H, (w, h), flags=cv2.INTER_CUBIC))
def grid():
    x0, y0, w, h = map(int, a[3:7]); k = int((opt('--k', 1) or [2])[0]); c = cv2.resize(cv2.imread(a[1])[y0:y0 + h, x0:x0 + w], None, fx=k, fy=k, interpolation=cv2.INTER_CUBIC); o = c.copy()
    for x in range((x0 + 49) // 50 * 50, x0 + w, 50): cv2.line(o, ((x - x0) * k, 0), ((x - x0) * k, h * k), (255, 255, 0) if x % 100 == 0 else (0, 255, 255), 1)
    for y in range((y0 + 49) // 50 * 50, y0 + h, 50): cv2.line(o, (0, (y - y0) * k), (w * k, (y - y0) * k), (255, 255, 0) if y % 100 == 0 else (0, 255, 255), 1)
    c = cv2.addWeighted(o, .4, c, .6, 0); put = lambda s, p: [cv2.putText(c, s, p, 0, .6, q, t) for q, t in (((0, 0, 0), 4), ((255, 255, 255), 1))]
    for x in range((x0 + 99) // 100 * 100, x0 + w, 100): [put(str(x), ((x - x0) * k + 3, y)) for y in (14, h * k // 2)]
    for y in range((y0 + 99) // 100 * 100, y0 + h, 100): [put(str(y), (x, (y - y0) * k - 3)) for x in (2, w * k // 2)]
    cv2.imwrite(a[2], c)
def bands():
    print('blur (px)      ', '  '.join(f'{p}-{q}' for p, q in B))
    for f in a[1:]: l = np.log(cv2.imread(f).astype(np.float32).mean(2) + 14); g = lambda s: l if s == 0 else cv2.GaussianBlur(l, (0, 0), s); print(f'{Path(f).name:15.15}', ' '.join(f'{(g(p) - g(q)).std():.3f}' for p, q in B))
B = ((0, 1), (1, 2), (2, 4), (4, 8), (8, 16), (16, 32), (32, 64))
{'flat': flat, 'grid': grid, 'bands': bands}[a[0]]()
