#!/usr/bin/env python3
"""Makes ../island-data.js: the island's elevations, coastline, roads and building outlines in the scene's frame.

  python3 make-island.py <Copernicus tile .tif> <osm map .xml> ../island-data.js

Elevations: Copernicus DEM GLO-30 (tile N27 E056, public bucket copernicus-dem-30m), nothing raised or smoothed by hand.
Coast, roads, buildings: OpenStreetMap (ODbL), one API map call for bbox 56.40,27.01,56.52,27.12.
Frame: metres east (e) and north (n) of the origin below; the scene draws x = -n, z = -e (its -z axis looks due east)."""
import base64, json, math, struct, sys, zlib
import xml.etree.ElementTree as ET
import numpy as np

LAT0, LON0 = 27.0342, 56.4632
KE, KN = 111320 * math.cos(math.radians(LAT0)), 110780.0
E = lambda lo: (lo - LON0) * KE
N = lambda la: (la - LAT0) * KN

def cog(path):   # just enough of a GeoTIFF reader for this one tile (tiled, deflate, float predictor)
    b = open(path, 'rb').read(); off = struct.unpack('<I', b[4:8])[0]; n = struct.unpack('<H', b[off:off + 2])[0]; T = {}
    sz = {3: 2, 4: 4, 12: 8}; f = {3: 'H', 4: 'I', 12: 'd'}
    for i in range(n):
        t, ty, c = struct.unpack('<HHI', b[off + 2 + 12 * i:off + 10 + 12 * i])
        if ty not in sz: continue
        s = sz[ty] * c; p = off + 10 + 12 * i
        if s > 4: p = struct.unpack('<I', b[p:p + 4])[0]
        T[t] = struct.unpack('<%d%s' % (c, f[ty]), b[p:p + s])
    W, H, tw, th = T[256][0], T[257][0], T[322][0], T[323][0]; A = np.zeros((H, W), np.float32); nx = (W + tw - 1) // tw
    for k, (o, l) in enumerate(zip(T[324], T[325])):
        r = np.frombuffer(zlib.decompress(b[o:o + l]), np.uint8).reshape(th, tw * 4)
        r = np.cumsum(r, axis=1, dtype=np.uint8).reshape(th, 4, tw)[:, ::-1, :]
        r = np.ascontiguousarray(r.transpose(0, 2, 1)).view('<f4').reshape(th, tw)
        y, x = k // nx * th, k % nx * tw; h, w = min(th, H - y), min(tw, W - x); A[y:y + h, x:x + w] = r[:h, :w]
    return A

def varint(a):   # zigzag varints of the differences, base64
    out = bytearray(); p = 0
    for v in a:
        v = int(v); d = v - p; p = v; u = (d << 1) ^ (d >> 31)
        while u > 127: out.append(u & 127 | 128); u >>= 7
        out.append(u)
    return base64.b64encode(bytes(out)).decode()

A = cog(sys.argv[1])
r0, r1, c0, c1 = int((28 - 27.107) * 3600), int((28 - 27.026) * 3600), int(0.411 * 3600), int(0.507 * 3600)
D = A[r0:r1, c0:c1]; print('dem', D.shape, D.min(), D.max())
# cell (row 0, col 0) centre: lat 28 - (r0 + .5)/3600, lon 56 + (c0 + .5)/3600
dem = dict(nx=D.shape[1], ny=D.shape[0], e0=round(E(56 + (c0 + .5) / 3600), 2), n0=round(N(28 - (r0 + .5) / 3600), 2), de=round(KE / 3600, 4), dn=round(KN / 3600, 4), q=0.25,
           data=varint(np.round(D / 0.25).astype(int).ravel()))

root = ET.parse(sys.argv[2]).getroot()
nd = {n.get('id'): (E(float(n.get('lon'))), N(float(n.get('lat')))) for n in root.findall('node')}
ways = [(w.get('id'), {t.get('k'): t.get('v') for t in w.findall('tag')}, [x.get('ref') for x in w.findall('nd') if x.get('ref') in nd]) for w in root.findall('way')]

