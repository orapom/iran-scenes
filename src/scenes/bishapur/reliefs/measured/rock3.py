#!/usr/bin/env python3
"""The rock round relief III (brow, broken cheeks, trodden shelf), measured with the face in the same photos (survey3/rock.py), to the scene's modules.   rock3.py <k2.npz> <rf2.npz> <out-dir> [--pack]
What the photos show is measured, seen from one eye before the panel; farther out, over a metre, it runs into a profile of ours: up into the cliff, down to the ground. Behind the carved face it steps
back: the face itself is relief-3-today. Two things come out: the calm form (relief-3-surround.js, a depth every 4 cm) and on it, as a relief like the face, what is finer: breaks, ledges, pits, and the
colours, laid on by hand after rel3-d32, rel3-d35, w02 (relief-3-rock-near/-far.js). Nothing of a photo is in either."""
import sys, base64, re, json, subprocess
from pathlib import Path
import numpy as np, cv2
from scipy import ndimage as nd
HERE = Path(__file__).resolve().parent; sys.path.insert(0, str(HERE.parent / 'sculpt')); import kit; C = 0.010; X0, X1, Y0, Y1 = -4.2, 13.6, -3.6, 10.6; E = np.array([4.6, -.4, 12.5]); D0 = 12.
Z = np.load(sys.argv[1]); H = cv2.medianBlur(Z['H'], 5); nn = Z['nn']; HF = np.load(sys.argv[2])['H'].astype(np.float32) / D0      # (HF: cracks and planes read out of light and shade, survey3/rfine.py)
h, w = H.shape
# wider picture than the survey's, so that the cliff's side and the ground have room
PX, PY0, PY1 = 260, 330, 120; H = cv2.copyMakeBorder(H, PY1, PY0, PX, PX, cv2.BORDER_REPLICATE); HF = cv2.copyMakeBorder(HF, PY1, PY0, PX, PX, cv2.BORDER_REPLICATE); nn = cv2.copyMakeBorder(nn, PY1, PY0, PX, PX, cv2.BORDER_CONSTANT, value=0); X0 -= PX * C; X1 += PX * C; Y0 -= PY0 * C; Y1 += PY1 * C; h, w = H.shape
gx, gy = np.meshgrid((X0 + (np.arange(w) + .5) * C - E[0]) / D0, (Y1 - (np.arange(h) + .5) * C - E[1]) / D0); ray = np.stack([gx, gy, -np.ones_like(gx)], -1); t0 = D0 / np.clip(1 + H, .2, None)
# where at least five photos saw it, inside an outline drawn round the clean part
m = np.zeros((h, w), np.uint8); cv2.fillPoly(m, [np.array([[PX + x * 1.78, PY1 + y * 1.78] for x, y in [(62, 112), (160, 122), (350, 152), (480, 158), (600, 142), (720, 116), (860, 88), (935, 110), (925, 200), (912, 300), (880, 400), (868, 520), (862, 640), (780, 668), (112, 668), (100, 560), (62, 330), (48, 200)]], np.int32)], 1); m = (m > 0) & (nn > .10 * nn.max())
# outside it nothing measured counts: the nearest good point is taken instead; and left of the hollow a few spots no two photos agreed on are bridged from round them
i0_ = nd.distance_transform_edt(~nd.binary_erosion(m, iterations=6), return_distances=False, return_indices=True); H = H[i0_[0], i0_[1]]; HF = HF[i0_[0], i0_[1]]
md = cv2.resize(nd.median_filter(H[::6, ::6], 25), (w, h)); odd = np.abs(cv2.medianBlur(H.astype(np.float32), 5) - md) > .036; px_ = X0 + (np.arange(w) + .5) * C; odd &= (px_ < -.75) | (px_ > 11.2); odd = nd.binary_dilation(nd.binary_opening(odd, iterations=2), iterations=11)
g_ = (~odd).astype(np.float32); nc = lambda a: sum(k_ * cv2.GaussianBlur(a.astype(np.float32) * g_, (0, 0), s_) for s_, k_ in ((8, 1), (24, .05), (60, .002))) / sum(k_ * cv2.GaussianBlur(g_, (0, 0), s_) for s_, k_ in ((8, 1), (24, .05), (60, .002))); so = cv2.GaussianBlur(odd.astype(np.float32), (0, 0), 3); H = H * (1 - so) + nc(H) * so; HF = HF * (1 - so) + nc(HF) * so
s = cv2.medianBlur(H.astype(np.float32), 5); big = cv2.resize(nd.median_filter(s[::4, ::4], 19), (w, h)); wild = np.abs(s - big) > .016
edge = nd.binary_dilation(np.abs(cv2.Sobel(cv2.GaussianBlur(big, (0, 0), 2), cv2.CV_32F, 1, 0)) + np.abs(cv2.Sobel(cv2.GaussianBlur(big, (0, 0), 2), cv2.CV_32F, 0, 1)) > .05, iterations=6)   # (true corners: the edge of the hollow)
P0 = E + ray * (D0 / (1 + big))[..., None]; edge &= (P0[..., 0] > -.9) & (P0[..., 0] < 10.4) & (P0[..., 1] < 7.9); wild = nd.binary_dilation(nd.binary_opening(wild, iterations=2), iterations=9); s = np.where(wild & ~edge, big, s).astype(np.float32); s = cv2.bilateralFilter(cv2.GaussianBlur(s, (0, 0), 1.3), 9, .006, 3)
keep = cv2.GaussianBlur(1 - np.clip(nd.binary_dilation(edge | wild, iterations=5).astype(np.float32), 0, 1), (0, 0), 4)
# what is finer, in three sizes; faint ripples, which come from stains more than from stone, are taken out, breaks and ledges stay
low_ = HF; fine = 0
for q_, core in ((2.2, .0035), (6, .008), (20, .012)): nxt = cv2.GaussianBlur(low_, (0, 0), q_); b_ = (low_ - nxt) * D0; loc = np.sqrt(cv2.GaussianBlur(b_ * b_, (0, 0), q_ * 2.5)); fine = fine + b_ * np.clip((loc - core * .35) / core, 0, 1.25); low_ = nxt
s = cv2.GaussianBlur(s, (0, 0), 20) * keep + s * (1 - keep) + np.clip(fine / D0, -.014, .012) * keep
def ours(u, v):
    up = np.interp(v, [6.6, 7.6, 8.6, 10, 12, 14], [-1, .2, .7, .8, .2, -.8]); low = np.interp(v, [-4.2, -3.5, -2.6, -1.7, -1.0, -.4, .2], [8.5, 5.9, 4.7, 3.9, 3.3, 2.2, 0]); side = np.interp(v, [0, 1, 3, 5, 7, 9, 12, 14], [2.9, 2.6, 1.7, 1.2, .8, .7, .2, -.8]); far = np.clip(np.maximum(-u - 2.4, u - 10.8), 0, 9)
    return np.maximum(np.maximum(up, low), np.where((u < 0) | (u > 9.3), side, -1)) - .16 * far ** 1.5 * np.clip((v + 1) / 3, .25, 1)
