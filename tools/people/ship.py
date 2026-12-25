# One figure, light enough to ship: the sculpted head and hands, shoes and draped clothes of one posture put together, thinned with the fine normals kept, every corner told what it is (slot of colour, place on
# the pattern or on the face, which limb it goes with), the light round it baked; written small. blender -b --python ship.py -- <posture> <close|near> <out>
import sys, os, json, gzip, math; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np, bpy, body, head, look, assemble as A; from assemble import *; from mathutils.kdtree import KDTree
a = sys.argv[sys.argv.index('--') + 1:]; ps, lv, out = a[:3]; sx = ps[0]; close = lv == 'close'; look.reset(); A.K_ = body.POSE[ps]; TT = body.pose(sx, A.K_)
B = dict(head=9000, hand=1500, shoe=900, shirt=8600, manteau=9000, trousers=4200, scarf=4600, chador=9500) if close else dict(head=2600, hand=420, shoe=300, shirt=2700, manteau=2700, trousers=1500, scarf=1500, chador=3200)
if ps == 'f_chador': B['trousers'] = 600 if close else 200
SKINK = dict(hand=0, head=11, eye=10); KIND = dict(skin=0, head=1, eye=2, cloth=3, leather=4)
GID = dict(shirt=1, manteau=2, trousers=3, scarf=4, chador=5, collar=6)
# ---- thinning
def thin(P, F, N, n, w=None):
    """fewer triangles by collapse, the fine normals carried over; w: 0..1, where to keep more"""
    if n >= len(F): return P, F, N
    o = look.mesh('d', P, F); m = o.modifiers.new('d', 'DECIMATE'); m.ratio = n / len(F)
    if w is not None: g = o.vertex_groups.new(name='w'); wq = np.round(w * 20) / 20; [g.add(np.nonzero(wq == q)[0].tolist(), float(q), 'REPLACE') for q in np.unique(wq)]; m.vertex_group = 'w'; m.invert_vertex_group = True; m.vertex_group_factor = .35
    e = o.evaluated_get(bpy.context.evaluated_depsgraph_get()).data; e.calc_loop_triangles(); X = np.empty(len(e.vertices) * 3, np.float32); e.vertices.foreach_get('co', X); I = np.empty(len(e.loop_triangles) * 3, np.int32); e.loop_triangles.foreach_get('vertices', I); X = X.reshape(-1, 3).astype(float); I = I.reshape(-1, 3); bpy.data.objects.remove(o)
    b = BVHTree.FromPolygons(P.tolist(), F.tolist()); M = np.empty_like(X); fid = np.empty(len(X), int)
    for i, x in enumerate(X): q = b.find_nearest(x); f = F[q[2]]; M[i] = bary(P[f], np.array(q[0])) @ N[f]; fid[i] = q[2]
    return X, I, M / np.maximum(np.linalg.norm(M, axis=1), 1e-9)[:, None]
def bary(T, p):
    v0, v1, v2 = T[1] - T[0], T[2] - T[0], p - T[0]; d00, d01, d11, d20, d21 = v0 @ v0, v0 @ v1, v1 @ v1, v2 @ v0, v2 @ v1; q = d00 * d11 - d01 * d01
    if abs(q) < 1e-18: return np.array([1., 0, 0])
    v, w = (d11 * d20 - d01 * d21) / q, (d00 * d21 - d01 * d20) / q; return np.array([1 - v - w, v, w])
