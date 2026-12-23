#!/usr/bin/env python3
"""Compare the colour of the same field on reference photos and on our frame, by numbers (docs/METHODS.md).
  compare-colour.py photo1.jpg:x,y,w,h photo2.jpg:x,y,w,h ... frame.jpg:x,y,w,h     the last one is ours; without :x,y,w,h the whole picture
Prints mean L a b, contrast (spread of L) and chroma (mean distance from grey), and ours against the mean of the photos. Give several photos in different light. Needs Pillow and numpy."""
import sys
import numpy as np
from PIL import Image

def lab(path, box):
    im = Image.open(path).convert('RGB')
    if box: x, y, w, h = box; im = im.crop((x, y, x + w, y + h))
    im.thumbnail((800, 800)); c = np.asarray(im, float) / 255
    c = np.where(c <= .04045, c / 12.92, ((c + .055) / 1.055) ** 2.4)                                   # sRGB -> linear -> XYZ (D65) -> Lab
    X = c @ np.array([[.4124, .2126, .0193], [.3576, .7152, .1192], [.1805, .0722, .9505]]) / np.array([.9505, 1, 1.089])
    f = np.where(X > .008856, np.cbrt(X), 7.787 * X + 16 / 116); L, a, b = 116 * f[..., 1] - 16, 500 * (f[..., 0] - f[..., 1]), 200 * (f[..., 1] - f[..., 2])
    return np.array([L.mean(), a.mean(), b.mean(), L.std(), np.hypot(a, b).mean()])

def arg(s):
    p, _, q = s.rpartition(':'); v = q.split(',')
    return (p, tuple(map(int, v))) if p and len(v) == 4 else (s, None)

if len(sys.argv) < 3: sys.exit(__doc__)
R = [lab(*arg(s)) for s in sys.argv[1:]]; row = lambda n, v: print(f'{n[-34:]:>34} ' + ' '.join(f'{x:8.1f}' for x in v))
print(' ' * 34, *(f'{h:>8}' for h in ('L', 'a', 'b', 'contrast', 'chroma')))
for s, v in zip(sys.argv[1:], R): row(arg(s)[0], v)
m = np.mean(R[:-1], 0); row('ours minus photos', R[-1] - m); print(f'chroma {100 * R[-1][4] / max(m[4], .1):.0f} %, contrast {100 * R[-1][3] / max(m[3], .1):.0f} % of the photos')
