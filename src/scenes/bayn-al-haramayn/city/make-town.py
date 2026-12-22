# Makes town-data.js: the town's blocks, house plots, open ground and hull, in the scene's metres (x east, z south).
#   python3 make-town.py <blocks-osm.json> <plan-data.js> <town-data.js> [check.png <satellite.png> <satellite.json>]     (needs shapely; the check picture Pillow)
# Known: the blocks between today's streets (OpenStreetMap, ODbL 1.0). By eye from the satellite picture (Esri World Imagery, zoom 18, 28 Sep 2024): the
# open grounds, the large sheds and the palm groves below. ASSUMED: every house plot. A block is cut in two again and again, across its longer side, down to
# the size of a house; the first cuts leave alleys of 2.4 m. The real outlines of the houses are not on the map.
import base64, json, math, random, re, struct, sys
from shapely import affinity
from shapely.geometry import LineString, Point, Polygon, MultiPolygon, box
from shapely.ops import unary_union
random.seed(61)
src, plan, out = sys.argv[1:4]
R = open(plan).read()
def get(k): return json.loads(re.search(r'export const %s = (.*?);\n' % k, R, re.S).group(1).replace(',\n]', '\n]'))
HUS, ABB, PLAZA = Polygon(get('HUSAYN')['p']).buffer(0), Polygon(get('ABBAS')['p']).buffer(0), Polygon(get('PLAZA')['p']).buffer(0)
BLD, ST = get('BUILDINGS'), get('STREETS')
# pixels of the zoom 18 mosaic, reduced to 2000 wide -> scene metres
X0, Y0, K = 163132, 105919, 2816 / 2000
lon0, lat0 = 44.0346232, 32.6165697
wx = (lon0 + 180) / 360 * 2**18 * 256; wy = (1 - math.asinh(math.tan(math.radians(lat0))) / math.pi) / 2 * 2**18 * 256
MPP = 156543.03392 * math.cos(math.radians(lat0)) / 2**18
px = lambda p: Polygon([((X0 * 256 + a * K - wx) * MPP, (Y0 * 256 + b * K - wy) * MPP) for a, b in p]).buffer(0)
OPEN = [px(p) for p in [
  [(745, 975), (858, 950), (850, 1000), (705, 1278), (590, 1215), (600, 1050), (690, 1030)],      # cleared ground south of the plaza's west end
  [(1175, 540), (1255, 580), (1240, 680), (1095, 650)], [(10, 780), (160, 765), (165, 815), (10, 850)],
  [(1070, 915), (1180, 915), (1130, 960), (1110, 1240), (1040, 1240), (1060, 1060)], [(550, 1020), (605, 1040), (588, 1205), (538, 1205)],      # the two Qibla forecourts
  [(60, 900), (165, 880), (170, 985), (70, 1000)], [(1800, 1320), (1925, 1330), (1920, 1540), (1770, 1440)], [(1745, 150), (1820, 150), (1820, 200), (1740, 220)],
  [(75, 215), (200, 260), (180, 310), (75, 260)], [(255, 0), (480, 0), (470, 140), (440, 140), (300, 50)], [(445, 520), (500, 530), (500, 575), (560, 620), (560, 640), (440, 600)],
  [(1700, 555), (1820, 560), (1815, 610), (1700, 600)], [(245, 840), (510, 890), (500, 1120), (290, 1090), (240, 900)], [(1650, 860), (1790, 840), (1790, 920), (1650, 940)]]]
GROVE = [px(p) for p in [[(0, 440), (130, 440), (160, 530), (60, 590), (0, 580)], [(170, 310), (250, 325), (235, 375), (190, 360)]]]
SHED = [px(p) for p in [[(512, 508), (690, 568), (668, 640), (495, 570)], [(405, 695), (440, 700), (410, 830), (380, 825)]]]
# the same for the wide picture (zoom 17, 1000 wide): palm groves out to 1.5 km
W0, V0, KW = 81562, 52954, 3.328
wide = lambda p: Polygon([((W0 * 256 + a * KW - wx / 2) * MPP * 2, (V0 * 256 + b * KW - wy / 2) * MPP * 2) for a, b in p]).buffer(0)
FAR = [wide(p) for p in [[(240, 140), (300, 85), (345, 75), (440, 170), (480, 240), (420, 290), (425, 325), (385, 330), (330, 270), (310, 215)], [(0, 110), (60, 140), (30, 220), (0, 235)], [(215, 220), (290, 265), (250, 280), (215, 250)],
  [(130, 300), (165, 310), (150, 350), (125, 345)], [(780, 195), (850, 175), (860, 205), (800, 225)], [(920, 350), (1000, 270), (1000, 470), (950, 440)], [(765, 235), (815, 250), (790, 300), (765, 280)], [(840, 250), (880, 250), (870, 280), (835, 275)],
  [(800, 330), (850, 310), (870, 345), (830, 355)], [(835, 890), (920, 910), (910, 945), (850, 930)], [(890, 635), (945, 640), (940, 665), (895, 660)], [(725, 930), (775, 945), (780, 965), (735, 950)], [(260, 740), (320, 710), (310, 730), (265, 775)], [(0, 260), (45, 280), (60, 330), (10, 320)], [(655, 165), (700, 145), (690, 180), (665, 190)]]]

