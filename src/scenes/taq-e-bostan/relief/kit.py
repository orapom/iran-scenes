"""The relief sculptor's kit: builds a carved stone panel as a height field (metres) from volumes, folds, feathers and
grooves, weathers it, and writes a compact module for the scene. Author-time only (numpy, scipy, Pillow); nothing here
ships but the .js modules it writes. Coordinates are metres: x right from the panel's middle, y up from its foot, z out."""
import base64, io, math, os
import numpy as np
from PIL import Image, ImageDraw
from scipy.ndimage import distance_transform_edt, gaussian_filter, map_coordinates, zoom

def lerp(a, b, t): return a + (b - a) * t

def spline(P, n=10, closed=False):
    """Catmull-Rom through points (any number of columns)."""
    P = np.asarray(P, float); m = len(P)
    if m < 3: return P
    out = []
    for i in range(m if closed else m - 1):
        p1, p2 = P[i], P[(i + 1) % m]
        p0 = P[i - 1] if (closed or i > 0) else 2 * p1 - p2
        p3 = P[(i + 2) % m] if (closed or i + 2 < m) else 2 * p2 - p1
        for t in np.linspace(0, 1, n, endpoint=False):
            out.append(0.5 * (2 * p1 + (p2 - p0) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t + (3 * p1 - p0 - 3 * p2 + p3) * t ** 3))
    if not closed: out.append(P[-1])
    return np.array(out)

def resample(P, n):
    P = np.asarray(P, float); d = np.r_[0, np.cumsum(np.hypot(*(P[1:, :2] - P[:-1, :2]).T))]
    t = np.linspace(0, d[-1], n); return np.stack([np.interp(t, d, P[:, k]) for k in range(P.shape[1])], 1)

