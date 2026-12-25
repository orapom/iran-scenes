# The body under the clothes: a rigged collider. Metres, y up, z forward, feet on y = 0. Made with the arms 45 degrees out and the legs a little apart, so that clothes can be sewn round it,
# then brought to a pose over some frames.
import numpy as np, math, os, struct
from sdfkit import Vol, Skin, sstep
V3 = lambda *a: np.array(a, float); unit = lambda v: v / np.linalg.norm(v)
def R(ax, a): a = math.radians(a); x, y, z = unit(np.array(ax, float)); c, s = math.cos(a), math.sin(a); return np.array([[c + x * x * (1 - c), x * y * (1 - c) - z * s, x * z * (1 - c) + y * s], [y * x * (1 - c) + z * s, c + y * y * (1 - c), y * z * (1 - c) - x * s], [z * x * (1 - c) - y * s, z * y * (1 - c) + x * s, c + z * z * (1 - c)]])
SEX = dict(
  m=dict(H=1.76, eye=V3(0, 1.642, .088), sh=V3(.180, 1.405, -.028), ua=.300, fa=.262, hip=V3(.090, .930, -.005), knee=.500, ank=.088, hand=1.0,
     trunk=[(.905, .140, .098, -.018), (.95, .172, .122, -.018), (1.02, .160, .112, -.008), (1.10, .149, .106, .000), (1.18, .151, .108, .000), (1.28, .162, .117, -.004), (1.36, .160, .116, -.014), (1.43, .125, .088, -.028), (1.475, .066, .062, -.030)],
     leg=(.081, .062, .058, .038), arm=(.050, .041, .042, .029)),
  f=dict(H=1.63, eye=V3(0, 1.518, .082), sh=V3(.156, 1.300, -.026), ua=.275, fa=.238, hip=V3(.088, .860, -.005), knee=.462, ank=.082, hand=.905,
     trunk=[(.835, .142, .098, -.016), (.88, .176, .124, -.018), (.95, .160, .112, -.010), (1.04, .130, .092, .000), (1.11, .130, .092, .002), (1.19, .142, .104, .004), (1.26, .140, .100, -.010), (1.325, .108, .078, -.026), (1.37, .054, .052, -.030)],
     leg=(.083, .059, .053, .034), arm=(.042, .034, .035, .025)))
ARM0 = 46; LEG0 = 10
def rest(sx):
    K = SEX[sx]; J = {}; H = K['H']; J['pelvis'] = V3(0, K['hip'][1] + .03, -.01); J['chest'] = V3(0, K['sh'][1] - .20, 0); J['neck'] = V3(0, K['sh'][1] + .072, -.035); J['head'] = K['eye'] + V3(0, -.045, -.09)
    for g, n in ((1, 'L'), (-1, 'R')):
        s = K['sh'] * [g, 1, 1]; d = V3(g * math.sin(math.radians(ARM0)), -math.cos(math.radians(ARM0)), 0); J['sh' + n] = s; J['el' + n] = s + d * K['ua']; J['wr' + n] = J['el' + n] + d * K['fa']; J['ha' + n] = J['wr' + n] + d * .18 * K['hand']
        h = K['hip'] * [g, 1, 1]; e = V3(g * math.sin(math.radians(LEG0)), -math.cos(math.radians(LEG0)), 0); L1 = K['hip'][1] - K['knee']; L2 = K['knee'] - K['ank']; J['hip' + n] = h; J['kn' + n] = h + e * L1; J['an' + n] = J['kn' + n] + e * L2; J['to' + n] = J['an' + n] + V3(0, -K['ank'] * .75, .13)
    return J
