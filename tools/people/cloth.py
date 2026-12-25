# Clothes cut as flat patterns, set round the body, sewn and draped by Blender's cloth simulation. Metres. Every panel keeps its own corners; its pattern coordinates become the texture coordinates.
import bpy, numpy as np, math, os, time
from mathutils.geometry import delaunay_2d_cdt
from mathutils import Vector
import look, body
from sdfkit import spline, sstep
def bez(p0, p1, p2, p3, n=40): t = np.linspace(0, 1, n)[:, None]; return (1 - t) ** 3 * np.array(p0) + 3 * (1 - t) ** 2 * t * np.array(p1) + 3 * (1 - t) * t * t * np.array(p2) + t ** 3 * np.array(p3)
line = lambda a, b, n=30: np.linspace(np.array(a, float), np.array(b, float), n)
length = lambda c: np.linalg.norm(np.diff(c, axis=0), axis=1).sum()
def even(c, n):  # n+1 points evenly along
    s = np.r_[0, np.cumsum(np.linalg.norm(np.diff(c, axis=0), axis=1))]; t = np.linspace(0, s[-1], n + 1); return np.stack([np.interp(t, s, c[:, i]) for i in range(2)], 1)
def inside(P, poly):
    x, y = P.T; r = np.zeros(len(P), bool); a = poly; b = np.roll(poly, -1, 0)
    for (x0, y0), (x1, y1) in zip(a, b):
        k = (y0 > y) != (y1 > y); 
        if y1 != y0: r ^= k & (x < (x1 - x0) * (y - y0) / (y1 - y0) + x0)
    return r
class Garment:
    def __init__(s, h): s.h = h; s.pan = {}; s.sew = []; s.cnt = {}
    def panel(s, name, segs, place):
        """segs: [(segment name, curve)] going round; place(uv) -> xyz"""
        s.pan[name] = dict(segs=segs, place=place)
    def seam(s, a, b, flip=True): s.sew.append((a, b, flip))   # a = 'panel.segment'
    def mesh(s):
        L = {f'{p}.{n}': length(c) for p, d in s.pan.items() for n, c in d['segs']}; N = {k: max(2, int(round(v / s.h))) for k, v in L.items()}
        for _ in range(4):
            for a, b, _f in s.sew: N[a] = N[b] = max(N[a], N[b])
        s.L = L; V2, X, F, S, pid = [], [], [], {}, []; off = 0; R = np.random.default_rng(3)
        for i, (p, d) in enumerate(s.pan.items()):
            B = []; k = 0
            for n, c in d['segs']: e = even(c, N[f'{p}.{n}']); S[f'{p}.{n}'] = off + np.arange(k, k + len(e)); B.append(e[:-1]); k += len(e) - 1
            B = np.concatenate(B); m = len(B)
            for n, _c in d['segs']: q = S[f'{p}.{n}']; q[q == off + m] = off
            lo, hi = B.min(0), B.max(0); h = s.h; gx, gy = np.meshgrid(np.arange(lo[0], hi[0], h), np.arange(lo[1], hi[1], h * .866)); gx = gx + (np.arange(gx.shape[0]) % 2)[:, None] * h / 2
            G = np.stack([gx.ravel(), gy.ravel()], 1) + R.normal(0, h * .06, (gx.size, 2)); G = G[inside(G, B)]; dmin = np.min(np.linalg.norm(G[:, None] - B[None], axis=2), 1) if len(G) else []; G = G[dmin > h * .62]
            P = np.concatenate([B, G]); r = delaunay_2d_cdt([Vector(q) for q in P], [(j, (j + 1) % m) for j in range(m)], [], 1, 1e-6); assert len(r[0]) == len(P), (p, len(r[0]), len(P))
            T = np.array(r[2]); a, b, c = P[T[:, 0]], P[T[:, 1]], P[T[:, 2]]; ar = np.cross(b - a, c - a); T = np.where((ar < 0)[:, None], T[:, ::-1], T); T = T[np.abs(ar) > 1e-9]
            x = d['place'](P); n = np.cross(x[T[:, 1]] - x[T[:, 0]], x[T[:, 2]] - x[T[:, 0]]); d['T'] = (off, len(P)); V2.append(P); X.append(x); F.append(T + off); pid += [i] * len(P); off += len(P)
        s.S = S; s.uv = np.concatenate(V2); s.X = np.concatenate(X); s.F = np.concatenate(F); s.pid = np.array(pid); s.pairs = np.concatenate([np.stack([S[a], S[b][::-1] if f else S[b]], 1) for a, b, f in s.sew]) if s.sew else np.zeros((0, 2), int)
        s.pairs = np.unique(s.pairs[s.pairs[:, 0] != s.pairs[:, 1]], axis=0); s.names = list(s.pan); return s
    def groups(s):  # corners sewn together, as one label
        par = np.arange(len(s.X))
        def f(i):
            while par[i] != i: par[i] = par[par[i]]; i = par[i]
            return i
        for a, b in s.pairs: par[f(a)] = f(b)
        return np.array([f(i) for i in range(len(par))])
