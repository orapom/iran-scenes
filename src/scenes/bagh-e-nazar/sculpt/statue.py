"""The statue of Shapur in the pool, sculpted from signed distances after shapur-2 read at 1009 px to the metre (NOTES.md, "The statue, read again"):
the body and the head in two pieces that run into each other, thinned in Blender. x to the viewer's right, y up from the soles, z to the viewer.
Run: python3 statue.py [preview prefix] ('look' as second word: only the preview)"""
import numpy as np, sys, pack, sdf
from sdf import ellipsoid as ell, cone, path, smin, smax, step, length, box
X = lambda px: (px - 1448) / 1009; Y = lambda py: (3120 - py) / 1009; S = np.sin
def flat(p, a, b, ra, rb, k, dz=0):
    """a round cone pressed flat front to back: k = depth over width"""
    q = [p[0], p[1], (p[2] - dz) / k]; return cone(q, (a[0], a[1], (a[2] - dz) / k), (b[0], b[1], (b[2] - dz) / k), ra, rb) * min(1, k * 1.1)
def trowel(x, y, z, a=.0026):
    """the smoothed render: runs of the trowel, mostly upright, small hollows"""
    u = x + z * .8; return a * (S(u * 71 + 2.2 * S(y * 5.1 + u * 9)) * S(y * 9.3 + 1.7 * S(u * 23)) + .6 * S(u * 133 + 3 * S(y * 11)) * S(y * 17 + u * 40) + .5 * S(u * 29 + y * 31 + 2 * S(y * 47)))
