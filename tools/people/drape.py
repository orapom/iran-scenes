import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np, look, body, cloth, wear, bpy; T = os.environ.get('PEOPLE_OUT', os.path.join(os.path.dirname(os.path.abspath(__file__)), 'out')) + '/'; a = sys.argv[sys.argv.index('--') + 1:]
ps, what, h = a[0], a[1], float(a[2]); N0, N1, N2 = 0, 45, 45; sx = ps[0]; look.reset(); vol, P, Q = body.build(sx); W = body.weights(sx, P, Q)
poses = [body.pose(sx, body.POSE[ps], float(np.clip(i / N1, 0, 1) ** 2 * (3 - 2 * np.clip(i / N1, 0, 1)))) for i in range(N1 + N2)]; fr = [body.skin(P, W, t) for t in poses]
C0 = cloth.collider('bodyA', [P, P], Q, f'{T}scratch/colA_{ps}_{what}.pc2'); C = cloth.collider('body', fr, Q, f'{T}scratch/col_{ps}_{what}.pc2'); G = cloth.Garment(h); kw = {}
if what == 'shirt': wear.top(G, 'm', 1.10, (-.40, 1.06), 1.10, .775, .222, .066, .072, .016, .040, .235, .668, .36, .235, .135, vol, side_curve=.055)
if what == 'manteau': wear.top(G, 'f', 1.05, (-.37, 1.01), 1.40, 1.02, .190, .066, .075, .018, .034, .215, .612, .31, .225, .125, vol)
if what == 'trousers': wear.trousers(G, 'm', .92, 1.04, .255, .60, .445, .385, .738, vol)
if what == 'trousersf': wear.trousers(G, 'f', .82, 1.03, .25, .57, .40, .345, .680, vol)
G.mesh(); print(what, 'corners', len(G.X), 'seams', len(G.pairs)); st = np.zeros(len(G.X)); pin = None
if what in ('shirt', 'manteau'):
    v = G.uv[:, 1]; sl = np.isin(G.pid, [G.names.index('slvL'), G.names.index('slvR')]); lo = G.uv[sl, 1].min(); st[sl & (v < lo + .065)] = 1; st[(~sl) & (np.hypot(G.uv[:, 0], v) < .11)] = .6; nk = np.zeros(len(G.X)); nk[np.concatenate([G.S[f'{p}.neck{q}'] for p in ('front', 'back') for q in 'LR'])] = 1; kw['holdmove'] = nk
if 'trousers' in what:
    v = G.uv[:, 1]; st[v > -.04] = 1; hb = np.zeros(len(G.X)); hb[np.concatenate([G.S[p + '.waist'] for p in ('FL', 'FR', 'BL', 'BR')])] = 1; K = G.X.copy(); q = hb > 0; from mathutils.bvhtree import BVHTree
    bv = BVHTree.FromPolygons(P.tolist(), Q.tolist())
    for i in np.nonzero(q)[0]: c = np.array([0, K[i, 1], -.01]); d = K[i] - c; d /= np.linalg.norm(d); hit = bv.ray_cast(c + d * .4, -d); K[i] = np.array(hit[0]) + d * .006
    kw.update(hold=hb, holdto=K, holdmove=hb)
X, WG = cloth.dress(what, G, C0, C, 45, N1 + N2, f'{T}scratch/{ps}_{what}', (P, W), poses, stiff=st, bend=.12, tension=25, **kw); bpy.data.objects.remove(C0); 
from mathutils.bvhtree import BVHTree as BV; from mathutils import Vector as Ve
Bd = fr[-1]; al = BV.FromPolygons(np.concatenate([X, Bd]).tolist(), G.F.tolist() + (tri_ := np.concatenate([Q[:, [0, 1, 2]], Q[:, [0, 2, 3]]]) + len(X)).tolist())
for k in range(len(G.names)):
    f = np.nonzero(G.pid[G.F[:, 0]] == k)[0]; s = f[:: max(1, len(f) // 300)]; score = 0
    for i in s:
        a, b, c = X[G.F[i]]; n = np.cross(b - a, c - a); n /= np.linalg.norm(n) + 1e-12; m = (a + b + c) / 3
        score += (al.ray_cast(Ve(m - n * .002), Ve(-n), .12)[0] is not None) * 1 - (al.ray_cast(Ve(m + n * .002), Ve(n), .12)[0] is not None)
    if score < 0: G.F[f] = G.F[f][:, ::-1]
    print('panel', G.names[k], 'turned' if score < 0 else 'as cut', score, len(s))
np.savez(f'{T}mesh/{ps}_{what}.npz', X=X, F=G.F, uv=G.uv, pid=G.pid, names=G.names, g=G.groups(), X0=G.X, pairs=G.pairs, h=h)
look.setup(12); [setattr(o, 'hide_render', False) for o in bpy.data.objects]; F = []; C.data.materials.append(look.mat('b', (.5, .36, .28)))
o = look.mesh('g', X, G.F); o.data.materials.append(look.mat('c', (.45, .55, .66) if 'tr' not in what else (.25, .27, .32), .8)); at = (0, 1.12, 0) if what == 'shirt' else (0, .55, 0) if 'tr' in what else (0, .85, 0); fov = 13 if what != 'manteau' else 15
for i, az in enumerate((0, 45, 90, 180)): p = f'{T}scratch/_g{ps}{what}{i}.jpg'; look.shoot(p, at, az, 5, fov, (560, 720), (az - 45, 45)); F.append(p)
bpy.data.objects.remove(o); o = look.mesh('g', G.X, G.F); o.data.materials.append(look.mat('c', (.6, .6, .3), .8)); bpy.context.scene.frame_set(1)
for i, az in enumerate((20, 160)): p = f'{T}scratch/_g{ps}{what}i{i}.jpg'; look.shoot(p, at, az, 5, 16, (560, 720), (az - 45, 45)); F.append(p)
look.sheet(F, f'{T}look/{ps}_{what}.jpg', 3)