def cloth_(p, n, w=None):
    """a sewn garment: welded, thinned, then every corner gets its place on the pattern of the panel its triangle lies on"""
    g = p['npz']['g']; _u, first, inv = np.unique(g, return_index=True, return_inverse=True); P = p['P'][first]; N = p['N'][first]; F0 = inv[p['F']]; ok = (F0[:, 0] != F0[:, 1]) & (F0[:, 1] != F0[:, 2]) & (F0[:, 0] != F0[:, 2]); F0 = F0[ok]; Fo = p['F'][ok]; uv = p['U'][:, :2]; pid = p['U'][:, 2].astype(int)
    use = np.unique(F0); re = np.full(len(P), -1); re[use] = np.arange(len(use)); X, I, M = thin(P[use], re[F0], N[use], n, None if w is None else w(P[use])); T = P[F0]; pf = pid[Fo[:, 0]]; trees = {}
    for k in np.unique(pf): j = np.nonzero(pf == k)[0]; trees[k] = (j, BVHTree.FromPolygons(P.tolist(), F0[j].tolist()))
    al = BVHTree.FromPolygons(P.tolist(), F0.tolist()); V, key, G = [], {}, np.empty_like(I); U = []; src = []
    for t, f in enumerate(I):
        c0 = X[f].mean(0); nt = M[f].sum(0); nt = nt / (np.linalg.norm(nt) + 1e-9); best = None       # the piece it lies on; where a sleeve touches the body the side it faces tells them apart
        for k_, (j_, b_) in trees.items():
            q_ = b_.find_nearest(c0, .03)
            if q_[0] is None: continue
            f_ = P[F0[j_[q_[2]]]]; n_ = np.cross(f_[1] - f_[0], f_[2] - f_[0]); c_ = q_[3] + (.02 if n_ @ nt < 0 else 0)
            if best is None or c_ < best[0]: best = (c_, k_)
        k = best[1] if best else pf[al.find_nearest(c0)[2]]; j, b = trees[k]
        for c in range(3):
            i = f[c]
            if (i, k) not in key: q = b.find_nearest(X[i]); m = j[q[2]]; w_ = bary(P[F0[m]], np.array(q[0])); key[i, k] = len(src); src.append(i); U.append([*(w_ @ uv[Fo[m]]), k, 0])
            G[t, c] = key[i, k]
    src = np.array(src); return dict(p, P=X[src], N=M[src], F=G, U=np.array(U), g=src, C=p['C'][:1].repeat(len(src), 0))
# ---- which limb a corner goes with
bv_, bp, bq = body.build(sx); BW = body.weights(sx, bp, bq); BP = body.skin(bp, BW, TT); kt = KDTree(len(BP)); [kt.insert(q, i) for i, q in enumerate(BP)]; kt.balance(); names = [b[0] for b in body.BONES]
hip = np.mean([TT['thL'][2][1], TT['thR'][2][1]])
def swing(P, kind):
    S = np.zeros((len(P), 4))
    if kind == 'cloth5': k = np.clip((hip - P[:, 1]) / hip, 0, 1); S[:, 1] = np.clip(P[:, 0] / .09, -1, 1); S[:, 2] = k; S[:, 0] = 3 * (k > 0); return S
    W = np.array([np.mean([BW[j] for _, j, _ in kt.find_n(x, 5)], 0) for x in P]); g = lambda *n: sum(W[:, names.index(x)] for x in n)
    legs = [(g('th' + s, 'shin' + s, 'foot' + s), g('shin' + s, 'foot' + s), g('foot' + s)) for s in 'LR']; arms = [(g('ua' + s, 'fa' + s, 'hand' + s), g('fa' + s, 'hand' + s)) for s in 'LR']; L = legs[0][0] - legs[1][0]; R_ = arms[0][0] - arms[1][0]; leg = np.abs(L) >= np.abs(R_)
    if 'arm' in kind: leg[:] = False
    if 'leg' in kind: leg[:] = True
    S[:, 0] = np.where(leg, 1, 2); S[:, 1] = np.where(leg, L, R_); S[:, 2] = np.where(leg, np.where(L > 0, legs[0][1], legs[1][1]), np.where(R_ > 0, arms[0][1], arms[1][1])); S[:, 3] = np.where(leg, np.where(L > 0, legs[0][2], legs[1][2]), 0); S[np.abs(S[:, 1]) < .02] = 0; return S
def sleeves(P, pid):
    """arms of a shirt or coat: the sleeves turn whole (shoulder, then elbow, by height), the body only close to its armholes"""
    S = np.zeros((len(P), 4)); sl = np.isin(pid, [2, 3]); kt = KDTree(int(sl.sum())); [kt.insert(q, i) for i, q in enumerate(P[sl])]; kt.balance()
    for g, c in ((1, 'L'), (-1, 'R')):
        m = P[:, 0] * g > 0; w = A.sstep(-.03, .13, TT['ua' + c][2][1] - P[:, 1]); d = np.array([0. if f else kt.find(q)[2] for q, f in zip(P, sl)]); w = np.where(sl, w, w * (1 - A.sstep(0, .055, d)) * A.sstep(-.22, -.14, P[:, 1] - TT['ua' + c][2][1])); S[m, 0] = 2; S[m, 1] = g * w[m]; S[m, 2] = np.where(sl, A.sstep(-.045, .045, TT['fa' + c][2][1] - P[:, 1]), 0)[m]
    S[np.abs(S[:, 1]) < .01] = 0; return S
