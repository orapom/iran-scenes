# The ground of today: gullies, stream beds and pale ground read on the satellite image. The land itself (outline, edges, heights) is make-land.py's; here the pale lines of
# the image steer the water that cuts it, so that the net of gullies is the one seen from the air, and smaller branches follow from the slope.
# python3 today-land.py <cache dir of make-dem.py> <folder with sat18.png, sat16.png>   writes ../plan/gullies.js (lines) and ../relief-today.js (heights 10 m, tones 10 m)
# No picture is kept: lines [x, z], and four classes of tone a 10 m cell.
import base64, json, os, sys
import numpy as np, cv2
HERE = os.path.dirname(os.path.abspath(__file__)); SAT = sys.argv[2]
# the foot of the mound in the west and north follows the edge of the dark ground in the image, not the coarse outline drawn over it
SRC = open(os.path.join(HERE, 'make-land.py')).read().split('for it in range(2):')[0]; A0, A1 = SRC.split('plain = ', 1)
exec(A0)
_im = cv2.GaussianBlur(cv2.imread(os.path.join(SAT, 'sat18.png')).astype(np.float32).mean(2), (0, 0), 9); _g = cv2.remap(_im, (X / .514 + 2181.55).astype(np.float32), (Z / .514 + 1806.2).astype(np.float32), cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)
_m = (_g < 122).astype(np.uint8); _d = (cv2.distanceTransform(_m, cv2.DIST_L2, 5) - cv2.distanceTransform(1 - _m, cv2.DIST_L2, 5)) * D; _w = ((X < 60 - .25 * Z) & (X > -980) & (Z > -890) & (Z < 1000)).astype(np.float32); _w = cv2.GaussianBlur(_w, (0, 0), 8) * ss(170, 60, np.abs(b))
b = b + np.clip(_d - b, -75, 75) * .8 * _w; e = e + np.clip(_d - 28 - e, -60, 60) * .75 * _w * ss(140, 50, np.abs(e)); wob = wob + noise(22, 71) * 7 + noise(9, 72) * 3
exec('plain = ' + A1)       # H, plain, quiet, noise(), flow(), ss(), the 5 m grid
WAYS = json.loads(open(os.path.join(HERE, '..', 'plan', 'ways.js')).read().split('export const WAYS = ')[1].rstrip().rstrip(';'))
MPP, OX, OY = .514, 2181.55, 1806.2                                       # sat18: scene origin in its pixels (trace.py)
def sat(name, x, z, mpp, ox, oy, s): im = cv2.imread(os.path.join(SAT, name)).astype(np.float32).mean(2); return cv2.remap(cv2.GaussianBlur(im, (0, 0), s), (x / mpp + ox).astype(np.float32), (z / mpp + oy).astype(np.float32), cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)
# 2.5 m grid
d = 2.5; nx, nz = NX * 2 - 1, NZ * 2 - 1; Xf, Zf = np.meshgrid(X0 + np.arange(nx) * d, Z0 + np.arange(nz) * d); up = lambda A: cv2.resize(A.astype(np.float32), (nx, nz), interpolation=cv2.INTER_CUBIC)
def up(A): return cv2.remap(A.astype(np.float32), ((Xf - X0) / D).astype(np.float32), ((Zf - Z0) / D).astype(np.float32), cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE)
G18 = sat('sat18.png', Xf, Zf, MPP, OX, OY, 1.6); seen = (Xf > -1100) & (Xf < 960) & (Zf > -905) & (Zf < 1020)
bg = cv2.GaussianBlur(G18, (0, 0), 14); N = (G18 - bg) / (np.sqrt(cv2.GaussianBlur((G18 - bg) ** 2, (0, 0), 14)) + 4)
def ridge(s):                                                              # pale lines s cells wide
    g = cv2.GaussianBlur(N, (0, 0), s); xx, yy, xy = (cv2.Sobel(g, cv2.CV_32F, a, b, ksize=5) / 64 * s * s for a, b in ((2, 0), (0, 2), (1, 1))); q = np.sqrt((xx - yy) ** 2 / 4 + xy ** 2); a, b = (xx + yy) / 2 - q, (xx + yy) / 2 + q
    return np.where(a < 0, np.maximum(0, -a - .8 * np.abs(b)), 0)