tt = np.full((h, w), 11.)
for _ in range(80): Q = E + ray * tt[..., None]; tt = tt * .7 + .3 * (E[2] - ours(Q[..., 0], Q[..., 1]))
m = nd.binary_erosion(m, iterations=6); d, (iy, ix) = nd.distance_transform_edt(~m, return_indices=True); near = cv2.GaussianBlur(nd.median_filter((D0 / (1 + s))[iy, ix][::3, ::3], 7).astype(np.float32), (0, 0), 4); near = cv2.resize(near, (w, h)); k = np.clip(1 - np.maximum(d * C - .1, 0) / 1.3, 0, 1); k = k * k * (3 - 2 * k)
kk = np.clip(d * C / .15, 0, 1); T = np.where(m, D0 / (1 + s), (D0 / (1 + s)) [iy, ix] * (1 - kk) + near * kk); T = T * k + tt * (1 - k)
Q = E + ray * T[..., None]; u, v, o = Q[..., 0], Q[..., 1], Q[..., 2]
# the carved face: the rock lies behind it wherever they are the same surface
J = (HERE / 'relief-3-form.js').read_text(); num = lambda n: json.loads(re.search(rf'\b{n} = (\[[^\]]*\]|-?[\d.]+)', J)[1]); cur, a, b, lean = np.array(num('curve')), num('x0'), num('x1'), num('lean'); face = np.interp(u, np.linspace(a, b, len(cur)), cur) + lean * (v - 5)
B = lambda x, p, q: np.clip((x - p) / (q - p), 0, 1); inside = B(u, .00, .08) * B(u, 9.17, 9.08) * B(v, -.08, 0) * B(v, 7.05, 6.97); hide = inside * B(o - face, .42, .28); T = T + hide * .32
# the small hollow beside row 4, at the panel's left edge (b120, b130): the photos see into it from too few sides to measure it, so it is ours: some 0.6 m wide, half a metre deep
cave = np.exp(-(np.abs((u + .25) / .32) ** 2.6) - np.abs((v - 1.78) / .36) ** 2.6) * (u < .02); T = T + .50 * cave
# seen from the eye nothing stands before the panel but the shelf: the softened rim of the sides, which hid the last horses, goes behind it
Tf = np.full((h, w), 12.)
for _ in range(60): Qf = E + ray * Tf[..., None]; Tf = Tf * .5 + .5 * (E[2] - (np.interp(Qf[..., 0], np.linspace(a, b, len(cur)), cur) + lean * (Qf[..., 1] - 5)))
Qf = E + ray * Tf[..., None]; clear = B(Qf[..., 0], .01, .05) * B(Qf[..., 0], 9.17, 9.13) * B(Qf[..., 1], .45, .60) * B(Qf[..., 1], 6.95, 6.85); T = np.where(clear > 0, np.maximum(T, T + (Tf + .32 - T) * clear), T)
gf = lambda x, sg: cv2.GaussianBlur(x.astype(np.float32), (0, 0), sg); sm = lambda p, q, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - p) / (q - p), 0, 1)); mix = lambda p, q, x: p + (q - p) * x
def noise(sc, seed, o=4): n = kit.noise((h, w), sc, seed, o); return (n - n.mean()) / n.std()
def shards(size, seed, tilt, step):   # broken stone: cells, each a flat plane of its own tilt, some set back a little
    r = np.random.default_rng(seed); n = int(h * w * C * C / size ** 2); p = r.random((n, 2)) * [h, w]; g = r.normal(0, tilt, (n, 2)); o = r.normal(0, step, n); from scipy.spatial import cKDTree
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32); a_, b_ = kit.noise((h, w), size / C * .5, seed + 1, 3), kit.noise((h, w), size / C * .5, seed + 2, 3); yy = yy * 1.5 + (a_ - a_.mean()) / a_.std() * size / C * .16; xx = xx + (b_ - b_.mean()) / b_.std() * size / C * .16   # (wider than high, like its beds)
    i = cKDTree(p * [1.5, 1]).query(np.stack([yy.ravel(), xx.ravel()], 1), workers=4)[1].reshape(h, w); return o[i] + (g[i, 0] * (yy - p[i, 0] * 1.5) + g[i, 1] * (xx - p[i, 1])) * C