def body(p):
    x, y, z = p; d = None
    # legs: broad straight trousers that nearly touch, 0.23 m each from the hem to the shoe; blunt shoes
    for s, xa, xb in ((-1, -.129, -.137), (1, .141, .145)):
        l = flat(p, (xa * .92, 1.03, 0), (xb * .92, .13, -.012), .119, .112, .92); l = smin(l, flat(p, (xb * .92, .3, -.05), (xb * .92, .02, -.07), .09, .098, .8, -.05), .05)
        a = np.arctan2(z, x - xb); l = l + .0035 * S(a * 7 + s + y * 3) * step(1.0, .5, y) + .008 * step(.6, .1, y) * S(a * 9 + y * 11) * step(.05, -.05, z)
        f = smin(ell(p, (xb + s * .004, .07, .06), (.071, .088, .12)), ell(p, (xb + s * .01, .045, .15), (.066, .058, .085)), .04); f = f + .0022 * S(y * 150 + z * 30) * step(.12, .02, y); l = smin(l, f, .03); d = l if d is None else np.minimum(d, l)
    d = smin(d, box(p, (.0, .5, -.12), (.2, .48, .02), .015) + .009 * S(x * 47 + 2 * S(y * 7)), .05)
    # the tunic's skirt to y 1.01, a sharp hem; shallow upright folds
    r = length(x - .008, z / .72); R = .232 + .036 * step(1.42, 1.05, y); a = np.arctan2(z / .72, x - .008); t = (r - R) * .78 + .0045 * S(a * 11 + 2 * S(y * 6)) * step(1.42, 1.1, y) + .0028 * S(a * 23 + y * 8); d = smin(d, smax(t, np.maximum(1.008 + .004 * S(a * 9) - y, y - 1.44), .008), .01)
    # trunk, breast, shoulders sloping from the neck
    b = flat(p, (.01, 1.4, .0), (.0, 1.64, .008), .212, .235, .74); b = smin(b, ell(p, (.0, 1.67, .008), (.272, .19, .178)), .06)
    for s in (-1, 1): b = smin(b, ell(p, (s * .122, 1.7, .092), (.125, .1, .072)), .05); b = smin(b, ell(p, (s * .272, 1.755, -.004), (.125, .108, .114)), .07); b = smin(b, cone(p, (s * .06, 1.875, -.02), (s * .25, 1.805, -.01), .06, .065), .05)
    b = smin(b, cone(p, (-.02, 1.8, -.012), (-.028, 2.0, .0), .108, .09), .045); b = b + .005 * S(y * 41 + 2.1 * S(x * 12)) * step(1.62, 1.44, y) * step(1.36, 1.42, y) + .0045 * S(x * 38 + 1.5 * S(y * 13)) * step(1.5, 1.6, y) * step(1.76, 1.66, y); d = smin(d, b, .035)
    # the arms in sleeves with slanting creases; hands
    w = .0022 * S(y * 62 + x * 45 + 2 * S(x * 21)) + .0014 * S(y * 115 - x * 60)
    L = smin(cone(p, (-.318, 1.755, -.005), (-.352, 1.5, -.03), .093, .079), cone(p, (-.352, 1.5, -.03), (-.262, 1.362, .098), .079, .058), .03) + w; Rr = smin(cone(p, (.322, 1.755, -.005), (.345, 1.53, .0), .095, .08), cone(p, (.345, 1.53, 0), (.318, 1.41, .135), .08, .06), .03) + w
    d = smin(smin(d, L, .035), Rr, .035)
    h = smin(ell(p, (-.232, 1.33, .15), (.056, .062, .036), ('z', .5)), cone(p, (-.262, 1.362, .11), (-.235, 1.335, .145), .046, .04), .02)
    for i in range(4): x0, y0 = -.225 + i * .003, 1.352 - i * .026; h = smin(h, path(p, [((x0, y0, .172), .0165), ((x0 + .05, y0 - .024, .188), .0155), ((x0 + .092 - i * .006, y0 - .056, .18), .0135)], .008), .006)
    h = smin(h, path(p, [((-.25, 1.375, .14), .018), ((-.2, 1.39, .172), .015)], .01), .012); d = smin(d, h, .008)
    q = ell(p, (.296, 1.395, .185), (.056, .068, .05))
    for i in range(4): y0 = 1.437 - i * .031; q = smin(q, path(p, [((.342, y0, .185), .0185), ((.322, y0 - .002, .232), .0185), ((.274, y0 - .003, .24), .017), ((.25, y0 - .003, .212), .0155)], .008), .005)
    q = smin(q, path(p, [((.325, 1.45, .2), .02), ((.285, 1.452, .235), .018)], .01), .01); d = smin(d, q, .008)
    # the sword: a round pommel over the fist, guard, a flat sheath to y 0.25
    g = smin(cone(p, (.285, 1.44, .2), (.283, 1.475, .2), .024, .026), ell(p, (.283, 1.495, .2), (.036, .021, .034)), .012); g = smin(g, ell(p, (.272, 1.285, .185), (.034, .03, .03)), .01); d = np.minimum(d, g); d = smin(d, box(p, (.303, .755, .075), (.036, .51, .024), .012, ('x', .1)) + .002 * S(y * 33), .012)
    # belts: a drawn cord at the waist, the sagging belt with its knot, two pairs of ribbed ends, tabs on the left
    rr = length(x - .008, z / .74); by = 1.402 + .004 * S(a * 13); d = smin(d, length((rr - .232) * .8, y - by) - .011, .006); d = smax(d, -(length((rr - .24) * .8, y - by + .02) - .008), .008)
    f = step(-.02, .06, z); sy = 1.318 + .9 * (x - .02) ** 2 - .165 * x; e = np.maximum(np.abs(y - sy) - .023, np.abs(rr - .247) * .8 - .008) + .004 * (1 - f) * 9; d = smin(d, e, .004); d = smin(d, length((rr - .256) * .8, np.abs(y - sy) - .021) - .0045 + .05 * (1 - f), .003)
    zf = lambda x0: .74 * np.sqrt(max(0, .258 ** 2 - (x0 - .008) ** 2))
    d = smin(d, ell(p, (.135, 1.3, zf(.135) + .008), (.027, .032, .022)), .006)
    for x0, y0, l, a0 in ((-.06, 1.238, .052, .03), (.004, 1.235, .05, .0), (.083, 1.2, .078, -.12), (.142, 1.195, .076, .06)):
        c = (x0, y0, zf(x0) + .003 + .02 * (1.3 - y0)); qx, qy, qz = sdf.local(p, c, ('z', a0)); d = smin(d, np.maximum(box(p, c, (.024 if x0 < .05 else .018, l, .011), .005, ('z', a0)), -9) - .0032 * S(qy * 300) * step(l, l - .01, np.abs(qy)), .004)
    # the slanting strap between two raised edges, the opening of the collar
    for ax, ay, bx, by2, wd, h0 in ((-.118, 1.85, .08, 1.49, .021, .009), (.064, 1.9, -.012, 1.735, .004, .007)):
        vx, vy = bx - ax, by2 - ay; t = np.clip(((x - ax) * vx + (y - ay) * vy) / (vx * vx + vy * vy), 0, 1); e = length(x - ax - vx * t, y - ay - vy * t); d = d - np.where(z > 0, h0 * np.exp(-((e - wd) / .0065) ** 2) - (.004 * step(wd, wd - .008, e) if wd > .01 else 0), 0)
    d = smin(d, length(length(x + .02, z * .95) - .118, y - 1.872 + z * .32) - .012, .012)
    return np.minimum(d + trowel(x, y, z), box(p, (.02, -.014, .03), (.43, .02, .25), .01) + .004 * S(x * 31) * S(z * 27))
