# What the figure had when it was whole, added to the same body: arms, sword, trousers, shoes (the crown, nose, beard and
# tresses are in head.py). After the king's own reliefs: right hand on the hip, left hand on the hilt, long straight sword at
# his left side, wide trousers falling to the ground in many folds, laces in S curves over the shoes.
import numpy as np, math
from sdfkit import vnoise, fbm, sstep
from figure import N3
def hand(v, w, d, up, r=.10, curl=.0, thumb=1):
    """a hand from the wrist w along d, its back facing `up`"""
    w, d, up = (np.array(q, float) for q in (w, d, up)); d /= np.linalg.norm(d); up -= d * (up @ d); up /= np.linalg.norm(up); s = np.cross(up, d)
    v.tube([tuple(w) + (r * .62, r * .5), tuple(w + d * r * 1.2) + (r * .95, r * .42), tuple(w + d * r * 2.1) + (r * .98, r * .36)], .03, side=tuple(s))
    for i, (o, L) in enumerate(((-.72, 1.55), (-.24, 1.85), (.24, 1.75), (.70, 1.4))):
        b = w + d * r * 2.0 + s * o * r; m = b + d * r * L * .55 - up * r * curl * .5; e = m + d * r * L * .45 * (1 - curl * .6) - up * r * (curl * 1.1 + .15); v.tube([tuple(b) + (r * .25,), tuple(m) + (r * .24,), tuple(e) + (r * .19,)], .012)
    b = w + d * r * .8 + s * thumb * r * .8; v.tube([tuple(b) + (r * .30,), tuple(b + (d * .7 + s * thumb * .6) * r) + (r * .27,), tuple(b + (d * 1.5 + s * thumb * .55 - up * curl * .6) * r) + (r * .20,)], .015)
crest = lambda p, a=.32: np.where(p - np.floor(p) < a, sstep(0, a, p - np.floor(p)), 1 - sstep(a, 1, p - np.floor(p))) - .5      # a fold: steep on one side, sloping off on the other
def trousers(v):
    # each leg a wide tube of cloth. Its folds run slantwise round the leg, as on the great pleated piece of a limb that lies beside the statue and on the
    # engraving of 1876; over the ground the cloth spreads in upright pleats round the heel and leaves the shoe free (excavator's plate XXXII)
    for s, cx0, cz0, cx1, cz1, yaw in ((-1, -.385, .03, -.40, .11, -.54), (1, .365, .0, .27, .13, .16)):
        cx, cz = cx1, cz1
        def fn(x, y, z, s=s, yaw=yaw, A=(cx0, cz0, cx1, cz1)):
            t = np.clip((2.95 - y) / 2.95, 0, 1); cx = A[0] + (A[2] - A[0]) * t; cz = A[1] + (A[3] - A[1]) * t; a = np.interp(t, [0, .2, .5, .72, .88, 1], [.372, .365, .318, .290, .315, .40]); b = np.interp(t, [0, .2, .5, .72, .88, 1], [.345, .335, .300, .275, .300, .37])
            X = x - cx; Z = z - cz; an = np.arctan2(X, Z) - yaw; an = (an + math.pi) % (2 * math.pi) - math.pi; r = np.sqrt(X * X + Z * Z); q = lambda k, l, sd, s=s: vnoise(np.stack([np.ravel(np.cos(an) * k), np.ravel(y * l), np.ravel(np.sin(an) * k + s * 7)], 1), sd).reshape(x.shape)
            w, w2, w3 = q(1.5, 1.1, 3), q(2.2, 2.3, 5), q(1.2, .9, 8); slant = s * an * 5 / (2 * math.pi)
            f = crest(y * 3.5 + slant + 1.05 * w + .30 * w2) * (.58 + .62 * w3) + .45 * crest(y * 7.1 + 2 * slant + 1.3 * w2 + .6, .4) * (.4 - .6 * w)
            up = crest(an * 13 / (2 * math.pi) + .35 * np.sin(y * 4 + 3 * w) + .5 * w2, .4); m = sstep(.70, .97, t)
            R = 1 / np.sqrt((np.sin(an) / a) ** 2 + (np.cos(an) / b) ** 2) + .066 * f * (1 - .85 * m) * sstep(0, .10, t) + .075 * up * m
            hem = .005 + .215 * sstep(.45, .95, np.cos(an)) + .02 * up; return np.maximum((r - R) * .70, np.maximum(hem - y, y - 2.98))
        v.field(fn, (min(cx0, cx1) - .62, -.02, -.66), (max(cx0, cx1) + .62, 3.0, .74), .03); shoe(v, (cx + .01, 0, cz + .11), yaw)
        c, d = math.cos(yaw), math.sin(yaw)
        for e in (-1, 1):       # the shoe's ribbons: pleated bands coming down beside the ankle and curling out over the ground
            P = [(e * .16, .30, .06), (e * .24, .20, .14), (e * .34, .075, .16), (e * .47, .05, .10), (e * .53, .045, -.01), (e * .46, .04, -.08)]; W = [(cx + .01 + px * c + pz * d, py, cz + .11 + pz * c - px * d) for px, py, pz in P]
            for o, rr in zip(np.linspace(-.125, .125, 9), (.016, .018, .019, .020, .020, .020, .019, .018, .016)): v.tube([(p[0] + o * (.55 + .6 * min(i / 3, 1)) * e * c * .9, p[1], p[2] + o * .9, rr) for i, p in enumerate(W)], .012)
