#!/usr/bin/env python3
"""How much of the ground the writing covers on a photo, to give a text of one's own the same weight (`dense: { ink: ... }`, ../README.md):
  python3 src/lib/script/bake/share.py photo.jpg "x,y x,y x,y x,y" [--field "u,v u,v ..."] [--dark] [--like 750] [--sheet check.png] [--flat flat.png]
The four corners of the written field from the upper left clockwise; --field: its outline inside them, in shares, if it is no rectangle; --dark: dark letters on a light
ground. Letters are told from the ground against the light around them (gloss and shade drop out). --sheet shows what was taken as writing: look at it, flowers in
the letters' colour count too. A photo with fewer than about 12 pixels to a letter's stroke gives too much: --like N
makes the field N pixels broad first, so that one's own picture (bake.py --sheet) is measured as coarse as the photo; compare those two numbers."""
import argparse, sys
import numpy as np, cv2
A = argparse.ArgumentParser(); A.add_argument('photo'); A.add_argument('corners'); A.add_argument('--field'); A.add_argument('--dark', action='store_true'); A.add_argument('--like', type=int); A.add_argument('--sheet'); A.add_argument('--flat'); A = A.parse_args()
im = cv2.imread(A.photo); assert im is not None, f'cannot read {A.photo}'
p = np.float32([[float(v) for v in q.split(',')] for q in A.corners.split()]); assert p.shape == (4, 2), 'four corners'
w = (np.hypot(*(p[1] - p[0])) + np.hypot(*(p[2] - p[3]))) / 2; h = (np.hypot(*(p[3] - p[0])) + np.hypot(*(p[2] - p[1]))) / 2; H = 400; W = int(round(H * w / h))
f = cv2.warpPerspective(im, cv2.getPerspectiveTransform(p, np.float32([[0, 0], [W, 0], [W, H], [0, H]])), (W, H), flags=cv2.INTER_CUBIC)
if A.like: f = cv2.resize(cv2.resize(f, (A.like, round(A.like * H / W)), interpolation=cv2.INTER_AREA), (W, H), interpolation=cv2.INTER_CUBIC)
if A.flat: cv2.imwrite(A.flat, f)
field = np.zeros((H, W), np.uint8); q = [[float(v) for v in c.split(',')] for c in A.field.split()] if A.field else [[0, 0], [1, 0], [1, 1], [0, 1]]; cv2.fillPoly(field, [np.array([(u * W, v * H) for u, v in q]).round().astype(np.int32)], 1); field = field > 0
g = f.min(2).astype(np.float32) if not A.dark else 255 - f.max(2).astype(np.float32)      # white and gilt letters stand out in the weakest channel, coloured scrolls do not
g = cv2.GaussianBlur(g, (0, 0), 1.2); lo = cv2.GaussianBlur(cv2.erode(g, np.ones((61, 61))), (0, 0), 30); hi = cv2.GaussianBlur(cv2.dilate(g, np.ones((61, 61))), (0, 0), 30); ink = (g - lo > .5 * np.maximum(hi - lo, 40)) & field
n, L, S, _ = cv2.connectedComponentsWithStats(ink.astype(np.uint8), connectivity=8); big = [i for i in range(1, n) if max(S[i][2:4]) > .3 * H]; letters = np.isin(L, big)
print(f'ink {ink.sum() / field.sum():.3f} of the field; {letters.sum() / field.sum():.3f} in pieces higher or longer than a third of it, {(ink & ~letters).sum() / field.sum():.3f} in small ones (dots, signs)')
if A.sheet: o = f.copy(); o[ink] = (o[ink] * .3 + np.array([60, 60, 255]) * .7).astype(np.uint8); o[~field] //= 3; cv2.imwrite(A.sheet, np.vstack([f, o]))