def head(p):
    # the head stands 3 cm left of the middle, turned a little to that side
    x0, y, z0 = p; c, s = np.cos(-.1), np.sin(-.1); x0 = x0 + .03; x, z = x0 * c - z0 * s, x0 * s + z0 * c; p = (x, y, z); A = np.abs(x); q = (A, y, z)
    h = smin(ell(p, (0, 2.125, .0), (.105, .15, .122)), ell(p, (0, 2.04, .034), (.094, .1, .094)), .05); h = smin(h, ell(p, (0, 2.18, .042), (.1, .05, .082)), .03)
    # brow: one long ridge over each eye down to the nose; eyes wide, heavy lidded, blank; cheekbones
    h = smin(h, path(q, [((.013, 2.166, .131), .0085), ((.045, 2.183, .127), .0085), ((.082, 2.172, .098), .007)], .008), .008); h = smax(h, -ell(q, (.05, 2.146, .131), (.04, .027, .019)), .012)
    h = smin(h, ell(q, (.05, 2.145, .103), (.034, .021, .0235)), .003); h = smin(h, path(q, [((.017, 2.143, .118), .003), ((.034, 2.161, .124), .0034), ((.062, 2.163, .118), .0034), ((.085, 2.144, .098), .003)], .003), .004); h = smin(h, path(q, [((.018, 2.141, .117), .0024), ((.036, 2.126, .121), .0027), ((.062, 2.125, .115), .0027), ((.084, 2.141, .098), .0024)], .003), .004)
    h = smin(h, ell(q, (.064, 2.095, .09), (.028, .028, .024)), .025)
    # the nose, long and straight, its wings and nostrils; lips under a moustache drawn out in two points
    n = path(p, [((0, 2.172, .121), .0115), ((0, 2.12, .143), .0125), ((0, 2.092, .157), .0165)], .01); n = smin(n, ell(q, (.0175, 2.09, .142), (.0125, .0105, .0135)), .006); n = smax(n, -ell(q, (.0095, 2.079, .152), (.0048, .004, .007)), .003); h = smin(h, n, .008)
    # beard: over the jaw in rows of small round curls, then a tuft bound below the chin and combed out
    bd = smin(ell(p, (0, 2.0, .056), (.098, .064, .076)), ell(q, (.085, 2.06, .03), (.024, .06, .05)), .02); an = np.arctan2(x, z + .02); row = np.round((y - 1.94) / .0135); u = an * 11.5 + (row % 2) * .5; du = (u - np.round(u)) * .0105; dv = (y - 1.94 - row * .0135) * .8; bd = bd + .0046 - .0085 * np.clip(1 - (du * du + dv * dv) / .0056 ** 2, 0, 1) ** .5
    bd = np.where(y > 2.085, bd + (y - 2.085) * .5, bd); tip = smin(cone(p, (0, 1.95, .108), (0, 1.905, .122), .034, .04), ell(p, (0, 1.892, .124), (.047, .02, .036)), .008) + .0024 * S(x * 330 + S(y * 60)); lob = np.abs(((x + .06) / .0165) % 1 - .5) * .0165; tip = smin(tip, length(lob, y - 1.886, np.maximum(np.abs(z - .124) - .03, 0) + np.maximum(np.abs(x) - .04, 0) * 3) - .0085, .003)
    h = smin(h, smin(bd, tip, .01), .006); h = smax(h, -ell(p, (0, 2.036, .148), (.034, .0035, .014)), .003); h = smin(h, ell(p, (0, 2.029, .126), (.026, .0088, .013)), .003); h = smin(h, ell(q, (.01, 2.043, .131), (.017, .0055, .01)), .002)
    m = path(q, [((.003, 2.066, .147), .0125), ((.034, 2.058, .138), .0115), ((.064, 2.05, .114), .0092), ((.092, 2.056, .082), .0045)], .006) - .0013 * S(A * 300 + y * 380); h = smin(h, m, .003)
    # the hair: on each side three thick locks that spring from under the crown, wave down and out, each of three strands, each rolled up in a big knob
    for sd, far in ((-1, .297), (1, .345)):
        xs = x0 * sd; t = np.clip((xs - .085) / (far - .085), 0, 1); H = None
        for i in range(3):
            top = 2.176 - i * .042; end = (2.082 if sd < 0 else 2.104) - i * .071; ph = i * .8 + sd; yy = top + (end - top) * t ** (.62 + .12 * i) + (.0105 * S(xs * 55 + ph) + .005 * S(xs * 97 + 2.3 * ph)) * step(0, .25, t); zz = -.012 + .013 * (i % 2) + .008 * S(xs * 60 + ph) - .02 * t; ex = np.maximum(.085 - xs, 0) + np.maximum(xs - far + .02, 0)
            k = length(ex, (y - yy) * .92, (z0 - zz) * .74) - .0415; k = k - (.0042 + .0012 * S(xs * 31 + ph)) * np.cos((y - yy) * 6.283 / .0275 + .5 * S(xs * 40)) * step(.046, .026, np.abs(y - yy)); kn = length(xs - far + .012, y - end, z0 - .0); sp = np.arctan2(y - end, xs - far + .012); kk = length(kn * 1.0, 0) - .041 - .004 * S(sp * 1 + kn * 0 + length(xs - far + .012, y - end) * 165); back = ell((xs, y, z0), (far - .02, end, -.055), (.042, .038, .045)); k = smin(smin(k, kk, .005), back, .012); H = k if H is None else smin(H, k, .004)
        h = smin(h, H, .008)
    # the crown: a double band, four stepped battlements leaning out, chipped, and the great globe, fluted low down, an iron ring on top
    r = length(x, z); a = np.arctan2(x, z) + .1; Rb = .121 + np.maximum(y - 2.245, 0) * .4; h = smin(h, np.maximum(np.abs(r - .121) - .016, np.abs(y - 2.225) - .034), .006); h = smin(h, length((r - .137), np.abs(y - 2.208) - .0) - .006, .004); h = smin(h, length(r - .137, y - 2.25) - .005, .004)
    k4 = a / (np.pi / 2); da = np.abs(k4 - np.round(k4)) * 2; arc = da * (np.pi / 4) * .15; chip = .006 * S(a * 37 + 1.3) + .004 * S(a * 91); tp = 2.268 + np.where(arc < .031, .108, np.where(arc < .062, .072, np.where(arc < .09, .036, .0))) + chip; cr = np.maximum(np.maximum(np.abs(r - Rb) - .0155, y - tp), 2.22 - y) * .75; h = smin(h, cr, .005)
    h = smin(h, cone(p, (0, 2.2, 0), (.012, 2.35, 0), .121, .127), .004)   # the globe sits closed on the crown
    gy = y - 2.42; gr = length(x0 - .022, gy * .985, z0) - .161; gl = gr + .0048 * np.abs(S(np.arctan2(x0 - .022, z0) * 11)) ** .7 * step(.13, -.05, gy) * step(.0, .06, length(x0 - .022, z0)); h = smin(h, gl, .008); h = np.minimum(h, length(length(x0 - .024, y - 2.588) - .024, z0) - .0058)
    h = smin(h, cone(p, (0, 1.84, -.012), (0, 2.02, .0), .102, .092), .03); return np.maximum(h + trowel(x0, y, z0, .0012), 1.845 - y)
if __name__ == '__main__':
    parts = [sdf.mesh(body, np.array([-.5, -.05, -.3]), np.array([.5, 1.96, .36]), .0062), sdf.mesh(head, np.array([-.42, 1.83, -.24]), np.array([.42, 2.64, .24]), .0036)]; print([len(t) for _, t in parts])
    small = sys.argv[1:] == ['small']; LV = [[], []]
    for (P, T), F, n in zip(parts, (body, head), ((22000, 2600), (34000, 3800))):
        for k, (p, t) in enumerate(pack.thin(P, T, n)):
            f = lambda q: F(q); nn = np.concatenate([sdf.normals(f, p[i:i + 20000], .0022 if k == 0 else .005) for i in range(0, len(p), 20000)]); LV[k].append((p, nn, sdf.ao(f, p, nn, (.012, .03, .07, .15)), t))
    out = []
    for L in LV: o = len(L[0][0]); out.append((np.concatenate([q[0] for q in L]), np.concatenate([q[1] for q in L]), np.concatenate([q[2] for q in L]), None, np.concatenate([L[0][3], L[1][3] + o])))
    pack.write('statue', out, 'the statue of Shapur: x to the right, y up from the soles, z to the front, metres')
