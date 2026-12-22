# Makes ../data/dem.js and ../data/lines.js: the real land and the real waters and ways round Damavand, in the scene's frame.
#   python3 src/scenes/damavand/dem/make.py <folder>
# <folder> holds N35E051.hgt N35E052.hgt N36E051.hgt N36E052.hgt (SRTM 1 arc-second tiles, public domain, from
# https://elevation-tiles-prod.s3.amazonaws.com/skadi/N35/N35E051.hgt.gz ...) and osm.json (an Overpass extract of the
# waterways, water, highways, peaks and huts in 35.78,51.72,36.10,52.24; OpenStreetMap contributors, ODbL 1.0).
# Frame: metres; the origin is the opening viewpoint; -z looks along the compass bearing HEADING, +x to its right;
# y = height above sea level - 2500.
import sys, json, base64, os
import numpy as np
from scipy.ndimage import map_coordinates, gaussian_filter
SUMMIT = (35.9553, 52.1092); KE = 111320 * np.cos(np.radians(35.95)); KN = 110960.0
EYE = (-10690.0, -5990.0); HEADING = 50.0; ALT = 2500.0      # the viewpoint, metres east and north of the summit's node
c, s = np.cos(np.radians(HEADING)), np.sin(np.radians(HEADING))
to_en = lambda x, z: (EYE[0] + x * c - z * s, EYE[1] - x * s - z * c)
def to_xz(e, n): e = e - EYE[0]; n = n - EYE[1]; return e * c - n * s, -(e * s + n * c)
src = sys.argv[1]; out = os.path.join(os.path.dirname(__file__), '..', 'data'); os.makedirs(out, exist_ok=True)
T = {(a, o): np.fromfile(f'{src}/N{a}E0{o}.hgt', '>i2').reshape(3601, 3601).astype('f4') for a in (35, 36) for o in (51, 52)}
A = np.vstack([np.hstack([T[36, 51][:-1, :-1], T[36, 52][:-1]]), np.hstack([T[35, 51][:, :-1], T[35, 52]])])   # row 0 = 37 N, column 0 = 51 E
A[A < -100] = 0
# the data has whole metres and ~2 m of noise: on flat ground that shows as terraces, so flat ground (only) is smoothed
S = gaussian_filter(A, 3.0); gy, gx = np.gradient(gaussian_filter(A, 1.5), 27.0); slope = gaussian_filter(np.hypot(gx, gy), 3.0)
k = np.clip((slope - 0.05) / 0.12, 0, 1); A = S * (1 - k) + A * k
def H(e, n, order=1):
    lat = SUMMIT[0] + np.asarray(n) / KN; lon = SUMMIT[1] + np.asarray(e) / KE
    return map_coordinates(A, [(37 - lat) * 3600, (lon - 51) * 3600], order=order, mode='nearest')
