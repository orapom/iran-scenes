# Author-time: makes ../plan-data.js (the real plan of the Kaluts round the viewpoint) from elevation data and a
# satellite picture that is only looked at and traced (never shipped).
#   python3 plan.py <dir>     <dir> holds: N30E057.hgt, N30E058.hgt (SRTM 1 arc-second, public domain); area.png + area.json
#   (a north-up web-mercator picture, ~1 m a pixel; {z, x0, y0}: its zoom and first tile)
# Frame: scene metres; (0, 0) = the viewpoint, -z = bearing 157 deg, +x = bearing 247 deg, heights over the viewpoint's floor.
# Out: base   the land without its castles, 20 m grid (SRTM smoothed, castles taken out and closed over)
#      far    the land out to 9 km, 90 m grid; ring: the skyline of the real ranges, 720 bearings
#      rock   outlines of the clay-silt ground (the kaluts' ramps, low streaks) against the dark sand floors
#      salt   outlines of white salt crusts;  castles: [polygon, height]: hand-traced near ones, the rest from their shadows
import sys, math, json, base64, numpy as np, cv2, os
from PIL import Image
from scipy import ndimage as nd
D = sys.argv[1]
V = (30.806605, 57.777864); H = math.radians(157)
MLAT = 110860.0; MLON = 111320 * math.cos(math.radians(V[0]))
def ll(X, Z):
    E = X * math.sin(H + math.pi / 2) - Z * math.sin(H); N = X * math.cos(H + math.pi / 2) - Z * math.cos(H)
    return V[0] + N / MLAT, V[1] + E / MLON
def xz(la, lo):
    N = (la - V[0]) * MLAT; E = (lo - V[1]) * MLON
    return E * math.sin(H + math.pi / 2) + N * math.cos(H + math.pi / 2), -(E * math.sin(H) + N * math.cos(H))
hg = lambda n: np.fromfile(f'{D}/{n}.hgt', dtype='>i2').reshape(3601, 3601).astype(np.float32)
M = np.hstack([hg('N30E057')[:, :-1], hg('N30E058')])
M[M < -500] = np.nan
if np.isnan(M).any(): i = nd.distance_transform_edt(np.isnan(M), return_distances=False, return_indices=True); M = M[tuple(i)]
def srtm(X, Z, A=M):
    la, lo = ll(X, Z); return nd.map_coordinates(A, [(31 - la) * 3600, (lo - 57) * 3600], order=1, mode='nearest')
H0 = float(srtm(np.zeros(1), np.zeros(1), nd.gaussian_filter(M, 1))[0]); print('floor at the viewpoint', H0)

# ---- the satellite picture resampled into the frame, 1 m a pixel
X0, X1, Z0, Z1 = -1700, 1100, -1600, 2700
xs = np.arange(X0, X1) + .5; zs = np.arange(Z0, Z1) + .5; X, Z = np.meshgrid(xs, zs)
J = json.load(open(f'{D}/area.json')); im = np.asarray(Image.open(f'{D}/area.png').convert('RGB')).astype(np.float32)
la, lo = ll(X, Z); k = 2 ** J['z']
ix = ((lo + 180) / 360 * k - J['x0']) * 256; iy = ((1 - np.arcsinh(np.tan(np.radians(la))) / math.pi) / 2 * k - J['y0']) * 256
S = np.stack([nd.map_coordinates(im[..., c], [iy, ix], order=1, mode='nearest') for c in range(3)], -1)
g = nd.gaussian_filter(S, (1.2, 1.2, 0)); lum = g.mean(-1); warm = (g[..., 0] - g[..., 1]) / g.sum(-1) * 300
# rock against floor: warmer and brighter than the darkest quarter of its neighbourhood
sm = cv2.resize(lum, None, fx=.1, fy=.1, interpolation=cv2.INTER_AREA); lo_ = cv2.resize(nd.gaussian_filter(nd.percentile_filter(sm, 20, size=41), 8), (lum.shape[1], lum.shape[0]))
sw = cv2.resize(warm, None, fx=.1, fy=.1, interpolation=cv2.INTER_AREA); low = cv2.resize(nd.gaussian_filter(nd.percentile_filter(sw, 20, size=41), 8), (lum.shape[1], lum.shape[0]))
dark = lum < 78                                                          # deep shadow: always at a scarp
score = (lum - lo_) / 26 + (warm - low) / 11
rock = nd.gaussian_filter(np.where(nd.binary_dilation(dark & (warm < 30), iterations=1), 2.0, np.clip(score, 0, 2.5)), 2) > 1.0
rock = nd.binary_opening(rock, iterations=2); rock = nd.binary_closing(rock, iterations=3)
def clean(m, a):
    l, n = nd.label(m); c = np.bincount(l.ravel()); c[0] = 0; return (c >= a)[l]