def pushout(X, vol, d=.010, it=30):
    """out of the body along its distance field"""
    f = vol.f; g = np.gradient(f, vol.cell); X = X.copy()
    def samp(F, P):
        q = np.clip((P - vol.lo) / vol.cell, 0, np.array(f.shape) - 1.001); i = q.astype(int); t = q - i; o = 0
        for a in (0, 1):
            for b in (0, 1):
                for c in (0, 1): o = o + F[i[:, 0] + a, i[:, 1] + b, i[:, 2] + c] * (t[:, 0] if a else 1 - t[:, 0]) * (t[:, 1] if b else 1 - t[:, 1]) * (t[:, 2] if c else 1 - t[:, 2])
        return o
    for _ in range(it):
        v = samp(f, X); k = v < d
        if not k.any(): break
        n = np.stack([samp(g[j], X[k]) for j in range(3)], 1); n /= np.maximum(np.linalg.norm(n, axis=1), 1e-6)[:, None]; X[k] += n * (d - v[k] + 1e-4)[:, None].clip(0, .02)
    return X
def collider(name, frames, Q, path, thick=.003, fric=12):
    o = look.mesh(name, frames[0], Q); body.pc2(path, frames); m = o.modifiers.new('mc', 'MESH_CACHE'); m.cache_format = 'PC2'; m.filepath = path; m.frame_start = 1; m.interpolation = 'LINEAR'
    m.up_axis = 'POS_Z'; m.forward_axis = 'POS_Y'
    o.modifiers.new('col', 'COLLISION'); c = o.collision; c.thickness_outer = thick; c.thickness_inner = .02; c.cloth_friction = fric; c.damping = .4; c.use_culling = True; return o
def drape(G, name, frames, mass=.18, tension=18, bend=.35, shear=6, damp=4, air=1.2, quality=7, dist=.0035, selfd=.0025, selfc=True, pin=None, pinpath=None, sewforce=0, stiff=None, stiffk=4, gravity=-9.81, shrink=None, keep=(), press=None, slow=None, log=print):
    """pin: weights per corner (0..1) with frames of targets in pinpath; stiff: weights where the cloth is stiffer (cuffs, bands); returns the corners at the last frame (and at the frames in keep)"""
    sc = bpy.context.scene; sc.animation_data_clear(); sc.gravity = (0, gravity, 0)
    if slow:        # laid down gently: (share of the weight, until frame, full weight at frame)
        for f_, k_ in ((1, slow[0]), (slow[1], slow[0]), (slow[2], 1.0)): sc.gravity = (0, gravity * k_, 0); sc.keyframe_insert('gravity', frame=f_)
    sc.frame_start = 1; sc.frame_end = frames; sc.render.fps = 24
    me = bpy.data.meshes.new(name); E = [tuple(p) for p in G.pairs.tolist()]; me.from_pydata([tuple(p) for p in G.X.tolist()], E, G.F.tolist()); me.update(); o = bpy.data.objects.new(name, me); sc.collection.objects.link(o)
    o.shape_key_add(name='Basis'); k = o.shape_key_add(name='rest'); flat = G.rest if getattr(G, 'rest', None) is not None else np.stack([G.uv[:, 0] + G.pid * 2.0, G.uv[:, 1], np.zeros(len(G.uv))], 1); k.data.foreach_set('co', flat.astype(np.float32).ravel()); k.value = 0
    if pinpath: m = o.modifiers.new('mc', 'MESH_CACHE'); m.cache_format = 'PC2'; m.filepath = pinpath; m.frame_start = 1; m.up_axis = 'POS_Z'; m.forward_axis = 'POS_Y'
    m = o.modifiers.new('cloth', 'CLOTH'); s = m.settings; c = m.collision_settings; s.quality = quality; s.mass = mass * G.h ** 2 * 1.0 / .0001 * .0001 * 1000 if False else .3
    s.mass = mass; s.tension_stiffness = s.compression_stiffness = tension; s.shear_stiffness = shear; s.bending_stiffness = bend; s.tension_damping = s.compression_damping = s.shear_damping = damp; s.bending_damping = .5; s.air_damping = air
    s.use_sewing_springs = len(E) > 0; s.sewing_force_max = sewforce; s.rest_shape_key = k
    if pin is not None:
        g = o.vertex_groups.new(name='pin'); [g.add([int(i)], float(pin[i]), 'REPLACE') for i in np.nonzero(pin > 0)[0]]; s.vertex_group_mass = 'pin'; s.pin_stiffness = 1.0
    if stiff is not None:
        g = o.vertex_groups.new(name='stiff'); [g.add([int(i)], float(stiff[i]), 'REPLACE') for i in np.nonzero(stiff > 0)[0]]; s.vertex_group_bending = 'stiff'; s.bending_stiffness_max = bend * stiffk
    if shrink is not None:
        g = o.vertex_groups.new(name='shr'); [g.add([int(i)], float(shrink[i]), 'REPLACE') for i in np.nonzero(shrink > 0)[0]]; s.vertex_group_shrink = 'shr'; s.shrink_min = 0; s.shrink_max = 1.0
    c.use_collision = True; c.distance_min = dist; c.collision_quality = 3; c.use_self_collision = selfc; c.self_distance_min = selfd; c.self_friction = 6; m.point_cache.frame_start = 1; m.point_cache.frame_end = frames; t0 = time.time(); out = {}
    for f in range(1, frames + 1):
        sc.frame_set(f)
        if f % 20 == 0 or f == frames or f in keep:
            e = o.evaluated_get(bpy.context.evaluated_depsgraph_get()); X = np.empty(len(e.data.vertices) * 3, np.float32); e.data.vertices.foreach_get('co', X); X = X.reshape(-1, 3); gap = np.linalg.norm(X[G.pairs[:, 0]] - X[G.pairs[:, 1]], axis=1) if len(E) else np.zeros(1)
            log(f'{name} f{f} {time.time() - t0:.0f}s gap {gap.mean() * 1000:.1f}/{gap.max() * 1000:.1f} mm  y {X[:, 1].min():.2f}..{X[:, 1].max():.2f}', flush=True)
            if f in keep: out[f] = X.copy()
            if not np.isfinite(X).all() or np.abs(X).max() > 6: log('EXPLODED'); break
    bpy.data.objects.remove(o); return (X, out) if keep else X