far = 1 - k; hollow = gf(inside * (o - face < .5), 3); out_ = d * C + .28 * noise(70, 9, 4); T = T + far * (noise(150, 1, 3) * .16 + noise(60, 2, 3) * .07 + gf(shards(1.1, 3, .24, .02), 7) * (1 - .75 * sm(-.8, -2.0, v)))
T = mix(T, gf(T, 9), np.clip(d * C / .06, 0, 1) * np.clip(1 - (d * C - .1) / .4, 0, 1)); small = nd.median_filter(T[::3, ::3], 13); base = cv2.resize(small.astype(np.float32), (w, h)); base = np.where(clear > .5, np.maximum(base, Tf + .28), base); soft = gf(nd.binary_dilation(edge, iterations=12).astype(np.float32), 5); near_ = gf(nd.binary_dilation(clear > .5, iterations=14).astype(np.float32), 4); base = mix(gf(base, 11), gf(base, .8), np.clip(np.maximum(soft, near_) * 1.5, 0, 1)); base = np.where(clear > .5, np.maximum(base, Tf + .26), base)       # calm form, sharp at the true corners (a median keeps them)
ins = nd.distance_transform_edt(m) * C; rim_ = sm(.30, -.12, np.where(m, ins, -d * C) + .10 * noise(26, 33, 3)); R = gf((base - T) * D0 / base, .9); R = .12 * np.tanh(R / .12); rag = .25 + .85 * sm(-.8, 1.0, noise(120, 8, 4)); low0 = sm(.2, -.2, v) * sm(-1.6, -.8, v); R = R + np.maximum(np.maximum(so, .8 * soft * (1 - hollow)), rim_) * (1 - hollow) * (1 - .35 * low0) * rag * gf(shards(.42, 4, .16, .008), 1.6) + np.maximum(mix(.22, 1, rim_), .9 * soft) * (1 - hollow) * (rag * gf(shards(.16, 5, .13, .003), 1.0) + noise(5, 6, 3) * .0022 + noise(22, 7, 4) * .006)
def facets(A, size, seed):   # hard stone breaks in planes: in each cell the plane that fits the measured heights best
    from scipy.spatial import cKDTree
    r = np.random.default_rng(seed); n = int(h * w * C * C / size ** 2); p = r.random((n, 2)) * [h, w]; yy, xx = np.mgrid[0:h, 0:w].astype(np.float32); q_ = size / C; a_, b_ = kit.noise((h, w), q_ * .4, seed + 1, 3), kit.noise((h, w), q_ * .4, seed + 2, 3); i = cKDTree(p * [1.4, 1]).query(np.stack([((yy + (a_ - a_.mean()) / a_.std() * q_ * .12) * 1.4).ravel(), (xx + (b_ - b_.mean()) / b_.std() * q_ * .12).ravel()], 1), workers=4)[1]
    dy, dx = yy.ravel() - p[i, 0], xx.ravel() - p[i, 1]; z = A.ravel(); s_ = lambda t: np.bincount(i, t, n); M_ = np.stack([s_(np.ones_like(z)), s_(dx), s_(dy), s_(dx), s_(dx * dx), s_(dx * dy), s_(dy), s_(dx * dy), s_(dy * dy)], -1).reshape(n, 3, 3) + np.eye(3) * [1e-3, 8, 8]; k_ = np.linalg.solve(M_, np.stack([s_(z), s_(z * dx), s_(z * dy)], -1)[..., None])[..., 0]; return (k_[i, 0] + k_[i, 1] * dx + k_[i, 2] * dy).reshape(h, w).astype(np.float32)
