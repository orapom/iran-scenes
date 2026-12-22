# Author-time generator for the saadabad-palace ground data (CC0 code; not shipped, not run by the build).
#   python3 ground-data.py <osm json> <copernicus GLO-30 tile as .npy> > (writes ../dem.js and ../layout.js)
# Inputs (fetched once, kept under .work/saadabad-palace/, never committed):
#   - OpenStreetMap, Overpass bbox 35.806-35.832 N, 51.412-51.438 E (bbox-all.json; data (c) OpenStreetMap
#     contributors, ODbL)
#   - Copernicus GLO-30 DSM tile N35 E051 (Copernicus_DSM_COG_10_N35_00_E051_00_DEM.tif, 1 arc-second, read to .npy)
# The SITE FRAME: metres, +x east, +y up, -z north; origin the centroid of the White Palace footprint (OSM way
# 375114161, 35.8135273 N, 51.4241124 E); y = height above sea level - DATUM (1670 m).
import json, math, sys, base64, os
import numpy as np

OSM, DEMF = sys.argv[1], sys.argv[2]
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
DATUM = 1670.0
d = json.load(open(OSM)); el = d['elements']; byid = {(e['type'], e['id']): e for e in el}
g = byid[('way', 375114161)]['geometry']
LAT0 = sum(p['lat'] for p in g[:-1]) / (len(g) - 1); LON0 = sum(p['lon'] for p in g[:-1]) / (len(g) - 1)
ph = math.radians(LAT0)
MLAT = 111132.92 - 559.82 * math.cos(2 * ph) + 1.175 * math.cos(4 * ph)
MLON = 111412.84 * math.cos(ph) - 93.5 * math.cos(3 * ph)
def xz(la, lo): return [round((lo - LON0) * MLON, 1), round(-(la - LAT0) * MLAT, 1)]
def ll(x, z): return LAT0 - z / MLAT, LON0 + x / MLON
dem = np.load(DEMF).astype(np.float64)
# The tile is a SURFACE model: roofs and isolated trees stand on it. A grey-scale opening (a 3 x 3 cell minimum, then a
# 3 x 3 maximum: 90 m) takes off bumps narrower than ~90 m (buildings, single trees, small groves) and leaves planes and
# broad landforms where they are (exact for a plane). The park's continuous canopy is wider and stays in: see NOTES.md.
def _filt(a, f):
    p = np.pad(a, 1, mode='edge'); st = [p[i:i + a.shape[0], j:j + a.shape[1]] for i in range(3) for j in range(3)]
    return f(np.stack(st), axis=0)
_r0, _c0 = int((36 - 35.86) * 3600), int((51.38 - 51) * 3600)   # work on a 0.12 x 0.10 degree window (the far grid is sampled raw)
_win = dem[_r0:_r0 + 520, _c0:_c0 + 400].copy()
dem_open = dem.copy(); dem_open[_r0:_r0 + 520, _c0:_c0 + 400] = _filt(_filt(_win, np.min), np.max)
RAW = dem
def elev(la, lo, raw=False):
    a = RAW if raw else dem_open
    r = (36 - la) * 3600 - 0.5; c = (lo - 51) * 3600 - 0.5
    r0, c0 = int(math.floor(r)), int(math.floor(c)); fr, fc = r - r0, c - c0
    q = a[r0:r0 + 2, c0:c0 + 2]
    return float(q[0, 0] * (1 - fr) * (1 - fc) + q[0, 1] * (1 - fr) * fc + q[1, 0] * fr * (1 - fc) + q[1, 1] * fr * fc)
def grid(x0, dx, nx, z0, dz, nz, scale, raw=False):
    a = np.zeros((nz, nx), np.int16)
    for j in range(nz):
        for i in range(nx):
            a[j, i] = int(round((elev(*ll(x0 + i * dx, z0 + j * dz), raw) - DATUM) * scale))
    return a