free = 'clasp' not in ps and 'chador' not in ps        # arms that may swing
def seat(p, slot, kind, gid=0, sw=None, C=None):
    n = len(p['P']); p['slot'] = np.full(n, slot, float) if np.ndim(slot) == 0 else slot; p['k'] = KIND[kind]; p['S'] = np.zeros((n, 4)) if sw is None else sw; p['col'] = np.ones((n, 3)) if C is None else C; p['U'] = np.c_[p['U'][:, :3], np.full(n, gid)] if gid else p['U']; return p
parts = []
# ---- head: hair as a body of its own height over the skull
if True:
    X, F, N = fine('head', sx, .85, 70000); m = X * 1e3; x, y, z = m.T; ax = np.abs(x)
    ln = np.interp(z, [-190, -165, -122, -110, -101, -84, -78, -62, -57, -45, -25, 0], [-62, -58, -42, -22, 24, 22, -12, -12, 24, 47, 60, 61] if sx == 'm' else [-90, -80, -60, -30, 22, 20, -6, -6, 22, 44, 56, 57]); sc = sstep(-3.5, 5, y - ln - 2.5 * fbm(m / 7, 2, 3)) * (z < 8) * (1 - (np.hypot((y + 5) / 33, (z + 92) / 20) < 1) * (ax > 64))
    top = sstep(38, 72, y); lift = np.where(sx == 'm', top * (6.5 + 8 * sstep(-90, -10, z)) * (1 + .5 * fbm(m / 13, 2, 12)) + (1 - top) * (2.4 + 3.5 * sstep(20, 60, y)), 3.6 - 2.6 * np.exp(-(x / 2.2) ** 2) * sstep(30, 60, y)) * sstep(.15, 1, sc)
    P = X + N * (lift * .001)[:, None]; n0 = normals(P, F); k = sstep(.2, .6, sc)[:, None]; N = N * (1 - k) + n0 * k; N /= np.linalg.norm(N, axis=1)[:, None]
    w = np.where((z > -45) & (y > -118) & (y < 34) & (ax < 60), .75, np.where((y > -120) & (z > -80), .3, .08)); w = np.maximum(w, np.maximum((np.hypot(ax - 31, y) < 19) & (z > -30), (np.hypot(ax - 0, (y + 40) * .6) < 24) & (z > 0)) * 1.0); w = np.maximum(w, .6 * (np.hypot(y + 5, z + 95) < 36) * (ax > 62))
    keep = (y > -262)[F].all(1); X2, F2, N2 = thin(P, F[keep], N, B['head'], w * .5)
    kd = KDTree(len(X)); [kd.insert(q, i) for i, q in enumerate(P)]; kd.balance(); src = np.array([kd.find(q)[1] for q in X2]); mm = m[src]; PM = X2 * 1e3
    K = body.SEX[sx]; hs = 1.0 if sx == 'm' else .955; PR = X2 * hs + K['eye']; yy = PM[:, 1] + np.maximum(0, PM[:, 2] + 70); wh = sstep(-132, -78, yy); wc = 1 - sstep(-215, -155, PM[:, 1]); wn = np.clip(1 - wh - wc, 0, 1); W = np.zeros((len(PR), len(body.BONES))); W[:, 3] = wh; W[:, 2] = wn; W[:, 1] = np.clip(1 - wh - wn, 0, 1); PP = body.skin(PR, W, TT); NN = np.zeros_like(N2)
    for i in (1, 2, 3): NN += W[:, i:i + 1] * (N2 @ TT[body.BONES[i][0]][0].T)
    NN /= np.linalg.norm(NN, axis=1)[:, None]; hd = lambda p, r=TT['head']: ((np.asarray(p) * .001 * hs + K['eye']) - r[1]) @ r[0].T + r[2]; q = 1; l_ = lift[src]; ear = sstep(70, 76, np.abs(PM[:, 0])) * (np.hypot(PM[:, 1] + 5, PM[:, 2] + 95) < 42)
    h = dict(name='bust', kind='skin', P=PP, N=NN, F=F2, C=np.zeros((len(PP), 4)), U=np.c_[mm, ear * 100]); S = np.zeros((len(PP), 4)); S[:, 0] = 4; S[:, 1] = np.minimum(l_ / 24, 1.05); S[:, 2] = sc[src]; parts.append(seat(h, 11, 'head', sw=S))
    ey = A.eyes(sx, hd, TT, (4, 1) if ps == 'm_clasp' else (0, 1))
    for e in ey:       # thinner: only what the lids leave open
        m_, n_ = 26, 41; st = (2, 2) if close else (4, 4); u = np.arange(0, 41, st[0]); v = np.r_[np.arange(0, 17, st[1]), 25] if close else np.array([0, 8, 16, 25]); ix = (u[:, None] * m_ + v[None]); G = []
        for i in range(len(u) - 1):
            for j in range(len(v) - 1): p0, p1, p2, p3 = i * len(v) + j, i * len(v) + j + 1, (i + 1) * len(v) + j, (i + 1) * len(v) + j + 1; G += [(p0, p1, p2), (p1, p3, p2)]
        ix = ix.ravel(); e.update(P=e['P'][ix], N=e['N'][ix], C=e['C'][ix], U=np.c_[e['U'][ix, :3], e['U'][ix, 3] * 100], F=np.array(G)); parts.append(seat(e, 10, 'eye'))
