# The land round the site from Terrarium tiles (zoom 14; here SRTM 1 arc-second, public domain).
# python3 make-dem.py <cache dir>   writes ../dem.js: a near grid (30 m) and a far one (400 m, to the mountains on the west).
import base64, math, os, subprocess, sys
import numpy as np
from PIL import Image
LAT, LON = 30.5953, 61.3264
cache = sys.argv[1]; os.makedirs(cache, exist_ok=True); tiles = {}
def tile(z, x, y):
    if (z, x, y) not in tiles:
        f = f'{cache}/t_{z}_{x}_{y}.png'
        if not os.path.exists(f):
            subprocess.run(['curl', '-sf', '-m', '40', '-o', f, f'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png'], check=True)
        a = np.array(Image.open(f).convert('RGB')).astype(float); tiles[z, x, y] = a[..., 0] * 256 + a[..., 1] + a[..., 2] / 256 - 32768
    return tiles[z, x, y]
def height(zm, x, z):
    px = lambda i, j: tile(zm, i // 256, j // 256)[j % 256, i % 256]
    la, lo = LAT - z / 110860, LON + x / (111320 * math.cos(math.radians(LAT))); n = 2 ** zm * 256
    u = (lo + 180) / 360 * n - .5; v = (1 - math.asinh(math.tan(math.radians(la))) / math.pi) / 2 * n - .5; i, j = int(u), int(v); a, b = u - i, v - j
    return (px(i, j) * (1 - a) + px(i + 1, j) * a) * (1 - b) + (px(i, j + 1) * (1 - a) + px(i + 1, j + 1) * a) * b
def grid(zm, x0, z0, d, n): return np.array([[height(zm, x0 + c * d, z0 + r * d) for c in range(n)] for r in range(n)])
if __name__ == '__main__':
    N = grid(14, -1800, -1800, 30, 121); F = grid(9, -80000, -80000, 2000, 81)
    np.save(cache + '/near.npy', N); np.save(cache + '/far.npy', F); print('near', N.min(), N.max(), 'far', F.min(), F.max())
