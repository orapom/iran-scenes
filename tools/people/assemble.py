# Head, hands, shoes, hair and draped clothes put together in one posture, painted, the light round every corner baked; written as one binary for three.js.
import sys, os, json, time, math; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np, bpy, look, body, head, hand, shoe, hair
from sdfkit import Skin, sstep, fbm, vnoise
from body import V3, unit, R
from mathutils.bvhtree import BVHTree
from mathutils import Vector
T = os.environ.get('PEOPLE_OUT', os.path.join(os.path.dirname(os.path.abspath(__file__)), 'out')) + '/'
lin = lambda h: np.array([((int(h[i:i + 2], 16) / 255 + .055) / 1.055) ** 2.4 for i in (1, 3, 5)])
def normals(P, F):
    n = np.cross(P[F[:, 1]] - P[F[:, 0]], P[F[:, 2]] - P[F[:, 0]]); N = np.zeros_like(P)
    for i in range(3):
        for j in range(3): N[:, j] += np.bincount(F[:, i], n[:, j], len(P))
    return N / np.maximum(np.linalg.norm(N, axis=1), 1e-12)[:, None]
def tri(Q): return np.concatenate([Q[:, [0, 1, 2]], Q[:, [0, 2, 3]]])
def lighter(P, Q, n, keepw=None):
    """fewer triangles by collapse; the fine mesh's normals carried over"""
    if n >= len(Q) * 2: F = tri(Q); return P, F, normals(P, F)
    F = tri(Q); N = normals(P, F); o = look.mesh('d', P, F); m = o.modifiers.new('d', 'DECIMATE'); m.ratio = n / len(F)
    if keepw is not None: g = o.vertex_groups.new(name='w'); [g.add(np.nonzero(keepw == w)[0].tolist(), float(w), 'REPLACE') for w in np.unique(keepw)]; m.vertex_group = 'w'; m.invert_vertex_group = True; m.vertex_group_factor = 1
    e = o.evaluated_get(bpy.context.evaluated_depsgraph_get()).data; e.calc_loop_triangles(); X = np.empty(len(e.vertices) * 3, np.float32); e.vertices.foreach_get('co', X); I = np.empty(len(e.loop_triangles) * 3, np.int32); e.loop_triangles.foreach_get('vertices', I); X = X.reshape(-1, 3).astype(float); I = I.reshape(-1, 3)
    b = BVHTree.FromPolygons(P.tolist(), F.tolist()); M = np.empty_like(X)
    for i, x in enumerate(X):
        q = b.find_nearest(x); f = F[q[2]]; w = np.array([1 / (np.linalg.norm(P[j] - x) + 1e-6) for j in f]); M[i] = (N[f] * w[:, None]).sum(0)
    bpy.data.objects.remove(o); return X, I, M / np.linalg.norm(M, axis=1)[:, None]