SW = dict(trunk=14, trunk_link=7, secondary=11, secondary_link=7, tertiary=9, tertiary_link=6, residential=6, living_street=5, service=4.5, pedestrian=8)
MAIN = ('trunk', 'secondary', 'tertiary', 'pedestrian')
road = unary_union([LineString(s['p']).buffer((s['w'] or SW.get(s['kind'], 5)) / 2, cap_style=2) for s in ST if len(s['p']) > 1])
walk = unary_union([LineString(s['p']).buffer((s['w'] or SW.get(s['kind'], 5)) / 2 + 2.2, cap_style=2) for s in ST if len(s['p']) > 1 and s['kind'].split('_')[0] in MAIN])
raw = [Polygon([(x - 11.66, -y - 20.55) for x, y in b['pts']]).buffer(0) for b in json.load(open(src))['blocks']]
known = unary_union([Polygon(b['p']).buffer(0.8) for b in BLD])
clear = unary_union([HUS.buffer(14), ABB.buffer(13), PLAZA.buffer(6)])
free = unary_union(OPEN + GROVE)
polys = lambda g: [g] if g.geom_type == 'Polygon' else [q for q in getattr(g, 'geoms', []) if q.geom_type == 'Polygon']
seen, slabs, plots = Polygon(), [], []
def cut(p, target, depth=0):
    if p.is_empty or p.area < 20 or (p.area < target * random.uniform(0.75, 1.5) and not p.interiors) or depth > 14: return [p]
    r = list(p.minimum_rotated_rectangle.exterior.coords); a, b, c = r[0], r[1], r[2]
    if math.dist(a, b) < math.dist(b, c): a, b, c = b, c, r[3]
    t = random.uniform(0.38, 0.62); m = (a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t); L = math.dist(a, b); d = ((b[0] - a[0]) / L, (b[1] - a[1]) / L); n = (-d[1], d[0]); F = 900
    half = Polygon([(m[0] + n[0] * F, m[1] + n[1] * F), (m[0] - n[0] * F, m[1] - n[1] * F), (m[0] - n[0] * F + d[0] * F, m[1] - n[1] * F + d[1] * F), (m[0] + n[0] * F + d[0] * F, m[1] + n[1] * F + d[1] * F)])
    if p.area > 1500: p1, p2 = p.difference(half.buffer(1.2, join_style=2)), p.intersection(half.buffer(-1.2, join_style=2))
    else: p1, p2 = p.difference(half), p.intersection(half)
    return [q for part in (p1, p2) for g in polys(part) for q in cut(g, target, depth + 1)]
for b in sorted(raw, key=lambda b: b.area):
    b = b.difference(seen); seen = seen.union(b)
    for s in polys(b.difference(road).difference(clear).difference(free).buffer(-0.6).buffer(0.6, join_style=2)):
        if s.area < 60: continue
        slabs.append(s.simplify(0.4))
        homes = s.buffer(-0.35, join_style=2).difference(walk).difference(known).difference(unary_union(SHED).buffer(3)).buffer(-1.5, join_style=2).buffer(1.5, join_style=2)
        for h in polys(homes):
            if h.area < 28: continue
            d = math.hypot(h.centroid.x, h.centroid.y); near = 135 + max(0, d - 220) * 0.55
            for q in cut(h, near):
                if q.is_empty or q.interiors: continue
                q = q.simplify(0.5); q = Polygon(q.exterior)
                if q.area < 28 or q.buffer(-1.6).is_empty: continue
                e = list(q.exterior.coords)[:-1]
                if q.exterior.is_ccw: e = e[::-1]
                if len(e) > 14: q = q.convex_hull if q.convex_hull.area < q.area * 1.05 else q; e = list(q.exterior.coords)[:-1]; e = e[::-1] if q.exterior.is_ccw else e
                rim = h.exterior; bits = 0
                for i in range(len(e)):
                    j = (i + 1) % len(e); mid = Point((e[i][0] + e[j][0]) / 2, (e[i][1] + e[j][1]) / 2)
                    if i < 15 and rim.distance(mid) < 0.5: bits |= 1 << i
                plots.append((e, bits))