def shoe(v, at, yaw, k=.02):
    """1.1 m long, 0.36 broad, 0.25 high: a smooth slipper with a full round toe, a faint panel over the instep and the stub of a strap at its outer side"""
    c, s_ = math.cos(yaw), math.sin(yaw); at = np.array(at, float); W = lambda x, y, z: tuple(at + np.array([x * c + z * s_, y, z * c - x * s_])); sd = (c, 0, -s_)
    v.tube([W(0, .12, -.30) + (.14, .12), W(0, .15, -.05) + (.155, .155), W(0, .135, .22) + (.168, .135), W(0, .120, .45) + (.182, .120), W(0, .105, .62) + (.165, .103), W(0, .09, .72) + (.10, .080)], .03, side=sd, p=2.3)
    v.tube([W(0, .24, -.10) + (.13, .13), W(0, .30, -.16) + (.14, .14)], .045, side=sd)
    v.tube([W(e, y, z) + (.005,) for e, y, z in ((-.07, .262, .20), (-.085, .235, .46), (-.045, .215, .575), (.045, .215, .575), (.085, .235, .46), (.07, .262, .20))], .006, 'cut')
    v.ell(W(.165, .15, .40), (.030, .022, .050), .02)
def coat(v):
    # the coat's skirt, whole: it goes on from the stone that is there, falling over the thighs in soft pleats to a waving hem
    def fn(x, y, z):
        t = np.clip((2.98 - y) / .62, 0, 1); an = np.arctan2(x, z); r = np.sqrt(x * x + (z - .01) ** 2); w = vnoise(np.stack([np.ravel(np.cos(an) * 2.2), np.ravel(y * 1.2), np.ravel(np.sin(an) * 2.2)], 1), 23).reshape(x.shape)
        p = crest(an * 19 / (2 * math.pi) + .28 * np.sin(y * 6 + 3 * w) + .9 * w, .35); a, b = .735 + .065 * t, .385 + .085 * t
        R = 1 / (np.abs(np.sin(an) / a) ** 2.4 + np.abs(np.cos(an) / b) ** 2.4) ** (1 / 2.4) + .055 * p * (.25 + .75 * t); R = R + .062 * np.exp(-((an + .74) / .36) ** 2); R = R - .075 * sstep(2.93, 3.20, y) - .10 * sstep(3.14, 3.30, y); return np.maximum((r - R) * .8, np.maximum(2.36 + .07 * p + .03 * np.sin(an * 5) - y, y - 3.32))
    v.field(fn, (-1.0, 2.20, -.75), (1.0, 3.36, .75), .045)