BONES = [('pelvis', 'pelvis', 'chest'), ('chest', 'chest', 'neck'), ('neck', 'neck', 'head'), ('head', 'head', 'head')] + [(b + n, a + n, c + n) for n in 'LR' for b, a, c in (('ua', 'sh', 'el'), ('fa', 'el', 'wr'), ('hand', 'wr', 'ha'), ('th', 'hip', 'kn'), ('shin', 'kn', 'an'), ('foot', 'an', 'to'))]
def build(sx, cell=.008):
    K = SEX[sx]; J = rest(sx); H = K['H']; v = Vol((-.72, -.01, -.24), (.72, H + .02, .28), cell, .07); f = sx == 'f'
    v.tube([(0, y, z, a, b) for y, a, b, z in K['trunk']], .0, p=2.35)
    if not f: v.ell((.075, 1.315, .050), (.085, .065, .055), .05); v.ell((-.075, 1.315, .050), (.085, .065, .055), .05); v.ell((0, 1.06, .058), (.12, .11, .055), .04)
    else:
        for g in (1, -1): v.ell((g * .068, 1.180, .060), (.060, .062, .052), .045)
        v.ell((0, .97, .055), (.10, .10, .05), .04)
    for g in (1, -1): v.ell((g * .075, K['hip'][1] - .02, -.075), (.085, .095, .072), .03)
    for g, n in ((1, 'L'), (-1, 'R')):
        P = lambda a, b, t: J[a + n] * (1 - t) + J[b + n] * t; a = K['arm']; l = K['leg']; s = K['sh'][0]
        v.tube([(g * .034, J['neck'][1] + .045, -.045, .026), (g * .072, J['neck'][1] + .002, -.045, .030), (g * s * .68, K['sh'][1] + .034, -.040, .034), (*(J['sh' + n] + [g * -.012, .002, 0]), .048 if not f else .041)], .025)        # shoulder girdle
        v.tube([(*(J['sh' + n] + [0, .004, 0]), a[0] * 1.08), (*P('sh', 'el', .25), a[0] * 1.02, a[0] * 1.12), (*P('sh', 'el', .55), a[0] * .92), (*J['el' + n], a[1]), (*P('el', 'wr', .25), a[2] * 1.05), (*P('el', 'wr', .6), a[2] * .86, a[2] * .82), (*J['wr' + n], a[3], a[3] * .8)], .022)
        h = K['hand']; v.tube([(*J['wr' + n], .027 * h, .020 * h), (*P('wr', 'ha', .35), .022 * h, .038 * h), (*P('wr', 'ha', .62), .018 * h, .040 * h), (*P('wr', 'ha', .98), .013 * h, .032 * h)], .01)
        v.tube([(*(J['hip' + n] + [0, .02, 0]), l[0] * 1.02, l[0] * 1.08), (*P('hip', 'kn', .25), l[0] * .98, l[0] * 1.02), (*P('hip', 'kn', .65), l[1] * 1.12), (*J['kn' + n], l[1] * .95), (*P('kn', 'an', .3), l[2], l[2] * 1.05), (*P('kn', 'an', .7), l[2] * .75), (*J['an' + n], l[3])], .03)
        A = J['an' + n]; w = .046 if not f else .039; q = 1 if not f else .92; v.tube([(A[0], .040, A[2] - .045 * q, w * .80, .040), (A[0], .042, A[2] + .03 * q, w * .86, .044), (A[0] + g * .004, .034, A[2] + .12 * q, w * 1.04, .034), (A[0] - g * .004, .026, A[2] + .185 * q, w * .74, .024)], .012)   # the shoe
    E = K['eye']; m = .001
    for c, r in (((0, 32, -88), (75, 85, 95)), ((0, -45, -45), (62, 60, 52)), ((0, 10, -40), (62, 60, 48))): v.ell(E + V3(*c) * m, V3(*r) * m * (1 if not f else .985), .015)
    v.tube([(*(E + V3(0, -.05, -.10)), .055 if not f else .047, .055 if not f else .048), (*(J['neck'] + [0, -.03, 0]), .062 if not f else .054, .06)], .02)
    v.smooth(2); P, Q = v.polys(); return v, P, Q
def weights(sx, P, Q):
    """the nearest bone, softened over the skin"""
    J = rest(sx); D = []
    for name, a, b in BONES:
        p0, p1 = J[a], J[b]; d = p1 - p0; t = np.clip((P - p0) @ d / max(d @ d, 1e-9), 0, 1); r = np.linalg.norm(P - p0 - t[:, None] * d, axis=1)
        r = r - {'pelvis': .10, 'chest': .10, 'head': .06}.get(name, .035 if name[:2] != 'th' else .06)
        if name[-1] in 'LR': r = r + (1.0 * (P[:, 0] * (1 if name[-1] == 'L' else -1) < 0))
        D.append(r)
    D = np.stack(D, 1); W = np.eye(len(BONES))[D.argmin(1)]; k = Skin(P, Q); E, deg = k.E, k.deg
    for _ in range(60):
        A = np.zeros_like(W); np.add.at(A, E[:, 0], W[E[:, 1]]); np.add.at(A, E[:, 1], W[E[:, 0]]); W = W * .3 + .7 * A / deg[:, None]
    return W
# ---------------------------------------------------------------------------------------- poses: directions of the limbs, turns of the trunk
def frame(d, ref):  # columns: across, along d, up from ref
    y = unit(d); z = unit(ref - y * (ref @ y)); return np.stack([np.cross(y, z), y, z], 1)