SK = dict(m=lin('#d0ab95'), f=lin('#e2c1ad'))
def paint_head(X, sex, N):
    """X in the head's millimetres -> colour, roughness, mask (lips 1, beard, brow, ear for the light through it)"""
    x, y, z = X.T; ax = np.abs(x); f = sex == 'f'; g = lambda cx, cy, a, b: np.exp(-((ax - cx) / a) ** 2 - ((y - cy) / b) ** 2); fr = sstep(-45, -15, z); c = np.tile(SK[sex], (len(X), 1))
    mul = lambda m, t: np.multiply(c, 1 + m[:, None] * (np.array(t) - 1), out=c)
    n1, n2 = fbm(X / 14, 3, 4), fbm(X / 4.5, 3, 9); mul(np.clip(n1 * .8 + .4, 0, 1), (1.03, .95, .92)); c *= (1 + .045 * n2)[:, None]
    ny = -36 if not f else -33; mul(np.clip(g(44, -24, 19, 15) + .9 * g(0, ny, 11, 9) + .35 * g(0, -100, 14, 10), 0, 1) * fr, (1.08, .84, .80)); mul(sstep(64, 72, ax) * sstep(-40, 0, 40 - np.abs(y + 5)) * (z < -70), (1.08, .80, .76))          # cheeks, nose, chin, ears redder
    mul(np.clip(g(31, 4, 19, 11) + .8 * g(20, -2, 7, 9), 0, 1) * fr, (.86, .76, .76)); mul(g(27, -11, 13, 5) * fr, (.90, .82, .84)); mul(np.exp(-((y + 175) / 60) ** 2), (.98, .95, .93)); mul(g(0, 60, 40, 22) * fr, (1.03, .98, .95))
    lidx = sstep(1.8, .4, np.abs(np.hypot((ax - 31.3) / 15.8, (y - 0) / 5.4) - 1) * 6) * fr; mul(lidx, (.80, .62, .60))                                                                                                                             # the lids' rims
    y0 = -67.5 if not f else -61.5; w = 25.5 if not f else 23.5; h = 1.0 if not f else 1.2; t = np.clip(ax / w, 0, 1); up = y0 + h * (8.2 * (1 - t ** 1.7) - 1.5 * np.exp(-(ax / 3.2) ** 2)) + .2; lo = y0 - h * 10.4 * (1 - t ** 2.2) ** .8 - .3
    lip = sstep(-.9, .9, up - y + .4 * n2) * sstep(-.9, .9, y - lo) * (ax < w + 1) * sstep(-6, 2, z); L = lin('#a8695f') if not f else lin('#b3696a'); c = c * (1 - lip[:, None] * (.74 if f else .66)) + L * lip[:, None] * (.74 if f else .66); c *= (1 - .55 * lip * np.exp(-((y - y0 + .6) / 1.1) ** 2))[:, None]
    rough = .56 - .10 * g(0, -20, 14, 40) * fr - .06 * g(0, 45, 40, 25) * fr - .14 * lip + .05 * g(45, -40, 16, 20)
    beard = np.zeros(len(X))
    if not f:
        cheek = np.interp(ax, [0, 20, 30, 42, 54, 63, 72], [-48, -48, -52, -52, -40, -22, 4]); b = (.25 * sstep(5, -4, y - cheek + 4 * n2) + .75 * sstep(-2, -17, y - cheek + 4 * n2)) * sstep(-86, -78, z + .0 * y) * sstep(-140, -122, y + .45 * np.maximum(0, -z - 30)); must = sstep(-2, 2, y - y0 - 6) * sstep(3, -2, y + 49 + .02 * ax ** 2) * sstep(33, 26, ax); mouth = sstep(1.35, 1.08, np.hypot(ax / (w + 1.5), (y - y0 + 1.5) / 11.5))
        beard = np.clip(np.maximum(b * (1 - mouth), must * (1 - lip)), 0, 1) * sstep(-88, -76, z); beard *= 1 - .75 * g(10, y0 - 15, 5, 4) * sstep(4, 7, ax); beard = beard * (1 - .9 * (np.hypot((y + 5) / 30, (z + 92) / 19) < 1.02) * (ax > 66))
    return c, rough, lip, beard