F1 = facets(R, .19, 41); F2 = facets(R - F1, .075, 42); R = R + .8 * (gf(F1 + .9 * F2, .6) - R) + noise(3.2, 43, 3) * .0016
R = np.where(R > 0, .075 * np.tanh(R / .075), R); gy_, gx_ = np.gradient(gf(base, 3)); steep = sm(1.6, 4.0, np.hypot(gx_, gy_) / (base * C / D0)); steep = np.clip(gf(steep, 5) * 1.4, 0, 1) * (1 - .6 * sm(-.5, -1.0, v))      # (walls seen edge on: nothing fine there, it would be drawn out into fur)
R = R * (1 - hollow) * (1 - steep); R = .14 * np.tanh(R / .14); print('fine rock mm', [round(float(x) * 1000) for x in np.percentile(R, [1, 10, 50, 90, 99])], flush=True)
# ---- colours by hand: light green, red to green, blue to green
n1, n2, n3, n4 = noise(95, 11, 5), noise(34, 12, 5), noise(9, 13, 4), noise(160, 14, 4); r1 = nd.gaussian_filter1d(kit.noise((h, w), 14, 15, 3), 55, axis=0); r1 = (r1 - r1.mean()) / r1.std(); r2 = nd.gaussian_filter1d(kit.noise((h, w), 34, 16, 3), 95, axis=0); r2 = (r2 - r2.mean()) / r2.std()
L = np.full((h, w), np.log(.27), np.float32); Rr = np.full((h, w), 1.10, np.float32); Bb = np.full((h, w), .86, np.float32)
def lay(m_, c, st=1.):
    global L, Rr, Bb
    m_ = np.clip(m_, 0, 1) * st; L = mix(L, np.log(c[0]), m_); Rr = mix(Rr, c[1], m_); Bb = mix(Bb, c[2], m_)
