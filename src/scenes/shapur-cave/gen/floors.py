# Floors (today: four terraces of 1958; complete: the older sloping floor with the pedestal standing free) and the rock outside the mouth.
# python3 floors.py <work dir>, after shell.py. Writes floor-today.npz, floor-complete.npz, face.npz, front-slope.npz.
import sys, numpy as np
from noise import fbm, ridge, worley, smooth, vnoise
import land, dress
W = sys.argv[1]
T1, T2, T3, T4 = 0, -1.25, -2.65, -4.25; R1, R2, R3, R4 = -3.1, -12., -22.2, -44.4
CIST = -11.2; Z0 = -32.
def lipz(x): return -5 - .16 * (x - 9)
def rows(*seg):
    o = []
    for a, b, d in seg: n = max(1, round(abs(b - a) / d)); o += list(np.linspace(a, b, n + 1))
    return np.array(o)
def hall_floor(x, z):   # from the foot of the twelve steps down to the hall's mud
    p = np.stack([x, 0 * x, z], -1); y = np.interp(-z, [44, 46.8, 50, 57, 64, 69, 95], [-6.3, -6.35, -6.9, -8.6, -10.8, -11.9, -12.2])
    r = np.hypot(x + 1, z + 73); y = y + smooth(14, 19, r) * 1.3 * (z < -60) + .28 * fbm(p / 4, 3, 301) + .07 * fbm(p / .8, 3, 302) * smooth(-70, -52, z)
    d = np.hypot(np.maximum(0, np.abs(x + 12.3) - 4.6), np.maximum(0, np.abs(z + 83.2) - 2.6)); k = smooth(2.2, .3, d); y = y * (1 - k) + k * (CIST + .03 * fbm(p / .8, 3, 303))      # a level place round the cisterns, their basins cut into it
    for cx, cz, w, h in ((-14.2, -83.5, 4., 3.), (-9.6, -83., 2., 1.5)): y = np.where((np.abs(x - cx) < w / 2 + .12) & (np.abs(z - cz) < h / 2 + .12), CIST - 1.1, y)
    return y
def rubble(x, z, y, amp=1.):     # fallen stones and dust along the feet of the walls
    we = np.interp(z, [-45, -36, -30, -18, -8, -4], [7.0, 12.2, 14.2, 16.5, 20.5, 24.]); ww = np.interp(z, [-45, -36, -20, -9, -4], [-12.6, -13.4, -13.9, -12, -11])
    d = np.minimum(we - x, x - ww); p = np.stack([x, 0 * x, z], -1); return amp * (smooth(2.6, 0, d) ** 1.6) * (.38 + .5 * fbm(p / 2.3, 3, 311)) + .05 * fbm(p / 1.7, 3, 312) + .018 * fbm(p / .45, 2, 313)
def today(x, z):
    y = np.where(z > R1, T1, np.where(z > R2, T2, np.where(z > R3, T3, np.where(z > R4, T4, 0)))) + rubble(x, z, 0) * np.where(z > R3 + .01, .22, 1 - smooth(-26.5, -24.9, z) * (smooth(-11.3, -11.8, x) + smooth(9.2, 9.7, x)))
    g = z - Z0; y = np.where((z < R3) & (z > R4), y + .06 * smooth(-12, 0, z + 34) + pedestal(x, g) , y)
    return np.where(z <= R4, hall_floor(x, z), y)
def pedestal(x, g):      # what still shows of the statue's rock today: broken front edge, a flat inclined slab on his left, a trough before the feet
    p = np.stack([x, 0 * x, g], -1); inside = smooth(-2.1, -1.5, x + .25 * vnoise(p / .9, 5)) * smooth(4.0, 3.3, x + .3 * vnoise(p / 1.1, 6)) * smooth(-4.3, -3.6, g) * smooth(5.4, 4.6, g + .35 * vnoise(p / .8, 7))
    front = smooth(2.4, 3.2, g + .3 * fbm(p / 1.2, 3, 8)); right = smooth(1.0, 1.25, x + .12 * (g - 1) + .05 * vnoise(p / .5, 9))
    h = .24 + right * (.10 + .03 * (g + 1) * (g < 3)) + front * (.20 + .13 * fbm(p / 1.3, 2, 14) + .10 * smooth(-.1, .3, fbm(p / .9, 2, 15))) - .24 * smooth(1.2, 1.9, g) * (1 - front) * smooth(-.9, -.3, x) * (1 - right)
    return inside * np.maximum(h, .02)