class Relief:
    def __init__(s, name, w, h, ppm, seed=1, z=0.0, tint=(1, 1, 1)):
        s.name, s.w, s.h, s.ppm = name, w, h, ppm
        s.W, s.Hh = int(round(w * ppm)), int(round(h * ppm))
        s.z = np.full((s.Hh, s.W), float(z), np.float32); s.c = np.ones((s.Hh, s.W, 3), np.float32) * np.array(tint, np.float32)
        s.r = np.random.default_rng(seed); s.seed = seed; s.hole = None   # hole: a part never seen (left blank)
    # ---- windows and distances
    def px(s, P): P = np.asarray(P, float); return np.stack([(P[:, 0] + s.w / 2) * s.ppm, (s.h - P[:, 1]) * s.ppm], 1)
    def win(s, x0, y0, x1, y1):
        i0 = max(0, int((x0 + s.w / 2) * s.ppm)); i1 = min(s.W, int((x1 + s.w / 2) * s.ppm) + 2)
        j0 = max(0, int((s.h - y1) * s.ppm)); j1 = min(s.Hh, int((s.h - y0) * s.ppm) + 2)
        if i1 <= i0 or j1 <= j0: return None
        X, Y = np.meshgrid((np.arange(i0, i1) + 0.5) / s.ppm - s.w / 2, s.h - (np.arange(j0, j1) + 0.5) / s.ppm)
        return (slice(j0, j1), slice(i0, i1)), X, Y
    def mask(s, P):
        im = Image.new('L', (s.W, s.Hh), 0); ImageDraw.Draw(im).polygon([tuple(q) for q in s.px(P)], fill=1); return np.asarray(im, bool)
    def box(s, P, pad=0.0): P = np.asarray(P, float); return P[:, 0].min() - pad, P[:, 1].min() - pad, P[:, 0].max() + pad, P[:, 1].max() + pad
    @staticmethod
    def dist(X, Y, P):
        """distance to a polyline and the interpolated extra columns there"""
        best = np.full(X.shape, 1e9, np.float32); ex = np.zeros(X.shape + (max(0, P.shape[1] - 2),), np.float32); tt = np.zeros(X.shape, np.float32)
        n = len(P) - 1
        for i in range(n):
            a, b = P[i], P[i + 1]; dx, dy = b[0] - a[0], b[1] - a[1]; L = dx * dx + dy * dy + 1e-12
            t = np.clip(((X - a[0]) * dx + (Y - a[1]) * dy) / L, 0, 1); d = np.hypot(X - a[0] - t * dx, Y - a[1] - t * dy)
            m = d < best; best = np.where(m, d, best); tt = np.where(m, (i + t) / n, tt)
            for k in range(ex.shape[2]): ex[..., k] = np.where(m, a[2 + k] + (b[2 + k] - a[2 + k]) * t, ex[..., k])
        return best, ex, tt
    # ---- volumes
    def puff(s, P, z, h, r=0.12, closed=True, smooth=True, op='max', col=None, tilt=(0, 0)):
        """a swollen shape inside an outline: rises from z at its edge to z + h at depth r from the edge"""
        Q = spline(P, 8, True) if smooth else np.asarray(P, float); w = s.win(*s.box(Q, 0.03))
        if w is None: return
        sl, X, Y = w; im = Image.new('L', (X.shape[1], X.shape[0]), 0); q = s.px(Q) - [sl[1].start, sl[0].start]
        ImageDraw.Draw(im).polygon([tuple(p) for p in q], fill=1); m = np.asarray(im, bool)
        if not m.any(): return
        d = distance_transform_edt(np.pad(m, 1))[1:-1, 1:-1] / s.ppm; t = np.clip(d / r, 0, 1)
        cx, cy = X[m].mean(), Y[m].mean()
        f = z + h * np.sqrt(np.clip(1 - (1 - t) ** 2, 0, 1)) + tilt[0] * (X - cx) + tilt[1] * (Y - cy)
        s._put(sl, m, f, op, col)
    def _put(s, sl, m, f, op, col=None):
        Z = s.z[sl]
        if op == 'max': u = m & (f > Z)
        elif op == 'min': u = m & (f < Z)
        else: u = m
        Z[u] = f[u]
        if col is not None: s.c[sl][u] = col
    def limb(s, P, z=None, k=0.8, n=8, col=None, smooth=True):
        """a tapering round limb along points (x, y, radius[, z])"""
        P = np.asarray([list(p) + ([z] if len(p) == 3 else []) for p in P], float)
        if smooth and len(P) > 2: P = spline(P, n)
        w = s.win(*s.box(P, P[:, 2].max()))
        if w is None: return
        sl, X, Y = w; d, ex, _ = s.dist(X, Y, P); rr = np.maximum(ex[..., 0], 1e-3); m = d < rr
        s._put(sl, m, ex[..., 1] + k * np.sqrt(np.clip(rr ** 2 - d ** 2, 0, None)), 'max', col)
    def ell(s, x, y, rx, ry, z, h, rot=0, op='max', col=None):
        R = max(rx, ry); w = s.win(x - R, y - R, x + R, y + R)
        if w is None: return
        sl, X, Y = w; c, sn = math.cos(rot), math.sin(rot); u = ((X - x) * c + (Y - y) * sn) / rx; v = (-(X - x) * sn + (Y - y) * c) / ry
        q = 1 - u * u - v * v; m = q > 0; s._put(sl, m, z + h * np.sqrt(np.clip(q, 0, None)), op, col)
    # ---- surface work, added to what is there
    def bump(s, x, y, r, h):
        w = s.win(x - r, y - r, x + r, y + r)
        if w is None: return
        sl, X, Y = w; q = 1 - ((X - x) ** 2 + (Y - y) ** 2) / r ** 2; s.z[sl] += h * np.sqrt(np.clip(q, 0, None))
    def groove(s, P, wd, dp, smooth=True, taper=True):
        """a cut (dp > 0) or a raised line (dp < 0) along points"""
        P = np.asarray(P, float); P = spline(P, 6) if smooth and len(P) > 2 else P; w = s.win(*s.box(P, wd * 2.5))
        if w is None: return
        sl, X, Y = w; d, _, t = s.dist(X, Y, P[:, :2]); a = np.sin(np.clip(t * 0.94 + 0.03, 0, 1) * math.pi) ** 0.35 if taper else 1
        s.z[sl] -= dp * a * np.exp(-(d / wd) ** 2)
    def folds(s, A, B, n, wd, dp, jitter=0.25, ends=True):
        """drapery: n cuts between two guide lines"""
        A, B = resample(spline(A, 8), 14), resample(spline(B, 8), 14)
        for k in range(n):
            t = (k + (0 if ends else 0.5)) / max(1, n - (1 if ends else 0)); t = np.clip(t + s.r.normal() * jitter / n, 0, 1)
            s.groove(A * (1 - t) + B * t, wd * s.r.uniform(0.7, 1.4), dp * s.r.uniform(0.6, 1.3), smooth=False)
    def pleats(s, A, B, n, z, h, col=None):
        """a pleated ribbon between two guide lines (the Sasanian streamers): ridges run across it"""
        A, B = resample(spline(A, 8), 24), resample(spline(B, 8), 24); s.puff(np.r_[A, B[::-1]], z, h, 0.04, smooth=False, col=col)
        A, B = resample(A, n), resample(B, n)
        for a, b in zip(A, B):
            m = (a + b) / 2 + [0, -0.01]; s.groove([a, m, b], 0.5 * np.hypot(*(A[-1] - A[0])) / n * 0.8, h * 0.45, taper=False)
    def feather(s, a, b, r, z, h):
        a, b = np.asarray(a, float), np.asarray(b, float); d = b - a; L = np.hypot(*d); u = d / L; v = np.array([-u[1], u[0]])
        P = [a + v * r * 0.7, a + d * .5 + v * r, a + d * .9 + v * r * .75, b, a + d * .9 - v * r * .75, a + d * .5 - v * r, a - v * r * .7]
        s.puff(P, z, h, r * 0.8); s.groove([a, b - u * r * 0.5], r * 0.16, -h * 0.35, smooth=False)
    # ---- figures' common parts
    def curls(s, P, r, z, h=None):
        for (x, y) in P: s.ell(x, y, r, r, z, h or r * 0.8); s.bump(x + r * .2, y + r * .2, r * 0.35, r * 0.25)
    def hairball(s, x, y, r, z):
        s.ell(x, y, r, r, z, r * 0.8)
        for k in range(26):
            a, d = k * 2.4, r * 0.93 * math.sqrt((k + .5) / 26); s.bump(x + math.cos(a) * d, y + math.sin(a) * d, r * 0.24, r * 0.16)
    def head(s, x, y, h, z, turn=0.0, beard=True, long=0.0):
        """a face of height h (chin to brow line ×1.35), middle at (x, y); turn -1 looks left, 1 right"""
        u = h / 2; q = turn * 0.32 * u
        s.ell(x, y + 0.12 * u, 0.74 * u, 1.0 * u, z, 0.62 * u); s.ell(x + q * .5, y - 0.35 * u, 0.56 * u, 0.72 * u, z + .06 * u, 0.56 * u)
        zf = z + 0.62 * u
        for sd in (-1, 1):
            ex = x + q + sd * 0.3 * u
            s.groove([(ex - .2 * u, y + .22 * u), (ex, y + .16 * u), (ex + .2 * u, y + .22 * u)], .13 * u, .14 * u)
            s.ell(ex, y + .17 * u, .16 * u, .09 * u, zf - .16 * u, .12 * u); s.groove([(ex - .17 * u, y + .17 * u), (ex, y + .23 * u), (ex + .17 * u, y + .17 * u)], .025 * u, .04 * u)
            s.groove([(ex - .24 * u, y + .36 * u), (ex, y + .45 * u), (ex + .22 * u, y + .38 * u)], .05 * u, -.07 * u)
        s.limb([(x + q, y + .36 * u, .06 * u, zf - .02 * u), (x + q * 1.25, y - .02 * u, .09 * u, zf + .12 * u), (x + q * 1.35, y - .14 * u, .13 * u, zf + .12 * u)], k=.8)
        s.groove([(x + q - .2 * u, y - .37 * u), (x + q, y - .34 * u), (x + q + .2 * u, y - .37 * u)], .04 * u, .08 * u)
        if beard:
            s.puff([(x - .5 * u, y - .1 * u), (x - .3 * u, y - .32 * u), (x + q, y - .28 * u), (x + .3 * u, y - .32 * u), (x + .5 * u, y - .1 * u), (x + .46 * u, y - .7 * u), (x + q + .12 * u, y - (1.15 + long) * u), (x + q - .12 * u, y - (1.15 + long) * u), (x - .46 * u, y - .7 * u)], zf - .3 * u, .32 * u, .3 * u)
            s.groove([(x + q - .2 * u, y - .42 * u), (x + q, y - .38 * u), (x + q + .2 * u, y - .42 * u)], .04 * u, .12 * u)
            s.folds([(x - .42 * u, y - .25 * u), (x + q - .1 * u, y - (1.1 + long) * u)], [(x + .42 * u, y - .25 * u), (x + q + .1 * u, y - (1.1 + long) * u)], 9, .035 * u, .05 * u)
    # ---- weathering and output
    def noise(s, cells, octv=4, seed=0, ax=1.0):
        r = np.random.default_rng(s.seed * 97 + seed); out = np.zeros((s.Hh, s.W), np.float32); a, tot = 1.0, 0
        for o in range(octv):
            c = cells * 2 ** o; nx, ny = max(2, int(s.w * c) + 3), max(2, int(s.h * c * ax) + 3); g = r.random((ny, nx)).astype(np.float32)
            yy = np.linspace(0, ny - 2.01, s.Hh); xx = np.linspace(0, nx - 2.01, s.W); yi, xi = yy.astype(int), xx.astype(int); yf, xf = (yy - yi)[:, None], (xx - xi)[None]; yf, xf = yf * yf * (3 - 2 * yf), xf * xf * (3 - 2 * xf)
            G = lambda j, i: g[np.ix_(yi + j, xi + i)]
            out += a * ((G(0, 0) * (1 - xf) + G(0, 1) * xf) * (1 - yf) + (G(1, 0) * (1 - xf) + G(1, 1) * xf) * yf); tot += a; a *= 0.5
        return out / tot
    def crack(s, P, wd=0.02, dp=0.05, rough=0.05):
        P = resample(np.asarray(P, float), 26); P[1:-1] += s.r.normal(size=(24, 2)) * rough * 0.4; 
        n = len(P)
        for i in range(0, n - 1, 3):   # widens and closes along its way
            q = s.r.uniform(.25, .8); s.groove(P[i:i + 4], wd * q, dp * q, smooth=False, taper=False)
        s.stain(P, wd * 1.1, 0.8)
    def stain(s, P, wd, k, col=(1, 1, 1)):
        P = np.asarray(P, float); w = s.win(*s.box(P, wd * 2.5)); 
        if w is None: return
        sl, X, Y = w; d, _, _ = s.dist(X, Y, P[:, :2]); a = np.exp(-(d / wd) ** 2)[..., None]; s.c[sl] *= 1 - a * (1 - k * np.array(col))
    def weather(s, wear=1.0, streak=1.0, chips=0.5):
        s.z += (s.noise(5, 3, 1) - .5) * 0.022 * wear   # the fine grain comes from the scene's own stone tile
        n = s.noise(3.0, 4, 3); lo = gaussian_filter(s.z, 0.05 * s.ppm); m = np.clip((n - 0.66 + 0.05 * chips) * 12, 0, 1) * chips
        s.z = s.z * (1 - m) + np.minimum(s.z, lo - 0.01 * m + (s.noise(20, 2, 4) - .5) * .03) * m           # broken places, worn back
        st = s.noise(7, 3, 5, ax=0.03); st2 = s.noise(3.2, 3, 6, ax=0.05); big = s.noise(0.7, 3, 7)
        dark = np.clip((st - .56) * 5, 0, 1) * np.clip((big - .45) * 4, 0, 1) * .75 * streak; pale = np.clip((st2 - .6) * 5, 0, 1) * streak; warm = np.clip((s.noise(1.6, 3, 8, ax=.3) - .5) * 3, 0, 1) * streak
        s.c *= 1 - dark[..., None] * np.array([.5, .5, .46]); s.c *= 1 + pale[..., None] * np.array([.12, .13, .16]); s.c *= 1 + warm[..., None] * np.array([.05, -.05, -.16])
    def finish(s, out, grid=0.05, quality=66, gain=1.0):
        p = s.ppm; z = gaussian_filter(s.z, 0.6)
        if s.hole is not None: z = np.where(s.hole, 0, z)
        gy, gx = np.gradient(z); nx, ny = -gx * p * gain, gy * p * gain; L = np.sqrt(nx * nx + ny * ny + 1); nx, ny = nx / L, ny / L
        ao = np.ones_like(z)
        for sg, k in ((0.015, 3.0), (0.05, 1.7), (0.16, 0.9), (0.45, .4)): ao *= np.clip(1 - np.clip(gaussian_filter(z, sg * p) - z, 0, None) * k / (sg ** .5) * .34, 0.42, 1)
        lum = np.clip(ao, 0, 1) * (0.88 + 0.24 * s.noise(8, 3, 9)); lum += np.clip(z - gaussian_filter(z, 0.03 * p), 0, .02) * 4
        small = np.stack([zoom(gaussian_filter(s.c[..., k], grid * p * .35), 0.25, order=1) for k in range(3)], -1); low = np.stack([map_coordinates(small[..., k], np.mgrid[0:s.Hh, 0:s.W] * (np.array(small.shape[:2]) / np.array(z.shape))[:, None, None], order=1, mode='nearest') for k in range(3)], -1)
        lum *= np.clip(s.c.mean(-1) / np.maximum(low.mean(-1), 1e-3), .6, 1.5)      # fine stains the coarse tint cannot hold
        if s.hole is not None: nx, ny, lum = (np.where(s.hole, v, a) for a, v in ((nx, 0), (ny, 0), (lum, 1)))
        A = np.concatenate([nx * .5 + .5, ny * .5 + .5, np.clip(lum * .8, 0, 1)], 0); buf = io.BytesIO(); Image.fromarray((A * 255 + .5).astype(np.uint8)).convert('RGB').save(buf, 'WEBP', quality=quality, method=6)
        gx_, gy_ = int(round(s.w / grid)) + 1, int(round(s.h / grid)) + 1; jj, ii = np.meshgrid(np.linspace(0, s.Hh - 1, gy_), np.linspace(0, s.W - 1, gx_), indexing='ij')
        zs = map_coordinates(gaussian_filter(s.z, grid * p * .3), [jj, ii], order=1); lo_, hi = float(zs.min()), float(zs.max()); q = np.round((zs - lo_) / (hi - lo_) * 255).astype(np.uint8)
        tint = np.stack([map_coordinates(gaussian_filter(s.c[..., k], grid * p * .35), [jj, ii], order=1) for k in range(3)], -1); t8 = np.clip(tint * 160, 0, 255).astype(np.uint8)
        b = lambda a: base64.b64encode(a.tobytes()).decode()
        with open(os.path.join(out, s.name + '.js'), 'w') as f:
            f.write(f"// Made by relief/gen.py ({s.name}): do not edit. Heights and stain on a {gx_} x {gy_} grid; the atlas holds normal x, normal y and shade, stacked.\n")
            f.write(f"export default {{ w: {s.w}, h: {s.h}, nx: {gx_}, ny: {gy_}, z0: {lo_:.4f}, z1: {hi:.4f}, z: '{b(q)}', c: '{b(t8)}', atlas: 'data:image/webp;base64,{base64.b64encode(buf.getvalue()).decode()}' }};\n")
        kb = os.path.getsize(os.path.join(out, s.name + '.js')) // 1024
        # a lit preview to compare with the photos
        l = np.array([-.55, .6, .58]); nz = np.sqrt(np.clip(1 - nx * nx - ny * ny, 0, 1)); sh = np.clip(nx * l[0] + ny * l[1] + nz * l[2], 0, 1) * .85 + .3
        im = np.clip(np.array([.80, .70, .59]) * (sh * lum)[..., None] * low * 1.25, 0, 1); pv = os.environ.get('PREVIEW')
        if pv: Image.fromarray((im * 255).astype(np.uint8)).save(os.path.join(pv, s.name + '.jpg'), quality=88)
        print(s.name, s.W, s.Hh, f'{kb} KB, z {lo_:.2f}..{hi:.2f}')