b64 = lambda a: base64.b64encode(a.astype('<i2').tobytes()).decode()
# near: the complex and a margin, every 15 m, decimetres; far: the Alborz to the north and the city to the south, every 150 m, metres
NEAR = dict(x0=-750, dx=15, nx=111, z0=-1260, dz=15, nz=129)
FAR = dict(x0=-7500, dx=150, nx=101, z0=-13500, dz=150, nz=111)
an = grid(**NEAR, scale=10); af = grid(**FAR, scale=1, raw=True)
hdr = '''// The ground of the Saadabad complex from the elevation data: Copernicus GLO-30 (a 30 m digital surface model,
// 1 arc-second, from the open data release; a surface model: roofs and single trees taken off near the complex by a
// 90 m grey-scale opening, the park's continuous canopy left in (places/saadabad-palace/NOTES.md),
// bilinearly sampled on two grids in the SITE FRAME (metres, +x east, -z north, origin the centroid of the White
// Palace footprint; heights above DATUM = 1670 m a.s.l.). Little-endian Int16, rows z from z0 (north) southward.
//   NEAR: the complex and ~300 m round it, every 15 m, in DECIMETRES
//   FAR:  the Alborz to the north (Tochal) and the city to the south, every 150 m, in METRES
// Made by gen/ground-data.py; do not edit by hand.
'''
open(os.path.join(OUT, 'dem.js'), 'w').write(hdr +
    f"export const DATUM = {DATUM};\n"
    f"export const NEAR = {{ x0: {NEAR['x0']}, dx: {NEAR['dx']}, nx: {NEAR['nx']}, z0: {NEAR['z0']}, dz: {NEAR['dz']}, nz: {NEAR['nz']}, scale: 0.1,\n  b64: '{b64(an)}' }};\n"
    f"export const FAR = {{ x0: {FAR['x0']}, dx: {FAR['dx']}, nx: {FAR['nx']}, z0: {FAR['z0']}, dz: {FAR['dz']}, nz: {FAR['nz']}, scale: 1,\n  b64: '{b64(af)}' }};\n")

# ---------------------------------------------------------------- layout from OSM
B = byid[('way', 175818336)]; poly = [(p['lat'], p['lon']) for p in B['geometry']]
bxz = [xz(*p) for p in poly]
def inside(x, z, pl=bxz):
    c = False
    for i in range(len(pl)):
        a, b = pl[i], pl[i - 1]
        if (a[1] > z) != (b[1] > z) and x < (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1]) + a[0]: c = not c
    return c
def dist_out(x, z): return 0 if inside(x, z) else min(math.hypot(x - u, z - v) for u, v in bxz)
# the buildings of the complex (OSM ways inside the boundary, plus the named ones just outside it: the Fine Arts museum,
# the library); keyed for the parts that will be built on them
KEYS = {375114161: 'white-palace', 375114125: 'green-palace', 375114123: 'ahmad-shahi', 375114124: 'octagon-palace',
        375114121: 'fine-arts', 467797857: 'military', 478708676: 'royal-dishes', 435331215: 'royal-cars',
        375114160: 'water-museum', 516613645: 'kitchen', 516613644: 'costume', 516613636: 'weapons',
        516613637: 'albums-documents', 516613638: 'behzad', 516613642: 'farshchian', 460577717: 'mir-emad',
        516613634: 'abkar', 375114120: 'omidvar', 516613632: 'library', 516613633: 'negarestan',
        516615495: 'attar-iwan', 516613641: 'lasting-faces', 516613643: 'billiard-hall', 506661158: 'technical-bureau',
        506623267: 'kiosk'}
NAMED_OUT = {375114121, 516613632}
blds = []
for e in el:
    t = e.get('tags', {})
    if e['type'] != 'way' or 'building' not in t or not e.get('geometry'): continue
    P = [xz(p['lat'], p['lon']) for p in e['geometry']][:-1]
    cx = sum(p[0] for p in P) / len(P); cz = sum(p[1] for p in P) / len(P)
    if not (inside(cx, cz) or e['id'] in NAMED_OUT): continue
    # the pad: the median of the surface heights over the footprint (sampled every ~3 m inside it)
    xs = [p[0] for p in P]; zs = [p[1] for p in P]; hs = []
    for x in np.arange(min(xs), max(xs), 3):
        for z in np.arange(min(zs), max(zs), 3):
            if inside(x, z, P): hs.append(elev(*ll(x, z)))
    if not hs: hs = [elev(*ll(cx, cz))]
    blds.append({'osm': e['id'], 'key': KEYS.get(e['id'], ''), 'fa': t.get('name', ''), 'en': t.get('name:en', ''),
                 'pad': round(float(np.median(hs)) - DATUM, 1), 'lo': round(float(min(hs)) - DATUM, 1), 'hi': round(float(max(hs)) - DATUM, 1), 'poly': P})