W_ = lambda p, q, x, j=.35: sm(p, q, x + j * n1 * .5 + j * n2 * .35 + j * n3 * .12)
up = W_(6.9, 7.3, v, .1); left = W_(.6, -.1, u, .1) * (1 - up); right = W_(8.8, 9.3, u, .1) * (1 - up); low = W_(.10, -.05, v, .06); mid = W_(-1.2, .8, u) * W_(10.2, 8.8, u)
lay(left, (.29, 1.20, .70)); lay(left * W_(.2, 1.0, n1, .6), (.24, 1.06, .90), .8); lay(left * W_(2.6, 1.0, v) * W_(-.3, .6, n4, .5), (.20, 1.26, .62), .8); lay(left * W_(4.6, 5.4, v) * W_(-1.8, -.2, u), (.24, 1.02, .98), .6)      # left cheek: buff, grey, crumbling brown low down
lay(right, (.34, 1.04, .92)); lay(right * W_(-.2, .7, n1, .6), (.26, .99, 1.0), .7); lay(right * W_(2.0, 1.3, v, .5) * W_(-1.2, -.3, v, .4), (.125, 1.24, .62), .92); lay(right * W_(.7, 1.4, n4, .5), (.33, 1.22, .74), .6)      # right one: pale grey, a brown crumbling hollow low down
lay(up, (.27, 1.14, .80)); lay(up * mid * W_(10.2, 8.9, v), (.135, 1.32, .60), .95); lay(up * mid * W_(0, .7, n4, .8), (.135, .98, 1.04), .85); lay(up * W_(5.2, 7.2, u) * W_(7.6, 8.6, v), (.17, .98, 1.05), .75); lay(up * np.clip((r2 + .5 * n2 - .4) / .9, 0, 1) * mid, (.045, 1.08, .86), .75); lay(up * np.clip((r1 + .6 * n2 - 1.1) / .6, 0, 1) * mid, (.38, 1.14, .84), .55)
under = up * W_(-.05, -.7, o - .55 * np.clip(v - 7.0, 0, 3), .15) * mid; lay(under, (.10, 1.34, .58), .8); lay(under * np.clip(.5 + .5 * r2 + sm(6.5, .5, u) * .8, 0, 1), (.022, 1.12, .82), .95)      # soot and wet black under it, most at the left
lay(low, (.42, 1.12, .76)); lay(low * W_(0, .8, n1, .7), (.33, 1.20, .66), .7); foot = W_(-.7, -1.6, v, .4); lay(foot * W_(-.2, .5, n4 + .5 * n1, .4), (.22, 1.22, .64), .75); lay(foot * W_(.3, 1.0, n2 + .4 * n4, .2), (.40, 1.14, .74), .7)      # the shelf trodden pale, the bank under it earth and stone
# where the photos see it: patches laid on by hand, some two dozen, each with one tone read off the photos in even light (survey3/rockcol.py): middle and half axes in the survey's picture plane, metres;
# lightness against the rock's mean (log), red to green, blue to green
PATCHES = [(-1.3, 7.9, 1.8, .75, .20, 1.12, .80), (-1.8, 6.0, 1.7, 1.0, -.45, 1.25, .72), (-1.6, 4.0, 1.8, 1.0, .25, 1.08, .88), (-1.8, 3.5, 1.0, .42, -.10, 1.18, .75), (-1.3, 1.8, 2.0, 1.2, .30, 1.10, .85), (-2.0, 0, .85, .65, -.15, 1.18, .76), (.2, 3.5, .30, 1.8, .0, 1.42, .64),
    (4.2, -.7, 5.5, .60, .40, 1.12, .86), (3.9, 7.0, 3.8, 1.0, -.35, 1.38, .55), (3.2, 7.0, .65, 1.0, .0, 1.15, .75), (4.9, 6.3, 3.0, .42, -.35, 1.58, .44), (7.5, 7.8, 1.5, 1.0, -.50, 1.10, .90), (2.7, 8.2, 1.2, .35, .0, 1.02, .95), (4.5, 8.7, 1.0, .5, -.90, 1.10, .85), (1.2, 9.1, .8, .42, -.70, 1.10, .85),
    (11.4, 9.0, 1.2, 1.2, -.45, .99, .97), (9.6, 9.3, .75, 1.0, -.25, 1.20, .78), (10.5, 3.5, 1.8, 2.2, .10, 1.03, .93), (11.7, 5.1, .9, .6, -.50, 1.10, .85), (9.9, 6.3, .85, .85, .10, 1.12, .85), (11.0, .3, .85, 1.0, -.60, 1.22, .65), (9.9, -1.5, 1.5, .5, .20, 1.00, .95), (-1.6, -1.7, 1.2, .6, -.10, 1.33, .60)]
