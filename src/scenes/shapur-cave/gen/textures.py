# Three seamless detail textures, by rule: python3 textures.py <work dir>  ->  ../data/tex-*.js (WebP in base64).
# red, green: slope of the surface across and up the picture (0.5 = flat); blue: tone, which is also how deep it lies.
import sys, base64, io, os, numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter
W = sys.argv[1]; D = os.path.dirname(os.path.abspath(__file__)); N = 1024
u, v = np.meshgrid((np.arange(N) + .5) / N, (np.arange(N) + .5) / N)
def h(i, j, s, p): i = i % p[0]; j = j % p[1]; n = (i * 374761393 + j * 668265263 + s * 1274126177) & 0xffffffff; n = ((n ^ (n >> 13)) * 1274126177) & 0xffffffff; n = ((n ^ (n >> 16)) * 2246822519) & 0xffffffff; return ((n ^ (n >> 15)) & 0xffffff) / 0xffffff
def noise(x, y, p, s):
    X, Y = x * p[0], y * p[1]; i, j = np.floor(X).astype(np.int64), np.floor(Y).astype(np.int64); f, g = X - i, Y - j; f = f * f * (3 - 2 * f); g = g * g * (3 - 2 * g)
    return 2 * ((h(i, j, s, p) * (1 - f) + h(i + 1, j, s, p) * f) * (1 - g) + (h(i, j + 1, s, p) * (1 - f) + h(i + 1, j + 1, s, p) * f) * g) - 1
def fbm(x, y, p, o, s, k=.5): r = 0; a = 1; t = 0; [(r := r + a * noise(x, y, (p[0] << i, p[1] << i), s + i), t := t + a, a := a * k) for i in range(o)]; return r / t
def cells(x, y, p, s, jit=1.):
    X, Y = x * p[0], y * p[1]; i, j = np.floor(X).astype(np.int64), np.floor(Y).astype(np.int64); d1 = np.full(x.shape, 9.); d2 = d1.copy(); I = np.zeros(x.shape); T = np.zeros(x.shape)
    for a in range(-2, 3):
        for b in range(-2, 3):
            q, r = i + a, j + b; ox, oy = .5 + jit * (h(q, r, s, p) - .5), .5 + jit * (h(q, r, s + 1, p) - .5); dx, dy = X - q - ox, Y - r - oy; w = .75 + .5 * h(q, r, s + 6, p); d = np.hypot(dx, dy) / w
            t = (h(q, r, s + 2, p) - .5) + dx * (h(q, r, s + 3, p) - .5) * 1.8 + dy * (h(q, r, s + 4, p) - .5) * 1.8; n = d < d1; d2 = np.where(n, d1, np.minimum(d2, d)); I = np.where(n, h(q, r, s + 5, p), I); T = np.where(n, t, T); d1 = np.minimum(d, d1)
    return d1, d2, I, T
def sm(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def save(name, hgt, tone, size, amp, q=82):
    m = size / N; gx = (np.roll(hgt, -1, 1) - np.roll(hgt, 1, 1)) / (2 * m); gy = (np.roll(hgt, -1, 0) - np.roll(hgt, 1, 0)) / (2 * m)     # y of the picture = up in the scene (flipY off)
    im = np.stack([.5 + .5 * np.tanh(gx * amp), .5 + .5 * np.tanh(gy * amp), np.clip(tone, 0, 1)], -1); im = Image.fromarray((im * 255).round().astype(np.uint8)); im.save(f'{W}/{name}.png'); b = io.BytesIO(); im.save(b, 'WEBP', quality=q, method=6)
    open(f'{D}/../data/tex-{name}.js', 'w').write(f"// made by gen/textures.py: {name}, {size} m across\nexport default 'data:image/webp;base64,{base64.b64encode(b.getvalue()).decode()}';\n"); print(name, len(b.getvalue()) // 1024, 'KB')
# weathered limestone, 2.6 m: crusty knobs of several sizes with dark gaps, on faces broken along the beds
wx, wy = u + .016 * fbm(u, v, (6, 6), 4, 1), v + .012 * fbm(u, v, (6, 6), 4, 9)
_, _, _, a = cells(wx, wy, (9, 15), 21); knob = lambda p, s: (lambda d: (np.clip(1 - (d[0] / .72) ** 2, 0, 1) ** .7 * (.55 + .9 * d[2]) + .35 * d[3]))(cells(wx + .004 * fbm(u, v, (40, 40), 2, s + 7), wy, p, s))
k1, k2, k3 = knob((19, 27), 31), knob((44, 58), 41), knob((96, 118), 51); led = (wy * 9 + 1.3 * fbm(u, v, (4, 6), 4, 51)) % 1; led = led ** .8 - sm(.88, 1, led); rough = sm(-.35, .25, fbm(u, v, (5, 6), 4, 61))
H = .016 * a + .030 * k1 * (.5 + .7 * rough) + .026 * k2 * (.35 + .8 * rough) + .010 * k3 + .034 * (led - .4) * sm(-.2, .3, fbm(u, v, (6, 5), 2, 81)) - .055 * sm(.16, .5, fbm(wx, wy, (15, 18), 4, 71)); H = gaussian_filter(H, .8, mode='wrap')
occ = H - gaussian_filter(H, 11, mode='wrap'); save('rock', H, .55 + np.clip(occ * 20, -.55, .24) + .09 * fbm(u, v, (9, 9), 5, 101), 2.6, .9)
# trodden gravel, 2.2 m: dust with small stones of several sizes, half sunk
H = .006 * fbm(u, v, (9, 9), 5, 111); T = .47 + .10 * fbm(u, v, (7, 7), 5, 121)
for p, r, s, dens in ((90, .34, 201, .75), (52, .36, 211, .5), (26, .33, 221, .22)):
    d1, d2, I, t = cells(u + .003 * noise(u, v, (120, 120), s), v, (p, p), s); on = I < dens; k = sm(r, r * .45, d1 * (1 + .25 * t)) * on; H = H + k * (2.2 / p) * .30 * (1 + .6 * t); T = T + k * (.10 + .42 * (h(np.floor(I * 1e6).astype(np.int64), np.int64(3), s, (1 << 30, 1 << 30)) - .35)) - .16 * sm(r * 1.25, r * .95, d1) * (1 - k) * on
save('gravel', gaussian_filter(H, .6, mode='wrap'), T, 2.2, .75)
# rubble wall, 3 m: round field stones set in broad pale mortar, nearly flush (pano-360)
wx, wy = u + .010 * fbm(u, v, (9, 9), 4, 301), v + .010 * fbm(u, v, (9, 9), 4, 311); d1, d2, I, t = cells(wx, wy, (10, 12), 321, .55); d3, d4, I2, t2 = cells(wx, wy, (21, 25), 361, .8)
k = sm(.50, .36, d1 * (1 + .3 * t)); k2 = sm(.34, .22, d3) * (I2 < .45) * (1 - sm(.62, .45, d1)); edge = sm(.56, .47, d1 * (1 + .3 * t)) * (1 - sm(.47, .38, d1 * (1 + .3 * t)))
H = .045 * k * (1 + .7 * t) + .014 * k2 + .010 * fbm(u, v, (24, 24), 4, 331) + .008 * fbm(u, v, (60, 60), 3, 341); T = .62 + .10 * fbm(u, v, (13, 13), 5, 351) + k * (.30 * (I - .5) - .10) + k2 * (.25 * (I2 - .3) - .06) - .20 * edge
save('rubble', gaussian_filter(H, .9, mode='wrap'), T, 3, .75)
