# Scarf and chador, thrown over the dressed figure as it stands and drawn together under the chin.
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np, look, body, cloth, head, bpy, math; from cloth import *; from body import V3, unit; from sdfkit import Skin
T = os.environ.get('PEOPLE_OUT', os.path.join(os.path.dirname(os.path.abspath(__file__)), 'out')) + '/'; a = sys.argv[sys.argv.index('--') + 1:]; ps, what, h = a[0], a[1], float(a[2]); hood = what == 'hood'; what = 'scarf' if hood else what; mirror = 'mirror' in a; look.reset(); K = body.SEX['f']; TT = body.pose('f', body.POSE[ps]); hs = .955
vol, P, Q = body.build('f'); W = body.weights('f', P, Q); B = body.skin(P, W, TT); HR, HA, HC = TT['head']; hd = lambda p: ((np.asarray(p, float) * .001 * hs + K['eye']) - HA) @ HR.T + HC
hv = head.build('f', 3.0, ears=False); hv.f -= 0; HP, HQ = hv.polys(); mm = HP * 1e3; hair_ = sstep(0, 25, mm[:, 1] - np.interp(mm[:, 2], [-190, -120, -70, -40, 0], [-90, -60, 5, 45, 60])); n = Skin(HP, HQ).N; HP = HP + n * (.004 + .007 * hair_ + .010 * hair_ * np.exp(-((mm[:, 2] + 170) / 40) ** 2))[:, None]; keep = (HP[:, 1] > -.16)[HQ].all(1); HW = hd(HP * 1e3)
cl = []
def stat(nm, X, F, th): o = look.mesh(nm, X, F); o.modifiers.new('c', 'COLLISION'); c = o.collision; c.thickness_outer = th; c.thickness_inner = .02; c.cloth_friction = 6; c.damping = .5; c.use_culling = True; cl.append((X, F)); return o
stat('body', B, Q, .004); stat('head', HW, HQ[keep], .003); g = np.load(f'{T}mesh/{"f_clasp" if ps == "f_chador" else ps}_manteau.npz', allow_pickle=True)
if ps != 'f_chador': stat('dress', g['X'], g['F'], .003)
h0 = lambda p: np.asarray(p, float) * .001 * hs + K['eye']; Y_ = body.R((0, 1, 0), math.degrees(math.atan2(HR[0, 2], HR[2, 2]))); turn = lambda X: (np.asarray(X) - h0((0, 0, -90))) @ Y_.T + hd((0, 0, -90)); chin = hd((0, -118, -30)); brow = h0((0, 66, -6)); crown = h0((0, 122, -80)); sidey = h0((0, 0, -80))[1]; shy = K['sh'][1] + .03; cx = 0.
def path(pts, s):  # arc length along a polyline smoothed
    c = spline(np.array(pts, float), 400); L = np.r_[0, np.cumsum(np.linalg.norm(np.diff(c, axis=0), axis=1))]; o = np.stack([np.interp(s, L, c[:, i]) for i in range(c.shape[1])], 1); e = np.maximum(s - L[-1], 0)[:, None]; return o + e * unit(c[-1] - c[-2])
if what == 'scarf':
    H = .60; R = H; G = Garment(h); outline = [('edge', line((-H, 0), (H, 0), 60)), ('r', line((H, 0), (0, H), 40)), ('l', line((0, H), (-H, 0), 40))]; tie = .315; fr1, fr2 = 5, 45; frames = 160
else:
    H = 1.72; D_ = 1.73; G = Garment(h); t = np.linspace(0, math.pi, 160); arc = np.stack([H * np.cos(t), D_ * np.sin(t)], 1); outline = [('edge', line((-H, 0), (H, 0), 80)), ('arc', arc)]; tie = .325; fr1, fr2 = 5, 60; frames = 190
half = [(0, crown[1] + .012), (.045, crown[1] + .006), (.088, crown[1] - .055), (.100, sidey), (.125, h0((0, -118, 0))[1] - .01), (.20, shy + .045), (.27, shy - .06), (.33, shy - .30), (.40, shy - .75), (.45, shy - 1.2)] if what == 'chador' else [(0, crown[1] + .010), (.045, crown[1] + .004), (.086, crown[1] - .055), (.096, sidey), (.105, h0((0, -118, 0))[1] - .01), (.16, shy + .055), (.20, shy + .0)]
def place(P):
    u, v = P.T; q = path(half, np.abs(u)); y = q[:, 1]; low = sstep(sidey, shy - .1, y); top = sstep(sidey, crown[1], y); z0 = brow[2] - .012 * top + (.02 if what == 'scarf' else .0) * (1 - top) + low * (.16 if what == 'chador' else .06); dz = v; back = brow[2] - .30 - low * (.12 if what == 'chador' else .03)
    over = np.maximum(0, z0 - v - back); z = np.where(z0 - v > back, z0 - v, back - .25 * (v - (z0 - back))); fall = np.maximum(0, v - (z0 - back)); y = y - fall * .93 * (.25 + .75 * top) if what == 'chador' else y - fall * .9
    X = np.stack([cx + np.sign(u) * q[:, 0], np.maximum(y, .02 + .01 * np.abs(v)), z], 1); return turn(X)