rock = clean(rock, 220); rock = ~clean(~rock, 500)
salt = clean(nd.binary_opening(nd.gaussian_filter(((lum > 178) & (warm < 17)).astype(np.float32), 1.5) > .45, iterations=1), 60)

RP = [[1100,-1122],[822,-600],[522,-178],[344,133],[144,422],[-144,733],[-456,1044],[-900,1500]]
ROAD = [[a[0] + (b[0] - a[0]) * t / 40, a[1] + (b[1] - a[1]) * t / 40] for a, b in zip(RP, RP[1:]) for t in range(40)]
# ---- the castles: near ones traced by hand on the 0.5 m picture (metres in the frame), height over their foot
HAND = [
 [[-109,-5],[-85,-16],[-82,-23],[-95,-24],[-107,-22],[-124,-27],[-124,-16]], 17,
 [[-104,-20],[-76,-53],[-75,-72],[-66,-84],[-82,-80],[-100,-76],[-98,-68],[-97,-55],[-104,-42],[-117,-35],[-113,-28]], 20,
 [[-126,-76],[-117,-78],[-102,-81],[-100,-84],[-108,-88],[-120,-95],[-126,-88]], 21,
 [[-121,-100],[-112,-95],[-100,-93],[-89,-103],[-100,-106],[-115,-106]], 9,
 [[-118,-107],[-100,-113],[-92,-111],[-80,-114],[-66,-126],[-48,-141],[-55,-149],[-72,-147],[-80,-143],[-78,-150],[-60,-155],[-57,-160],[-51,-165],[-58,-173],[-70,-172],[-80,-172],[-66,-178],[-60,-183],[-66,-189],[-80,-190],[-92,-187],[-74,-192],[-70,-201],[-76,-218],[-84,-227],[-92,-212],[-100,-200],[-112,-190],[-118,-180],[-124,-165],[-121,-150],[-121,-130]], 19,
 [[-107,-241],[-100,-247],[-92,-256],[-96,-272],[-102,-262]], 11,
 [[-46,-8],[-37,-12],[-33,-20],[-24,-20],[-24,-28],[-30,-32],[-31,-50],[-28,-62],[-27,-78],[-17,-95],[-20,-104],[-34,-90],[-42,-60],[-42,-30],[-50,-12]], 3.4,
 [[-30,-175],[-22,-185],[-20,-205],[-17,-222],[-24,-230],[-34,-215],[-36,-185]], 5,
 [[-20,-158],[-14,-170],[-8,-176],[-11,-181],[-20,-168]], 3,
 [[68,-240],[72,-246],[78,-256],[90,-262],[97,-268],[105,-278],[98,-284],[84,-280],[94,-291],[86,-296],[78,-303],[72,-309],[56,-308],[48,-296],[46,-288],[54,-278],[52,-265],[60,-250]], 18,
 [[170,-198],[180,-201],[192,-210],[206,-228],[206,-236],[196,-241],[186,-240],[176,-238],[168,-228],[163,-215],[160,-205]], 13,
 [[184,-259],[196,-270],[206,-286],[196,-279],[186,-272],[178,-272]], 8,
 [[171,-160],[180,-180],[180,-186],[167,-183],[152,-185],[150,-178],[160,-168]], 5,
 [[170,-138],[174,-146],[180,-152],[174,-158],[160,-157],[150,-150],[158,-140]], 5,
 [[47,-55],[55,-61],[70,-62],[76,-68],[88,-67],[90,-72],[76,-76],[62,-78],[52,-78],[44,-66]], 7,
 [[66,-80],[78,-75],[95,-75],[108,-80],[117,-88],[116,-100],[114,-110],[116,-116],[100,-121],[90,-128],[80,-130],[70,-122],[64,-108],[64,-92]], 9,
 [[92,-30],[100,-24],[118,-22],[135,-16],[140,-28],[134,-40],[128,-52],[128,-66],[112,-72],[95,-64],[93,-48]], 9,
 [[212,-34],[220,-32],[227,-42],[232,-55],[236,-68],[228,-72],[220,-66],[214,-50]], 15,
 [[172,-48],[188,-50],[194,-60],[202,-72],[204,-78],[196,-90],[184,-95],[170,-92],[160,-80],[164,-64]], 9,
 [[84,-558],[92,-563],[108,-565],[112,-558],[130,-558],[148,-565],[164,-577],[175,-592],[180,-612],[168,-622],[158,-624],[170,-632],[186,-648],[198,-668],[194,-680],[180,-688],[160,-688],[140,-692],[100,-695],[60,-690],[45,-680],[40,-655],[42,-630],[50,-605],[60,-585],[68,-572],[80,-570]], 25,
 [[90,-540],[98,-533],[106,-536],[113,-540],[112,-552],[104,-560],[96,-553]], 18,
 [[-158,-565],[-148,-573],[-130,-592],[-126,-601],[-145,-600],[-158,-590],[-160,-575]], 17,
 [[-146,-612],[-120,-616],[-100,-620],[-84,-634],[-78,-655],[-70,-690],[-75,-740],[-95,-800],[-130,-830],[-160,-800],[-168,-740],[-165,-690],[-160,-665],[-146,-650],[-142,-635]], 20,
 [[-335,-290],[-322,-285],[-305,-268],[-298,-270],[-285,-290],[-280,-360],[-283,-440],[-300,-465],[-325,-440],[-345,-360],[-350,-310]], 15,
 [[-330,-495],[-310,-480],[-290,-485],[-272,-530],[-270,-590],[-282,-660],[-300,-695],[-325,-640],[-345,-560],[-345,-520]], 15,
 [[-262,-200],[-245,-212],[-232,-225],[-215,-250],[-208,-310],[-218,-380],[-240,-420],[-255,-400],[-248,-340],[-255,-270],[-262,-230]], 8,
 [[280,-130],[290,-105],[305,-102],[325,-120],[330,-135],[318,-150],[295,-145]], 12,
 [[275,25],[290,42],[310,25],[318,5],[330,-15],[325,-30],[300,-35],[285,-15],[270,5]], 14,
 [[300,-212],[320,-190],[350,-185],[355,-215],[340,-235],[310,-235]], 9,
 [[293,-240],[310,-260],[330,-290],[342,-300],[340,-280],[320,-250],[300,-232]], 8,
]
castles = [[HAND[i], HAND[i + 1]] for i in range(0, len(HAND), 2)]
taken = np.zeros(rock.shape, np.uint8)
for p, _ in castles: cv2.fillPoly(taken, [np.round(np.array(p) - [X0, Z0]).astype(np.int32)], 1)
near = nd.binary_dilation(taken, iterations=16)
l, n = nd.label(nd.binary_opening(lum < 84, iterations=1) & nd.binary_dilation(rock, iterations=4)); auto = 0
for i, sl in enumerate(nd.find_objects(l), 1):
    m = l[sl] == i
    if m.sum() < 26: continue
    zz, xx = np.nonzero(m); x0 = sl[1].start; z0 = sl[0].start
    if near[zz + z0, xx + x0].mean() > .3: continue
    cols = np.unique(xx); 
    if len(cols) < 6: continue
    crest = np.array([zz[xx == c].min() for c in cols]); foot = np.array([zz[xx == c].max() for c in cols])
    if len(cols) > 5 * (zz.max() - zz.min() + 4): continue                 # the road, long straight lines
    L = np.percentile(foot - crest + 1, 80); h = float(np.clip(L * 1.6, 3, 26)); w = len(cols)
    crest = nd.gaussian_filter1d(crest.astype(float), 1.5); st = max(1, w // 9)
    idx = list(range(0, w, st));  idx = idx if idx[-1] == w - 1 else idx + [w - 1]
    dep = float(np.clip(w * .8, 7, 45)); t = np.array(idx) / (w - 1)
    front = [[cols[j] + x0, crest[j] + z0] for j in idx]
    back = [[cols[j] + x0, crest[j] + z0 - 3 - dep * math.sqrt(max(0, 1 - (2 * tt - 1) ** 2)) * (.9 + .15 * math.sin(tt * 5 + i))] for j, tt in zip(idx, t)][::-1]
    p = [[int(round(a + X0)), int(round(b + Z0))] for a, b in front + back[1:-1]]
    q = np.round(np.array(p) - [X0, Z0]).astype(np.int32); t2 = np.zeros_like(taken); cv2.fillPoly(t2, [q], 1)
    if (t2 & taken).sum() > .15 * t2.sum() or not rock[t2 > 0].mean() > .6: continue
    taken |= t2; castles.append([p, round(h, 1)]); auto += 1
castles = [c for c in castles if not any(math.hypot(x - a, z - b) < 14 for x, z in c[0] for a, b in ROAD)]
print('castles', len(castles), 'from shadows', auto)

# how rough each 20 m of ground is (0-15): cut-up kaluts and streaks against smooth sand sheets
rough = np.sqrt(np.maximum(nd.gaussian_filter((lum - nd.gaussian_filter(lum, 9)) ** 2, 12), 0)); print('rough', np.percentile(rough, [5, 25, 50, 75, 95]))
# ---- the base land: SRTM with the castles taken out and the gaps closed over from round them
C = 20; bx = np.arange(X0, X1 + 1, C); bz = np.arange(Z0, Z1 + 1, C); BX, BZ = np.meshgrid(bx, bz)
fx = np.arange(X0 - 200, X1 + 200, 10.); fz = np.arange(Z0 - 200, Z1 + 200, 10.); FX, FZ = np.meshgrid(fx, fz)
R = srtm(FX, FZ) - H0
big = np.zeros((Z1 - Z0, X1 - X0), np.uint8)
for p, h in castles:
    if h > 7: cv2.fillPoly(big, [np.round(np.array(p) - [X0, Z0]).astype(np.int32)], 1)
hole = nd.binary_dilation(cv2.resize(big, None, fx=.1, fy=.1, interpolation=cv2.INTER_AREA) > 0, iterations=2)
Hm = np.zeros(R.shape, bool); Hm[20:20 + hole.shape[0], 20:20 + hole.shape[1]] = hole
w = (~Hm).astype(float); F = R.copy()
for s in (16, 8, 4, 2):
    a = nd.gaussian_filter(np.where(Hm, 0, R), s) / np.maximum(nd.gaussian_filter(w, s), 1e-4); c = nd.gaussian_filter(w, s); F = np.where(Hm & (c > .12), a, F)
F = np.where(Hm, np.minimum(F, R), F)
rk = nd.gaussian_filter(cv2.resize(rock.astype(np.float32), None, fx=.1, fy=.1, interpolation=cv2.INTER_AREA), 1); RK = np.pad(rk, 20, mode='edge')
B = nd.gaussian_filter(F, 1.7) * RK + nd.gaussian_filter(F, 5) * (1 - RK)
B = nd.map_coordinates(B, [(BZ - fz[0]) / 10, (BX - fx[0]) / 10], order=1)
# ---- the far land and the skyline of the ranges beyond it
FC = 90; n = 201; q = (np.arange(n) - n // 2) * FC; QX, QZ = np.meshgrid(q, q)
FA = srtm(QX, QZ, nd.gaussian_filter(M, .8)) - H0
def pack(a, s):                                                          # rows, each value the difference from the last, zigzag varint
    v = np.round(a * s).astype(int); out = bytearray()
    p = 0
    for t in v.ravel():
        d = int(t) - p; p = int(t); d = d * 2 if d >= 0 else -d * 2 - 1
        while d > 127: out.append(d & 127 | 128); d >>= 7
        out.append(d)
    return base64.b64encode(bytes(out)).decode()
def outlines(m, eps, amin):
    cs, _ = cv2.findContours(m.astype(np.uint8), cv2.RETR_CCOMP, cv2.CHAIN_APPROX_NONE); r = []
    for c in cs:
        if abs(cv2.contourArea(c)) < amin: continue
        a = cv2.approxPolyDP(c, eps, True)[:, 0]
        if len(a) > 2: r.append((a + [X0, Z0]).tolist())
    return r
def packp(ps):
    f = [len(ps)]; 
    for p in ps:
        f.append(len(p)); a = b = 0
        for x, z in p: f += [int(x) - a, int(z) - b]; a, b = int(x), int(z)
    out = bytearray()
    for d in f:
        d = d * 2 if d >= 0 else -d * 2 - 1
        while d > 127: out.append(d & 127 | 128); d >>= 7
        out.append(d)
    return base64.b64encode(bytes(out)).decode(), sum(map(len, ps))
rp, n1 = packp(outlines(rock, 1.6, 200)); sp, n2 = packp(outlines(salt, 1.2, 50)); print('rock points', n1, 'salt points', n2)
ring = json.load(open(f'{D}/ring.json')) if os.path.exists(f'{D}/ring.json') else []
o = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'plan-data.js')
open(o, 'w').write('// Made by gen/plan.py (what each thing is: see there; sources: places/lut-kaluts/NOTES.md, "The plan"). Do not edit by hand.\n'
 + f"export const BOX = [{X0}, {Z0}, {X1}, {Z1}], FLOOR_ALT = {H0:.1f};\n"
 + f"export const base = {{ x0: {X0}, z0: {Z0}, cell: {C}, nx: {len(bx)}, nz: {len(bz)}, scale: 10, data: '{pack(B, 10)}' }};\n"
 + f"export const rough = '{pack(np.clip(nd.map_coordinates(rough, [np.clip(BZ - Z0, 0, rock.shape[0] - 1), np.clip(BX - X0, 0, rock.shape[1] - 1)], order=1) * .9, 0, 15), 1)}';\n"
 + f"export const far = {{ x0: {-(n // 2) * FC}, z0: {-(n // 2) * FC}, cell: {FC}, nx: {n}, nz: {n}, scale: 1, data: '{pack(FA, 1)}' }};\n"
 + f"export const rock = '{rp}';\nexport const salt = '{sp}';\n"
 + 'export const castles = ' + json.dumps([[sum(p, []), h] for p, h in castles], separators=(',', ':')) + ';\n'
 + 'export const ring = ' + json.dumps(ring, separators=(',', ':')) + ';\n')
print('bytes', os.path.getsize(o))
# a picture to check the tracing against the photo
v = S.copy().astype(np.uint8)
e = rock ^ nd.binary_erosion(rock, iterations=2); v[e] = [0, 255, 255]; e = salt ^ nd.binary_erosion(salt); v[e] = [255, 0, 255]
v = np.ascontiguousarray(v)
for p, h in castles: cv2.polylines(v, [np.round(np.array(p) - [X0, Z0]).astype(np.int32)], True, (255, 40, 0), 2)
Image.fromarray(v).save(f'{D}/check.png'); np.save(f'{D}/B.npy', B)
