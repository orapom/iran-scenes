# make-dem.py <dem13.png> <out.js>: the two mountains' heights every 24 m, out of the SRTM 1 arc-second data (AWS Terrarium tiles, zoom 13,
# seven by seven from tile 5266, 3382), in the scene's metres; the coarse grid of the whole land is ../dem.js
import math, sys, base64, numpy as np
from PIL import Image
a = np.asarray(Image.open(sys.argv[1]).convert('RGB')).astype(float); H = a[..., 0] * 256 + a[..., 1] + a[..., 2] / 256 - 32768
x0, z0, d, nx, nz = 404, -2380, 24, 82, 163; n = 2 ** 13 * 256
x, z = np.meshgrid(x0 + d * np.arange(nx), z0 + d * np.arange(nz)); lat = 29.778252 - z / 111320; lon = 51.570787 + x / 96630
u = (lon + 180) / 360 * n - 5266 * 256 - .5; v = (1 - np.arcsinh(np.tan(np.radians(lat))) / math.pi) / 2 * n - 3382 * 256 - .5
i, j = np.floor(u).astype(int), np.floor(v).astype(int); f, g = u - i, v - j
h = (H[j, i] * (1 - f) + H[j, i + 1] * f) * (1 - g) + (H[j + 1, i] * (1 - f) + H[j + 1, i + 1] * f) * g - 807
# single points standing out of (or sunk into) their neighbours by more than 9 m are the radar's faults on the ridges
p = np.pad(h, 1, 'edge'); med = np.median(np.stack([p[1 + a:p.shape[0] - 1 + a, 1 + c:p.shape[1] - 1 + c] for a in (-1, 0, 1) for c in (-1, 0, 1)]), 0); bad = abs(h - med) > 9; print(bad.sum(), 'mended'); h = np.where(bad, med, h)
b = base64.b64encode(np.round(h * 10).astype('<i2').tobytes()).decode()
open(sys.argv[2], 'w').write(f"""// The two mountains beside Tang-e Chogan every {d} m, heights in decimetres over the columns' ground. SRTM 1 arc-second (public domain) by way of
// the AWS Terrarium tiles; made by make-dem.py. The ravines between the beds stand in it where the satellite picture shows them.
export const FINE = {{ x0: {x0}, z0: {z0}, d: {d}, nx: {nx}, nz: {nz},
  b64: '{b}' }};
"""); print(h.min(), h.max(), len(b))