def light(parts, extra=None, n=112):
    """what of the sky every corner sees: 9 coefficients of its open directions, and the cosine-weighted share"""
    V, F, o = [], [], 0
    for p in parts:
        if p.get('cast', True): V.append(p['P']); F.append(p['F'] + o); o += len(p['P'])
    V = np.concatenate(V); F = np.concatenate(F); b = BVHTree.FromPolygons(V.tolist(), F.tolist()); i = np.arange(n) + .5; ph = np.pi * (1 + 5 ** .5) * i; ct = 1 - 2 * i / n; st = np.sqrt(1 - ct ** 2); D = np.stack([st * np.cos(ph), ct, st * np.sin(ph)], 1)
    x, y, z = D.T; Y = np.stack([.282095 + 0 * x, .488603 * y, .488603 * z, .488603 * x, 1.092548 * x * y, 1.092548 * y * z, .315392 * (3 * z * z - 1), 1.092548 * x * z, .546274 * (x * x - y * y)], 1); DV = [Vector(d) for d in D]; t0 = time.time(); rc = b.ray_cast
    for p in parts:
        if 'root' in p: continue
        P, N = p['P'], p['N']; S = np.zeros((len(P), 9)); A = np.zeros(len(P)); two = p.get('two', False); dots = N @ D.T
        for j in range(len(P)):
            nn = N[j]; q = Vector(P[j] + nn * p.get('eps', .0016)); vis = np.zeros(n)
            for k in np.nonzero(dots[j] > -.05)[0]:
                if D[k, 1] < -.02: vis[k] = .55 if rc(q, DV[k], .5)[0] is None else 0       # the ground gives back about half
                elif rc(q, DV[k], 1.2)[0] is None: vis[k] = 1
            cz = np.maximum(dots[j], 0); A[j] = (vis * cz).sum() / max(cz.sum(), 1e-6); w = np.where(dots[j] > -.05, vis, vis); S[j] = (Y * np.where(dots[j] > -.05, (vis > 0) * 1., .0)[:, None]).sum(0) * 4 * np.pi / n
        if p['kind'] in ('cloth', 'skin'):        # the light laid even over neighbouring corners, else shadows' edges show the triangles
            g = p['npz']['g'] if 'npz' in p else np.arange(len(P)); _u, inv = np.unique(g, return_inverse=True); E = inv[np.concatenate([p['F'][:, [0, 1]], p['F'][:, [1, 2]], p['F'][:, [2, 0]]])]; m = len(_u); Z = np.c_[A, S]; cnt = np.bincount(inv); Z = np.stack([np.bincount(inv, Z[:, i]) for i in range(10)], 1) / cnt[:, None]; deg = np.maximum(np.bincount(E.ravel(), minlength=m), 1)
            for _ in range(5 if p['kind'] == 'cloth' else 2): Z = .5 * Z + .5 * np.stack([np.bincount(E[:, 0], Z[E[:, 1], i], m) + np.bincount(E[:, 1], Z[E[:, 0], i], m) for i in range(10)], 1) / deg[:, None]
            A, S = Z[inv, 0], Z[inv, 1:]
        p['ao'] = A; p['sh'] = S
    print('light', len(V), round(time.time() - t0), 's', flush=True)
def write(path, parts):
    H, B, off = [], [], 0
    for p in parts:
        d = dict(name=p['name'], kind=p['kind'], n=len(p['P']), attrs={}, meta=p.get('meta', {}))
        for k, a, t in [('position', p['P'], 'f4'), ('normal', p['N'], 'f4'), ('aCol', p['C'], 'f4'), ('aPat', p['U'], 'f4'), ('aAO', p['ao'], 'f4'), ('aS0', p['sh'][:, :3], 'f4'), ('aS1', p['sh'][:, 3:6], 'f4'), ('aS2', p['sh'][:, 6:9], 'f4'), ('index', p['F'], 'u4')] + ([('aTan', p['Tn'], 'f4')] if 'Tn' in p else []):
            a = np.ascontiguousarray(a, dtype=t); d['attrs'][k] = [off, int(a.size), a.shape[1] if a.ndim > 1 else 1]; B.append(a.tobytes()); off += a.nbytes
        d['tris'] = len(p['F']); H.append(d)
    j = json.dumps(H).encode(); j += b' ' * (-len(j) % 4); open(path, 'wb').write(len(j).to_bytes(4, 'little') + j + b''.join(B)); print(path, round(off / 1e6, 1), 'MB', {h['name']: h['tris'] for h in H}, sum(h['tris'] for h in H))
_cache = {}
def fine(kind, *a):
    f = f'{T}mesh/_{kind}_{"_".join(map(str, a))}.npz'
    if os.path.exists(f): d = np.load(f, allow_pickle=True); return [d[k] for k in d.files]
    if kind == 'head':
        sx, cell, n = a; P, Q = head.build(sx, cell).polys(); k = head.soft(P, Q, sx, cell); x = np.abs(k.P[:, 0]); y, z = k.P[:, 1], k.P[:, 2]; w = np.where((z > -.045) & (y > -.125) & (y < .035) & (x < .062), 1.0, np.where((y > -.12), .35, .05)); r = lighter(k.P, k.Q, n)
    if kind == 'hand':
        ps, n = a; k, J = hand.build(ps, .9); X, F, N = lighter(k.P, k.Q, n); K = Skin(k.P, k.Q); K2 = type('o', (), {})(); K2.P = X; nail, red = hand.paint(K2, J); r = (X, F, N, nail, red)
    if kind == 'shoe':
        sx, n = a; k, _s, _k = shoe.build(sx); X, F, N = lighter(k.P, k.Q, n); y = X[:, 1]; r = (X, F, N)
    np.savez(f, *r); return list(r)