def restore(v):
    """the measured stone (measured.py) made whole. Kept as measured: face, eyes, neck, breast, belts, ribbon ends, his left hair, the right forearm.
    Compared with what survives elsewhere on him: his right hair (his left one, mirrored), the crown's four stepped merlons, beads and hand (plates of 1935-39)"""
    import head as HD
    X = [v.lo[i] + v.cell * np.arange(v.n[i]) for i in range(3)]; ix = lambda ax, q: int(np.clip(round((q - v.lo[ax]) / v.cell), 0, v.n[ax] - 1))
    # his right hair: the left one through the middle plane of the head
    mid = -.012; j0, j1 = ix(1, 5.27), ix(1, 6.24); i1 = ix(0, -.30); src = v.f[:, j0:j1].copy(); xs = 2 * mid - X[0][:i1]; u = (xs - v.lo[0]) / v.cell; ok = u < v.n[0] - 1.001; i = np.clip(u.astype(int), 0, v.n[0] - 2); t = np.clip(u - i, 0, 1)[:, None, None].astype(np.float32)
    m = np.where(ok[:, None, None], src[i] * (1 - t) + src[i + 1] * t, v.band); w = sstep(-.32, -.38, X[0][:i1])[:, None, None] * sstep(5.27, 5.33, X[1][j0:j1])[None, :, None] * sstep(6.24, 6.20, X[1][j0:j1])[None, :, None]
    # (over the shoulder the stone that is there stays: the smaller distance of the two)
    lowb = sstep(5.40, 5.34, X[1][j0:j1])[None, :, None]; m = np.where(lowb > .5, np.minimum(m, src[:i1]), m); v.f[:i1, j0:j1] = (src[:i1] * (1 - w) + m * w).astype(np.float32)
    # the crown anew from its lower edge up; the hole for the globe's rod stays open under the globe
    j = ix(1, 6.33); w = sstep(6.33, 6.38, X[1][j:])[None, :, None].astype(np.float32); v.f[:, j:] = np.maximum(v.f[:, j:], w * 2 * v.band - v.band); HD.crown(v, 'complete')
    face(v)
    # beads round the neck, about 7 cm thick
    for q in np.linspace(-2.25, 2.25, 25):
        y = 5.20 + .285 * abs(math.sin(min(abs(q), 1.5708))) ** 1.7; r = np.linspace(.85, .08, 300); P = np.stack([r * math.sin(q), 0 * r + y, .02 + r * math.cos(q)], 1)
        f = v.f[tuple(np.clip(np.rint((P - v.lo) / v.cell).astype(int), 0, v.n - 1).T)]; k = np.nonzero(f < 0)[0]; k = [e for e in k if r[e] < .62]
        if len(k): p = P[k[0]]; v.ell((p[0] + .012 * math.sin(q), y, p[2] + .012 * math.cos(q)), (.038, .038, .036), .006)
    # the broken ends of both arms go before the whole arms come
    a, b = ix(1, 4.02), ix(1, 4.74); s = np.abs(X[0] + .01) > .80; h = sstep(4.74, 4.66, X[1][a:b])[None, :, None] * s[:, None, None] * 2 * v.band - v.band; v.f[:, a:b] = np.maximum(v.f[:, a:b], h.astype(np.float32))
    # everything of 1958 goes: concrete and irons; the coat and the legs come whole
    j = ix(1, 2.62); v.f[:, :j] = v.band; build(v)
