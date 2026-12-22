# Makes ../dem.js (the land round the gorge, 20 m cells) and ../far-dem.js (the plain and the ridges, by bearing and distance)
# from public elevation tiles (Terrarium, SRTM here). Author time only.
#   python3 make-dem.py <d14.png box tile> <z12.npz: A, x0, y0> <out dir>
import sys, math, base64, numpy as np
from PIL import Image
from scipy.ndimage import map_coordinates, gaussian_filter
near, z12, out = sys.argv[1:]
im = np.array(Image.open(near).convert('RGB')).astype(float); A = im[..., 0] * 256 + im[..., 1] + im[..., 2] / 256 - 32768 - 900
A = gaussian_filter(A, 1.0); H, W = A.shape; la0, la1, lo0, lo1 = 29.630, 29.642, 51.670, 51.686
x0, z0, c, nx, nz = -640, -700, 20, 75, 63
X, Z = np.meshgrid(x0 + c * np.arange(nx), z0 + c * np.arange(nz)); lat = 29.6353 - Z / 110850; lon = 51.6770 + X / 96764
B = map_coordinates(A, [(la1 - lat) / (la1 - la0) * H - .5, (lon - lo0) / (lo1 - lo0) * W - .5], order=3, mode='nearest')
b64 = lambda a: base64.b64encode(np.round(a * 10).astype('<i2').tobytes()).decode()
open(out + '/dem.js', 'w').write(f'// Heights round the gorge (dm over 900 m), from public elevation tiles (SRTM); made by bake/make-dem.py\nexport const DEM = {{ x0: {x0}, z0: {z0}, cell: {c}, nx: {nx}, nz: {nz}, b64: "{b64(B)}" }};\n')
D = np.load(z12); F = D['A'] - 900; n = 4096
brg = np.arange(0, 360, 0.5); r = np.array([500 * (15500 / 500) ** (i / 89) for i in range(90)])
R, T = np.meshgrid(r, np.radians(brg)); X = np.sin(T) * R; Z = -np.cos(T) * R
lat = 29.6353 - Z / 110850; lon = 51.6770 + X / 96764
u = ((lon + 180) / 360 * n - int(D['x0'])) * 256 - .5; v = ((1 - np.arcsinh(np.tan(np.radians(lat))) / math.pi) / 2 * n - int(D['y0'])) * 256 - .5
P = map_coordinates(F, [v, u], order=1, mode='nearest')
open(out + '/far-dem.js', 'w').write(f'// Heights of the plain and the ridges (dm over 900 m): {len(brg)} bearings from north by {len(r)} distances, 500 m to 15.5 km\n// (geometric), from public elevation tiles (SRTM); made by bake/make-dem.py\nexport const FAR = {{ nb: {len(brg)}, nr: {len(r)}, r0: 500, r1: 15500, b64: "{b64(P)}" }};\n')
print(B.min(), B.max(), P.min(), P.max(), v.min(), v.max(), u.min(), u.max(), F.shape)
