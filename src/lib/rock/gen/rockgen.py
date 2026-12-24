# Rock that is read off a photo, then weathered by rule. A piece is a sheet: its large forms are traced in metres on the photo's own front view (points of
# depth, blocks, joints, loose zones); the sheet is then unfolded so that steep sides get as much room as faces; everything finer (scales, beds, pits,
# rubble, drip rims) is worked out in space, at the point itself, and moved along the surface's own normal, so nothing is ever drawn out on a steep side.
# See ../README.md, step by step. Needs numpy, torch, Pillow; about half a minute a piece.
import base64, io, json, os, subprocess, sys
import numpy as np, torch
from PIL import Image
torch.set_num_threads(4)
DEV = 'mps' if torch.backends.mps.is_available() else 'cpu'
def T(a): return torch.as_tensor(np.asarray(a, np.float32), device=DEV)
def wrap32(n): n &= 0xffffffff; return n - (1 << 32) if n >= (1 << 31) else n
def hsh(i, j, k, s):
    n = i * 374761393 + j * 668265263 + k * 1440662683 + wrap32(s * 1274126177 + 12345)
    n = (n ^ ((n >> 13) & 0x7ffff)) * 1274126177; n = (n ^ ((n >> 16) & 0xffff)) * wrap32(2246822519)
    return ((n ^ ((n >> 15) & 0x1ffff)) & 0xffffff).float() / 0xffffff
def sm(a, b, x): t = ((x - a) / (b - a)).clamp(0, 1); return t * t * (3 - 2 * t)
def mix(a, b, t): return a + (b - a) * t
def noise(x, y, z, s):          # gradient noise, about -1..1
    i, j, k = [torch.floor(q).int() for q in (x, y, z)]; f, g, e = x - i, y - j, z - k; u, v, w = [q * q * q * (q * (q * 6 - 15) + 10) for q in (f, g, e)]; r = 0
    for a in (0, 1):
        for b in (0, 1):
            for c in (0, 1):
                gx, gy, gz = [hsh(i + a, j + b, k + c, s * 7 + q) * 2 - 1 for q in (0, 1, 2)]
                r = r + (gx * (f - a) + gy * (g - b) + gz * (e - c)) * (u if a else 1 - u) * (v if b else 1 - v) * (w if c else 1 - w)
    return r * 1.7
def fbm(p, size, s, oct=4, k=.5):      # p: (x, y, z); size: metres of the largest wave, a number or one for each direction
    q = size if isinstance(size, (tuple, list)) else (size,) * 3; r = 0; a = 1; t = 0
    for o in range(oct): f = 2.03 ** o; r = r + a * noise(p[0] / q[0] * f + o * 3.7, p[1] / q[1] * f - o * 1.9, p[2] / q[2] * f + o * 5.3, s + o); t += a; a *= k
    return r / t
def cells(p, size, s, jit=.95):        # Voronoi: distance to the nearest and the second seed (in cells), the way to the seed, three numbers of its own
    q = size if isinstance(size, (tuple, list)) else (size,) * 3; x, y, z = p[0] / q[0], p[1] / q[1], p[2] / q[2]; i, j, k = [torch.floor(v).int() for v in (x, y, z)]
    d1 = torch.full_like(x, 9.); d2 = d1.clone(); best = [torch.zeros_like(x) for _ in range(6)]
    for a in (-1, 0, 1):
        for b in (-1, 0, 1):
            for c in (-1, 0, 1):
                I, J, K = i + a, j + b, k + c; dx = I + .5 + jit * (hsh(I, J, K, s) - .5) - x; dy = J + .5 + jit * (hsh(I, J, K, s + 1) - .5) - y; dz = K + .5 + jit * (hsh(I, J, K, s + 2) - .5) - z
                d = torch.sqrt(dx * dx + dy * dy + dz * dz); n = d < d1; d2 = torch.where(n, d1, torch.minimum(d2, d)); d1 = torch.minimum(d, d1)
                for m, v in enumerate((dx, dy, dz, hsh(I, J, K, s + 3), hsh(I, J, K, s + 4), hsh(I, J, K, s + 5))): best[m] = torch.where(n, v, best[m])
    return d1, d2, best[:3], best[3:]
