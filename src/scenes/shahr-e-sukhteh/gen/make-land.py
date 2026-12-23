# The mound's own relief: the coarse elevation data smoothed, corrected with the outline and the steep edges of the published
# contour map (paper S fig. 1) and the washes seen on the satellite image, then cut by running water (flow accumulation).
# python3 make-land.py <cache dir of make-dem.py>   writes ../relief.js. y = 0 is the plain, 478 m above sea level.
import base64, os, sys
import numpy as np, cv2
C = sys.argv[1]; N = np.load(C + '/near.npy') - 478; F = np.load(C + '/far.npy') - 478
X0, Z0, D, NX, NZ = -1000, -1100, 5, 440, 540                           # the working grid, 5 m
xs, zs = X0 + np.arange(NX) * D, Z0 + np.arange(NZ) * D; X, Z = np.meshgrid(xs, zs)
def samp(A, x0, d, x, z): return cv2.remap(A.astype(np.float32), ((x - x0) / d).astype(np.float32), ((z - x0) / d).astype(np.float32), cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE)
dem = samp(cv2.GaussianBlur(cv2.medianBlur(N.astype(np.float32), 5), (0, 0), 1.3), -1800, 30, X, Z)
G = lambda P: [((x * 2.9257 - 2181.55) * .514, (y * 2.9257 - 1806.2) * .514) for x, y in P]  # satellite view (1400 px wide) -> scene
# the contour map's outline, steep edge and high ground, drawn on the satellite view, where the same edges show
base = G([(600, 30), (830, 20), (1000, 50), (1110, 150), (1200, 200), (1300, 310), (1310, 450), (1300, 560), (1260, 660), (1190, 760), (1100, 830), (1000, 900), (900, 960), (830, 1000), (720, 1060), (700, 1150), (690, 1300), (640, 1420), (500, 1480), (350, 1470), (240, 1400), (210, 1250), (220, 1120), (265, 1020), (280, 900), (310, 780), (400, 690), (480, 640), (540, 500), (545, 400), (590, 340), (590, 180), (580, 90)])
edge = G([(632, 70), (830, 60), (960, 90), (1040, 150), (1090, 210), (1180, 235), (1265, 320), (1285, 420), (1278, 520), (1255, 625), (1205, 690), (1160, 740), (1075, 785), (970, 770), (990, 850), (940, 900), (870, 950), (800, 980), (720, 1000), (690, 1060), (680, 1290), (620, 1390), (480, 1440), (340, 1420), (260, 1330), (250, 1180), (330, 1050), (340, 900), (400, 800), (520, 720), (585, 640), (610, 560), (650, 470), (690, 430), (640, 330), (628, 200)])
east = G([(960, 430), (1050, 330), (1180, 260), (1260, 350), (1270, 520), (1235, 600), (1150, 650), (1060, 740), (990, 660), (960, 540)])
hollow = [G([(700, 200), (760, 190), (770, 300), (740, 330), (700, 290)]), G([(885, 550), (940, 520), (950, 640), (925, 690), (890, 640)])]
def mask(P): m = np.zeros((NZ, NX), np.uint8); cv2.fillPoly(m, [np.round((np.array(P) - [X0, Z0]) / D).astype(np.int32)], 1); return m
def sd(P): m = mask(P); return (cv2.distanceTransform(m, cv2.DIST_L2, 5) - cv2.distanceTransform(1 - m, cv2.DIST_L2, 5)) * D
ss = lambda a, b, v: (lambda t: t * t * (3 - 2 * t))(np.clip((v - a) / (b - a), 0, 1))
r = np.random.default_rng(5)
def noise(sig, seed): q = cv2.GaussianBlur(np.random.default_rng(seed).normal(size=(NZ, NX)).astype(np.float32), (0, 0), sig / D, borderType=cv2.BORDER_REFLECT); return q / q.std()
wob = noise(45, 1) * 14 + noise(16, 2) * 5
b, e, hi = sd(base) + wob, sd(edge) + wob, sd(east) + wob
plain = .55 * noise(120, 3) * .6 + .12 * noise(25, 4) - .3
H = plain + 2.2 * ss(-30, 60, b) + 4.6 * ss(-22, 26, e) + 4.2 * ss(-60, 110, hi) + np.clip(dem - 6, -2.5, 5) * ss(0, 120, e)
for P in hollow: H -= (H - 3.2) * ss(-55, 15, sd(P) + wob * .5)
# local: the ground under Building 1 climbs to the north by about 7 % (photo c2016-11, camera solved)
d = np.hypot(X - 252, Z + 478); k = 1 - ss(38, 95, d); H = H * (1 - k) + (9.2 + np.clip((-478 - Z) * .066, -1.9, 1.1)) * k
quiet = np.zeros_like(H)                                                 # no gullies through the digs
for x, z, q in [(250, -478, 48), (712, -172, 58), (575, 67, 32), (430, -268, 42), (126, -680, 24), (134, -436, 22), (-20, -10, 62), (74, -12, 34), (-48, -140, 50)]: quiet = np.maximum(quiet, 1 - ss(q * .8, q * 1.5, np.hypot(X - x, Z - z)))
wash = [G(p) for p in [[(690, 210), (715, 310), (740, 350), (800, 380)], [(690, 460), (660, 395), (590, 360), (540, 290)], [(885, 555), (900, 640), (930, 680), (970, 750), (1040, 800)], [(935, 530), (945, 600), (930, 680)], [(755, 720), (800, 790), (830, 880), (870, 930), (910, 960)], [(400, 770), (330, 820), (290, 900)], [(790, 200), (760, 180), (720, 190)], [(850, 390), (790, 380), (740, 360)], [(1100, 400), (1140, 340), (1200, 300), (1280, 290)]]]
W = np.zeros((NZ, NX), np.uint8)
for p in wash: cv2.polylines(W, [np.round((np.array(p) - [X0, Z0]) / D).astype(np.int32)], False, 255, 2)
W = cv2.GaussianBlur(W.astype(np.float32) / 255, (0, 0), 2.2); H -= W * 1.6 * (1 - quiet)
def flow(H):                                                              # fill pits, then every cell drains to its lowest neighbour
    import heapq
    f = H.copy(); done = np.zeros(H.shape, bool); q = []; nz, nx = H.shape; to = np.full(H.size, -1)
    for j in range(nz):
        for i in range(nx):
            if j in (0, nz - 1) or i in (0, nx - 1): heapq.heappush(q, (f[j, i], j, i)); done[j, i] = True
    order = []
    while q:
        h, j, i = heapq.heappop(q); order.append(j * nx + i)
        for a, b2 in ((0, 1), (1, 0), (0, -1), (-1, 0), (1, 1), (1, -1), (-1, 1), (-1, -1)):
            y, x = j + a, i + b2
            if 0 <= y < nz and 0 <= x < nx and not done[y, x]: done[y, x] = True; f[y, x] = max(f[y, x], h + 1e-4); to[y * nx + x] = j * nx + i; heapq.heappush(q, (f[y, x], y, x))
    A = np.ones(H.size)
    for c in reversed(order):
        if to[c] >= 0: A[to[c]] += A[c]
    return A.reshape(H.shape)