def cone(P):  # half a disc rolls into a cone of 30 degrees without any stretch: it starts so, over the head, and sinks on to it
    u, v = P.T; q = np.hypot(u, v); th = np.arctan2(v, u); f = (math.pi / 2 - th) * 2; back = math.pi - np.abs(f); a = np.sign(f + 1e-12) * np.abs(f); rad = q * .5 + .004
    c = hd((0, 32, -92)); return np.stack([rad * np.sin(a), crown[1] + .175 - q * math.cos(math.pi / 6), -rad * np.cos(a)], 1) @ Y_.T + [c[0], 0, c[2]]
G.panel(what, outline, cone); G.mesh(); print(what, len(G.X))
def other(sg):        # the finished scarf of f_clasp carried over to this posture (sg -1: seen in a mirror)
    o = np.load(f'{T}mesh/f_clasp_scarf.npz', allow_pickle=True); T2 = body.pose('f', body.POSE['f_clasp']); mr = np.array([sg, 1., 1]); X = o['X'].astype(float); S_ = []
    for b in ('head', 'chest'): r2, a2, c2 = T2[b]; r1, a1, c1 = TT[b]; S_.append((((X - c2) @ r2 + a2) * mr - a1) @ r1.T + c1)
    w_ = sstep(shy + .02, sidey - .05, X[:, 1])[:, None]; return o, o['uv'] * [sg, 1], S_[1] * (1 - w_) + S_[0] * w_
if mirror: o, G.uv, G.X = other(-1.); G.F = o['F'][:, ::-1].copy(); G.pid = o['pid']; G.pairs = np.zeros((0, 2), int); G.groups = lambda n=len(G.X): np.arange(n)
from mathutils.bvhtree import BVHTree
bv = [BVHTree.FromPolygons(x.tolist(), f.tolist()) for x, f in cl]
for i, x in enumerate(G.X):
    for _ in range(3):
        for b in bv:
            q, n_, _i, d = b.find_nearest(x); n_ = np.array(n_); s = (x - np.array(q)) @ n_
            if s < .010 and d < .12: x = np.array(q) + n_ * .011
    G.X[i] = x
if what == 'chador':
    fl = look.mesh('floor', np.array([[-3, 0, 3], [3, 0, 3], [3, 0, -3], [-3, 0, -3]], float), np.array([[0, 1, 2, 3]])); fl.modifiers.new('c', 'COLLISION'); fl.collision.thickness_outer = .004; fl.collision.cloth_friction = 15
u, v = G.uv.T; edge = v < 1e-6; pin = np.zeros(len(u)); topk = edge & (np.abs(u) < (.045 if what == 'scarf' else .06)); pin[topk] = 1; kn = edge & (np.abs(np.abs(u) - tie) < (.016 if what == 'scarf' else .024)); pin[kn] = 1
if what == 'scarf' and not hood: knot = hd((0, -128, -36)) + [0, -.006, .006]
else:
    pin[topk] = 1; knot = TT['hand' + 'R'][2] + unit(np.array(body.POSE[ps]['arms']['R'][3]) * [-1, 1, 1]) * .085 + [.012, .006, .018]; tie = 1.14 * np.linalg.norm(knot - turn(brow)); kn = edge & (np.abs(np.abs(u) - tie) < .024); pin[:] = 0; pin[topk] = 1; pin[kn] = 1; print('fist', knot, 'tie', tie)
