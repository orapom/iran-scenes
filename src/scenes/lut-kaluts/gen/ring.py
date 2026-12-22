# Author-time: the skyline of the ranges round the Kaluts, from SRTM (public domain): for 720 bearings in the scene's frame
# (0 = -z, turning to +x), the height angle (hundredths of a degree, earth's curve and mean refraction in) of the highest
# land 9-40 km off and 40-140 km off.   python3 ring.py <dir with N..E...hgt>  ->  <dir>/ring.json (read by plan.py)
import sys, math, json, os, numpy as np
D = sys.argv[1]; V = (30.806605, 57.777864); H = 157; EYE = 327.2; T = {}
def tile(n, e):
    if (n, e) not in T:
        f = f'{D}/N{n}E{e:03d}.hgt'; T[n, e] = np.fromfile(f, dtype='>i2').reshape(3601, 3601) if os.path.exists(f) else None
    return T[n, e]
out = [[], []]
for i in range(720):
    b = math.radians(H + i / 2)
    for k, (a, z, st) in enumerate(((9000, 40000, 90), (40000, 140000, 250))):
        d = np.arange(a, z, st); la = V[0] + d * math.cos(b) / 110860; lo = V[1] + d * math.sin(b) / (111320 * math.cos(math.radians(V[0]))); h = np.zeros(len(d))
        for n, e in set(zip(np.floor(la).astype(int), np.floor(lo).astype(int))):
            t = tile(n, e); m = (np.floor(la) == n) & (np.floor(lo) == e)
            if t is not None: h[m] = t[((n + 1 - la[m]) * 3600).astype(int), ((lo[m] - e) * 3600).astype(int)]
        h = np.maximum(h, 0); ang = np.degrees(np.arctan2(h - EYE - d * d * .87 / 12742000, d)); out[k].append(int(round(float(ang.max()) * 100)))
json.dump(out, open(f'{D}/ring.json', 'w')); print([out[1][j] for j in range(0, 720, 24)], [out[0][j] for j in range(0, 720, 24)])