# the coast: join the ways end to end (land on the left, as OSM draws it)
segs = [list(g) for _, t, g in ways if t.get('natural') == 'coastline']; loops = []
while segs:
    c = segs.pop()
    while c[0] != c[-1]:
        k = next((i for i, s in enumerate(segs) if s[0] == c[-1]), None)
        if k is None: break
        c += segs.pop(k)[1:]
    loops.append(c); print('coast loop', len(c), 'closed', c[0] == c[-1])
loops.sort(key=len); main = [nd[i] for i in loops[-1][:-1]]
def spline(P, step):
    out = []; m = len(P)
    for i in range(m):
        a, b, c, d = P[i - 1], P[i], P[(i + 1) % m], P[(i + 2) % m]; L = math.dist(b, c); k = max(1, round(L / step))
        for j in range(k):
            t = j / k; f = lambda q: 0.5 * (2 * b[q] + (c[q] - a[q]) * t * .7 + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * t * t * .7 + (-a[q] + 3 * b[q] - 3 * c[q] + d[q]) * t ** 3 * .7)
            lin = lambda q: b[q] + (c[q] - b[q]) * t
            out.append((0.7 * f(0) + 0.3 * lin(0), 0.7 * f(1) + 0.3 * lin(1)) if 0 < t else b)
    return out
coast = [(e, n) for e, n in main]; print('coast points', len(coast))
def pack(L): return varint([round(v * 2) for p in L for v in p]) if 0 else [round(v, 1) for p in L for v in p]
def simplify(P, tol):
    if len(P) < 3: return P
    a, b = P[0], P[-1]; L = math.dist(a, b) or 1e-9
    k, m = max(((i, abs((b[0]-a[0])*(a[1]-p[1])-(a[0]-p[0])*(b[1]-a[1]))/L if L > 1e-6 else math.dist(a, p)) for i, p in enumerate(P[1:-1], 1)), key=lambda q: q[1])
    return [a, b] if m < tol else simplify(P[:k + 1], tol)[:-1] + simplify(P[k:], tol)
roads, builds, areas = [], [], []
for i, t, g in ways:
    P = [nd[r] for r in g]
    if len(P) < 2: continue
    if 'highway' in t: roads.append(dict(id=i, k=t['highway'], s=t.get('surface', ''), p=[round(v, 1) for q in simplify(P, 0.7) for v in q]))
    elif 'building' in t: builds.append(dict(id=i, p=[round(v, 1) for q in P[:-1] for v in q]))
    elif any(k in t for k in ('man_made', 'barrier', 'landuse', 'leisure')) or t.get('natural') in ('water', 'wood', 'beach', 'sand') : areas.append(dict(id=i, k=next(f'{k}={t[k]}' for k in ('man_made', 'barrier', 'natural', 'landuse', 'leisure') if k in t), p=[round(v, 1) for q in simplify(P[:-1] if P[0] == P[-1] else P, 0.7) for v in q]))
js = lambda o: json.dumps(o, separators=(',', ':'))
open(sys.argv[3], 'w').write(f'''// Hormuz Island's elevations, coast, roads and outlines, made by gen/make-island.py; do not edit by hand.
// Elevations: Copernicus DEM GLO-30, (c) DLR e.V. 2010-2014 and (c) Airbus Defence and Space GmbH 2014-2018, provided under
// COPERNICUS by the European Union and ESA. Coast, roads, buildings: OpenStreetMap contributors, ODbL 1.0.
// Metres east and north of 27.0342 N 56.4632 E; flat lists [e, n, e, n, ...]; the coast runs with the land on its left.
export const ORIGIN = {{ lat: {LAT0}, lon: {LON0}, ke: {KE:.2f}, kn: {KN} }};
export const DEM = {js(dem)};
export const COAST = {js([round(v, 1) for p in coast for v in p])};
export const ROADS = [\n{chr(10).join('  ' + js(r) + ',' for r in roads)}\n];
export const BUILDINGS = [\n{chr(10).join('  ' + js(r) + ',' for r in builds)}\n];
export const AREAS = [\n{chr(10).join('  ' + js(r) + ',' for r in areas)}\n];
''')
