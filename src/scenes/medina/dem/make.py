# Makes ridge-data.js: the land round Medina from 1.5 to 34 km, in rings about a point between the two opening views.
#   python3 src/scenes/medina/dem/make.py <folder for the tiles>      (needs numpy and Pillow; fetches 25 small tiles once)
# Data: SRTM 1 arc-second (public domain), served as Terrarium tiles (AWS open data, elevation-tiles-prod), zoom 11 (about 70 m a pixel).
import base64, math, os, sys, urllib.request
import numpy as np
from PIL import Image
D, LAT, LON, N = sys.argv[1], 24.4672, 39.6111, 2 ** 11; os.makedirs(D, exist_ok=True)
tx = int((LON + 180) / 360 * N) - 2; ty = int((1 - math.asinh(math.tan(math.radians(LAT))) / math.pi) / 2 * N) - 2
H = np.zeros((1280, 1280))
for i in range(5):
    for j in range(5):
        f = os.path.join(D, f'{tx + i}_{ty + j}.png')
        if not os.path.exists(f): urllib.request.urlretrieve(f'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/11/{tx + i}/{ty + j}.png', f)
        a = np.asarray(Image.open(f).convert('RGB')).astype(float); H[j * 256:j * 256 + 256, i * 256:i * 256 + 256] = a[..., 0] * 256 + a[..., 1] + a[..., 2] / 256 - 32768
def h(x, z):   # scene metres (x east, z south)
    lat = LAT - z / 110770; u = ((LON + x / 101330 + 180) / 360 * N - tx) * 256 - .5; v = ((1 - np.arcsinh(np.tan(np.radians(lat))) / math.pi) / 2 * N - ty) * 256 - .5
    i = np.clip(np.floor(u).astype(int), 0, 1278); j = np.clip(np.floor(v).astype(int), 0, 1278); f, g = u - i, v - j
    return (H[j, i] * (1 - f) + H[j, i + 1] * f) * (1 - g) + (H[j + 1, i] * (1 - f) + H[j + 1, i + 1] * f) * g
gx, gz = np.meshgrid(np.arange(-200, 260, 30), np.arange(-300, 200, 30)); base = float(np.median(h(gx, gz)))   # the mosque's court is y 0
CX, CZ, NA, NR, R0, R1 = 290, -20, 480, 42, 1500, 34000
R = R0 * (R1 / R0) ** (np.arange(NR) / (NR - 1)); out = np.zeros((NR, NA))
for k in range(NR):
    lo, hi = (R[k] * R[max(k - 1, 0)]) ** .5, (R[k] * R[min(k + 1, NR - 1)]) ** .5; r = np.linspace(lo, hi, 9)
    for a in range(NA):
        A = a / NA * 2 * math.pi; e = h(CX + math.sin(A) * r, CZ - math.cos(A) * r) - base - r * r / (2 * 6371000 * 1.15)   # the earth's curve, with refraction
        t = min(1, max(0, (R[k] - 1500) / 1700)); t = t * t * (3 - 2 * t)
        out[k, a] = (e.max() if R[k] > 3000 else np.median(e)) * t - 0.8 * (1 - t)   # crests are kept; the town's plain runs into the scene's ground
q = np.round(out / 2).astype(int); b = bytearray()   # 2 m steps, differences along each ring, zigzag varints
for row in q:
    p = 0
    for v in row:
        d = int(v) - p; p = int(v); d = d * 2 if d >= 0 else -d * 2 - 1
        while d > 127: b.append(d & 127 | 128); d >>= 7
        b.append(d)
open(os.path.join(os.path.dirname(__file__), '..', 'ridge-data.js'), 'w').write(f'// Made by dem/make.py from SRTM 1 arc-second elevation data (public domain). Heights in 2 m steps over the mosque\'s court,\n// {NR} rings of {NA} points from {R0} m to {R1} m; differences along each ring as zigzag varints.\nexport const RINGS = {{ x: {CX}, z: {CZ}, na: {NA}, nr: {NR}, r0: {R0}, r1: {R1}, step: 2 }};\nexport const DATA = \'{base64.b64encode(bytes(b)).decode()}\';\n')
print('court', round(base, 1), 'm; highest', round(float(out.max())), 'm;', len(b), 'bytes')