def weld(G, X):
    g = G.groups(); n = np.bincount(g, minlength=len(X)); return np.stack([np.bincount(g, X[:, i], len(X)) for i in range(3)], 1)[g] / n[g][:, None]

class Welded:
    """the garment after sewing: one corner where panels meet; what it is then is its rest shape"""
    def __init__(s, G, X):
        g = G.groups(); u, s.first, s.inv = np.unique(g, return_index=True, return_inverse=True); n = np.bincount(s.inv); s.X = np.stack([np.bincount(s.inv, X[:, i]) for i in range(3)], 1) / n[:, None]; F = s.inv[G.F]
        ok = (F[:, 0] != F[:, 1]) & (F[:, 1] != F[:, 2]) & (F[:, 0] != F[:, 2]); s.F = F[ok]; s.rest = s.X.copy(); s.h = G.h; s.pairs = np.zeros((0, 2), int); s.uv = G.uv[s.first]; s.pid = G.pid[s.first]
    def up(s, w): return np.maximum.reduceat(w[np.argsort(s.inv, kind='stable')], np.r_[0, np.cumsum(np.bincount(s.inv))[:-1]])
def near_w(P, W, X):
    from mathutils.kdtree import KDTree
    t = KDTree(len(P)); [t.insert(p, i) for i, p in enumerate(P)]; t.balance(); o = np.zeros((len(X), W.shape[1]))
    for i, x in enumerate(X): n = t.find_n(x, 6); o[i] = np.mean([W[j] for _, j, _ in n], 0)
    return o
def dress(name, G, coll_sew, coll_move, frames_sew, frames_move, tmp, bodyPW, poses, stiff=None, hold=None, holdto=None, holdmove=None, fr=(1.0, 2.0), **kw):
    """sew on the body in its first posture, then follow it to its last one. hold: corners drawn to holdto while sewing (a waistband); holdmove: corners that go with the body afterwards (waistband, neckline)"""
    def on(o, yes): o.collision.use = yes
    on(coll_sew, True); on(coll_move, False); coll_sew.collision.cloth_friction = fr[0]; k1 = {}
    if hold is not None:
        fs = [G.X + (holdto - G.X) * (hold > 0)[:, None] * min(1, i / 18) for i in range(frames_sew)]; body.pc2(tmp + '_p1.pc2', fs); k1 = dict(pin=hold, pinpath=tmp + '_p1.pc2')
    X = drape(G, name + ' sew', frames_sew, stiff=stiff, **k1, **kw); W = Welded(G, X); k2 = {}
    if holdmove is not None:
        w = near_w(*bodyPW, W.X); hm = W.up(holdmove); body.pc2(tmp + '_p2.pc2', [body.skin(W.X, w, T) for T in poses]); k2 = dict(pin=hm, pinpath=tmp + '_p2.pc2')
    on(coll_sew, False); on(coll_move, True); coll_move.collision.cloth_friction = fr[1]; Y = drape(W, name + ' move', frames_move, stiff=None if stiff is None else W.up(stiff), **k2, **kw); return Y[W.inv], W