for it in range(2):
    A = flow(H + noise(11, 20 + it) * .35 + noise(28, 30 + it) * .5 + noise(60, 50 + it) * .5); c = np.clip(np.log2(A) - 3.2, 0, 7) / 7; rise = ss(.8, 5, H) * (1 - quiet)
    gx, gz = np.gradient(cv2.GaussianBlur(H, (0, 0), 3), D); sl = np.clip(np.hypot(gx, gz) / .07, .25, 1.6)
    cut = cv2.GaussianBlur((c * rise * sl).astype(np.float32), (0, 0), .75); H = H - cut * (3.4 if it == 0 else 1.6)
H += noise(9, 40) * .22 * ss(1, 5, H) * (1 - quiet)
H = np.maximum(H, plain - .5)
fade = np.minimum.reduce([X - X0, X0 + (NX - 1) * D - X, Z - Z0, Z0 + (NZ - 1) * D - Z]); H = H * ss(0, 150, fade)
h8 = np.clip(np.round(H / 20 * 65535 + 6000), 0, 65535).astype('<u2')
wsh = np.clip(cv2.GaussianBlur(c.astype(np.float32), (0, 0), .8) * 255, 0, 255).astype(np.uint8)[::2, ::2]
fh = np.round(np.where(np.hypot(*np.meshgrid(np.arange(81) - 40, np.arange(81) - 40)) < 5, 0, F)).astype('<i2')
b64 = lambda a: base64.b64encode(a.tobytes()).decode()
out = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'relief.js')
g = h8[::2, ::2]
open(out, 'w').write(f'''// The mound's relief and the land to the horizon, made by gen/make-land.py (PLAN.md, "Land"): SRTM 1 arc-second through the
// Terrarium tiles, corrected with the published contour map and the satellite image, cut by running water. Rows from the
// north-west, x east, z south, metres; y = 0 is the plain (478 m). near: uint16, y = (v - 6000) * 20 / 65535; wash: uint8, where water ran.
export const NEAR = {{ x0: {X0}, z0: {Z0}, d: {D * 2}, nx: {g.shape[1]}, nz: {g.shape[0]},
  b64: '{b64(g)}',
  wash: '{b64(wsh)}' }};
// far: int16 metres over the plain, every 2 km
export const FAR = {{ x0: -80000, z0: -80000, d: 2000, n: 81, b64: '{b64(fh)}' }};
''')
sh = lambda A: np.clip(128 + (np.gradient(A, axis=1) + np.gradient(A, axis=0)) * 130, 0, 255).astype(np.uint8)
cv2.imwrite(C + '/shade.png', sh(H)); np.save(C + '/H.npy', H); print(H.min(), H.max(), os.path.getsize(out) // 1024, 'KB'); 
for n, x, z in [('res2', 700, -200), ('b1', 252, -478), ('res', 712, -172), ('burnt', 575, 67), ('a26', 430, -268), ('cem', -20, -10), ('b20', 126, -680)]: print(n, round(float(H[int((z - Z0) / D), int((x - X0) / D)]), 1))