k_ = np.clip(k * 1.15, 0, 1) * .9; pL, pR, pB = np.zeros((h, w), np.float32), np.full((h, w), 1.10, np.float32), np.full((h, w), .85, np.float32); wx = X0 + (np.arange(w) + .5) * C + .22 * n2 + .10 * n3 + .16 * n1; wy = (Y1 - (np.arange(h) + .5) * C)[:, None] + .20 * n1 + .12 * n3 + .10 * n2
for cx, cy, ax, ay, a_, b_, c_ in PATCHES: q_ = sm(1.25, .55, np.hypot((wx - cx) / ax, (wy - cy) / ay)) * .92; pL = mix(pL, a_, q_); pR = mix(pR, b_, q_); pB = mix(pB, c_, q_)
L = mix(L, np.log(.265) + pL + .10 * n2 + .07 * n3, k_); Rr = mix(Rr, pR, k_); Bb = mix(Bb, pB, k_)
lay(sm(.3, 2.0, out_) * (1 - .75 * sm(-.8, -1.8, v)), (.25, 1.22, .68), .85); lay(sm(.3, 2.0, out_) * sm(.1, .9, n2 + .6 * n1) * (1 - .75 * sm(-.8, -1.8, v)), (.15, 1.32, .55), .6)      # and so into the cliff's own colours
lay(cave * 1.3, (.085, 1.22, .72), .85); lich = sm(.6, 2.0, n2 + .4 * n1 + .5 * n3) * (1 - low * .8); lay(lich, (.09, 1.02, .92), .30); lay(sm(1.3, 1.9, noise(12, 21, 3) + .3 * n1) * (1 - low), (.45, 1.05, .92), .35)
fold = np.clip((gf(R, 2.2) - R) / .006, -1.3, 2.4); vale = np.clip((gf(R, 8) - R) / .022, -1.4, 2.0); L = L - .07 * np.clip(fold, 0, 3) - .09 * np.clip(vale, 0, 3) + .07 * np.clip(-fold, 0, 2) + .12 * np.clip(-vale, 0, 2) + .07 * n3 + .10 * n2 + .07 * n1 + .05 * r1
Pq = E + ray * gf(base, 5)[..., None]; Nq = np.cross(np.gradient(Pq, axis=1), -np.gradient(Pq, axis=0)); Nq /= np.linalg.norm(Nq, axis=-1, keepdims=True) + 1e-9; Nq *= np.sign(Nq[..., 2:3].mean()); L = L + np.clip(Nq[..., 1], -.9, .8) * .55 * (1 - .4 * low) * (1 - steep)      # (tops washed pale and dusty, undersides dark)
big_ = gf(cv2.resize(base, None, fx=.25, fy=.25), 26); cav = np.clip(cv2.resize(gf(cv2.resize(base, None, fx=.25, fy=.25), 4) - big_, (w, h)), -.6, 1.4); L = L - .38 * np.clip(cav, 0, 1.4)      # what lies deeper than all round it sees less sky
L, Rr, Bb = (mix(q_, gf(q_, 16), steep) for q_ in (L, Rr, Bb)); lay(steep, (.22, 1.14, .80), .35); L = L + (.16 * n1 + .07 * n2) * steep; Rr = Rr + .02 * n1; Bb = Bb - .025 * n1; RED, BLUE = 1.05, .81; g = np.exp(L) * 1.40; g = .62 * np.tanh(g / .62); col = (np.clip(np.dstack([g * Rr * RED, g, g * Bb * BLUE]), 0, 1) ** (1 / 2.2) * 255).astype(np.uint8)
out = Path(sys.argv[3]); f = out / 'relief-3-rock.npz'; np.savez_compressed(f, H=(R * 1000).astype(np.float32), col=col, mm=C * 1000, id='relief-3-rock', skin=np.zeros((h, w), np.float32), grain=(150 - 120 * steep).astype(np.uint8)); cv2.imwrite(str(out / 'rock-colour.jpg'), cv2.resize(col[..., ::-1], None, fx=.6, fy=.6, interpolation=cv2.INTER_AREA))
if '--pack' in sys.argv:
    LIB = HERE.parents[3] / 'lib/relief/bake'
    for d_, mm_, q_ in (('near', '11', '66'), ('far', '40', '55')): subprocess.run([sys.executable, LIB / 'pack.py', f, HERE / f'relief-3-rock-{d_}.js', '--mm', mm_, '--q', q_], check=True)