line = np.maximum.reduce([ridge(s) for s in (.8, 1.3, 2.0)]); line = np.clip(line / np.percentile(line[seen], 97), 0, 1) * seen
off = np.zeros((nz, nx), np.uint8); P2 = lambda p: np.round((np.array(p) - [X0, Z0]) / d).astype(np.int32)
for p in WAYS['roads']: cv2.polylines(off, [P2(p)], False, 255, int(46 / d))
for t in WAYS['tracks']: cv2.polylines(off, [P2(t['p'])], False, 255, int(9 / d))
line = line * (1 - cv2.GaussianBlur(off, (0, 0), 1).astype(np.float32) / 255); Q = np.clip(up(quiet), 0, 1); line *= 1 - Q
Hu = up(H); rnd = lambda sig, seed: (lambda q: q / q.std())(cv2.GaussianBlur(np.random.default_rng(seed).normal(size=(nz, nx)).astype(np.float32), (0, 0), sig / d))
rise = ss(.7, 3.0, Hu); flat = 1 - np.clip(np.hypot(*np.gradient(cv2.GaussianBlur(Hu, (0, 0), 5), d)) / .03, 0, 1); burn = cv2.GaussianBlur(cv2.resize(W.astype(np.float32), (nx, nz)), (0, 0), 1.5)
steer = Hu - 2.8 * line * (1 - Q) - 3.2 * np.clip(burn / burn.max() * 1.6, 0, 1) + (rnd(6, 1) * .12 + rnd(16, 2) * .3 + rnd(45, 3) * .35) * (.4 + .6 * rise + 1.6 * flat) + Q * .8
def drain(H):                                                              # as flow(), with the way down of each cell and the order
    import heapq
    f = H.copy(); h, w = H.shape; done = np.zeros(H.shape, bool); to = np.full(H.size, -1); q = []; order = []
    for j in range(h):
        for i in range(w):
            if j in (0, h - 1) or i in (0, w - 1): heapq.heappush(q, (float(f[j, i]), j, i)); done[j, i] = True
    while q:
        e, j, i = heapq.heappop(q); order.append(j * w + i)
        for a, b2 in ((0, 1), (1, 0), (0, -1), (-1, 0), (1, 1), (1, -1), (-1, 1), (-1, -1)):
            y, x = j + a, i + b2
            if 0 <= y < h and 0 <= x < w and not done[y, x]: done[y, x] = True; f[y, x] = max(f[y, x], e + 1e-4); to[y * w + x] = j * w + i; heapq.heappush(q, (float(f[y, x]), y, x))
    A = np.ones(H.size)
    for c in reversed(order):
        if to[c] >= 0: A[to[c]] += A[c]
    return A, to, f
# (in the two hollows water stands: no lines there)
A, to, full = drain(steer); pit = ((full - steer) > .5) & (cv2.GaussianBlur(Hu, (0, 0), 4) < 4.2) & (flat > .55); area2 = A * d * d; Af = area2.reshape(nz, nx)
# a cell is a gully when enough ground drains to it; less is enough where the image shows a line
need = 520 - 370 * cv2.GaussianBlur(line, (0, 0), 1.5); on = ((Af > need) & (rise > .06) & (Q < .5) & (off < 128) & ~pit).ravel()
seen2 = np.zeros(nz * nx, bool); LINES = []; hasup = np.zeros(nz * nx, bool)
for c in np.nonzero(on)[0]:
    if to[c] >= 0: hasup[to[c]] = True
heads = [c for c in np.nonzero(on & ~hasup)[0]]; length = {}
def walk(c):
    o = []
    while c >= 0 and on[c]:
        o.append(c)
        if seen2[c]: break
        seen2[c] = True; c = to[c]
    return o