def blur(a, r):                        # Gaussian, r in pixels; the edge repeated
    if r < .3: return a
    if r > 12:
        F = torch.nn.functional; q = int(r // 6); h, w = a.shape; b = F.pad(a[None, None], (0, -w % q, 0, -h % q), mode='replicate'); b = blur(F.avg_pool2d(b, q)[0, 0], r / q); return F.interpolate(b[None, None], scale_factor=q, mode='bilinear', align_corners=False)[0, 0, :h, :w]
    n = int(r * 3 + 1); x = torch.arange(-n, n + 1, device=DEV).float(); k = torch.exp(-x * x / (2 * r * r)); k /= k.sum(); b = a[None, None]
    b = torch.nn.functional.conv2d(torch.nn.functional.pad(b, (n, n, 0, 0), mode='replicate'), k[None, None, None]); return torch.nn.functional.conv2d(torch.nn.functional.pad(b, (0, 0, n, n), mode='replicate'), k[None, None, :, None])[0, 0]

def blur2(a, rx, ry):                  # wide one way, narrow the other: on a stretched copy
    F = torch.nn.functional; h, w = a.shape; k = 12; b = a
    if ry > rx: return blur2(a.T, ry, rx).T
    n = int(np.ceil(rx / k)); b = F.pad(a[None, None], (0, -w % n, 0, 0), mode='replicate'); b = F.avg_pool2d(b, (1, n)); x = torch.arange(-3 * k, 3 * k + 1, device=DEV).float(); g = torch.exp(-x * x / (2 * (rx / n) ** 2)); g /= g.sum(); b = F.conv2d(F.pad(b, (3 * k, 3 * k, 0, 0), mode='replicate'), g[None, None, None])
    return blur(F.interpolate(b, scale_factor=(1, n), mode='bilinear', align_corners=False)[0, 0, :h, :w], ry)

# ---- tracing: shapes in metres on the front view (u to the right, v up)
def seg_dist(u, v, P, closed):         # distance to a line of points, and how far along (0..n)
    d = torch.full_like(u, 1e9); at = torch.zeros_like(u); n = len(P); m = n if closed else n - 1
    for i in range(m):
        (a, b), (c, e) = P[i][:2], P[(i + 1) % n][:2]; dx, dy = c - a, e - b; t = (((u - a) * dx + (v - b) * dy) / (dx * dx + dy * dy + 1e-9)).clamp(0, 1); q = torch.hypot(u - a - t * dx, v - b - t * dy); k = q < d; d = torch.where(k, q, d); at = torch.where(k, i + t, at)
    return d, at
def inside(u, v, P):
    c = torch.zeros_like(u, dtype=torch.bool); n = len(P)
    for i in range(n): (a, b), (p, q) = P[i][:2], P[(i + 1) % n][:2]; c ^= ((b > v) != (q > v)) & (u < (p - a) * (v - b) / ((q - b) if q != b else 1e-9) + a)
    return c
def sdist(u, v, P): d, _ = seg_dist(u, v, P, True); return torch.where(inside(u, v, P), d, -d)        # inside positive
def surface(u, v, pts, k=1e-3):        # a thin plate through measured points (u, v, depth)
    A = np.asarray(pts, float); n = len(A); r = np.hypot(A[:, None, 0] - A[None, :, 0], A[:, None, 1] - A[None, :, 1]); K = np.where(r > 0, r * r * np.log(r + 1e-12), 0) + k * np.eye(n); Q = np.c_[np.ones(n), A[:, :2]]
    w = np.linalg.solve(np.block([[K, Q], [Q.T, np.zeros((3, 3))]]), np.r_[A[:, 2], 0, 0, 0]).astype(np.float32); o = float(w[n]) + float(w[n + 1]) * u + float(w[n + 2]) * v
    for i in range(n): q = (u - float(A[i, 0])) ** 2 + (v - float(A[i, 1])) ** 2; o = o + float(w[i]) * .5 * q * torch.log(q + 1e-9)
    return o
def tube(u, v, L, k=1.):               # something round that runs along a line: points (u, v, half width, depth of its front)
    d, at = seg_dist(u, v, L, False); w, f = lines(at, L, 2), lines(at, L, 3); r = (d / w).clamp(max=1); return f - k * w * (1 - torch.sqrt((1 - r * r).clamp(min=0))) - (d - w).clamp(min=0) * 6
def smax(a, b, k): h = (k - (a - b).abs()).clamp(min=0) / k; return torch.maximum(a, b) + h * h * k * .25
def lines(at, L, i): v = torch.as_tensor([p[i] for p in L], device=DEV, dtype=torch.float32); k = at.long().clamp(0, len(L) - 2); return v[k] + (v[k + 1] - v[k]) * (at - k)

# ---- the sheet
class Sheet:
    """W x H metres, `res` metres a sample. relief(u, v) -> depth (outwards positive). frame(u, v, h) -> x, y, z puts it in space (a plane if not given)."""
    def __init__(s, W, H, tex, relief, lean=None, frame=None, even=.6, res=.01, blurm=.05, cross=.6, dense=None):
        s.W, s.H, s.tex = W, H, tex; nx, ny = int(W / res), int(H / res); u, v = torch.meshgrid((torch.arange(nx, device=DEV) + .5) * W / nx, (torch.arange(ny, device=DEV) + .5) * H / ny, indexing='xy'); h = relief(u, v); s.h0 = h
        # unfold: the sheet's lines move until every cell covers about as much rock as the others
        hu, hv = torch.gradient(h, spacing=W / nx, dim=1)[0], torch.gradient(h, spacing=H / ny, dim=0)[0]; tw, th = tex; r = blurm / res; dn = 1 + dense(u, v) if dense else 1 + 0 * h
        def spread(w, dim, n, k):          # where along `dim` the n new samples lie
            c = torch.cumsum(w, dim); c = c / c.amax(dim, keepdim=True); c = c.cpu().numpy(); t = (np.arange(n) + .5) / n; m = w.shape[dim]; g = (np.arange(m) + 1.) / m
            return np.stack([np.interp(t, np.r_[0, row], np.r_[0, g]) for row in (c.T if dim == 0 else c)], 1 if dim == 0 else 0)
        wv = blur(torch.sqrt(1 + hv.clamp(-9, 9) ** 2) * dn, r) ** even; wv = blur2(wv, cross / res, r); V = T(spread(wv, 0, th, H)); r2 = r * 1.2; t0 = ((torch.arange(th, device=DEV) + .5) / th)[:, None]; V = (blur(V - t0, r2) + t0) * H                        # th x nx
        U0 = T((np.arange(tw) + .5) / tw * W); us = lambda F, U, Vv: s.at(F, U, Vv)
        # across: the same, on the rows already moved
        ug = u[:1].expand(th, nx); hr = s.at(h, ug, V); hu2 = torch.gradient(hr, spacing=W / nx, dim=1)[0]; wu = blur(torch.sqrt(1 + hu2.clamp(-9, 9) ** 2) * s.at(dn, ug, V), r) ** even; wu = blur2(wu, r, cross / res); U = T(spread(wu, 1, tw, W)); t0 = ((torch.arange(tw, device=DEV) + .5) / tw)[None]; U = (blur(U - t0, r * 1.2) + t0) * W
        s.u = U; s.v = s.pick(V, U / W * nx - .5); s.h = s.at(h, s.u, s.v); s.lean = lean; s.frame = frame; s.P = s.place(s.h); s.grown = torch.zeros_like(s.h)
    def at(s, F, u, v): g = torch.stack([u / s.W * 2 - 1, v / s.H * 2 - 1], -1)[None]; return torch.nn.functional.grid_sample(F[None, None], g, mode='bilinear', padding_mode='border', align_corners=False)[0, 0]
    def pick(s, V, x): x = x.clamp(0, V.shape[1] - 1.001); i = x.long(); return torch.gather(V, 1, i) * (1 - (x - i)) + torch.gather(V, 1, i + 1) * (x - i)
    def place(s, h):
        a, b = s.lean(s.u, s.v) if s.lean else (0, 0); u, v = s.u + a * h, s.v + b * h      # what stands out may lean sideways (a) or down (b < 0): overhangs
        return s.frame(u, v, h) if s.frame else (u, v, h)
    def normals(s, P=None):
        P = P or s.P; X, Y = [torch.gradient(q, dim=1)[0] for q in P], [torch.gradient(q, dim=0)[0] for q in P]; n = [X[1] * Y[2] - X[2] * Y[1], X[2] * Y[0] - X[0] * Y[2], X[0] * Y[1] - X[1] * Y[0]]; l = torch.sqrt(sum(q * q for q in n)) + 1e-12; return [q / l for q in n]
    def room(s, a=.011, b=.024):           # 1 where the sheet's samples lie close enough for fine forms, 0 on sides so steep that they are far apart (the tile laid on in space takes over there)
        d = torch.maximum(*[torch.sqrt(sum(torch.gradient(q, dim=k)[0] ** 2 for q in s.P)) for k in (0, 1)]); return sm(b, a, blur(d, 1.5))
    def grow(s, d, soft=6):                # moves the surface out by d metres along its normal (calmed over `soft` samples)
        N = s.normals(); N = [blur(q, soft) for q in N]; l = torch.sqrt(sum(q * q for q in N)) + 1e-9; s.P = [p + q / l * d for p, q in zip(s.P, N)]; s.grown = s.grown + d; return s
    def shade(s, rays=20, steps=14, far=1.6, res=.02):      # how much of the sky and of the open room in front each point sees (0..1); front view, `far` metres
        N = s.normals(); x, y, z = s.P if not s.frame else s.flat(); lo = (float(x.min()), float(y.min())); nx, ny = int((float(x.max()) - lo[0]) / res) + 1, int((float(y.max()) - lo[1]) / res) + 1
        i = ((x - lo[0]) / res).long().clamp(0, nx - 1) + ((y - lo[1]) / res).long().clamp(0, ny - 1) * nx; Z = torch.full((nx * ny,), -1e3, device=DEV).scatter_reduce(0, i.flatten(), z.flatten(), 'amax').view(ny, nx)
        for _ in range(6): m = Z < -999; Z = torch.where(m, torch.nn.functional.max_pool2d(Z[None, None], 3, 1, 1)[0, 0], Z)
        o = torch.zeros_like(z); w = torch.zeros_like(z)
        for r in range(rays):
            f = (r + .5) / rays; ct = 1 - f * .97; st = (1 - ct * ct) ** .5; ph = r * 2.39996; d = (st * np.cos(ph), st * np.sin(ph), ct); c = (N[0] * d[0] + N[1] * d[1] + N[2] * d[2]).clamp(min=0) * (1 + .5 * d[1]); hit = torch.zeros_like(z)
            for q in range(steps):
                t = .02 + far * ((q + 1) / steps) ** 2; X = (x + N[0] * .045 + d[0] * t - lo[0]) / res; Y = (y + N[1] * .045 + d[1] * t - lo[1]) / res; zz = z + N[2] * .045 + d[2] * t; ok = (X >= 0) & (X < nx) & (Y >= 0) & (Y < ny); h = Z[Y.long().clamp(0, ny - 1), X.long().clamp(0, nx - 1)]; hit = torch.maximum(hit, ((h - zz) > 0).float() * ok * (1 - .6 * (q / steps) ** 2))
            o += c * (1 - hit); w += c
        return (o / (w + 1e-6)).clamp(0, 1)
    def flow(s, F, length, steps=40, down=1.):
        """F drawn out along the way water runs over the surface (gravity laid on the rock), `length` metres up the slope and down * length down it: flutes, stains"""
        P = [blur(q, 4) for q in s.P]; X, Y = [torch.gradient(q, dim=1)[0] for q in P], [torch.gradient(q, dim=0)[0] for q in P]; a, b, c = sum(q * q for q in X), sum(q * r for q, r in zip(X, Y)), sum(q * q for q in Y); D = a * c - b * b + 1e-12
        e, f = -X[1], -Y[1]; du, dv = (c * e - b * f) / D, (a * f - b * e) / D      # samples a metre of fall
        l = torch.sqrt((a * du * du + 2 * b * du * dv + c * dv * dv).clamp(min=1e-9)); k = sm(.02, .25, l) / l; du, dv = blur(du * k, 2), blur(dv * k, 2); h, w = F.shape; j, i = torch.meshgrid(torch.arange(h, device=DEV).float(), torch.arange(w, device=DEV).float(), indexing='ij')
        def get(A, x, y): return torch.nn.functional.grid_sample(A[None, None], torch.stack([(x + .5) / w * 2 - 1, (y + .5) / h * 2 - 1], -1)[None], mode='bilinear', padding_mode='border', align_corners=False)[0, 0]
        o = F.clone(); t = 1.
        for way in (-1, down):
            if not way: continue
            x, y = i, j; ds = length * way / steps
            for q in range(steps): u, v = get(du, x, y), get(dv, x, y); x = x + u * ds; y = y + v * ds; g = 1 - (q + 1) / (steps + 1); o = o + get(F, x, y) * g; t += g
        return o / t ** .62
    def flat(s): return s.u, s.v, s.h + s.grown

# ---- weathering, all in space: p = (x, y, z) in metres, y up
def scarps(p, size, s, steps=3., bed=(0, 1, 0), slant=.6, hold=.15, sharp=.03):
    """sheets broken off one over another: low sharp scarps that run along the beds and die out (about -1..1, sudden along the scarp, gentle elsewhere)"""
    b = p[0] * bed[0] + p[1] * bed[1] + p[2] * bed[2]; n = fbm(p, (size, size * .7, size), s, 5, .5) * steps * .5 + b / size * slant; k = torch.floor(n); f = n - k; r = 0; Z = torch.zeros_like(k).int()
    A = fbm(p, size * .8, s + 20, 3); A = sm(hold, hold + .3, A) - .7 * sm(hold, hold + .3, -A)      # how high the scarp is just here, and on which side of it the rock has gone
    return A * (sm(0, .35, f) * (1 - sm(1 - sharp, 1, f)))
def facets(p, size, s, tilt=1.):       # broken planes, each at its own slant (about -1..1), and how near its edge
    d1, d2, o, k = cells(p, size, s); return ((k[0] - .5) * 1.1 + tilt * (o[0] * (k[1] - .5) + o[1] * (k[2] - .5) + o[2] * (k[0] - .5)) * 1.7), d2 - d1
def pits(p, size, s, share=.4, r=.42):   # solution hollows (0..1), some cells only
    d1, d2, o, k = cells(p, size, s, .8); return sm(r * 1.05, r * .35, d1 / (.55 + .8 * k[1])) * (k[0] < share)
def cracks(p, size, s, w=.03): d1, d2, o, k = cells(p, size, s); return sm(w, 0, d2 - d1)
def beds(b, table):                    # b: height across the beds; table: [(top, how far it stands out)]: soft and hard beds as a profile with rounded lips
    x = np.asarray([t[0] for t in table]); y = np.asarray([t[1] for t in table], np.float32); g = np.linspace(x[0], x[-1], 4096); i = np.clip(np.searchsorted(x, g), 0, len(y) - 1); f = torch.from_numpy(y[i]).to(DEV); f = blur(f[None].expand(8, -1), .02 / ((x[-1] - x[0]) / 4096))[4]
    k = ((b - float(x[0])) / float(x[-1] - x[0]) * 4095).clamp(0, 4094.9); j = k.long(); return f[j] * (1 - (k - j)) + f[j + 1] * (k - j)

# ---- output
def lin(c): return torch.where(c <= .04045, c / 12.92, ((c + .055) / 1.055) ** 2.4)
def webp(a, q): im = Image.fromarray((a.clamp(0, 1).cpu().numpy() * 255).round().astype(np.uint8)); b = io.BytesIO(); im.save(b, 'WEBP', quality=q, method=6); return b.getvalue(), im
def write(s, col, ao, out, name, step=2, tris=(90000, 14000), q=(74, 72), look=None, extra={}):
    """maps (normal in the piece's own directions + hollow; colour) and the mesh in levels, packed by pack.mjs"""
    N = s.normals(); os.makedirs(look or out, exist_ok=True); nm = torch.stack([N[0] * .5 + .5, N[1] * .5 + .5, ao], -1); a, ia = webp(nm, q[0]); c, ic = webp(col, q[1])
    if look: ia.save(f'{look}/{name}-normal.png'); ic.save(f'{look}/{name}-colour.png'); open(f'{look}/{name}-n.webp', 'wb').write(a); open(f'{look}/{name}-c.webp', 'wb').write(c)
    for im, k, qq in ((ia, 'nf', 70), (ic, 'cf', 66)): im.resize((im.width // 4, im.height // 4), Image.LANCZOS).save(f'{look}/{name}-{k}.webp', quality=qq, method=6)
    h, w = s.h.shape; I = np.unique(np.r_[np.arange(0, h, step), h - 1]); J = np.unique(np.r_[np.arange(0, w, step), w - 1]); ii, jj = torch.as_tensor(I, device=DEV), torch.as_tensor(J, device=DEV); f = lambda A: A[ii][:, jj].cpu().numpy()
    P = np.stack([f(q) for q in s.P], -1).reshape(-1, 3).astype(np.float32); Nn = np.stack([f(blur(q, step * .7)) for q in N], -1).reshape(-1, 3).astype(np.float32); uv = np.stack(np.meshgrid((J + .5) / w, (I + .5) / h), -1).reshape(-1, 2).astype(np.float32)
    P.tofile(f'{look}/{name}-p.bin'); Nn.tofile(f'{look}/{name}-m.bin'); uv.tofile(f'{look}/{name}-uv.bin'); json.dump({'name': name, 'rows': len(I), 'cols': len(J), 'tris': tris, 'size': [s.W, s.H], **extra}, open(f'{look}/{name}.json', 'w'))
    print(name, 'maps', len(a) // 1024, '+', len(c) // 1024, 'KB', w, 'x', h)
    subprocess.run(['node', os.path.dirname(os.path.abspath(__file__)) + '/pack.mjs', look, name, out], check=True)