def face(v):
    """nose, moustache's left half and mouth, beard: their places measured from what is left of them, their form after the plates and the king's reliefs"""
    import head as HD
    on = HD.on
    v.tube([(-.006, 6.07, .478, .028, .034), (-.006, 5.98, .528, .033, .046), (-.006, 5.895, .568, .042, .048), (-.006, 5.855, .560, .037, .036)], .025)
    for e in (-1, 1): v.ell((-.006 + e * .046, 5.866, .500), (.034, .033, .048), .022); v.ell((-.006 + e * .026, 5.828, .540), (.013, .009, .022), .008, 'cut')
    # lids round the big eyes, brows and the rims of the eyeballs: on the measured face, along the lines still to be seen on it (st-2016, plate XXIX)
    zs = np.linspace(.62, .15, 190)
    def on_face(x, y, o=0.):
        P = np.stack([0 * zs + x, 0 * zs + y, zs], 1); f = v.f[tuple(np.clip(np.rint((P - v.lo) / v.cell).astype(int), 0, v.n - 1).T)]; k = np.nonzero(f < 0)[0]; return (x, y, float(zs[k[0]] if len(k) else .3) + o)
    for e in (-1, 1):
        m = -.006; v.ell(on_face(m + e * .150, 6.026, -.040), (.088, .052, .056), .012)
    # the beard, one full rounded mass with a clear lower edge, and the end drawn through a ring, of which the scar runs down the neck
    v.tube([(-.004, 5.80, .23, .294, .160), (-.004, 5.70, .235, .286, .185), (-.004, 5.61, .245, .245, .185), (-.004, 5.545, .26, .170, .150)], .025, p=2.3)
    v.tube([(-.004, 5.56, .345, .090, .070), (-.004, 5.50, .345, .058, .055), (-.004, 5.465, .335, .040, .040)], .02); v.tube([(-.004 + .042 * math.cos(q), 5.462, .335 + .043 * math.sin(q), .013) for q in np.linspace(0, 6.283, 18)], .003); v.tube([(-.004, 5.445, .333, .038, .038), (-.004, 5.39, .325, .054, .046), (-.004, 5.33, .310, .036, .032), (-.004, 5.30, .300, .014, .012)], .01)
    # mouth and the two halves of the moustache, thin and twisted, curling up at the ends
    v.tube([(-.095, 5.712, .455, .008, .03), (-.004, 5.706, .470, .011, .04), (.087, 5.712, .455, .008, .03)], .004, 'cut', side=(0, 1, 0)); v.tube([(-.055, 5.682, .448, .015), (-.004, 5.676, .458, .020), (.047, 5.682, .448, .015)], .014)
    for e in (-1, 1): v.tube([(-.004 + e * .012, 5.765, .482, .017, .02), (-.004 + e * .065, 5.746, .472, .019, .02), (-.004 + e * .125, 5.732, .447, .016, .02), (-.004 + e * .175, 5.738, .417, .012, .015), (-.004 + e * .222, 5.768, .385, .009, .011)], .016, n=40)