def complete(x, z):      # the floor before 1958 is not recorded: an even slope from the lip to the foot of the pedestal, which stands 1.3 m free (Johnson: 4-5 ft)
    p = np.stack([x, 0 * x, z], -1); y = np.interp(-z, [0, 6, 14, 24, 34, 46, 57], [-.35, -.9, -2.6, -4.6, -5.25, -6.2, -8.6]) + rubble(x, z, 0, .8) + .16 * fbm(p / 3., 3, 321) + .05 * fbm(p / .7, 3, 322)
    y = np.where(z < -57, hall_floor(x, z), y); y = np.where(z < -46, np.minimum(y, hall_floor(x, z) + (z + 57) / 11 * .1), y); g = z - Z0
    in_ = smooth(-1.62, -1.5, x) * smooth(1.62, 1.5, x) * smooth(-2.12, -2.0, g) * smooth(3.42, 3.3, g); return y * (1 - in_) + in_ * (-3.9 + .012 * fbm(p / .3, 2, 7))
STONE = np.array([.47, .425, .37])
def ground_colour(x, y, z, era):
    p = np.stack([x, 0 * x, z], -1); c = np.ones(x.shape + (3,)) * [.54, .475, .41]; m = dress._mix
    c = m(c, [.68, .64, .575], .85 * smooth(-.05, .4, fbm(p / np.array([4., 1, 2.2]), 4, 331)) * smooth(-24, -9, z)); c = m(c, [.46, .405, .35], .35 * smooth(0, .45, fbm(p / 3.4, 4, 332)))
    c = m(c, [.58, .545, .495], .4 * smooth(.1, .5, fbm(p / 1.1, 3, 333)))
    g = z - Z0; rock = smooth(.10, .28, pedestal(x, g)) if era == 'today' else smooth(-1.7, -1.55, x) * smooth(1.7, 1.55, x) * smooth(-2.2, -2.05, g) * smooth(3.5, 3.35, g)
    c = m(c, STONE * 1.12, .9 * rock * smooth(-.6, .2, fbm(p / .8, 3, 334) + .5)); c = m(c, [.215, .165, .125], smooth(-45, -58, z) * .92)
    return np.clip(c, .03, .95)
def grid(xs, zs, fn, era):
    X, Z = np.meshgrid(xs, zs); Z = np.where(Z > R1, R1 + (Z - R1) / (zs.max() - R1) * (lipz(X) + 6.36 - R1), Z); e = np.zeros_like(Z)     # two rows at a rim: just before and just behind it
    for r in (R1, R2, R3, R4):
        k = np.where(np.isclose(zs, r))[0]
        if len(k) == 2: e[k[0]] = 1e-3; e[k[1]] = -1e-3
    Y = fn(X, Z + e); a, b = X.shape; q = np.arange(a * b).reshape(a, b); A, B, C, D = q[:-1, :-1].ravel(), q[:-1, 1:].ravel(), q[1:, 1:].ravel(), q[1:, :-1].ravel()
    F = np.concatenate([np.stack([A, B, C], 1), np.stack([A, C, D], 1)]); v = np.stack([X, Y, Z], -1).reshape(-1, 3); n = np.cross(v[F[0, 1]] - v[F[0, 0]], v[F[0, 2]] - v[F[0, 0]]); F = F if n[1] > 0 else F[:, ::-1]
    return X, Y, Z, v, F, ground_colour(X, Y, Z, era).reshape(-1, 3)
# the stair of 1958 (OSM way 408009929, 230 steps of about 14 cm) and, from its head to the terrace, about 15 m that no source draws: a low flight, ours
STAIR = np.array([toscene for toscene in [(28.6, 48.2), (24.4, 47.5), (17.2, 50.2), (9.3, 49.5), (8.3, 42.1), (4.7, 41.3), (5.4, 35.0), (10.8, 33.5), (12.6, 27.2), (17.6, 26.5), (22.8, 28.6), (27.4, 22.9), (15.6, 9.4), (13.2, 0.4)]])
FLAT = 1.25      # a level landing this far to both sides of every turn
def stair_y(s):
    d = np.concatenate([[0], np.cumsum(np.hypot(*np.diff(STAIR, axis=0).T))]); c = d[1:-1]
    k, h = [0.], [0.]      # length climbed: none on the landings
    for q in c: k += [q - FLAT, q + FLAT]; h += [h[-1] + q - FLAT - k[-3], h[-1] + q - FLAT - k[-3]]
    k.append(d[-1]); h.append(h[-1] + d[-1] - k[-2]); u = np.interp(s, k, h); H = h[2 * len(c) - 1]; return np.where(u < H, -34.5 + u / H * 31.95, -2.55 + (u - H) / (h[-1] - H) * 2.57)
