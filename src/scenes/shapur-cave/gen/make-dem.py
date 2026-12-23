# The land round the cave from SRTM 1 arc-second (public domain) via the Terrarium tiles, zoom 14.
# python3 make-dem.py <cache dir>   writes ../dem.js. Needs numpy and pillow.
import base64, math, os, subprocess, sys
import numpy as np
from PIL import Image
LAT, LON, ALT = 29.80784, 51.61180, 1320
X0, Z0, D, N = -3600, -2400, 30, 241          # x east, z south; 7.2 km square, mostly to the south (the view)
cache = sys.argv[1]; os.makedirs(cache, exist_ok=True); tiles = {}
def tile(x, y):
    if (x, y) not in tiles:
        f = f'{cache}/t_14_{x}_{y}.png'
        if not os.path.exists(f):
            subprocess.run(['curl', '-s', '-m', '40', '-o', f, f'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/14/{x}/{y}.png'], check=True)
        a = np.array(Image.open(f).convert('RGB')).astype(float)
        tiles[x, y] = a[..., 0] * 256 + a[..., 1] + a[..., 2] / 256 - 32768
    return tiles[x, y]
def px(i, j): return tile(i // 256, j // 256)[j % 256, i % 256]
def height(x, z):
    la, lo = LAT - z / 110850, LON + x / (111320 * math.cos(math.radians(LAT))); n = 2 ** 14 * 256
    u = (lo + 180) / 360 * n - .5; v = (1 - math.asinh(math.tan(math.radians(la))) / math.pi) / 2 * n - .5
    i, j = int(u), int(v); a, b = u - i, v - j
    return (px(i, j) * (1 - a) + px(i + 1, j) * a) * (1 - b) + (px(i, j + 1) * (1 - a) + px(i + 1, j + 1) * a) * b
h = np.array([[round((height(X0 + c * D, Z0 + r * D) - ALT) * 10) for c in range(N)] for r in range(N)], '<i2')
out = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'dem.js')
open(out, 'w').write(f'''// The land round the cave: SRTM 1 arc-second (public domain) via the Terrarium tiles, made by gen/make-dem.py.
// Row by row from the north-west: x east from {X0} m, z south from {Z0} m, every {D} m, {N} x {N}; int16 little-endian,
// decimetres above the first terrace (y = 0 is {ALT} m above sea level).
export const DEM = {{ x0: {X0}, z0: {Z0}, d: {D}, n: {N},
  b64: '{base64.b64encode(h.tobytes()).decode()}' }};
''')
print(h.min() / 10, h.max() / 10, 'at origin', h[80, 120] / 10, os.path.getsize(out))