def bust(sx, TT, n=70000):
    X, F, N = fine('head', sx, .85, n); hs = 1.0 if sx == 'm' else .955; K = body.SEX[sx]; mmX = X * 1e3; c, ro, lip, beard = paint_head(mmX, sx, N); PR = X * hs + K['eye']; yy = mmX[:, 1] + np.maximum(0, mmX[:, 2] + 70); wh = sstep(-132, -78, yy); wc = 1 - sstep(-215, -155, mmX[:, 1]); wn = np.clip(1 - wh - wc, 0, 1)
    W = np.zeros((len(X), len(body.BONES))); W[:, 3] = wh; W[:, 2] = wn; W[:, 1] = np.clip(1 - wh - wn, 0, 1); P = body.skin(PR, W, TT); NN = np.zeros_like(N)
    for i in (1, 2, 3): NN += W[:, i:i + 1] * (N @ TT[body.BONES[i][0]][0].T)
    NN /= np.linalg.norm(NN, axis=1)[:, None]; ok = mmX[:, 1] > -262; keep = ok[F].all(1); hd = lambda p, r=TT['head']: ((np.asarray(p) * .001 * hs + K['eye']) - r[1]) @ r[0].T + r[2]
    ear = sstep(70, 76, np.abs(mmX[:, 0])) * (np.hypot(mmX[:, 1] + 5, mmX[:, 2] + 95) < 42)
    return dict(name='bust', kind='skin', P=P, N=NN, F=F[keep], C=np.c_[c, ro], U=np.stack([mmX[:, 0], mmX[:, 1], mmX[:, 2], ear], 1), mm=mmX, N0=N, beard=beard, lip=lip), hd
def eyes(sx, hd, TT, gaze=(0, 0)):
    out = []; Rh = TT['head'][0]
    for g in (1, -1):
        c = np.array(head.EYE[sx]) * [g, 1, 1]; u, v = np.meshgrid(np.linspace(0, math.pi * 2, 41), np.linspace(0, math.pi * .62, 26), indexing='ij'); r = head.RE - .15 + 1.05 * np.exp(-(v / .42) ** 4) * 0 ; X = np.stack([np.sin(v) * np.cos(u), np.sin(v) * np.sin(u), np.cos(v)], -1)
        cor = np.sqrt(np.maximum(0, 1 - (np.sin(v) * 12 / 6.6) ** 2)) ; bul = np.where(np.sin(v) * 12 < 5.9, .9 * (1 - (np.sin(v) * 12 / 5.9) ** 2), 0); X = X * (r + bul)[..., None]; q = R((0, 1, 0), gaze[0] + g * -1.0) @ R((1, 0, 0), gaze[1]); L = X.reshape(-1, 3); D = L / np.linalg.norm(L, axis=1)[:, None]; P = hd(L @ q.T + c); N = D @ q.T @ Rh.T
        m = 26; i, j = np.meshgrid(np.arange(40), np.arange(25), indexing='ij'); a = (i * m + j).ravel(); F = np.concatenate([np.stack([a, a + 1, a + m], 1), np.stack([a + 1, a + m + 1, a + m], 1)]); 
        out.append(dict(name='eye', kind='eye', P=P, N=N, F=F, C=np.tile([.8, .8, .8, .1], (len(P), 1)), U=np.c_[L, np.full(len(P), g)], eps=.0006, cast=False))
    return out