# ---- hands, shoes
HP = dict(m_hang='relaxed relaxed', f_hang='relaxed relaxed', m_walk='relaxed relaxed', f_walk='relaxed relaxed', m_clasp='under clasp', f_clasp='under clasp', f_chador='under fist')[ps].split()
for p in A.hands(sx, TT, dict(L=HP[0], R=HP[1])):
    P0, F0, N0 = p['P'], p['F'], p['N']; C0 = p['C'][:, :3] / SK[sx]; use = np.unique(F0); re = np.full(len(P0), -1); re[use] = np.arange(len(use)); X, I, M = thin(P0[use], re[F0], N0[use], B['hand']); k2 = KDTree(len(use)); [k2.insert(P0[j], i) for i, j in enumerate(use)]; k2.balance(); s = use[[k2.find(q)[1] for q in X]]
    p.update(P=X, F=I, N=M, U=p['U'][s], C=p['C'][s]); g = 1 if p['name'][-1] == 'L' else -1; S = np.zeros((len(X), 4))
    if free: S[:, 0] = 2; S[:, 1] = g; S[:, 2] = 1
    p['U'][:, 0] -= 500; p['U'][:, 3] = 0; parts.append(seat(p, 0, 'skin', sw=S, C=C0[s]))
for p in A.shoes(sx, TT, '#808080', '#000000', '#ffffff'):
    s0 = p['C'][:, 0] / lin('#808080')[0]; k_ = p['U'][:, 3]; P0 = p['P']; X, I, M = thin(P0, p['F'], p['N'], B['shoe']); k2 = KDTree(len(P0)); [k2.insert(q, i) for i, q in enumerate(P0)]; k2.balance(); s = np.array([k2.find(q)[1] for q in X]); n = len(X); g = 1 if p['name'][-1] == 'L' else -1; so = np.clip(1 - s0[s], 0, 1) * (k_[s] < .5)
    ro = p['C'][s, 3]; sole = (ro > .7) & (k_[s] < .5); C = np.where(sole[:, None], .32, np.where(k_[s][:, None] > .5, .55, 1.0)) * np.ones((1, 3)); S = np.zeros((n, 4)); S[:, 0] = 1; S[:, 1] = g; S[:, 2] = 1; S[:, 3] = 1 - A.sstep(.075, .115, X[:, 1]); t_ = X[:, 1] > .10; ax_ = X[t_][:, [0, 2]].mean(0); q_ = .5 * A.sstep(.07, .105, X[:, 1])[:, None]; X[:, [0, 2]] = X[:, [0, 2]] * (1 - q_) + ax_ * q_; p.update(P=X, F=I, N=M, U=np.c_[p['U'][s, :3] * 1e3, np.where(sole, 100, 0)], C=p['C'][s]); parts.append(seat(p, 4, 'leather', sw=S, C=C))
