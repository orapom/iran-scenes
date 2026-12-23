"""The three pack animals at rest before the mansion (kitlv-81838 at 3840 px; NOTES.md, "The beasts of burden"), sculpted from signed distances in the
places they have to one another in the print, thinned in Blender to one mesh. x to the onlooker's right, y up, z towards the onlooker; origin under the
middle one. Tones: 0 coat, 1 pale muzzle and belly, 2 pale blankets, 3 striped kilim bags, 4 dark cloth, 5 leather and wood, 6 hoof, mane, tail.
What the print hides (the left one's head behind branches, the far sides) follows the other two. Run: python3 beasts.py"""
import numpy as np, pack, sdf
from sdf import ellipsoid as ell, cone, path, smin, smax, step, length, box
S = np.sin; V = lambda *a: tuple(a)
def beast(p, poll, nose, rest, ears, seed):
    """forward +x; withers 1.24 m; poll and nose: where the head is; rest: which hind foot is eased. Returns [(tone, distance), ...]"""
    x, y, z = p; A = np.abs(z); q = (x, y, A)
    b = smin(ell(p, (.02, .98, 0), (.6, .265, .235)), ell(p, (.4, 1.0, 0), (.3, .285, .2)), .14); b = smin(b, ell(p, (-.45, 1.03, 0), (.3, .265, .235)), .12); b = smin(b, ell(p, (.3, 1.17, 0), (.22, .1, .06)), .1); b = smin(b, ell(q, (-.52, .92, .13), (.2, .24, .1)), .1); b = smin(b, ell(q, (.44, .9, .13), (.15, .24, .08)), .08)
    b = b + .008 * np.exp(-((x + .28) / .05) ** 2) * step(1.05, .8, y) + .004 * S(x * 42 + y * 6) * step(.2, .0, np.abs(x - .02)) * step(1.15, .95, y) * step(.75, .85, y)       # flank, a hint of ribs
    N = path(p, [((.5, 1.02, 0), .2), ((.6 * .5 + poll[0] * .5, .52 * 1.12 + poll[1] * .48, 0), .135), ((poll[0] - .03, poll[1] - .05, 0), .1)], .06); b = smin(b, N, .09)
    d = np.array(nose, float) - np.array(poll, float); L = np.hypot(*d); d /= L; n = np.array([d[1], -d[0]]); n = n if n[0] > 0 or d[0] > 0 else -n; at = lambda t, o=0, w=0: (poll[0] + d[0] * t * L + n[0] * o, poll[1] + d[1] * t * L + n[1] * o, w)
    h = smin(cone(q, at(.08, .0, .03), at(.55, .015, .012), .088, .062), cone(q, at(.5, .012, .012), at(.94, .005, .012), .06, .05), .05); h = smin(h, ell(p, at(.26, -.055), (.085, .085, .055)), .05); h = smin(h, ell(q, at(.33, .045, .062), (.024, .02, .014)), .015); h = smax(h, -ell(q, at(.93, .02, .05), (.013, .013, .012)), .006); h = smax(h, -box(p, at(.96, -.028), (.05, .004, .06), .0, ('z', float(np.arctan2(d[1], d[0])))), .005); b = smin(b, h, .05)
    for s in (1, -1):
        e = at(.0, .03, .045 * s); tip = (e[0] - d[0] * ears + .02, e[1] - d[1] * ears + .02, .085 * s); b = smin(b, cone((x, y, z), e, tip, .03, .012), .015)
    legs = None; feet = None
    for s in (1, -1):
        fx = .47 + .035 * s * seed; F = path(p, [((.44, .86, .12 * s), .092), ((fx - .005, .56, .12 * s), .058), ((fx, .5, .12 * s), .05), ((fx, .3, .12 * s), .031), ((fx + .005, .14, .12 * s), .038), ((fx + .04, .07, .12 * s), .036)], .03)
        o = rest == s; hx = -.6 + .05 * s * seed + (.1 if o else 0); H = path(p, [((-.5, .86, .13 * s), .13), ((-.47 + (.05 if o else 0), .68, .13 * s), .088), ((hx - .07, .5, .13 * s), .056), ((hx - .02, .3, .13 * s), .034), ((hx + .0, .14, .13 * s), .04), ((hx + .045, .075 + (.02 if o else 0), .13 * s), .037)], .035)
        l = np.minimum(F, H); legs = l if legs is None else np.minimum(legs, l); f = np.minimum(np.maximum(cone(p, (fx + .045, .09, .12 * s), (fx + .062, .02, .12 * s), .043, .058), -y), np.maximum(cone(p, (hx + .05, .09, .13 * s), (hx + .068, .02, .13 * s), .043, .056), -y)); feet = f if feet is None else np.minimum(feet, f)
    b = smin(b, legs, .05)
    m = path(p, [((.34, 1.24, 0), .02), ((.6 * .5 + poll[0] * .5 - .05, .5 * 1.24 + poll[1] * .5 + .055, 0), .038), ((poll[0] - .02, poll[1] + .05, 0), .028), ((poll[0] + d[0] * .1, poll[1] + d[1] * .1 + .05, 0), .016)], .03) + .009 * S(x * 95 + y * 60) + .006 * S(y * 140)
    t = path(p, [((-.72, 1.1, 0), .03), ((-.8, .98, 0), .042), ((-.81, .7, .02), .056), ((-.79, .42, .02), .03)], .03) + .007 * S(z * 160 + x * 120 + 2 * S(y * 12))
    halter = None
    for a, w in ((.48, .072), (.12, .1)): c = at(a); r = length(*[(p[i] - c[i]) for i in range(3)]); al = (x - c[0]) * d[0] + (y - c[1]) * d[1]; k = np.maximum(np.abs(al) - .011, h - .008); halter = k if halter is None else np.minimum(halter, k)
    ck = smax(h - .007, np.abs((x - at(.3)[0]) * n[0] + (y - at(.3)[1]) * n[1] - .0) - .009, .002); ck = np.maximum(ck, np.maximum(-((x - poll[0]) * d[0] + (y - poll[1]) * d[1]) + .04, ((x - poll[0]) * d[0] + (y - poll[1]) * d[1]) - .27)); halter = np.minimum(halter, ck)
    pale = np.where(length(x - nose[0], y - nose[1], z) < .1, b - .0015, 9)
    return [(0, b), (6, np.minimum(np.minimum(m, t), feet)), (5, halter), (1, pale)]