blds.sort(key=lambda b: (b['key'] == '', b['osm']))
# paths: highways inside the boundary or within 25 m of it
WID = {'service': 5.0, 'footway': 2.5, 'path': 1.5, 'steps': 3.0, 'tertiary': 9.0, 'residential': 6.0, 'unclassified': 6.0}
paths = []
for e in el:
    t = e.get('tags', {})
    if e['type'] != 'way' or t.get('highway') not in WID or not e.get('geometry'): continue
    P = [xz(p['lat'], p['lon']) for p in e['geometry']]
    if not any(dist_out(*p) < 25 for p in P): continue
    paths.append({'osm': e['id'], 'kind': t['highway'], 'w': WID[t['highway']], 'surface': t.get('surface', ''),
                  'bridge': t.get('bridge') == 'yes', 'tunnel': t.get('tunnel', ''), 'pts': P})
# water: the river (its whole course near the complex), pools/basins, swimming pools, fountains
river = []
for e in el:
    t = e.get('tags', {})
    if e['type'] == 'way' and t.get('waterway') == 'river' and e.get('geometry'):
        river.append({'osm': e['id'], 'layer': t.get('layer', '0'), 'pts': [xz(p['lat'], p['lon']) for p in e['geometry']]})
pools = []
for e in el:
    t = e.get('tags', {})
    if e['type'] == 'way' and e.get('geometry') and (t.get('natural') == 'water' or t.get('leisure') == 'swimming_pool' or t.get('amenity') == 'fountain'):
        P = [xz(p['lat'], p['lon']) for p in e['geometry']][:-1]
        cx = sum(p[0] for p in P) / len(P); cz = sum(p[1] for p in P) / len(P)
        if inside(cx, cz): pools.append({'osm': e['id'], 'kind': t.get('natural') or t.get('leisure') or t.get('amenity'), 'poly': P})
points = []
for e in el:
    t = e.get('tags', {})
    if e['type'] != 'node': continue
    k = t.get('barrier') or t.get('tourism') or t.get('entrance') and 'entrance' or t.get('natural')
    if k in ('gate', 'lift_gate', 'bollard', 'artwork', 'viewpoint', 'entrance', 'hill'):
        p = xz(e['lat'], e['lon'])
        if dist_out(*p) < 25: points.append({'osm': e['id'], 'kind': k, 'name': t.get('name', ''), 'at': p})
rows = []
for e in el:
    t = e.get('tags', {})
    if e['type'] == 'way' and t.get('natural') == 'tree_row' and e.get('geometry'):
        rows.append({'osm': e['id'], 'pts': [xz(p['lat'], p['lon']) for p in e['geometry']]})
J = lambda v: json.dumps(v, ensure_ascii=False, separators=(',', ':'))
hdr = '''// The layout of the Saadabad complex in the SITE FRAME (metres, +x east, -z north; origin the centroid of the White
// Palace footprint): the complex's outline, every building footprint, the roads and paths, the river, the pools and
// fountains, gates and points, the tree rows. From OpenStreetMap (Overpass, fetched 22 Dec 2026; (c) OpenStreetMap
// contributors, ODbL: see places/saadabad-palace/SOURCES.md), projected about the origin (equirectangular, WGS84 metres
// per degree). Pads: the median / lowest / highest surface height (Copernicus GLO-30) over each footprint, above DATUM.
// Path widths are by road class until measured (NOTES.md). Positions are OSM's; the satellite check (NOTES.md) found
// them within a few metres; each part's own pass re-measures its building. Made by gen/ground-data.py.
'''
open(os.path.join(OUT, 'layout.js'), 'w').write(hdr +
    f"export const ORIGIN = {{ lat: {LAT0:.7f}, lon: {LON0:.7f}, mPerDegLat: {MLAT:.2f}, mPerDegLon: {MLON:.2f} }};\n"
    f"export const BOUNDARY = {J(bxz)};\n"
    f"export const BUILDINGS = [\n" + ',\n'.join('  ' + J(b) for b in blds) + "\n];\n"
    f"export const PATHS = [\n" + ',\n'.join('  ' + J(p) for p in paths) + "\n];\n"
    f"export const RIVER = {J(river)};\n"
    f"export const POOLS = {J(pools)};\n"
    f"export const POINTS = {J(points)};\n"
    f"export const TREE_ROWS = {J(rows)};\n")
print('buildings', len(blds), 'named', sum(1 for b in blds if b['key']), 'paths', len(paths), 'river', len(river), 'pools', len(pools), 'points', len(points), 'rows', len(rows))
print('near range dm', an.min(), an.max(), 'far range m', af.min(), af.max())