G0 = place(G.uv); tgt = G.X.copy(); tgt[kn] = knot + np.stack([np.sign(u[kn]) * .006, -(np.abs(u[kn]) - tie), 0 * u[kn] + .004 * np.sign(u[kn])], 1); tk = G0[topk]; tgt[topk] = tk
mid = G.X.copy()
F = []
for f in range(frames): t = np.clip((f - 3) / fr1, 0, 1); s = np.clip((f - fr1) / (fr2 - fr1), 0, 1); s = s * s * (3 - 2 * s); F.append((G.X * (1 - t) + mid * t) * (1 - s) + tgt * s)
if mirror: frames = 70; q0 = G.X.copy(); F = [q0] * frames
if what == 'chador':        # over the head it lies as the scarf lies; its edges meet under the chin, in the right hand and in the left
    _o, ou, oX = other(1.); from mathutils.kdtree import KDTree; kt = KDTree(len(ou)); [kt.insert((*p, 0), i) for i, p in enumerate(ou)]; kt.balance(); pin[:] = 0; tgt = G.X.copy(); cH = hd((0, 0, -80)); au = np.abs(u); sg = np.sign(u)
    hp = np.nonzero((np.hypot(u / .27, v / .36) < 1) | (edge & (au < .33)))[0]
    for i in hp: n_ = kt.find_n((u[i], v[i], 0), 4); w_ = np.array([1 / (d + 1e-5) for *_x, d in n_]); tgt[i] = (oX[[j for _, j, _ in n_]] * w_[:, None]).sum(0) / w_.sum(); dd = tgt[i] - cH; tgt[i] += dd / np.linalg.norm(dd) * .003
    c0 = oX[(ou[:, 1] < 1e-6) & (np.abs(np.abs(ou[:, 0]) - .33) < .012)].mean(0); hl = TT['handL'][2] + unit(np.array(body.POSE[ps]['arms']['L'][3])) * .06 + [0, .02, .055]; L1 = np.linalg.norm(knot - c0) * 1.04; L2 = np.linalg.norm(hl - knot) * 1.05; print('chin', c0, 'fist', knot, 'left', hl, L1, L2); down = np.r_[hp]
    s1 = au - .33; k1 = edge & (np.abs(s1 - L1) < .035); k2 = edge & (np.abs(s1 - L1 - L2) < .03); tgt[k1] = knot + np.stack([sg[k1] * -.012, -(s1[k1] - L1), .006 * sg[k1]], 1); tgt[k2] = hl + np.stack([sg[k2] * -.035, -(s1[k2] - L1 - L2), .007 * sg[k2]], 1); pin[hp] = 1; pin[k1] = 1; pin[k2] = 1; kn = k1; topk = topk & (pin > 0); F = []
    for f in range(frames): s = np.clip((f - fr1) / (fr2 - fr1), 0, 1); s = s * s * (3 - 2 * s); F.append(G.X * (1 - s) + tgt * s)
body.pc2(f'{T}scratch/{ps}_{what}_pin.pc2', F); kw = dict(bend=.03, mass=.13, tension=18, air=.4) if what == 'scarf' else dict(bend=.06, mass=.16, tension=22)
X = G.X.copy() if mirror else cloth.drape(G, what, frames, pin=pin, pinpath=f'{T}scratch/{ps}_{what}_pin.pc2', quality=10, dist=.003, slow=(.12, 60, 85) if what == 'chador' else None, **kw)
print('knot off by', np.linalg.norm(X[kn] - tgt[kn], axis=1).max(), 'top off by', np.linalg.norm(X[topk] - tgt[topk], axis=1).max())
# front side out: away from the head
c = hd((0, 20, -90)); f = G.F; n = np.cross(X[f[:, 1]] - X[f[:, 0]], X[f[:, 2]] - X[f[:, 0]]); k = np.abs(G.uv[f[:, 0], 0]) < .15
if (n[k] * (X[f[k, 0]] - c)).sum() < 0: G.F = f[:, ::-1]
np.savez(f'{T}mesh/{ps}_{"hood" if hood else what}.npz', X=X, F=G.F, uv=G.uv, pid=G.pid, names=G.names, g=G.groups(), X0=G.X, pairs=G.pairs, h=h); look.setup(12); bpy.data.objects['body'].data.materials.append(look.mat('b', (.5, .36, .28))); bpy.data.objects['head'].data.materials.append(look.mat('b', (.6, .43, .35)))
if ps != 'f_chador': bpy.data.objects['dress'].data.materials.append(look.mat('d', (.4, .37, .3)))
o = look.mesh('g', X, G.F); o.data.materials.append(look.mat('c', (.6, .3, .28) if what == 'scarf' else (.16, .16, .18), .8)); S = []
at, fov, d = ((0, 1.38, 0), 11, 4) if what == 'scarf' else ((0, .82, 0), 16, 6.5)
for i, az in enumerate((0, 45, 90, 180)): p = f'{T}scratch/_v{ps}{what}{i}.jpg'; look.shoot(p, at, az, d, fov, (520, 640), (az - 45, 45)); S.append(p)
bpy.data.objects.remove(o); o = look.mesh('g', G.X, G.F); o.data.materials.append(look.mat('c', (.6, .6, .3), .8)); p = f'{T}scratch/_v{ps}{what}i.jpg'; look.shoot(p, at, 40, d, fov * 1.1, (520, 640), (0, 45)); S.append(p); look.sheet(S, f'{T}look/{ps}_{what}.jpg', 5)