def pose(sx, K, t=1.0):
    """bone -> (rotation, origin before, origin after). K: hipx, hipy, roll, yaw (pelvis); cyaw, croll, cpitch (chest over pelvis); hyaw, hpitch, hroll (head over chest);
    arms {'L': (upper dir, fore dir, dorsal dir, hand dir)}; feet {'L': (x, z, toe-out degrees, heel lift)}"""
    J = rest(sx); S = SEX[sx]; q = {k: v * t for k, v in K.items() if not isinstance(v, dict)}; g = lambda k: q.get(k, 0.0); T = {}
    pr = R((0, 1, 0), g('yaw')) @ R((0, 0, 1), g('roll')); p0 = J['pelvis']; drop = g('drop'); p1 = p0 + V3(g('hipx'), -drop, g('hipz')); T['pelvis'] = (pr, p0, p1); at = lambda b, x: T[b][0] @ (x - T[b][1]) + T[b][2]
    cr = pr @ R((0, 1, 0), g('cyaw')) @ R((0, 0, 1), g('croll')) @ R((1, 0, 0), g('cpitch')); T['chest'] = (cr, J['chest'], at('pelvis', J['chest']))
    hr = cr @ R((0, 1, 0), g('hyaw')) @ R((1, 0, 0), g('hpitch')) @ R((0, 0, 1), g('hroll')); nr = cr @ R((0, 1, 0), g('hyaw') * .5) @ R((1, 0, 0), g('hpitch') * .5) @ R((0, 0, 1), g('hroll') * .5)
    T['neck'] = (nr, J['neck'], at('chest', J['neck'])); T['head'] = (hr, J['head'], at('neck', J['head']))
    for n, s in (('L', 1), ('R', -1)):
        d0 = unit(J['el' + n] - J['sh' + n]); f0 = V3(0, 0, 1.); A = K['arms'][n]; ud, fd, dor, hd = (np.array(a, float) * [s, 1, 1] for a in A); mix = lambda a, b: unit(a * (1 - t) + unit(b) * t) if t < 1 else unit(b)
        u = mix(d0, ud); f = mix(d0, fd); h = mix(d0, hd); out0 = unit(np.cross(d0, V3(0, 0, 1.)) * -s) ; ds = mix(out0, dor)
        F = lambda d, z: frame(d, z)
        # twist: the forearm half way between elbow and hand
        ru = R(np.cross(d0, u) + [0, 0, 1e-9], math.degrees(math.acos(np.clip(d0 @ u, -1, 1)))) if np.linalg.norm(np.cross(d0, u)) > 1e-6 else np.eye(3)
        shp = at('chest', J['sh' + n]) + V3(0, g('shrug'), 0); T['ua' + n] = (ru, J['sh' + n], shp); c = np.cross(u, f); rf0 = (R(c, math.degrees(math.acos(np.clip(u @ f, -1, 1)))) if np.linalg.norm(c) > 1e-6 else np.eye(3)) @ ru
        rh = F(h, ds) @ F(d0, out0).T; e1 = at('ua' + n, J['el' + n]); w1 = e1 + f * S['fa']
        # rf = rf0 turned about f half toward the hand's twist
        zz = rf0 @ out0; zz = unit(zz - f * (zz @ f)); zh = unit(ds - f * (ds @ f) + 1e-9); ang = math.degrees(math.atan2(np.cross(zz, zh) @ f, zz @ zh)); T['fa' + n] = (R(f, ang * .55) @ rf0, J['el' + n], e1); T['hand' + n] = (rh, J['wr' + n], w1)
        x, z, toe, lift = K['feet'][n]; a0 = J['an' + n]; a1 = V3(s * x, S['ank'] + lift, z); a1 = a0 * (1 - t) + a1 * t; h1 = at('pelvis', J['hip' + n]); L1 = np.linalg.norm(J['kn' + n] - J['hip' + n]); L2 = np.linalg.norm(a0 - J['kn' + n]); D = a1 - h1; L = min(np.linalg.norm(D), (L1 + L2) * .9995)
        ca = (L1 ** 2 + L ** 2 - L2 ** 2) / (2 * L1 * L); fw = R((0, 1, 0), s * toe * t + g('yaw') * .5) @ V3(0, 0, 1.); y = unit(D); pp = unit(fw - y * (fw @ y)); k1 = h1 + y * L1 * ca + pp * L1 * math.sqrt(max(0, 1 - ca * ca))
        r0 = lambda p, q_: frame(q_ - p, V3(0, 0, 1.)); T['th' + n] = (r0(h1, k1) @ np.eye(3) @ r0(J['hip' + n], J['kn' + n]).T, J['hip' + n], h1)
        T['th' + n] = (frame(k1 - h1, fw) @ frame(J['kn' + n] - J['hip' + n], V3(0, 0, 1.)).T, J['hip' + n], h1); T['shin' + n] = (frame(a1 - k1, fw) @ frame(a0 - J['kn' + n], V3(0, 0, 1.)).T, J['kn' + n], k1); T['foot' + n] = (R((0, 1, 0), s * toe * t), a0, a1)
    return T