def lumps(x, y, z, a, k): return a * (S(x * k + 1.7 * S(y * k * .7 + z * 9)) * S(y * k * 1.2 + 1.3 * S(z * k)) + .5 * S(z * k * 1.7 + x * k * .6))
def middle(p):
    """blankets and sheepskins heaped on the back, a dark cloth hanging at the haunch, girths"""
    x, y, z = p; A = np.abs(z); P = beast(p, (.98, 1.3), (1.15, .82), 1, .17, 1)
    r = smin(ell(p, (-.08, 1.24, 0), (.42, .17, .27)), ell(p, (.02, 1.36, .03), (.33, .13, .22)), .06); r = smin(r, ell((x, y, A), (-.3, 1.08, .2), (.27, .2, .1)), .06); r = smin(r, ell((x, y, A), (.1, 1.12, .22), (.22, .18, .08)), .05); r = r + lumps(x, y, z, .014, 22) + .006 * S(y * 70 + 6 * x)
    w = smin(ell(p, (-.26, 1.36, .05), (.26, .075, .2), ('z', .22)), ell(p, (.04, 1.46, 0), (.26, .06, .17), ('z', -.1)), .03) + lumps(x, y, z, .009, 30)
    k = np.maximum(np.abs(length(x + .32, (A - .02) * .4) - .06) - .07, 0) * 0 + smax(box((x, y, A), (-.33, .83, .262), (.19, .28, .024), .012) + .012 * S(x * 38 + y * 5) + .006 * S(y * 21), .52 + .05 * S(x * 14) - y, .01)
    g = smax(np.abs(length((y - .98) / 1.12, z) - .262) - .012, np.abs(x - .24) - .03, .004); return P + [(2, w), (7, r), (4, k), (5, g)]
def right(p):
    """a pair of striped kilim bags, high as the back and hanging to the belly, a rolled rug between them"""
    x, y, z = p; A = np.abs(z); P = beast(p, (.95, .98), (1.16, .6), -1, .17, -1)
    r = smin(box((x, y, A), (-.33, 1.1, .3), (.22, .3, .1), .09), box((x, y, A), (.17, 1.12, .3), (.2, .3, .1), .09), .03); r = smin(r, ell(p, (-.33, 1.42, 0), (.21, .1, .3)), .1); r = smin(r, ell(p, (.17, 1.43, 0), (.19, .09, .3)), .1); r = r + .01 * S(x * 17 + 2 * S(y * 8)) * S(y * 13) + .0025 * S(y * 230) + .012 * step(.95, .75, y) * S(x * 30)
    f = np.maximum(np.minimum(np.abs(A - .37), 9) - .012, np.abs(y - .76 - .02 * S(x * 60)) - .05); f = np.maximum(f, np.minimum(np.abs(x + .33) - .2, np.abs(x - .17) - .18)) + .008 * S(x * 190)
    return P + [(3, r), (3, f)]