def grid(x0, z0, d, nx, nz, blur=0):
    X, Z = np.meshgrid(x0 + np.arange(nx) * d, z0 + np.arange(nz) * d); e, n = to_en(X, Z)
    if blur:   # a coarse grid takes the mean of its cell
        h = sum(H(e + a * d / 3, n + b * d / 3) for a in (-1, 0, 1) for b in (-1, 0, 1)) / 9
    else: h = H(e, n)
    q = np.round((h - ALT) * 4).astype(np.int64); p = np.zeros_like(q)
    p[1:, 1:] = q[1:, :-1] + q[:-1, 1:] - q[:-1, :-1]; p[0, 1:] = q[0, :-1]; p[1:, 0] = q[:-1, 0]
    r = (q - p).ravel(); r = np.where(r >= 0, 2 * r, -2 * r - 1); b = bytearray()
    for v in r.tolist():
        while v > 127: b.append(v & 127 | 128); v >>= 7
        b.append(v)
    print(nx, 'x', nz, 'at', d, 'm:', len(b) // 1024, 'KB', (h.min(), h.max()))
    return f"{{ x0: {x0}, z0: {z0}, d: {d}, nx: {nx}, nz: {nz}, b64: '{base64.b64encode(bytes(b)).decode()}' }}"
sx, sz = to_xz(60.0, 0.0)
core = grid(-8400, -20160, 36, 540, 740); far = grid(-45000, -52000, 250, 361, 361, 1)
open(f'{out}/dem.js', 'w').write(f'''// The land, from SRTM 1 arc-second elevation data (public domain), made by ../dem/make.py: CORE is the mountain, the Lar plain
// and the valleys round them every 36 m; FAR the Alborz out to 45 km every 250 m. Scene frame (metres, y = height above
// sea level - 2500); quarter metres, each cell the difference from its neighbours' plane, as zigzag varints in base64.
export const FRAME = {{ alt: {ALT:.0f}, heading: {HEADING:.0f}, lat: {SUMMIT[0] + EYE[1] / KN:.6f}, lon: {SUMMIT[1] + EYE[0] / KE:.6f}, summit: [{sx:.0f}, {sz:.0f}] }};
export const CORE = {core};
export const FAR = {far};
''')
# ---- the lines
E = json.load(open(f'{src}/osm.json'))['elements']
def simplify(P, tol):
    keep = np.zeros(len(P), bool); keep[[0, -1]] = True; st = [(0, len(P) - 1)]
    while st:
        a, b = st.pop()
        if b - a < 2: continue
        d = P[b] - P[a]; L = np.hypot(*d); q = P[a + 1:b] - P[a]
        dist = np.abs(q[:, 0] * d[1] - q[:, 1] * d[0]) / L if L > 1e-6 else np.hypot(q[:, 0], q[:, 1])
        i = int(dist.argmax())
        if dist[i] > tol: keep[a + 1 + i] = True; st += [(a, a + 1 + i), (a + 1 + i, b)]
    return P[keep]
def xz(g): e = np.array([(p['lon'] - SUMMIT[1]) * KE for p in g]); n = np.array([(p['lat'] - SUMMIT[0]) * KN for p in g]); return np.stack(to_xz(e, n), 1)
def inside(P): return (P[:, 0] > -8300) & (P[:, 0] < 10900) & (P[:, 1] > -20000) & (P[:, 1] < 6300)
water, ways, lakes = [], [], []
for e in E:
    t = e.get('tags', {})
    if e['type'] != 'way': continue
    P = xz(e['geometry'])
    if t.get('natural') == 'water':
        if inside(P).any() and np.ptp(P[:, 0]) > 60: lakes.append((e['id'], simplify(P, 4)))
        continue
    kind = {'river': 0, 'stream': 1}.get(t.get('waterway')); road = {'trunk': 0, 'primary': 0, 'secondary': 1, 'tertiary': 1, 'unclassified': 2, 'track': 2, 'path': 3}.get(t.get('highway'))
    if kind is None and road is None or not inside(P).any(): continue
    m = inside(P); i, j = np.nonzero(m)[0][[0, -1]]; P = P[i:j + 1]
    if len(P) < 2: continue
    if kind is not None:
        # every ~14 m, with the water's height: the land's, made to fall all the way down
        L = np.r_[0, np.cumsum(np.hypot(*np.diff(P, axis=0).T))]; n = max(2, int(L[-1] / 14) + 1); u = np.linspace(0, L[-1], n)
        Q = np.stack([np.interp(u, L, P[:, 0]), np.interp(u, L, P[:, 1])], 1); h = H(*to_en(Q[:, 0], Q[:, 1])) - ALT
        if h[0] < h[-1] - 3: Q = Q[::-1]; h = h[::-1]
        lo = np.minimum.accumulate(h); hi = np.maximum.accumulate(h[::-1])[::-1]; h = gaussian_filter((lo + hi) / 2, 3, mode='nearest'); h = np.minimum.accumulate(h)
        G = np.c_[Q, h * 4]; G = G[np.r_[0:n:1 if kind == 0 else 2, n - 1]]
        water.append((kind, e['id'], np.round(G * [2, 2, 2.5]).astype(int)))   # x, z in half metres, height in decimetres
    else: ways.append((road, e['id'], np.round(simplify(P, 2.5 if road == 3 else 3) * 2).astype(int)))
def pack(G):
    d = np.diff(np.vstack([np.zeros(G.shape[1], int), G]), axis=0).ravel(); b = bytearray()
    for v in np.where(d >= 0, 2 * d, -2 * d - 1).tolist():
        while v > 127: b.append(v & 127 | 128); v >>= 7
        b.append(v)
    return base64.b64encode(bytes(b)).decode()
L1 = ',\n'.join(f"  [{k}, {i}, '{pack(G)}']" for k, i, G in water); L2 = ',\n'.join(f"  [{k}, {i}, '{pack(G)}']" for k, i, G in ways)
L3 = ',\n'.join(f"  [{i}, '{pack(np.round(G * 2).astype(int))}']" for i, G in lakes)
open(f'{out}/lines.js', 'w').write(f'''// The waters and the ways of the mountain and the Lar plain at their true places (OpenStreetMap contributors, ODbL 1.0;
// made by ../dem/make.py). Each: [kind, OpenStreetMap way id, points], points as differences in zigzag varints, base64.
// WATER: kind 0 a river, 1 a stream; x, z in half metres, the water's height (y) in decimetres, always falling.
// WAYS: kind 0 the Haraz road, 1 a paved road, 2 a track, 3 a footpath; x, z in half metres. LAKES: the shore, x, z.
export const WATER = [
{L1},
];
export const WAYS = [
{L2},
];
export const LAKES = [
{L3},
];
''')
print(len(water), 'waters', sum(len(w[2]) for w in water), 'points;', len(ways), 'ways', sum(len(w[2]) for w in ways), 'points;', len(lakes), 'lakes')
print({f: os.path.getsize(f'{out}/{f}') // 1024 for f in os.listdir(out)})
# places by name, for the map and the parts (printed only)
for e in E:
    t = e.get('tags', {})
    if t.get('name') and (e['type'] == 'node' or t.get('tourism')) and any(q in t for q in ('natural', 'tourism', 'place', 'historic')):
        p = e if 'lat' in e else e['geometry'][0]; x, z = to_xz((p['lon'] - SUMMIT[1]) * KE, (p['lat'] - SUMMIT[0]) * KN)
        if -8300 < x < 10900 and -20000 < z < 6300: e1, n1 = to_en(np.array([x]), np.array([z])); print(f"{t['name']} | {t.get('name:en','')} | {t.get('natural') or t.get('tourism') or t.get('place')} | ele {t.get('ele','')} | {x:.0f},{z:.0f} | data {H(e1, n1)[0]:.0f}")