def skin(P, W, T):
    out = np.zeros_like(P)
    for i, (b, _, _) in enumerate(BONES): r, a, c = T[b]; out += W[:, i:i + 1] * ((P - a) @ r.T + c)
    return out
# standing: the weight on the right leg, the left loose; arms hanging, or the right hand holding the left wrist before the belly
POSE = {
 # even on both legs, looking ahead: what the shader sets walking (pGait) and shifts on to one leg (pStand)
 'm_walk': dict(arms=dict(L=((.17, -1, -.06), (.05, -1, .24), (.84, 0, .54), (-.03, -1, .20)), R=((.17, -1, -.06), (.05, -1, .24), (.84, 0, .54), (-.03, -1, .20))), feet=dict(L=(.090, 0, 7, 0), R=(.090, 0, 7, 0))),
 'f_walk': dict(arms=dict(L=((.18, -1, -.05), (.08, -1, .26), (.82, 0, .57), (-.01, -1, .22)), R=((.18, -1, -.05), (.08, -1, .26), (.82, 0, .57), (-.01, -1, .22))), feet=dict(L=(.080, 0, 6, 0), R=(.080, 0, 6, 0))),
 'm_hang': dict(hipx=-.030, roll=-3.0, yaw=3, cyaw=-5, croll=4.2, cpitch=1, hyaw=-14, hpitch=2, hroll=-2, drop=.003, shrug=-.004,
    arms=dict(L=((.16, -1, -.03), (.08, -1, .20), (.80, 0, .60), (-.02, -1, .14)), R=((.18, -1, -.05), (.10, -1, .17), (.86, 0, .50), (-.03, -1, .10))), feet=dict(L=(.135, .055, 24, 0), R=(.075, -.035, 9, 0))),
 'm_clasp': dict(hipx=.026, roll=2.4, yaw=-4, cyaw=3, croll=-3.4, cpitch=2, hyaw=20, hpitch=5, hroll=2, drop=.003, shrug=.002,
    arms=dict(L=((.18, -1, .11), (-.58, -.60, .74), (.25, .35, .9), (-.84, -.48, .10)), R=((.19, -1, .14), (-.54, -.58, .84), (.25, .40, .88), (-.86, -.46, .12))), feet=dict(L=(.080, -.02, 8, 0), R=(.150, .045, 22, 0))),
 'f_hang': dict(hipx=.026, roll=3.0, yaw=-3, cyaw=4, croll=-4.0, cpitch=0, hyaw=12, hpitch=3, hroll=3, drop=.003, shrug=-.004,
    arms=dict(R=((.17, -1, -.03), (.12, -1, .22), (.80, 0, .60), (.03, -1, .16)), L=((.21, -1, -.04), (.13, -1, .18), (.86, 0, .50), (.02, -1, .12))), feet=dict(L=(.065, -.03, 8, 0), R=(.115, .05, 20, 0))),
 'f_clasp': dict(hipx=-.022, roll=-2.4, yaw=2, cyaw=-3, croll=3.0, cpitch=2, hyaw=-18, hpitch=6, hroll=-3, drop=.003, shrug=.0,
    arms=dict(L=((.17, -1, .11), (-.58, -.44, .76), (.30, .45, .85), (-.86, -.36, .08)), R=((.18, -1, .14), (-.54, -.42, .87), (.25, .5, .85), (-.87, -.34, .10))), feet=dict(R=(.065, -.03, 8, 0), L=(.110, .045, 18, 0))),
 'f_chador': dict(hipx=-.018, roll=-1.8, yaw=2, cyaw=-3, croll=2.4, cpitch=2, hyaw=-10, hpitch=5, hroll=-3, drop=.003, shrug=.0,
    arms=dict(R=((.22, -.92, .30), (-.62, .58, .50), (-.05, .15, 1), (-.45, .88, .08)), L=((.17, -1, .04), (-.66, -.12, .70), (.2, .35, .9), (-.93, -.10, .22))), feet=dict(R=(.065, -.03, 8, 0), L=(.110, .045, 16, 0))),
}
def pc2(path, frames):
    F = np.asarray(frames, np.float32)
    with open(path, 'wb') as f: f.write(struct.pack('<12siiffi', b'POINTCACHE2\0', 1, F.shape[1], 0.0, 1.0, F.shape[0])); f.write(F.tobytes())
