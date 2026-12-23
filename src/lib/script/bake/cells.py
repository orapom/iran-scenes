#!/usr/bin/env python3
"""Square Kufic (banna'i): the writing is the brick grid itself. This reads the grid off a photo, cell by cell, for `cells` in texts.mjs:
  python3 src/lib/script/bake/cells.py photo.jpg "x,y x,y x,y x,y" 23x23 [--dark] [--sheet check.png]
The four corners of the written field in the photo: top left, top right, bottom right, bottom left (photo pixels). --dark: dark letters
on a light ground. It prints the rows ("#" letter, "." ground, "?" unsure: look at the photo). Never fill a "?" by guessing from the
text: if a cell cannot be seen and the letter hangs on it, the field stays plain. Then read the words from the grid and have them read back."""
import sys
import numpy as np
def rows(img, corners, n, m, dark=False):
    import cv2
    q = 12; M = cv2.getPerspectiveTransform(np.float32(corners), np.float32([[0, 0], [n * q, 0], [n * q, m * q], [0, m * q]])); f = cv2.cvtColor(cv2.warpPerspective(img, M, (n * q, m * q), flags=cv2.INTER_AREA), cv2.COLOR_BGR2LAB).astype(np.float32)
    v = np.array([[np.median(f[j * q + 3:j * q + q - 3, i * q + 3:i * q + q - 3].reshape(-1, 3), 0) for i in range(n)] for j in range(m)], np.float32)    # the middle of every cell: joints left out
    _, lab, cen = cv2.kmeans(v.reshape(-1, 3), 2, None, (3, 50, .1), 8, cv2.KMEANS_PP_CENTERS); a = int(np.argmin(cen[:, 0]) if dark else np.argmax(cen[:, 0])); d = np.linalg.norm(v[:, :, None] - cen[None, None], axis=3); t = d[:, :, 1 - a] / (d.sum(2) + 1e-6)
    return [''.join('#' if x > .62 else '.' if x < .38 else '?' for x in r) for r in t], f, q
def polygon(R):                              # the cells as one shape, 100 units each, y up; cells that meet only at a corner stay apart
    from shapely.geometry import box
    from shapely.ops import unary_union
    return unary_union([box(i * 100, (len(R) - 1 - j) * 100, i * 100 + 100, (len(R) - j) * 100) for j, r in enumerate(R) for i, c in enumerate(r) if c == '#'])
if __name__ == '__main__':
    import cv2
    a = sys.argv[1:]; dark = '--dark' in a; sheet = a[a.index('--sheet') + 1] if '--sheet' in a else None; img = cv2.imread(a[0]); n, m = map(int, a[2].lower().split('x')); R, f, q = rows(img, [tuple(map(float, p.split(','))) for p in a[1].split()], n, m, dark)
    print('cells: [\n' + ',\n'.join(f"  '{r}'" for r in R) + '\n]'); u = sum(r.count('?') for r in R); print(f'{u} cells unsure' if u else 'every cell clear')
    if sheet: g = cv2.cvtColor(np.uint8(f), cv2.COLOR_LAB2BGR); s = np.kron(np.array([[{'#': 0, '.': 255, '?': 128}[c] for c in r] for r in R], np.uint8), np.ones((q, q), np.uint8)); cv2.imwrite(sheet, cv2.resize(np.hstack([g, cv2.merge([s] * 3)]), None, fx=3, fy=3, interpolation=0))