heads.sort(key=lambda c: -Hu.ravel()[c])
for c in heads:
    p = walk(c)
    if len(p) < 7: continue
    P = np.array([[X0 + (q % nx) * d, Z0 + (q // nx) * d] for q in p], float); a = area2[p]; e = P.copy()
    for _ in range(3): P[1:-1] = (P[:-2] + 2 * P[1:-1] + P[2:]) / 4
    for i in list(range(0, len(P) - 1, 24)):                               # pieces, so that width grows downstream
        k = list(range(i, min(i + 24, len(P) - 1) + 1, 3)); k = k if k[-1] == min(i + 24, len(P) - 1) else k + [min(i + 24, len(P) - 1)]
        if len(k) < 2: continue
        w = float(np.clip(.32 * (np.median(a[i:i + 24]) / 400) ** .42, .35, 5)); LINES.append((w, i == 0, P[k]))
# the pale beds themselves, thinned to lines: shallow and wide (width over 5: read as a bed)
def thin(m):
    m = np.pad(m.astype(np.uint8), 1)
    while True:
        n = 0
        for k in (0, 1):
            p = [np.roll(m, q, (0, 1)) for q in ((1, 0), (1, -1), (0, -1), (-1, -1), (-1, 0), (-1, 1), (0, 1), (1, 1))]; b2 = sum(p); a2 = sum(((p[i] == 0) & (p[(i + 1) % 8] == 1)).astype(np.uint8) for i in range(8)); c1, c2 = (p[0] * p[2] * p[4], p[2] * p[4] * p[6]) if k == 0 else (p[0] * p[2] * p[6], p[0] * p[4] * p[6]); g = (m == 1) & (b2 >= 2) & (b2 <= 6) & (a2 == 1) & (c1 == 0) & (c2 == 0); n += g.sum(); m[g] = 0
        if not n: return m[1:-1, 1:-1]
wide = np.maximum(ridge(1.8), ridge(3)); wide = wide / np.percentile(wide[seen], 98.5) * seen; m = ((cv2.GaussianBlur(wide, (0, 0), 1) > .38) & (rise > .12) & (Q < .4) & (off < 90)).astype(np.uint8); k, lab, st, _ = cv2.connectedComponentsWithStats(m, connectivity=8); m = np.isin(lab, [i for i in range(1, k) if max(st[i][2], st[i][3]) >= 15]).astype(np.uint8); sk = thin(m) > 0; left = {(j, i) for j, i in zip(*np.nonzero(sk))}; nb = lambda c: [(c[0] + a, c[1] + b2) for a in (-1, 0, 1) for b2 in (-1, 0, 1) if (a or b2) and (c[0] + a, c[1] + b2) in left]; beds = 0
while left:
    c = min(left, key=lambda c: (len(nb(c)) != 1, c)) if beds < 4000 else next(iter(left)); p = [c]; left.discard(c)
    while True:
        o = nb(p[-1])
        if not o: break
        o.sort(key=lambda c: -wide[c]); p.append(o[0]); left -= set(o)
    if len(p) < 14: continue
    P = np.array([[X0 + i * d, Z0 + j * d] for j, i in p], float)
    for _ in range(4): P[1:-1] = (P[:-2] + 2 * P[1:-1] + P[2:]) / 4
    v = cv2.GaussianBlur(np.array([wide[c] for c in p], np.float32)[None], (0, 0), 3)[0]; t = np.minimum(np.arange(len(p)), np.arange(len(p))[::-1]) * d; hw = np.clip(.35 + 1.9 * v * ss(-4, 30, t), .4, 3.4)      # half width: as strong as the line is in the image, thin at the ends
    for i in range(0, len(P) - 1, 6): k2 = [q2 for q2 in (i, i + 3, min(i + 6, len(P) - 1)) if q2 < len(P)]; k2 = sorted(set(k2)); beds += 1; (LINES.append((5.6 + .75 * float(hw[k2].mean()) / 3.4, False, P[k2])) if len(k2) > 1 else None)      # (over 5.5: a bed)
print('beds', beds); print(len(LINES), 'pieces', round(sum(np.hypot(*np.diff(p, axis=0).T).sum() for _, _, p in LINES) / 1000, 1), 'km')
# lines as bytes: width * 40, count | 128 when it is a head, first point int16 (0.1 m from -1200), then steps int8 * 0.1 m ... (steps are under 12 m)
B = bytearray(); q = lambda v: int(round((v + 1200) * 10))
for w, head, P in LINES:
    B += bytes([min(255, int(round(w * 40))), len(P) | (128 if head else 0)]); x, z = q(P[0][0]), q(P[0][1]); B += np.array([x, z], '<u2').tobytes()
    for px, pz in P[1:]: a, b2 = q(px) - x, q(pz) - z; a, b2 = max(-127, min(127, a)), max(-127, min(127, b2)); B += np.array([a, b2], 'i1').tobytes(); x += a; z += b2
# the broad valleys go into the heights; the gully itself is cut when the ground is drawn (land/gullies.js)
lg = np.clip(np.log2(np.maximum(1, Af / 120)), 0, 9) / 9; gx, gz = np.gradient(cv2.GaussianBlur(Hu, (0, 0), 6), d); sl = np.clip(np.hypot(gx, gz) / .06, .3, 1.7); broad = cv2.GaussianBlur((lg * ss(.6, 4, Hu) * sl * (1 - Q)).astype(np.float32), (0, 0), 1.7) * 3.4 + cv2.GaussianBlur((lg ** 2 * ss(.5, 3, Hu) * (1 - Q)).astype(np.float32), (0, 0), 4.5) * 1.9
Hn = np.maximum(Hu - broad + rnd(14, 9) * .3 * ss(1, 5, Hu) * (1 - Q), up(plain) - .5); fade = np.minimum.reduce([Xf - X0, X0 + (nx - 1) * d - Xf, Zf - Z0, Z0 + (nz - 1) * d - Zf]); Hn = Hn * ss(0, 150, fade)
h8 = np.clip(np.round(cv2.GaussianBlur(Hn, (0, 0), 1.2)[::4, ::4] / 20 * 65535 + 6000), 0, 65535).astype('<u2')
# tones, 10 m cells over 4.4 x 4.4 km: 0 dark, 1 middle, 2 pale silt, 3 white with salt; zoom 16 beyond the finer image
T = 440; tx, tz = np.meshgrid(-2200 + np.arange(T) * 10, -2200 + np.arange(T) * 10); s16 = cv2.imread(os.path.join(SAT, 'sat16.png')); print('sat16', s16.shape)
import math
n16 = 2 ** 16 * 256; o16 = ((61.3264 + 180) / 360 * n16, (1 - math.asinh(math.tan(math.radians(30.5953))) / math.pi) / 2 * n16); x16, y16 = int((61.300 + 180) / 360 * 2 ** 16), int((1 - math.asinh(math.tan(math.radians(30.615))) / math.pi) / 2 * 2 ** 16)
g16 = sat('sat16.png', tx, tz, MPP * 4, o16[0] - x16 * 256, o16[1] - y16 * 256, 2.2); g18 = sat('sat18.png', tx, tz, MPP, OX, OY, 8); inn = (tx > -1090) & (tx < 950) & (tz > -900) & (tz < 1010); a, b2 = np.polyfit(g16[inn], g18[inn], 1); print('16 to 18', round(a, 2), round(b2, 1), 'corr', round(np.corrcoef(g16[inn], g18[inn])[0, 1], 2)); g = np.where(inn, g18, g16 * a + b2)
cut = [np.percentile(g18[inn], p) for p in (30, 62, 80)]; print('cuts', cut); cls = np.digitize(cv2.medianBlur(g.astype(np.float32), 3), cut).astype(np.uint8); cv2.imwrite(sys.argv[1] + '/tones.png', cls * 80)
pk = cls.reshape(-1, 4); pk = (pk[:, 0] | pk[:, 1] << 2 | pk[:, 2] << 4 | pk[:, 3] << 6).astype(np.uint8); e64 = lambda b: base64.b64encode(bytes(b)).decode()
open(os.path.join(HERE, '..', 'relief-today.js'), 'w').write(f'''// The land of today, made by gen/today-land.py: heights as in relief.js with the valleys of the gullies seen on the satellite image; tones: four classes a 10 m cell
// (0 dark, 1 middle, 2 pale silt, 3 white with salt), two bits each, rows from the north-west corner (-2200, -2200).
export const NEAR = {{ x0: {X0}, z0: {Z0}, d: 10, nx: {h8.shape[1]}, nz: {h8.shape[0]},
  b64: '{base64.b64encode(h8.tobytes()).decode()}' }};
export const TONES = {{ x0: -2200, z0: -2200, d: 10, n: {T}, b64: '{e64(pk.tobytes())}' }};
''')
open(os.path.join(HERE, '..', 'plan', 'gullies.js'), 'w').write(f'''// Gullies and stream beds of the mound, made by gen/today-land.py from the pale lines of the satellite image and the fall of the ground: {len(LINES)} pieces, packed: width * 40,
// number of points (+128: a head), first point (uint16, 0.1 m from -1200), then steps (int8, 0.1 m). land/gullies.js reads them.
export const GULLIES = '{e64(B)}';
''')
print(len(B) // 1024, 'KB lines'); vis = np.clip(128 + (np.gradient(Hn, axis=1) + np.gradient(Hn, axis=0)) * 160, 0, 255).astype(np.uint8); vis = cv2.cvtColor(vis, cv2.COLOR_GRAY2BGR)
for w, _, P in LINES: cv2.polylines(vis, [P2(P)], False, (40, 40, 220) if w < 6 else (220, 160, 30), max(1, int(w / 1.6)))
cv2.imwrite(sys.argv[1] + '/gullies.png', vis)
