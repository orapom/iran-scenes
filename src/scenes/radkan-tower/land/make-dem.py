# Writes dem.js: true ground heights round the tower on a grid of bearings and distances, from the open "Terrarium" elevation
# tiles (SRTM 1 arc-second, public domain). Run: python3 make-dem.py <folder for the tiles>
import base64, math, os, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
import numpy as np
from PIL import Image
LAT, LON, DIR = 36.77621, 59.03128, sys.argv[1]
AZ = 720                                                       # half a degree
R = list(np.geomspace(100, 6000, 34)) + list(np.geomspace(6000, 60000, 76))[1:] + list(np.geomspace(60000, 125000, 14))[1:]
C = {}
def tile(z, x, y):
    k = (z, x, y)
    if k not in C:
        f = f'{DIR}/{z}_{x}_{y}.png'
        if not os.path.exists(f): subprocess.run(['curl', '-s', '-m', '30', '-o', f, f'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png'], check=True)
        a = np.asarray(Image.open(f).convert('RGB')).astype(np.float32); C[k] = a[..., 0] * 256 + a[..., 1] + a[..., 2] / 256 - 32768
    return C[k]
def mosaic(z, km):
    n = 2 ** z; dl = km / 110; dn = km / (111 * math.cos(math.radians(LAT)))
    X = lambda lo: int((lo + 180) / 360 * n); Y = lambda la: int((1 - math.asinh(math.tan(math.radians(la))) / math.pi) / 2 * n)
    x0, x1, y0, y1 = X(LON - dn), X(LON + dn), Y(LAT + dl), Y(LAT - dl)
    T = [(z, x, y) for x in range(x0, x1 + 1) for y in range(y0, y1 + 1)]; list(ThreadPoolExecutor(8).map(lambda t: tile(*t), T))
    return np.block([[tile(z, x, y) for x in range(x0, x1 + 1)] for y in range(y0, y1 + 1)]), x0 * 256, y0 * 256, n * 256
def sampler(z, km):
    A, ox, oy, n = mosaic(z, km)
    def f(e, nn):
        lat = LAT + nn / 110960; lon = LON + e / (111320 * math.cos(math.radians(LAT)))
        X = (lon + 180) / 360 * n - .5 - ox; Y = (1 - np.arcsinh(np.tan(np.radians(lat))) / math.pi) / 2 * n - .5 - oy
        x = X.astype(int); y = Y.astype(int); a = X - x; b = Y - y
        return (A[y, x] * (1 - a) + A[y, x + 1] * a) * (1 - b) + (A[y + 1, x] * (1 - a) + A[y + 1, x + 1] * a) * b
    return f
near, far = sampler(13, 4), sampler(10, 130); rng = np.random.default_rng(1)
az = np.radians(np.arange(AZ) * 360 / AZ); H = np.zeros((len(R), AZ))
for i, r in enumerate(R):
    f = near if r < 3400 else far; dr = r * (0.065 if r < 6000 else 0.031)
    s = 24 if r < 6000 else 5; S = []
    # near the tower the data's own noise (a few metres) is taken out with a wide soft window; far away the ridges are kept
    for k in range(s):
        if r < 6000: g = rng.normal(0, 1, 2) * min(130, max(60, r * .08)); S.append(f(r * np.sin(az) + g[0], r * np.cos(az) + g[1]))
        else: rr = r + dr * (k / (s - 1) - .5); S.append(f(rr * np.sin(az), rr * np.cos(az)))
    S = np.array(S); H[i] = S.mean(0) if r < 6000 else S.mean(0) * .45 + S.max(0) * .55
g = rng.normal(0, 60, (200, 2)); h0 = float(near(g[:, 0], g[:, 1]).mean())
Q = np.round((H - h0) * 2).astype(np.int32)                    # half metres above the tower's ground
D = np.diff(Q, axis=1, prepend=0); D[1:, 0] = np.diff(Q[:, 0])   # differences along each ring: small numbers, two bytes each
assert abs(D).max() < 32767
b = D.astype('<i2'); lo = b.view(np.uint8).reshape(-1, 2)
txt = base64.b64encode(lo.T.tobytes()).decode()
out = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'dem.js')
open(out, 'w').write('// Ground heights round the tower (half metres above its foot), made by make-dem.py from SRTM 1 arc-second (public domain,\n// Terrarium tiles). Rings of 720 bearings (half a degree, clockwise from north); differences, low bytes first, in base64.\n'
  f'export const AZ = {AZ}, R = [{",".join(str(round(float(r))) for r in R)}];\nexport const DATA = \'{txt}\';\n')
print('foot of the tower', round(h0, 1), 'm;', len(R), 'rings;', os.path.getsize(out) // 1024, 'KB')
for a in (30, 45, 60, 90, 114, 120, 126, 180, 225, 240, 300): 
    e = [math.degrees(math.atan2(H[i][a * 2] - h0 - 1.3 - r * r * .87 / 12742000, r)) for i, r in enumerate(R)]; k = int(np.argmax(e)); print(a, 'skyline %.2f deg at %.0f km, %d m' % (e[k], R[k] / 1000, H[k][a * 2]))