def hands(sx, TT, names):
    out = []; K = body.SEX[sx]; J = body.rest(sx)
    for n, g in (('L', 1), ('R', -1)):
        X, F, N, nail, red = fine('hand', names[n], 14000); F = F[(X[:, 1] > -.030)[F].all(1)]; X = X * np.stack([1 - .34 * sstep(.004, -.03, X[:, 1]), np.ones(len(X)), 1 - .34 * sstep(.004, -.03, X[:, 1])], 1); r, a, c = TT['hand' + n]; k = K['hand']
        # local x is the thumb's side, y the fingers, z the back: the thumb lies forward when the arm hangs and the back looks out
        hd = unit(np.array(K_['arms'][n][3]) * [g, 1, 1]); dor = np.array(K_['arms'][n][2]) * [g, 1, 1]; dor = unit(dor - hd * (dor @ hd)); th = np.cross(hd, dor) * (1 if n == 'L' else -1); M = np.stack([th, hd, dor], 1); flip = np.linalg.det(M) < 0
        P = X * k @ M.T + c; NN = N @ M.T; col = np.tile(SK[sx], (len(X), 1)); col *= 1 + red[:, None] * (np.array([1.06, .84, .80]) - 1); col *= (1 + .05 * fbm(X * 160, 3, 5))[:, None]; back = sstep(-.3, .4, N[:, 2])[:, None]; col *= 1 + (1 - back) * (np.array([1.12, 1.02, 1.0]) - 1); col = col * (1 - nail[:, None] * .5) + lin('#d9a995') * nail[:, None] * .5
        out.append(dict(name='hand' + n, kind='skin', P=P, N=NN, F=F[:, ::-1] if flip else F, C=np.c_[col, .60 - .22 * nail], U=np.c_[X * 1e3 + [500, 0, 0], np.zeros(len(X))], eps=.0008))
    return out
def shoes(sx, TT, col, sole, sock):
    out = []; J = body.rest(sx)
    for n, g in (('L', 1), ('R', -1)):
        X, F, N = fine('shoe', sx, 9000); r, a, c = TT['foot' + n]; X = X * [g, 1, 1]; N = N * [g, 1, 1]; b = a * [1, 0, 1]; P = (X + b - a) @ r.T + c; y = X[:, 1]; s = 1 - sstep(.0195, .0215, y); k = sstep(.0, .003, y - .080 - .35 * np.maximum(0, X[:, 2] + .02))
        C = np.tile(lin(col), (len(X), 1)) * (1 + .12 * fbm(X * 60, 3, 2))[:, None]; C = C * (1 - s[:, None]) + lin(sole) * s[:, None]; C = C * (1 - k[:, None]) + lin(sock) * k[:, None]; out.append(dict(name='shoe' + n, kind='leather', P=P, N=N @ r.T, F=F[:, ::-1] if g < 0 else F, C=np.c_[C, .42 + .4 * np.maximum(s, k)], U=np.c_[X, k], eps=.001))
    return out
def garment(name, file, kind, col, meta, base=None, refine=True):
    d = np.load(f'{T}mesh/{file}.npz', allow_pickle=True); X, F, uv, pid = d['X'].astype(float), d['F'], d['uv'], d['pid']; g = d['g']; N0 = normals(X, F); N = np.stack([np.bincount(g, N0[:, i], len(X)) for i in range(3)], 1)[g]; N /= np.maximum(np.linalg.norm(N, axis=1), 1e-9)[:, None]; ed = {}
    p = dict(name=name, kind=kind, P=X, N=N, F=F, C=np.c_[np.tile(lin(col), (len(X), 1)), np.full(len(X), .85)], U=np.c_[uv, pid, np.zeros(len(X))], eps=.003, meta=dict(meta, names=[str(q) for q in d['names']]), npz=d); return p
def smoothcloth(p, it=1, k=.35):
    F = p['F']; g = p['npz']['g']; E = np.concatenate([F[:, [0, 1]], F[:, [1, 2]], F[:, [2, 0]]]); u, inv = np.unique(g, return_inverse=True); E = inv[E]; E = np.unique(np.sort(E, 1), axis=0); E = E[E[:, 0] != E[:, 1]]; n = np.bincount(inv); X = np.stack([np.bincount(inv, p['P'][:, i]) for i in range(3)], 1) / n[:, None]; deg = np.maximum(np.bincount(E.ravel(), minlength=len(u)), 1)
    for _ in range(it): X = X + k * (np.stack([np.bincount(E[:, 0], X[E[:, 1], j], len(u)) + np.bincount(E[:, 1], X[E[:, 0], j], len(u)) for j in range(3)], 1) / deg[:, None] - X)
    p['P'] = X[inv]; N = normals(X, inv[F]); p['N'] = N[inv]