def left(p):
    """a wooden pack saddle on a felt, its pad stuffed, a pale cloth thrown over, a rope"""
    x, y, z = p; A = np.abs(z); P = beast(p, (1.0, 1.36), (1.2, .93), -1, .18, 1)
    s = smax(smin(ell(p, (.02, 1.12, 0), (.36, .19, .29)), box((x, y, A), (.02, 1.08, .24), (.28, .17, .05), .04), .05), .86 - y, .02) + .006 * S(x * 26) * S(y * 31)
    w = None
    for c in (-.2, .24): k = smax(np.abs(length((y - 1.12) * .85, z) - .235) - .024, np.maximum(np.abs(x - c - (y - 1.2) * (.3 if c > 0 else -.2)) - .025, 1.16 - y), .006); w = k if w is None else np.minimum(w, k)
    w = np.minimum(w, box((x, y, A), (.02, 1.25, .175), (.26, .02, .014), .006)); c = smin(ell(p, (-.2, 1.33, .02), (.17, .06, .2), ('z', .2)), ell((x, y, A), (-.22, 1.13, .285), (.13, .17, .03)), .05) + lumps(x, y, z, .009, 26); g = smax(np.abs(length((y - .98) / 1.12, z) - .262) - .011, np.abs(x - .2) - .025, .004)
    return P + [(7, s), (5, w), (2, c), (5, g)]
def sack(p): x, y, z = p; return [(2, smin(ell(p, (0, .09, 0), (.36, .13, .22)), ell(p, (.2, .1, .05), (.18, .1, .16)), .05) + lumps(x, y, z, .012, 20))]
# place [x, z], facing (1 right, -1 left), a small turn, form, box, triangles near and far
HERD = [(0, 0, 1, .06, middle, 9500, 1500), (2.42, .25, -1, -.12, right, 8500, 1400), (-1.95, -.35, -1, .1, left, 9500, 1500), (-1.2, -.62, 1, .3, sack, 700, 160)]
if __name__ == '__main__':
    LV = [[], []]
    for X, Z, face, turn, form, near, far in HERD:
        F = lambda p: np.minimum.reduce([d for _, d in form(p)]); lo, hi, h = ((-.6, -.02, -.4), (.6, .3, .4), .012) if form is sack else ((-.95, -.02, -.46), (1.36, 1.62, .46), .0115)
        P, T = sdf.mesh(F, np.array(lo), np.array(hi), h); print(form.__name__, len(T))
        for k, (p, t) in enumerate(pack.thin(P, T, [near, far])):
            D = form([p[:, 0], p[:, 1], p[:, 2]]); tone = np.array([c for c, _ in D])[np.argmin(np.stack([d for _, d in D]), 0)]; n = sdf.normals(F, p, .004); a = sdf.ao(F, p, n, (.02, .05, .12, .25)); a = a * (.75 + .25 * step(.0, .25, p[:, 1]))
            stripe = tone == 3; u = p[:, 1] * 11.5 + .25 * np.sin(p[:, 0] * 9); tone = np.where(stripe, 8 + (np.floor(u * 2) % 5).astype(int), tone)                      # 8..12: the kilim's bands
            c, s = np.cos(turn), np.sin(turn); R = lambda v: np.stack([(v[:, 0] * c + v[:, 2] * s) * face, v[:, 1], (-v[:, 0] * s + v[:, 2] * c) * face], 1); LV[k].append((R(p) + [X, 0, Z], R(n), a, tone, t))
    out = []
    for L in LV: o = np.cumsum([0] + [len(q[0]) for q in L]); out.append(tuple(np.concatenate([q[i] for q in L]) for i in range(4)) + (np.concatenate([q[4] + o[i] for i, q in enumerate(L)]),))
    pack.write('beasts', out, 'three pack animals at rest, a sack beside them: x to the right, y up, z to the onlooker, metres')