plots.sort(key=lambda p: (round(p[0][0][0] / 60), p[0][0][1]))
hull = unary_union(slabs).buffer(16).buffer(-8).simplify(2)
hull = max(polys(unary_union([hull, HUS, ABB, PLAZA, *OPEN]).buffer(25).buffer(-25)), key=lambda g: g.area)
def pack(L):
    v = []
    for e, bits in L:
        v += [len(e), bits]; q = [(round(x * 10), round(z * 10)) for x, z in e]; v += q[0]
        for a, b in zip(q, q[1:]): v += [b[0] - a[0], b[1] - a[1]]
    return base64.b64encode(struct.pack('<%dh' % len(v), *v)).decode()
flatr = lambda p: [round(c, 1) for q in list(p.exterior.coords)[:-1] for c in q]
trim = lambda L: [q for o in L for q in polys(o.difference(unary_union([HUS.buffer(9), ABB.buffer(9), PLAZA.buffer(4)])).simplify(0.5)) if q.area > 200]
YARD, OPEN = trim([OPEN[i] for i in (2, 3, 4, 5, 11, 12)]), trim([o for i, o in enumerate(OPEN) if i not in (2, 3, 4, 5, 11, 12)])      # paved (forecourts, car parks); bare earth
WALK = unary_union([HUS.buffer(15), ABB.buffer(15), PLAZA.buffer(15)]).buffer(6).buffer(-6).simplify(1)      # where a visitor may walk: the plaza and the ring roads round both shrines
ring = lambda p: ([(x, z) for x, z in list(p.exterior.coords)[:-1]], 0)
open(out, 'w').write('// GENERATED by make-town.py: do not edit. Blocks from OpenStreetMap (its contributors, ODbL 1.0); house plots are ASSUMED (the script says how).\n'
  '// Packed 16-bit numbers in decimetres: points, street-side bits, first point, steps. x east, z south.\n'
  f'export const PLOTS = "{pack(plots)}";\nexport const SLABS = "{pack([ring(s) for s in slabs])}";\n'
  f'export const HULL = {json.dumps(flatr(Polygon(hull.exterior).simplify(4)))};\nexport const SHEDS = {json.dumps([flatr(s) for s in SHED])};\n'
  f'export const OPEN = {json.dumps([flatr(s) for s in OPEN])};\nexport const YARDS = {json.dumps([flatr(s) for s in YARD])};\nexport const WALK = {json.dumps(flatr(Polygon(WALK.exterior)))};\nexport const GROVES = {json.dumps([flatr(s) for s in GROVE + FAR])};\n')
print('blocks', len(slabs), 'plots', len(plots), 'points', sum(len(e) for e, _ in plots), 'plot area', round(sum(Polygon(e).area for e, _ in plots)), 'longest', max(len(e) for e, _ in plots))
bad = [p for p in plots if Polygon(p[0]).buffer(0).intersection(unary_union([HUS, ABB, PLAZA])).area > 0.5]; print('plots on shrines or plaza:', len(bad), '; on open ground:', sum(Polygon(p[0]).buffer(0).intersection(free).area > 2 for p in plots), '; on a mapped street:', sum(Polygon(p[0]).buffer(0).intersection(road).area > 2 for p in plots))
if len(sys.argv) > 5:
    from PIL import Image, ImageDraw
    im = Image.open(sys.argv[5]).convert('RGB').resize((2000, 1636)); d = ImageDraw.Draw(im); inv = lambda x, z: (((x / MPP) + wx - X0 * 256) / K, ((z / MPP) + wy - Y0 * 256) / K)
    for e, bits in plots: d.polygon([inv(*p) for p in e], outline=(255, 60, 60))
    for s in OPEN + GROVE: d.line([inv(*p) for p in s.exterior.coords], fill=(60, 255, 90), width=3)
    im.save(sys.argv[4])