def build(v):
    trousers(v); coat(v)
    v.tube([(.70, 4.84, -.07, .16, .20), (.72, 4.62, -.08, .10, .16)], .025, side=(1, 0, 0)); v.tube([(-.70, 4.80, -.08, .16, .20), (-.70, 4.58, -.09, .10, .16)], .025, side=(1, 0, 0))      # where sleeve and coat tore under both arms
    v.tube([(.50, 4.86, -.02, .17, .24), (.535, 4.55, .0, .135, .23), (.53, 4.25, .02, .125, .22), (.50, 4.02, .03, .12, .20)], .045, side=(1, 0, 0))      # his left side, where the ruin has a deep gap
    # his right arm down to the hand on the hip
    v.tube([(-1.00, 4.86, -.16, .270, .26), (-1.22, 4.55, -.22, .245, .24), (-1.36, 4.22, -.26, .225, .22), (-1.34, 3.98, -.26, .205, .20), (-1.18, 3.90, -.22, .185, .18), (-.93, 3.86, -.13, .165, .165)], .045, side=(0, 0, 1)); hand(v, (-.56, 3.545, .26), (.85, -.25, .45), (-.3, .45, .85), .115, .25, -1)
    # his left arm bent to the hilt
    v.tube([(.85, 4.84, -.10, .265, .255), (1.02, 4.50, -.13, .24, .235), (1.13, 4.15, -.12, .22, .215), (1.12, 3.92, -.02, .20, .195), (1.03, 3.80, .16, .165, .165), (.88, 3.72, .33, .125, .13), (.80, 3.69, .40, .10, .105)], .045, side=(1, 0, 0))
    for t in np.linspace(.06, .9, 9):       # gathered sleeves
        for P in ([(1.02, 4.50, -.13), (1.13, 4.15, -.12), .245], [(-1.22, 4.55, -.22), (-1.36, 4.22, -.26), .245]):
            a, b = np.array(P[0]), np.array(P[1]); c = a + (b - a) * t; d = (b - a) / np.linalg.norm(b - a); e = np.cross(d, [0, 0, 1.]); e /= np.linalg.norm(e); g = np.cross(d, e); q0 = t * 9; r = P[2] - .03 * t
            v.tube([tuple(c + e * r * math.cos(q) + g * r * math.sin(q) + d * .035 * math.sin(2 * q + q0)) + (.018,) for q in np.linspace(q0, q0 + 4.2, 14)], .02)
    # the sword: grip, disc pommel, guard, and the long scabbard hanging down his left side
    top, end = np.array([.70, 3.93, .47]), np.array([1.02, 1.10, .30]); d = (end - top) / np.linalg.norm(end - top); at = lambda t: top + d * t
    v.tube([tuple(at(.0)) + (.045,), tuple(at(.36)) + (.05,)], .01); v.ell(at(-.04), (.085, .06, .06), .01); v.tube([tuple(at(.38) + [-.16, 0, .0]) + (.035, .04), tuple(at(.38) + [.16, 0, 0]) + (.035, .04)], .01)
    v.tube([tuple(at(.42)) + (.095, .05), tuple(at(1.6)) + (.088, .045), tuple(at(2.80)) + (.080, .04)], .008, p=3.5); v.tube([tuple(at(2.80)) + (.095, .055), tuple(at(2.92)) + (.075, .05)], .01, p=2.5)
    v.tube([tuple(at(.62)) + (.10, .075), tuple(at(.80)) + (.10, .075)], .01, p=3)
    fw = np.cross(d, [1., 0, 0]); fw *= np.sign(fw[2]) / np.linalg.norm(fw)
    for e in (-1, 0, 1): v.tube([tuple(at(.84) + [e * .074, 0, 0] + fw * .043) + (.011,), tuple(at(1.8) + [e * .069, 0, 0] + fw * .040) + (.010,), tuple(at(2.78) + [e * .064, 0, 0] + fw * .037) + (.009,)], .008)      # rims and midrib of the scabbard
    v.tube([(.60, 3.35, .37, .030, .010), tuple(at(.66) + fw * .046 + [-.09, .02, 0]) + (.030, .010), tuple(at(.71) + fw * .058) + (.030, .010), tuple(at(.76) + fw * .030 + [.10, 0, 0]) + (.030, .010), (.90, 3.14, .16, .034, .014)], .008, side=(0, 1, 0), p=3)      # the strap it hangs by
    hand(v, (.85, 3.705, .37), (-.75, .02, .45), (.35, .75, .55), .115, .75, 1)
