# The rock of the front hall: python3 skin.py <work dir> [look]. Reads shell-measured.npz (gen/survey/: twenty photos with solved cameras compared
# through the surface; and what is light and dark in them, which in the cave's soft light is high and deep), adds what no photo sees after
# the pattern of the measured rock beside it, and writes the mesh (front.npz, for bake.py and pack.py) and its two pictures
# (../data/skin-relief.js: direction of the stone and how deep it lies; ../data/skin-colour.js). The colour is laid on by rule: zones and
# runs of water traced on the unrolled photos as lines, tints read at some seventy points. No picture and no piece of one is in the output.
import sys, os, io, base64, numpy as np, cv2
from PIL import Image
from scipy.interpolate import RBFInterpolator
from noise import fbm, ridge, vnoise, smooth
import dress
W = sys.argv[1]; D = os.path.dirname(os.path.abspath(__file__)); N = 2048; Y0, Z0 = -3.9, -32.
M = np.load(D + '/shell-measured.npz'); P = M['lo'] + M['P'] / 65535. * (M['hi'] - M['lo']); up = lambda a, n=N: cv2.resize(a.astype(np.float32), (n, n), interpolation=cv2.INTER_CUBIC); G = lambda a, s: cv2.GaussianBlur(a.astype(np.float32), (0, 0), s, borderType=cv2.BORDER_REPLICATE)
P = np.stack([up(P[..., i]) for i in range(3)], -1); wm = np.clip(up(M['w'] / 255.), 0, 1); hp = M['hp'] / 31.; seen = np.unpackbits(M['seen'])[:N * N].reshape(N, N).astype(np.float32)
# behind the crown no photo sees the rock: there it goes on from the ring round it (st-hk6 and st-hadi6 show a pale slab without a hollow)
def inpaint(P, m, it=1500):
    q = P[::8, ::8].copy(); k = cv2.resize(m, (N // 8, N // 8), interpolation=cv2.INTER_AREA) > .02; ys, xs = np.nonzero(k); a, b, c, d = ys.min() - 4, ys.max() + 5, xs.min() - 4, xs.max() + 5; w = q[a:b, c:d]; h = k[a:b, c:d]
    w[h] = w[~h].mean(0)
    for _ in range(it): w[h] = ((np.roll(w, 1, 0) + np.roll(w, -1, 0) + np.roll(w, 1, 1) + np.roll(w, -1, 1)) / 4)[h]
    q[a:b, c:d] = w; f = G(m, 6)[..., None]; return P * (1 - f) + np.stack([up(q[..., i]) for i in range(3)], -1) * f
yy, xx = np.mgrid[:N, :N]; HID = (np.hypot((xx - 992) / 128., (yy - 1146) / 92.) < 1).astype(np.float32); P = inpaint(P, HID); hidf = G(HID, 10)
# where the written panels of 1958 hang today the photos show them, not the rock: it goes on from round them, or 270 would keep their print (panel-recess.js cuts today's own)
PRINT = np.zeros((N, N), np.float32)
for z0, z1, y0, y1 in ((3.8, 7.1, 1.1, 5.1), (-4.9, -1.6, .8, 3.4)):
    m = ((P[..., 0] < -8) & (P[..., 2] > z0) & (P[..., 2] < z1) & (P[..., 1] > y0) & (P[..., 1] < y1)).astype(np.float32); P = inpaint(P, m, 4000); PRINT = np.maximum(PRINT, m)
def normals(P):
    a, b = np.gradient(P, axis=0), np.gradient(P, axis=1); n = np.cross(a, b); n /= np.maximum(np.linalg.norm(n, axis=-1, keepdims=True), 1e-9); return n if (n[..., 0] * (1 - P[..., 0]) + n[..., 1] * (2 - P[..., 1])).sum() > 0 else -n
# the floor, roughly (relative to the statue's feet): under it and just over it the photos show gravel, posts and people, not rock
floor = np.interp(P[..., 2], [-26, -13, -12, 9.7, 9.8, 19.9, 20, 29], [-4.5, -2.5, -.35, -.35, 1.25, 1.25, 2.65, 3.9]); over = P[..., 1] - floor
ok = smooth(.35, .8, over); seen *= (ok > .5) & (HID < .5) & (PRINT < .5); wm = wm * ok * (1 - hidf); wm = np.maximum(wm, G(cv2.dilate(PRINT, np.ones((13, 13))), 4))      # (one weight all over the prints, or the field's depth jumps there)
# hollows and stray bits the comparison leaves where a photo's edge or the statue came between
low = np.stack([G(P[..., i], 22) for i in range(3)], -1); n0 = normals(np.stack([G(P[..., i], 30) for i in range(3)], -1)); res = ((P - low) * n0).sum(-1); lim = .55; res = lim * np.tanh(res / lim) * (.25 + .75 * smooth(.05, .5, G(wm, 5)))
# light and dark -> heights, band by band, each in proportion to its width (3 cm a point)
B = []; prev = np.where(hp < 0, hp * 1.35, hp * .85).astype(np.float32)
for s in (1.1, 2.2, 4.4, 9.): g = G(prev, s); B.append(prev - g); prev = g
tone_h = B[0] * .050 + B[1] * .080 + B[2] * .100 + B[3] * .10
sk = seen * (1 - smooth(.35, .62, np.abs(G(hp, 5)))); sk = G(cv2.erode((sk > .5).astype(np.float32), np.ones((9, 9))), 6)
# ---- what no photo sees: the measured rock's own pattern, in overlapping pieces from the best seen parts of the vault
rng = np.random.default_rng(4); full = np.stack([tone_h, res * smooth(0, .4, wm)], -1); S = 208; pw = np.sin(np.pi * (np.arange(S) + .5) / S) ** 2; pw = np.outer(pw, pw)[..., None]; src = []; I1 = cv2.integral(sk.astype(np.float64)); I2 = cv2.integral((wm > .3).astype(np.float64))
for r in range(560, 1250, 24):
    for c in range(460, 1500, 24):
        q = lambda I: (I[r + S, c + S] - I[r, c + S] - I[r + S, c] + I[r, c]) / S / S
        if q(I1) > .93 and q(I2) > .8: src.append((r, c))
sr, sc = (np.linalg.norm(np.gradient(low, axis=i_), axis=-1) for i_ in (0, 1));      # how far apart the points stand: a piece keeps its true size where they are drawn apart
print('patches to take from', len(src)); syn = np.zeros((N, N, 2)); den = np.zeros((N, N, 1)); st = S // 2
for r in range(-st, N, st):
    for c in range(-st, N, st):
        a, b = src[rng.integers(len(src))]; m_ = lambda o, i, j: np.median(o[np.clip(i, 0, N - 1):np.clip(i + S, 1, N), np.clip(j, 0, N - 1):np.clip(j + S, 1, N)]); fr, fc = np.clip(m_(sr, r, c) / m_(sr, a, b), .4, 2.4), np.clip(m_(sc, r, c) / m_(sc, a, b), .4, 2.4); g_ = np.arange(S, dtype=np.float32) - S / 2; X_, Y_ = np.meshgrid(b + S / 2 + g_ * fc, a + S / 2 + g_ * fr); p = cv2.remap(full.astype(np.float32), X_.astype(np.float32), Y_.astype(np.float32), cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT); p = p - p.mean((0, 1)); p = p[:, ::-1] if rng.random() < .5 else p; r0, c0, r1, c1 = max(r, 0), max(c, 0), min(r + S, N), min(c + S, N); s_ = (slice(r0, r1), slice(c0, c1)); t_ = (slice(r0 - r, r1 - r), slice(c0 - c, c1 - c)); syn[s_] += p[t_] * pw[t_]; den[s_] += pw[t_] ** 2
syn /= np.sqrt(den + 1e-6)
foot = smooth(1.9, .5, over)      # the worn feet of the walls: smoother
P0 = low + n0 * (res * smooth(0, .35, wm) + syn[..., 1] * .8 * (1 - smooth(0, .35, wm)))[..., None] 
H = tone_h * sk + syn[..., 0] * (1 - sk); H = H * (1 - .35 * foot)
# west wall: the faces smoothed for pictures that were never cut, and the panels of 1958 (measured on mouth-2016-a)
g = P0; edge = dress.panel_depth(g) * (1 - .55 * smooth(.2, .6, wm)); sm_ = np.clip(sum(dress._box(g, p, .1) for p in dress.PANELS), 0, 1) * .45; H = H * (1 - sm_); P0 = P0 + n0 * edge[..., None]
# where the comparison pulled the net wide (lips, brows) its pictures' detail runs thin: grain laid on in space
sp = lambda A: np.linalg.norm(np.cross(np.gradient(A, axis=0), np.gradient(A, axis=1)), axis=-1); wide = smooth(1.25, 2.4, G(sp(P0), 3) / np.maximum(G(sp(low), 3), 1e-7)); H = H + wide * (.035 * fbm(P0 / .30, 4, 151) + .05 * ridge(P0 / .55, 2, 152)); print('drawn wide', wide.mean())
# ---- the mouth's edge stays on the old line (the cliff outside is joined to it), the last rows hide behind the hall
old = np.load(D + '/mouth-line.npy'); k_ = np.linspace(0, 1, len(old)); L = np.stack([np.interp(np.linspace(0, 1, N), k_, old[:, i]) for i in range(3)], -1) - [0, Y0, Z0]
lip = smooth(13.7, 28.5, P0[..., 2]); P0[..., 2] -= lip * .16 * (P0[..., 0] - 9); fade = smooth(150, 0, np.arange(N))[:, None, None]; e0 = L - P0[0]; es = np.stack([np.convolve(np.pad(e0[:, i], 60, 'edge'), np.hanning(123)[1:-1] / np.hanning(123).sum(), 'valid') for i in range(3)], -1); P0 = P0 + es[None] * fade + (e0 - es)[None] * smooth(14, 0, np.arange(N))[:, None, None]
c_ = np.array([.2, -1.6]); d_ = P0[-24:, :, :2] - c_; P0[-24:, :, :2] += d_ / np.linalg.norm(d_, axis=-1, keepdims=True) * (smooth(0, 1, np.linspace(0, 1, 24)) * 3.2)[:, None, None]
Q = P0 + n0 * H[..., None]; n = normals(Q); occ = lambda s: H + ((P0 - np.stack([G(P0[..., i], s) for i in range(3)], -1)) * n0).sum(-1) - G(H, s)      # how high a place stands over its surroundings
cav = np.clip(.56 + occ(4) * 4.2 + occ(14) * 1.7 + occ(45) * .4, .16, .92)
cav[-60:] = .5
if len(sys.argv) > 2: np.savez(W + '/skin-look.npz', P=Q.astype(np.float32))
# ---- colour
x, y, z = P0[..., 0], P0[..., 1], P0[..., 2]
TINT = np.array([(1140, 560, 1.2, .88, 60), (1260, 560, 1.21, .84, 70), (1380, 560, 1.25, .78, 70), (1500, 560, 1.12, .88, 100), (660, 700, 1.05, .92, 85), (780, 700, 1.06, .94, 110), (900, 700, 1.09, .91, 82), (1020, 700, 1.13, .88, 77), (1140, 700, 1.11, .9, 105), (1260, 700, 1.1, .9, 99), (1380, 700, 1.15, .86, 94), (1500, 700, 1.12, .88, 115), (1620, 700, .98, .99, 120), (540, 840, 1.07, .97, 90), (660, 840, 1.04, .97, 99), (780, 840, 1.06, .96, 90), (900, 840, 1.06, .94, 70), (1020, 840, 1.06, .94, 60), (1140, 840, 1.09, .91, 60), (1260, 840, 1.11, .89, 73), (1380, 840, 1.12, .89, 93), (1500, 840, 1.13, .91, 110), (1620, 840, .99, 1.01, 115), (420, 980, .99, 1.01, 88), (540, 980, 1., 1., 67), (660, 980, 1.02, .99, 110), (780, 980, 1.08, .88, 118), (900, 980, 1.11, .88, 118), (1020, 980, 1.15, .83, 87), (1140, 980, 1.1, .85, 70), (1260, 980, 1.16, .88, 70), (1380, 980, 1.06, .94, 70), (1500, 980, 1.17, .83, 80), (1620, 980, 1.03, .97, 104), (420, 1120, .96, 1.04, 94), (660, 1120, 1.05, .96, 75), (780, 1120, 1.14, .92, 60), (900, 1120, 1.05, .97, 125), (1020, 1120, 1.02, .99, 140), (1140, 1120, 1.05, .95, 135), (1260, 1120, 1.08, .92, 111), (1380, 1120, 1.07, .91, 67), (1500, 1120, 1.08, .91, 115), (1620, 1120, 1.05, .94, 110), (660, 1260, 1.02, .9, 60), (1140, 1260, 1.05, .97, 110), (1260, 1260, 1.15, .88, 60), (1380, 1260, 1.08, .9, 60), (1500, 1260, 1.03, .95, 115), (1620, 1260, 1.01, .99, 75), (420, 1400, 1.01, .96, 95), (1500, 1400, 1.08, .93, 71), (1620, 1400, 1.05, .95, 65), (540, 1540, 1.09, .96, 75), (660, 1540, 1.09, .93, 72), (1380, 1540, 1.12, .95, 60), (1500, 1540, 1.12, .96, 60), (1620, 1540, 1.05, .99, 90), (420, 1680, 1.01, 1.02, 75), (540, 1680, 1.05, .98, 80), (1260, 1680, 1.07, .92, 65), (1380, 1680, 1.05, .94, 72), (1500, 1680, 1.08, .97, 80), (1140, 1820, 1.03, 1., 70), (1260, 1820, 1.02, 1., 80),
    (400, 100, 1.1, .89, 95), (900, 100, 1.12, .87, 95), (1400, 100, 1.12, .87, 95), (900, 400, 1.12, .88, 80), (400, 400, 1.08, .92, 90), (1000, 1950, 1.08, .94, 60)])      # column, row, red/green, blue/green, brightness (of 90), read on the unrolled photos
f = RBFInterpolator(TINT[:, :2] / 200, TINT[:, 2:], smoothing=.15, kernel='linear'); u = np.linspace(0, N - 1, 64); T = f(np.stack(np.meshgrid(u, u), -1).reshape(-1, 2) / 200).reshape(64, 64, 3); T = np.stack([up(T[..., i]) for i in range(3)], -1)
nb = lambda s, o, sd: fbm(P0 / s, o, sd)
lum = .42 * np.clip(T[..., 2] / 90, .55, 1.5) ** .45 * (1 + .30 * nb(2.6, 4, 101) + .22 * nb(.7, 3, 102)); rg, bg = T[..., 0] + .05 * nb(1.4, 4, 103), T[..., 1] - .05 * nb(1.4, 4, 103); col = lum[..., None] * np.stack([rg ** 2.6, 1 + 0 * rg, bg ** 2.6], -1)
def to(c, q, a): return c + (np.asarray(q) - c) * np.clip(a, 0, 1)[..., None]
LIME, SOOT, SLATE, OCHRE = [.58, .55, .50], [.19, .18, .172], [.29, .30, .32], [.46, .33, .21]
rag = .5 * nb(.55, 3, 111) + .5 * nb(.16, 3, 112)      # what frays every edge
brk_ = nb(1.1, 3, 114)
def blot(cx, cy, rx, ry, rot=0): a, b = np.meshgrid(np.arange(N) - cx / .95, np.arange(N) - 400 - cy / .95); c, s = np.cos(rot), np.sin(rot); return smooth(1.25, .55, np.hypot((a * c + b * s) / rx, (b * c - a * s) / ry) + .95 * rag + .5 * brk_)
brk = nb(.8, 3, 113)
def run(pts, w):      # a run of water: a line on the unrolled photos (their picture: 0.95 of ours, from row 400), w wide in points
    m = np.zeros((N, N), np.float32); q = np.array(pts, float) / .95 + [0, 400]; t = np.linspace(0, 1, 40); k = np.linspace(0, 1, len(q)); q = np.stack([np.interp(t, k, q[:, 0]), np.interp(t, k, q[:, 1])], 1); cv2.polylines(m, [np.round(q * 8).astype(np.int32)], False, 1., max(1, int(w * .9)), cv2.LINE_AA, 3); m = G(m, w * .45); return smooth(.12, .85, m * (1.1 + .9 * brk) + .5 * rag * smooth(0, .2, m))
PALE = [(950, 690, 118, 62, .1, .9), (790, 285, 66, 48, -.5, .75), (1195, 120, 62, 74, .3, .8), (880, 640, 60, 26, -.5, .5), (720, 180, 60, 26, -.7, .35)]
WHITE = [([(690, 295), (676, 350), (692, 395), (690, 432)], 9), ([(1352, 235), (1450, 246)], 9), ([(1385, 205), (1442, 200)], 7), ([(1400, 262), (1462, 268)], 6), ([(1358, 715), (1372, 780), (1422, 815)], 16), ([(1112, 650), (1128, 690), (1100, 735)], 9), ([(1086, 650), (1096, 700), (1066, 742)], 7), ([(1058, 700), (1020, 762), (985, 800)], 9), ([(835, 700), (800, 742), (700, 775), (610, 800), (520, 870)], 13), ([(760, 672), (700, 700), (610, 742)], 7), ([(740, 710), (650, 740), (560, 775)], 6), ([(660, 780), (580, 830), (470, 890), (330, 960)], 11), ([(430, 150), (520, 90), (640, 40)], 9), ([(445, 215), (560, 130), (650, 75)], 7), ([(600, 400), (560, 455), (530, 500)], 8), ([(640, 330), (600, 372), (560, 420)], 6), ([(870, 280), (880, 180), (900, 90)], 5), ([(1150, 760), (1130, 850), (1050, 890)], 12), ([(1290, 1030), (1210, 1015), (1100, 1020)], 8), ([(1010, 480), (1030, 540), (1040, 600)], 4)]
DARK = [([(1440, 119), (1512, 117)], 11), ([(1505, 340), (1560, 336), (1625, 330)], 13), ([(1540, 702), (1600, 694), (1640, 690)], 16), ([(1560, 215), (1640, 222)], 11), ([(1520, 262), (1600, 256)], 6), ([(752, 235), (706, 282), (668, 332), (630, 372)], 15), ([(690, 310), (640, 392), (590, 442), (556, 494), (520, 560), (505, 620)], 30), ([(620, 120), (540, 210), (450, 300)], 22), ([(1140, 660), (1112, 742)], 6), ([(1080, 720), (1040, 775)], 6), ([(780, 690), (690, 730), (560, 800)], 9), ([(1500, 1010), (1590, 1005)], 10), ([(1330, 800), (1430, 860)], 12)]
col = to(col, OCHRE, .45 * smooth(.05, .5, nb(1.9, 4, 121)) * smooth(.98, 1.1, T[..., 0])); col = to(col, SOOT, .55 * smooth(.12, .5, nb(2.2, 4, 122) - .1) * smooth(2.5, 4.5, over))
for a in PALE: col = to(col, LIME, a[5] * .8 * blot(*a[:5]))
fall = np.stack([z * 1.5 + x * .4, y * .10, x * .5], -1)      # along the fall line on the walls
band = smooth(3.0 + .7 * nb(1.6, 3, 131), 1.6, over); west = smooth(-6, -9, x); inner = smooth(-6, -14, z); drip = fbm(fall * 1.1, 3, 132); col = to(col, [.40, .40, .395], .75 * band); col = to(col, SLATE, band * smooth(.02, .5, drip + .35 * rag) * .65); col = to(col, LIME, .75 * band * smooth(.08, .5, -drip + .35 * rag))
for q, w in DARK: col = to(col, SLATE if w > 13 else [.15, .16, .175], .85 * run(q, w))
for q, w in WHITE: col = to(col, LIME, .85 * run(q, w))
col = to(col, [.50, .485, .455], .55 * np.clip(sum(dress._box(g, p, .15) for p in dress.PANELS[:3]), 0, 1) * smooth(-.6, .3, nb(.9, 3, 141)) * smooth(1.2, 2.6, over)); col = col * (1 - .22 * smooth(-9, -24, z))[..., None]; e_ = smooth(19, 28, z)[..., None]; col = col * (1 - .6 * e_) + np.array([.50, .43, .345]) * .6 * e_
col = np.clip(col * (.76 + .36 * smooth(.15, .85, cav))[..., None], .02, .92)
# ---- the pictures
def save(name, im, size, q):
    im = Image.fromarray((np.clip(im, 0, 1) * 255).round().astype(np.uint8)); im = im.resize((size, size), Image.LANCZOS) if size != N else im; b = io.BytesIO(); im.save(b, 'WEBP', quality=q, method=6); im.save(f'{W}/{name}.png')
    open(f'{D}/../data/{name}.js', 'w').write(f"// made by gen/skin.py, {size} points a side\nexport default 'data:image/webp;base64,{base64.b64encode(b.getvalue()).decode()}';\n"); print(name, len(b.getvalue()) // 1024, 'KB')
k = np.sqrt(2 / np.maximum(1 - n[..., 1], .28)); REL = np.stack([.5 + n[..., 0] * k / 3.8, .5 + n[..., 2] * k / 3.8, cav], -1); save('skin-relief', REL, N, 76); save('skin-relief-s', REL, 1024, 78); save('skin-colour', np.sqrt(col), 1024, 80)
# ---- the mesh: closer rows and columns where one looks, wide ones under the floor, over the mouth and at the end
def share(d, n): c = np.concatenate([[0], np.cumsum(d)]); c /= c[-1]; return np.round(np.interp(np.linspace(0, 1, n), c, np.arange(len(c)) / (len(c) - 1) * (N - 1))).astype(int)
zm = np.median(z, 1); rw = share((.62 + .75 * smooth(14, 8, zm) * smooth(-19, -13, zm))[:-1], 330); cw = share((.35 + .9 * smooth(-.6, .2, np.percentile(over[500:1500], 60, axis=0)))[:-1], 236); rw[-1] = cw[-1] = N - 1
Hs = np.stack([G(Q[..., i], 2.2) for i in range(3)], -1); Hs[0] = P0[0]; v = Hs[np.ix_(rw, cw)] + [0, Y0, Z0]; nr, nc = len(rw), len(cw); q = np.arange(nr * nc).reshape(nr, nc); a, b, c, d = q[:-1, :-1].ravel(), q[:-1, 1:].ravel(), q[1:, 1:].ravel(), q[1:, :-1].ravel(); F = np.concatenate([np.stack([a, b, c], 1), np.stack([a, c, d], 1)])
v3 = v.reshape(-1, 3); fn = np.cross(v3[F[:, 1]] - v3[F[:, 0]], v3[F[:, 2]] - v3[F[:, 0]]); F = F if (fn * n[np.ix_(rw, cw)].reshape(-1, 3)[F[:, 0]]).sum() > 0 else F[:, ::-1]
np.savez(W + '/front.npz', v=v3, f=F, c=np.stack([G(col[..., i], 3) for i in range(3)], -1)[np.ix_(rw, cw)].reshape(-1, 3), shape=(nr, nc), rows=rw / (N - 1), cols=cw / (N - 1)); np.save(W + '/lip.npy', v[0]); i_ = np.argmin(np.hypot(P0[600:1300, 700:1300, 0], P0[600:1300, 700:1300, 2] + .15) + 9 * (P0[600:1300, 700:1300, 1] < 5)); print('vault over the crown', P0[600:1300, 700:1300].reshape(-1, 3)[i_]); print('mesh', nr, nc, len(F), 'triangles')