# ---- clothes
def g_(nm, f, m): p = A.garment(nm, f, 'cloth', '#ffffff', m); A.smoothcloth(p, 1 if nm not in ('scarf', 'chador') else 2, .3); return p
T_ = lambda n: g_('trousers', f'{ps}_{n}', dict(trousers=1))
rim = lambda P: .25 + 0 * P[:, 0]
if sx == 'm':
    s, t = g_('shirt', ps + '_shirt', dict(shirt=1)), T_('trousers'); A.under(t, s, .11); col, bt = A.collar(s, dict(), '#ffffff', 64 if close else 28), A.buttons(s, '#ffffff', [-.105 - .088 * i for i in range(7)])
    s2 = cloth_(s, B['shirt']); parts.append(seat(s2, 2, 'cloth', 1, sleeves(s2['P'], s2['U'][:, 2]) if free else np.zeros((len(s2['P']), 4))))
    k = s2['S'][:, 1] == 0; c5 = swing(s2['P'], 'cloth5'); sl = np.isin(s2['U'][:, 2], [2, 3]); q = (~sl) & (c5[:, 0] > 0); s2['S'][q] = c5[q]
    col['U'][:, 2] = 0; parts.append(seat(col, 2, 'cloth', 6)); 
    if close: parts.append(seat(bt, 7, 'leather', C=np.tile(lin('#d9d5cb'), (len(bt['P']), 1))))
else:
    t = T_('trousersf'); m_ = g_('manteau', ('f_clasp' if ps == 'f_chador' else ps) + '_manteau', dict(manteau=1)); A.under(t, m_, .12 if ps != 'f_chador' else .0); 
    if ps == 'f_chador': t['F'] = t['F'][(t['P'][:, 1] < .30)[t['F']].any(1)]
    if ps != 'f_chador':
        s2 = cloth_(m_, B['manteau']); sl = np.isin(s2['U'][:, 2], [2, 3]); S = sleeves(s2['P'], s2['U'][:, 2]) if free else np.zeros((len(s2['P']), 4)); c5 = swing(s2['P'], 'cloth5'); q = (~sl) & (c5[:, 0] > 0); S[q] = c5[q]; parts.append(seat(s2, 2, 'cloth', 2, S)); bt = A.buttons(m_, '#ffffff', [-.16 - .105 * i for i in range(6)], r=.009)
        if close: parts.append(seat(bt, 2, 'leather', C=np.full((len(bt['P']), 3), .35), sw=swing(bt['P'], 'cloth5')))
        sf = cloth_(g_('scarf', ps + '_scarf', dict(scarf=1)), B['scarf']); parts.append(seat(sf, 5, 'cloth', 4))
    else: ch = cloth_(g_('chador', ps + '_chador', dict(chador=1)), B['chador']); parts.append(seat(ch, 2, 'cloth', 5, swing(ch['P'], 'cloth5')))
if ps != 'f_chador': t['F'] = t['F'][(t['P'][:, 1] < (.70 if sx == 'f' else .90))[t['F']].any(1)]        # what shirt or coat hides, and a step would push through it
t2 = cloth_(t, B['trousers']); S = swing(t2['P'], 'leg'); S[:, 3] = 0; parts.append(seat(t2, 3, 'cloth', 3, S))      # (the hem hangs from the shin, the foot turns under it)
for p in parts:
    if 'g' in p: p['npz'] = dict(g=p['g'])
    else: p.pop('npz', None)
    p.setdefault('eps', .002)
_l = A.sstep; A.light(parts, n=144 if close else 96)
if 'walk' in ps:       # arms that swing do not lie on the body all the time: most of their shade there is taken off
    two_ = []
    for p in parts:
        c = dict(p)
        if p['name'][:4] == 'hand': c['cast'] = False; c['root'] = 1
        elif p['name'] in ('shirt', 'manteau'): c['F'] = p['F'][~np.isin(p['U'][:, 2], [2, 3])[p['F']].all(1)]
        elif p['name'][:4] != 'trou': c['root'] = 1
        two_.append(c)
    A.light(two_, n=144 if close else 96)
    for p, c in zip(parts, two_):
        if 'root' in c: continue
        w = np.where(np.isin(p['U'][:, 2], [2, 3]) & (p['name'] in ('shirt', 'manteau')), 0, .75); p['ao'] = p['ao'] * (1 - w) + c['ao'] * w; p['sh'] = p['sh'] * (1 - w[:, None]) + c['sh'] * w[:, None]