def along(x, z):      # nearest point of the stair: distance from its middle, height there
    d = np.concatenate([[0], np.cumsum(np.hypot(*np.diff(STAIR, axis=0).T))]); best = np.full(x.shape, 1e9); h = np.zeros(x.shape)
    for i in range(len(STAIR) - 1):
        a, b = STAIR[i], STAIR[i + 1]; e = b - a; t = np.clip(((x - a[0]) * e[0] + (z - a[1]) * e[1]) / (e @ e), 0, 1); q = np.hypot(x - a[0] - t * e[0], z - a[1] - t * e[1]); n = q < best; best = np.where(n, q, best); h = np.where(n, stair_y(d[i] + t * (d[i + 1] - d[i])), h)
    return best, h
if __name__ == '__main__':
    xs = np.concatenate([np.arange(-19, -6, .34), np.arange(-6, 6, .17), np.arange(6, 32, .34)]); far = (-57, -92, .55)
    zt = rows((0, R1, .3), (R1, R2, .33), (R2, R3, .33), (R3, -26, .28), (-26, -38, .17), (-38, R4, .3), (R4, -57, .4), far)
    zc = rows((0, -26, .33), (-26, -38, .17), (-38, -57, .33), far)
    for era, z, fn in (('today', zt, today), ('complete', zc, complete)):
        X, Y, Z, v, F, c = grid(xs, z, fn, era); np.savez(f'{W}/floor-{era}.npz', v=v, f=F, c=c, shape=X.shape); print(era, X.shape, len(v))
    # --- the cliff face: rings growing out of the mouth's own edge
    lip = np.load(W + '/lip.npy'); n = len(lip); j = np.arange(0, n, 2); L = lip[j]; mid = np.array([9., 1.5]); d = L[:, :2] - mid; d = d / np.linalg.norm(d, axis=1, keepdims=True); d[:, 0] *= 1.25
    k = np.concatenate([[0], np.cumsum(np.geomspace(.35, 4.2, 36))]); K = k[:, None]
    X = L[None, :, 0] + d[None, :, 0] * K; Y = L[None, :, 1] + d[None, :, 1] * K * .95; hi = np.maximum(Y, -8)
    back = np.interp(hi, [-20, 0, 9, 16, 45, 58, 66, 80], [5, 0, .3, -2.2, -21, -38, -60, -95]) - .004 * np.maximum(0, np.abs(X - 9) - 22) ** 1.5
    Zf = L[None, :, 2] * np.exp(-K / 6) + (1 - np.exp(-K / 6)) * (lipz(X) + back); P = np.stack([X, Y, Zf], -1)
    w = smooth(18, 60, K); dh = land.height(X, Zf); P[..., 1] = Y * (1 - w * .8) + dh * w * .8
    e = np.gradient(P, axis=0); f_ = np.gradient(P, axis=1); N = np.cross(e, f_); N /= np.maximum(np.linalg.norm(N, axis=-1, keepdims=True), 1e-6); N = N if N[..., 2].sum() > 0 else -N
    g = P - [0, -3.9, Z0]; q = P.copy(); t = q[..., 1] * .96 + q[..., 0] * .16 + 1.6 * fbm(q / 9, 3, 401); bd = t / 2.3 - np.floor(t / 2.3); amp = smooth(0, 3, K)
    P = P + N * ((dress.relief(g, N, 1.6) * (.4 + .6 * amp) + amp * (1.0 * (smooth(0, .8, bd) - smooth(.85, 1, bd) - .5) * (.4 + .6 * smooth(-.3, .3, fbm(q / 7, 2, 402))) + 1.6 * fbm(q / 8, 4, 403))))[..., None] * smooth(-.01, .3, K)[..., None]
    c = np.ones(P.shape) * [.56, .485, .385]; c = dress._mix(c, [.41, .385, .355], .8 * smooth(-.1, .4, fbm(q / np.array([5, 14, 5]), 4, 411))); c = dress._mix(c, [.66, .53, .37], .7 * smooth(.05, .5, fbm(q / 6, 4, 412)))
    c = dress._mix(c, [.25, .235, .225], .7 * smooth(.12, .45, fbm(q / np.array([1.6, 11, 1.6]), 3, 413))); c = c * (1 - .25 * smooth(.86, .98, bd))[..., None] * (1 + .14 * fbm(q / .7, 3, 414))[..., None]
    lc = np.load(W + '/front.npz')['c'][:n][j]; c = lc[None] * np.exp(-K / 2.5)[..., None] + c * (1 - np.exp(-K / 2.5))[..., None]
    a, b = K.shape[0], len(j); q = np.arange(a * b).reshape(a, b); A_, B, C_, D_ = q[:-1, :-1].ravel(), q[:-1, 1:].ravel(), q[1:, 1:].ravel(), q[1:, :-1].ravel(); F = np.concatenate([np.stack([A_, B, C_], 1), np.stack([A_, C_, D_], 1)])
    v = P.reshape(-1, 3); fn = np.cross(v[F[:, 1]] - v[F[:, 0]], v[F[:, 2]] - v[F[:, 0]]); F = F if fn[:, 2].sum() > 0 else F[:, ::-1]
    np.savez(W + '/face.npz', v=v, f=F, c=c.reshape(-1, 3), shape=(a, b)); print('face', len(v), v.min(0), v.max(0))
    # --- the ground before the mouth: the terrace's outer wall, the apron to the stair's head, the slope down to the elevation data
    xs = np.concatenate([np.arange(-78, -22, 2.2), np.arange(-22, 42, .62), np.arange(42, 101, 2.2)]); v_ = np.concatenate([np.arange(0, 22, .5), np.arange(22, 64, 1.)]); X, V = np.meshgrid(xs, v_); zo = lipz(X) + 6.4; Zs = zo + V
    m = smooth(-13, -18, X) + smooth(30, 36, X); g0 = np.interp(X, [-80, -40, -18, -11, 8, 28, 36, 60, 100], [13, 7.5, 1.5, -1.9, -2.2, -2.5, -3.6, -8, -20]); near = g0 - np.interp(V, [0, 4, 9, 30, 62], [0, .5, 2.6, 15.5, 34]) - .02 * np.maximum(0, X - 20) * V / 10
    p = np.stack([X, 0 * X, Zs], -1); Y = near * (1 - smooth(10, 50, V)) + land.height(X, Zs) * smooth(10, 50, V); edge = smooth(-78, -60, X) * smooth(100, 82, X); Y = Y * edge + land.height(X, Zs) * (1 - edge)
    Y = Y + (smooth(0, 3, V) * .8 + .2 * m) * (.75 * fbm(p / 6, 4, 421) + .35 * np.maximum(0, ridge(p / 2.4, 4, 422))) - .3 * (V == 0)
    q_, h_ = along(X, Zs); k_ = smooth(6.5, 1.7, q_) * (V > 0); Y = Y * (1 - k_) + (h_ - .35) * k_      # the ground is cut and filled to the stair
    zz = np.where(V == 0, Zs - 3.5 * m, Zs)       # beside the mouth the first row runs in under the cliff's foot
    c = np.ones(X.shape + (3,)) * [.545, .455, .35]; c = dress._mix(c, [.63, .56, .46], .8 * smooth(0, .4, fbm(p / 3, 4, 431))); c = dress._mix(c, [.40, .36, .30], .7 * smooth(.1, .5, fbm(p / 1.6, 4, 432)))
    a, b = X.shape; q = np.arange(a * b).reshape(a, b); A_, B, C_, D_ = q[:-1, :-1].ravel(), q[:-1, 1:].ravel(), q[1:, 1:].ravel(), q[1:, :-1].ravel(); F = np.concatenate([np.stack([A_, C_, B], 1), np.stack([A_, D_, C_], 1)])
    np.savez(W + '/slope.npz', v=np.stack([X, Y, zz], -1).reshape(-1, 3), f=F, c=c.reshape(-1, 3), shape=(a, b)); print('slope', a * b)