def neckloop(p):
    """corners of the neckline from the front's middle round by the person's left, the back and the right to the front again"""
    d = p['npz']; names = list(d['names']); uv, pid = d['uv'], d['pid']; F = d['F']; X = p['P']; E = np.concatenate([F[:, [0, 1]], F[:, [1, 2]], F[:, [2, 0]]]); s = np.sort(E, 1); u, i, c = np.unique(s, axis=0, return_index=True, return_counts=True); bd = np.unique(u[c == 1]); L = []
    for pn, sg, rev in (('front', 1, False), ('back', 1, True), ('back', -1, False), ('front', -1, True)):
        k = [i for i in bd if names[pid[i]] == pn and uv[i, 0] * sg >= -1e-6 and abs(uv[i, 0]) < NW + 1e-4 and uv[i, 1] > -.12 and uv[i, 1] <= 1e-5]; k = sorted(k, key=lambda i: abs(uv[i, 0]) + uv[i, 1] * .5); k = k[::-1] if rev else k; L += k
    return X[L]
def resample(L, n):
    s = np.r_[0, np.cumsum(np.linalg.norm(np.diff(L, axis=0), axis=1))]; k = np.r_[True, np.diff(s) > 1e-6]; t = np.linspace(0, s[-1], n); return np.stack([np.interp(t, s[k], L[k, i]) for i in range(3)], 1)