# what nobody can see is left out
for p in parts:
    if p['name'][:4] in ('bust', 'hand', 'shoe', 'trou'): v = p['ao'] > .012; p['F'] = p['F'][v[p['F']].any(1)]
# ---- one mesh, in an order that packs well
def order(F, n):
    adj = [[] for _ in range(n)]; [adj[v].append(t) for t, f in enumerate(F) for v in f]; done = np.zeros(len(F), bool); O = []; st = []
    for s in np.argsort(F.min(1)):
        if done[s]: continue
        st = [s]
        while st:
            t = st.pop()
            if done[t]: continue
            done[t] = True; O.append(t); nb = {}
            for v in F[t]:
                for q in adj[v]:
                    if not done[q]: nb[q] = nb.get(q, 0) + 1
            st += sorted(nb, key=lambda q: nb[q])
    return F[O]
V, I, o = [], [], 0; seen = []
for p in parts:
    F = order(p['F'], len(p['P'])); u, first = np.unique(F.ravel(), return_index=True); od = u[np.argsort(first)]; re = np.full(len(p['P']), -1); re[od] = np.arange(len(od)); n = len(od); sl = p['slot'][od]
    pat = p['U'][od].astype(float); K_ = p['k']; cloth = K_ == 3
    pat = np.c_[pat[:, :2] * 1e4, pat[:, 2] , pat[:, 3]] if cloth else np.c_[pat[:, :3] * 100, pat[:, 3]]
    if K_ == 4 and p['name'] == 'buttons': pat[:] = 0
    Vp = np.c_[(p['P'][od] - [0, .9, 0]) * 8000, p['N'][od] * 127, np.full(n, K_ * 16) + sl, np.clip(p['col'][od] ** (1 / 2.2) * 160, 0, 255), p['S'][od, :1], p['S'][od, 1:] * 120, pat, np.clip(p['ao'][od], 0, 1) * 124, np.clip(p['sh'][od] / 1.6, -1, 1) * 124]; V.append(Vp); I.append(re[F] + o); o += n; seen.append((p['name'], len(F), n))
V = np.round(np.concatenate(V)).astype(int); I = np.concatenate(I).ravel(); n = len(V); q3 = lambda c: np.round(c / 3).astype(int); V[:, 18:28] = q3(V[:, 18:28])
def zz(x): return np.where(x >= 0, 2 * x, -2 * x - 1)
hi = -1; code = []; mx = np.maximum.accumulate(np.r_[-1, I])[:-1] + 1; code = zz(mx - I); D = np.diff(np.r_[np.zeros((1, V.shape[1]), int), V], axis=0); buf = b''
c16 = lambda x: (x & 255).astype(np.uint8).tobytes() + (x >> 8 & 255).astype(np.uint8).tobytes()
buf += c16(code)
for i in range(28): d = D[:, i]; w16 = i < 3 or 14 <= i < 18; buf += c16(zz(((d + 32768) & 65535) - 32768)) if w16 else (zz(((d + 128) & 255) - 128) & 255).astype(np.uint8).tobytes()
Rh, a_, c_ = TT['head']; J = body.rest(sx); at_ = Rh @ (K['eye'] - a_) + c_; meta = dict(head=[round(float(v), 5) for v in Rh.T.ravel()], at=[round(float(v), 5) for v in at_], hs=hs, yaw=round(float(math.atan2(Rh[0, 2], Rh[2, 2])), 3), limb=[round(float(v), 4) for v in (hip, (TT['shinL'][2][1] + TT['shinR'][2][1]) / 2, TT['uaL'][2][1], TT['uaL'][2][2], TT['faL'][2][1], TT['faL'][2][2])]); jm = json.dumps(meta).encode()
H = np.array([n, len(I), len(jm)], np.uint32).tobytes() + jm; z = gzip.compress(H + buf, 9, mtime=0); open(out, 'wb').write(z); print('SHIP', ps, lv, 'corners', n, 'triangles', len(I) // 3, 'bytes', len(z), seen); assert n < 65536