S = 4.0; W, Hh = int(w / S), int(h / S); T = cv2.resize(base.astype(np.float32), (W, Hh), interpolation=cv2.INTER_AREA); lo, hi = float(T.min()), float(T.max()); raw = np.round((T - lo) / (hi - lo) * 65535).astype('<u2').tobytes()
view = [round(float(x), 5) for x in ((X0 - E[0]) / D0, (X1 - E[0]) / D0, (Y0 - E[1]) / D0, (Y1 - E[1]) / D0)]
own = cv2.resize(sm(3.2, .15, d * C + .30 * noise(70, 9, 4) * np.clip(d * C, 0, 1)).astype(np.float32) * sm(10.0, 8.7, v + .25 * noise(70, 19, 3)), (W, Hh), interpolation=cv2.INTER_AREA); own = base64.b64encode((np.clip(own, 0, 1) * 255).round().astype(np.uint8).tobytes()).decode()
(HERE / 'relief-3-surround.js').write_text(f"// made by measured/rock3.py from the survey of relief III: how far the rock's calm form lies from one eye before it along {W} x {Hh} lines of sight. Do not edit.\nexport const size = [{W}, {Hh}], eye = {E.tolist()}, view = {view}, range = [{lo:.4f}, {hi:.4f}], scale = 1, reach = {D0};\nexport const depth = '{base64.b64encode(raw).decode()}';\n// how far it is ours to say (255: measured, 0: the cliff's own)\nexport const own = '{own}';\n"); print(W, Hh, len(raw) * 4 // 3 // 1024, 'KB')