def collar(shirt, skinp, col, n=96):
    """stand and fall lofted along the neckline, the points at the front, lying on the shirt"""
    L = resample(neckloop(shirt), n)
    for _ in range(4): L[1:-1] = L[1:-1] * .5 + (L[2:] + L[:-2]) * .25
    c = L[[n // 4, 3 * n // 4]].mean(0); s = np.linspace(-1, 1, n); front = np.abs(s) ** 3; o = L - c; o[:, 1] = 0; o /= np.linalg.norm(o, axis=1)[:, None]; tan = np.gradient(L, axis=0); tan /= np.linalg.norm(tan, axis=1)[:, None]; fw = tan * np.sign(s)[:, None]
    up = np.array([0, 1., 0]); stand = .030 - .004 * front; fall = .040 + .024 * front ** 1.5; prof = []; e = .0011; tip = sstep(.80, 1.0, np.abs(s))
    ring = lambda h, out, fwd=0: L + up * h[:, None] + o * out[:, None] + fw * (fwd if np.ndim(fwd) else np.full(n, fwd))[:, None]; Z = np.zeros(n)
    sh = BVHTree.FromPolygons(shirt['P'].tolist(), shirt['F'].tolist()); lean = -.004 + .006 * front
    prof += [ring(Z - .004, Z + .002), ring(stand * .5, lean * .5), ring(stand * .93, lean), ring(stand * 1.06, lean + .0028), ring(stand * .98, lean + .0062)]
    m = 7
    for i in range(1, m + 1): t = i / m; prof.append(ring(stand - fall * t * (.98 - .10 * front), lean + .0065 + .012 * t + .010 * t * front, -.014 * t * tip - .006 * tip))
    A = np.stack(prof)
    for i in range(5, len(A)):
        for j in range(n):
            q = sh.find_nearest(A[i, j]); nn = np.array(q[1]); ref = A[i, j] - np.array(q[0]); nn = nn if nn @ o[j] + nn[1] * .5 > 0 else -nn; d = ref @ nn; w = .0045
            if d < w: A[i, j] += nn * (w - d)
        A[i, 1:-1] = A[i, 1:-1] * .5 + (A[i, 2:] + A[i, :-2]) * .25
    under = A[::-1] .copy(); no = np.cross(np.gradient(A, axis=0), np.gradient(A, axis=1)); no /= np.maximum(np.linalg.norm(no, axis=2), 1e-9)[..., None]; sg = 1 if (no[8] * o).sum() > 0 else -1; no *= sg; G = np.concatenate([A + no * e, (A - no * e)[::-1]]); G = np.concatenate([G, G[:1]]); r, k = G.shape[:2]; V = G.reshape(-1, 3); i, j = np.meshgrid(np.arange(r - 1), np.arange(k - 1), indexing='ij'); a = (i * k + j).ravel(); F = np.concatenate([np.stack([a, a + 1, a + k], 1), np.stack([a + 1, a + k + 1, a + k], 1)])
    if sg > 0: F = F[:, ::-1]
    N = normals(V, F)
    if (N[8 * k:9 * k] * o).sum() < 0: F = F[:, ::-1]; N = -N
    u = np.tile(np.linspace(-.2, .2, k), r); v = np.repeat(np.r_[np.arange(len(A)), np.arange(len(A))[::-1], 0] * .008, k); return dict(name='collar', kind='cloth', P=V, N=N, F=F, C=np.c_[np.tile(lin(col), (len(V), 1)), np.full(len(V), .85)], U=np.c_[u, v, np.full(len(V), 9.), np.zeros(len(V))], eps=.002, meta=dict(shirt['meta'], names=['collar'], hem=False))
def buttons(shirt, col, vs, u0=0., r=.0055):
    d = shirt['npz']; k = np.nonzero(d['pid'] == list(d['names']).index('front'))[0]; uv = d['uv'][k]; P, F, N, o = [], [], [], 0; m = 14
    for v in vs:
        i = k[np.argsort(np.hypot(uv[:, 0] - u0, uv[:, 1] - v))[:4]]; c = shirt['P'][i].mean(0); n = unit(shirt['N'][i].mean(0)); a = unit(np.cross(n, [0, 1., 0])); b = np.cross(n, a); rings = [(1, .0), (1, .0016), (.86, .0024), (.66, .0018), (0, .0017)]; V = []
        for q, h in rings: V += [c + n * (h + .0008) + (a * math.cos(t) + b * math.sin(t)) * r * q for t in np.linspace(0, 2 * math.pi, m, endpoint=False)]
        V = np.array(V); f = [];
        for i2 in range(len(rings) - 1):
            for j in range(m): x, y = i2 * m + j, i2 * m + (j + 1) % m; f += [(x, x + m, y), (y, x + m, y + m)]
        f = np.array(f); nn = normals(V, f); f, nn = (f, nn) if (nn[2 * m:3 * m] @ n).sum() > 0 else (f[:, ::-1], -nn); P.append(V); F.append(f + o); N.append(nn); o += len(V)
    P = np.concatenate(P); return dict(name='buttons', kind='leather', P=P, N=np.concatenate(N), F=np.concatenate(F), C=np.c_[np.tile(lin(col), (len(P), 1)), np.full(len(P), .35)], U=np.zeros((len(P), 4)), eps=.001)
NW = .066; K_ = None

def under(inner, outer, over=.035):
    """what the outer garment hides of the inner one is left out; just above the outer hem the inner is drawn in behind it"""
    P, F = outer['P'], outer['F']; c = np.array([P[:, 0].mean(), 0, P[:, 2].mean()]); az = lambda X: np.arctan2(X[:, 0] - c[0], X[:, 2] - c[2]); nb = 72; low = np.full(nb, 9.0); sl = [i for i, n in enumerate(outer['meta']['names']) if n.startswith('slv')]; k = ~np.isin(outer['U'][:, 2].astype(int), sl); b = ((az(P[k]) + np.pi) / (2 * np.pi) * nb).astype(int) % nb; np.minimum.at(low, b, P[k, 1]); low = np.maximum(np.maximum(low, np.roll(low, 1)), np.roll(low, -1))
    Q = inner['P']; h = np.interp(az(Q), (np.arange(nb) + .5) / nb * 2 * np.pi - np.pi, low, period=2 * np.pi); inner['F'] = inner['F'][(Q[:, 1] < h + over)[inner['F']].any(1)]; bv = BVHTree.FromPolygons(P.tolist(), F.tolist())
    for i in np.nonzero((Q[:, 1] > h - .004) & (Q[:, 1] < h + over + .03))[0]:
        q, n, _, d = bv.find_nearest(Q[i]); n = np.array(n); s = (Q[i] - np.array(q)) @ n
        if s > -.005 and d < .08: Q[i] -= n * (s + .005)