def dress(s):
    """the fine work on the whole figure: what the photos show on the stone that is still there (relief.py), looked up by place, its pits and joints
    smoothed; his right hair from his left; between them folds of the same kind by rule; lids, belt, ribbon ends and beard firmer than on the worn stone"""
    import measured, relief, sculpt
    from sdfkit import Skin
    t = Skin(*measured.load(relief.CELL).polys()); d, sure = relief.read(); assert len(d) == len(t.P); relief.smoothed(t, .007); g = relief.Grid(t.P, d, sure); del t
    P = s.P.copy(); x, y, z = P.T; h, k = g.at(P); m = (x < -.30) & (y > 5.27) & (y < 6.24); M = P[m].copy(); M[:, 0] = -.024 - M[:, 0]; h[m], k[m] = g.at(M)
    # on the clothes the folds run down, the pits and scars of 17 centuries do not: the mean along the fall keeps the ones and loses the others
    m = (y > 2.9) & (y < 5.24); H, W = 0, 0
    for e in (-.036, -.024, -.012, 0, .012, .024, .036): c, q = g.at(P[m] + np.array([0, e, 0])); q = q * np.exp(-(e / .026) ** 2) + 1e-6; H, W = H + c * q, W + q
    h[m] = 1.55 * H / W
    a = np.abs(x); beard = (a < .34) * (z > .12) * sstep(5.40, 5.47, y) * sstep(5.98, 5.92, y); gone = np.maximum.reduce([beard, sstep(3.02, 2.92, y), sstep(6.28, 6.33, y), np.exp(-(np.maximum(np.abs(y - 3.945) - .05, 0) / .035) ** 2) * (z > 0), sstep(4.05, 3.95, y) * sstep(-.42, -.50, x), sstep(.70, .80, a) * sstep(5.0, 4.9, y)])
    k = k * (1 - gone); h = h * k; s.D[:] = 0
    # joints and patches of the ruin are smoothed over before the folds go on
    s.relax(np.maximum.reduce([.5 * sstep(2.78, 2.92, y) * sstep(3.35, 3.2, y) * (z > -.3), .5 * np.exp(-((y - 3.945) / .11) ** 2), .5 * sstep(.42, .52, a) * sstep(4.0, 4.1, y) * sstep(4.95, 4.8, y), np.where(y > 5.28, .03, .12)]), 30)
    # folds by rule under both arms and on the skirt's sides where no photo gives them
    q = vnoise(P * np.array([1.6, 2.6, 1.6]), 7); an = np.arctan2(z - .02, a); ph = an * 6.6 + .30 * np.sin(y * 8 + 3 * q + np.where(x > 0, 0, 5.)) + .4 * q; side = sstep(.55, .8, np.abs(s.N[:, 0])) * sstep(3.98, 4.10, y) * sstep(4.85, 4.6, y) * (a < .74)
    s.D += 1.5 * np.clip(h, -.006, .012) + .026 * (1 - k) * side * crest(ph, .28); s.apply()
    G = sculpt.pen(s); sculpt.flames(s, 1.35)
    for w, b, *L in sculpt.LIDS: G('e', w, b, *L, taper=.3)
    H = lambda l: sculpt.px('h', l)[1]
    s.band('hk1', H([(380, 170), (490, 205), (600, 260), (715, 352)]), H([(380, 243), (530, 300), (655, 362), (715, 392)]), .015); s.band('hk1', H([(790, 378), (880, 412), (965, 440)]), H([(790, 446), (850, 476), (965, 512)]), .015)
    for l, w, n in sculpt.TASSELS: c, q = sculpt.px('h', l); s.ladder(c, q, w * 1.06, n, .007, .0065)
    s.apply()
    # the beard in small curls, as a few of them survive along the jaw
    x, y, z = s.P.T; e = np.interp(np.abs(x), [0, .10, .17, .22, .26, .30], [5.66, 5.67, 5.70, 5.76, 5.84, 5.96]); j = .010 * np.stack([vnoise(s.P * 11, 31), vnoise(s.P * 11, 32), vnoise(s.P * 11, 33)], 1)
    s.D += (.62 + .3 * vnoise(s.P * 14, 34)) * sculpt.curls(s.P + j) * (z > .05) * (np.abs(x) < .315) * (1 - sstep(-.012, .010, y - e)) * sstep(5.47, 5.52, y); s.apply()
