# The people and horses of Shapur I's reliefs, put together from their traced points (metres on the panel).
import numpy as np
from kit import Body, stroke, fan, curls, head, hand, spline

def leg(p, P, foot, z=0.05, folds=6, f=0.72, bare=False, seed=0, cuff=None):
    """hip to ankle [(u, v, r)...], then the toe (u, v); folds of thin trousers down the outer side"""
    g = np.random.default_rng(int(abs(P[0][0]) * 997) + seed); a = P[-1]; B = Body(p, z, 0.03).tube(P, f)
    d = np.hypot(foot[0] - a[0], foot[1] - a[1]) or 1; B.tube([(a[0], a[1] - .005, a[2] * .95), ((a[0] + foot[0]) / 2, (a[1] + foot[1]) / 2 - .004, a[2] * .86), (foot[0], foot[1], a[2] * .55)], 0.8, 0.005).put()
    Q = spline(P, 8); n = len(Q)
    if bare: k = Q[int(n * .5)]; Body(p, z + k[2] * f * .55, 0).egg(k[0], k[1], k[2] * .55, k[2] * .6, k[2] * .28).put(0.02); stroke(p, [(k[0] - k[2] * .6, k[1] - k[2] * .75), (k[0], k[1] - k[2]), (k[0] + k[2] * .6, k[1] - k[2] * .7)], -.006, .008, B.mask)
    else:
        for i in range(folds):   # long quiet folds that gather towards the outer side of the shin
            t0 = g.uniform(.18, .55); t1 = min(.97, t0 + g.uniform(.25, .45)); x0 = g.uniform(.25, .95) * (1 if i % 3 else -1); e = g.uniform(-.25, .25); S = Q[int(t0 * n):int(t1 * n):max(1, int(n * .12))]
            L = [(q[0] + q[2] * (x0 + e * j / max(1, len(S)) + .06 * np.sin(j * 1.7 + i)), q[1]) for j, q in enumerate(S)]; k = g.uniform(.5, 1.1)
            if len(L) > 2: stroke(p, L, -.0065 * k, .008, B.mask); stroke(p, [(x + .013, y) for x, y in L], .0045 * k, .009, B.mask)
        for i in range(3): q = Q[int(n * (.80 + .07 * i))]; stroke(p, [(q[0] - q[2], q[1] + .02), (q[0], q[1] - .012), (q[0] + q[2], q[1] + .015)], -.008, .008, B.mask)
    if cuff: q = Q[int(n * cuff)]; stroke(p, [(q[0] - q[2], q[1] + .01), (q[0], q[1] - .012), (q[0] + q[2], q[1] + .01)], .010, .011, B.mask)
    return B

def sleeve(p, P, z=0.10, f=0.75, folds=5, k=0.03):
    """an arm, shoulder to wrist, with the creases of its sleeve across it"""
    B = Body(p, z, k).tube(P, f).put(); Q = spline(P, 8); g = np.random.default_rng(int(abs(P[-1][0]) * 771))
    for i in range(folds):
        j = int(np.clip((i + .7 + g.uniform(-.25, .25)) / (folds + .4), .05, .95) * (len(Q) - 1)); q = Q[j]; t = Q[min(j + 1, len(Q) - 1)] - Q[max(j - 1, 0)]; t = t / (np.hypot(t[0], t[1]) + 1e-9); o = np.array([-t[1], t[0]]); s = g.choice([-1, 1]); e = g.uniform(-.5, .5)
        a = q[:2] + o * q[2] * s; b = q[:2] - o * q[2] * .35 * s + t[:2] * q[2] * (.8 + e); m = (a + b) / 2 + t[:2] * q[2] * .1; stroke(p, [a, m, b], -.0085, .009, B.mask); stroke(p, [a + t[:2] * .016, m + t[:2] * .016, b + t[:2] * .016], .006, .009, B.mask)
    q = Q[-2]; t = Q[-1] - Q[-3]; t = t / (np.hypot(t[0], t[1]) + 1e-9); stroke(p, [(q[0] - t[1] * q[2], q[1] + t[0] * q[2]), (q[0] + t[1] * q[2], q[1] - t[0] * q[2])], .009, .009, B.mask, taper=False)
    return B

def torso(p, sh, waist, z=0.08, h=0.10, collar=None, chest=True, folds=0):
    (a, b, v), (c, d, w) = sh, waist; m = (a + b) / 2; y = (v - w)
    B = Body(p, z, 0.03).swell([(a, v - .09), (a + .035, v - .01), (m - .09, v + .05), (m + .09, v + .05), (b - .035, v - .01), (b, v - .09), (b - .035, v - .45 * y), (d, w + .10), (d - .005, w), (c + .005, w), (c, w + .10), (a + .035, v - .45 * y)], h, 0.13).put()
    if chest:
        for s in (-1, 1): Body(p, 0, 0); stroke(p, [(m + s * .03, v - .42 * y), (m + s * .12, v - .47 * y), (m + s * (b - a) * .40, v - .33 * y)], -.010, .018, B.mask)
        stroke(p, [(m, v - .1), (m + .004, v - .4 * y), (m, w + .06)], -.007, .02, B.mask)
    if collar:
        for i, r in enumerate((.085, .115)): stroke(p, [(collar[0] - r, collar[1] + .035), (collar[0] - r * .6, collar[1] - r * .45), (collar[0], collar[1] - r * .72), (collar[0] + r * .6, collar[1] - r * .45), (collar[0] + r, collar[1] + .035)], .009 if i == 0 else -.007, .010, B.mask)
    if folds: fan(p, [(a + .06, v - .06), (m, v - .02), (b - .06, v - .06)], [(c + .02, w + .02), ((c + d) / 2, w + .02), (d - .02, w + .02)], folds, .007, .010, B.mask)
    return B

def belt(p, a, b, v, z=0.0, ties=True, sag=0.012, mask=None):
    m = (a + b) / 2; stroke(p, [(a, v), (m, v - sag), (b, v)], .014, .014, None, 1.6, taper=False); stroke(p, [(a, v - .027), (m, v - sag - .027), (b, v - .027)], -.012, .008, None, taper=False)
    if ties:
        for s in (-1, 1):
            t = np.linspace(0, np.pi, 6); stroke(p, np.c_[m + s * (.055 - .048 * np.cos(t)), v - sag - .05 * np.sin(t) - .01], .012, .010, taper=False)
        zz = 0; Body(p, z, 0).egg(m, v - sag, .034, .034, .035).put(); stroke(p, [(m - .02, v - sag), (m, v - sag - .02), (m + .02, v - sag), (m, v - sag + .02), (m - .02, v - sag)], -.007, .006)

def skirt(p, top, hem, z=0.075, h=0.085, folds=7, scallop=None, border=True, d=.009):
    """top (u0, u1, v), hem [(u, v) ... left to right]"""
    (a, b, v) = top; H = [tuple(q) for q in hem]; L = spline(H, 8); P = [(a, v), (b, v), ((b + H[-1][0]) / 2 + .02, (v * .5 + H[-1][1] * .5))] + [tuple(q) for q in L[::-1][:, :2]] + [((a + H[0][0]) / 2 - .02, v * .5 + H[0][1] * .5)]
    B = Body(p, z, 0.02).swell(P, h, 0.10, smooth=False).put()
    if folds: fan(p, [(a + .01, v * .8 + H[0][1] * .2), ((a + b) / 2, v * .55 + H[len(H) // 2][1] * .45), (b - .01, v * .8 + H[-1][1] * .2)], [(q[0], q[1] + .035) for q in H], folds, d * .8, .012, B.mask, .008); fan(p, [(a + .01, v - .02), (b - .01, v - .02)], [(a, v - .12), (b, v - .14)], folds, d * .6, .009, B.mask, .008)
    if border: stroke(p, [(q[0], q[1] + .012) for q in H], .010, .010, B.mask, taper=False); stroke(p, [(q[0], q[1] + .034) for q in H], -.009, .007, B.mask, taper=False)
    return B

def sword(p, a, b, w=0.03, z=0.13, hilt=0.0, tip=True):
    """a scabbard from a to b; hilt: how far the grip goes on beyond a"""
    a, b = np.array(a, float), np.array(b, float); t = (b - a) / np.hypot(*(b - a)); o = np.array([-t[1], t[0]]); B = Body(p, z, 0).swell([a + o * w, b + o * w * 1.05, b - o * w * 1.05, a - o * w], .028, .03, smooth=False).put(); stroke(p, [a + t * .03, b - t * .05], .006, .008, B.mask)
    if tip: stroke(p, [b - t * .10 + o * w, b - t * .10 - o * w], .008, .008, B.mask, taper=False)
    if hilt: q = a - t * hilt; Body(p, z + .005, 0).tube([(*a, w * .62), (*((a + q) / 2), w * .5), (*q, w * .75)], .9).put(); Body(p, z + .012, 0).tube([(*(a + o * w * 2.4), .014), (*(a - o * w * 2.4), .014)], 1).put()

def pole(p, a, b, r=0.02, z=0.05): Body(p, z, 0).tube([(*a, r), (*b, r)], 0.9, smooth=False).put()

def harness(p, L, d=.012, w=.010, mask=None): stroke(p, L, d, w, mask, 1.8, taper=False); stroke(p, [(x + .004, y - w * 1.9) for x, y in L], -.007, .006, mask, taper=False)

HEAD = dict(neck=[(-.44, -.28), (-.52, -.02), (-.44, .26), (-.24, .44), (-.06, .47), (.02, .30), (-.02, .06), (-.02, -.18), (-.08, -.42), (-.30, -.48)],
            face=[(-.10, .44), (.05, .47), (.17, .40), (.20, .24), (.21, .04), (.20, -.12), (.14, -.19), (.05, -.18), (-.02, -.08), (-.05, .06), (-.10, .20), (-.14, .34)])
def horse_head(p, u, v, s=1.0, z=0.12, d=1, bridle=True, neck=True, slim=1.0):
    """neck and head held in, nose down; (u, v): the middle of the cheek's back"""
    T = lambda P: [(u + d * x * s * slim, v + y * s) for x, y in P]
    if neck: B = Body(p, z - .03, .03).swell(T(HEAD['neck']), .10 * s ** .5, .12 * s).put(); fan(p, T([(-.50, .0), (-.42, .28), (-.22, .45)]), T([(-.40, .0), (-.32, .22), (-.18, .33)]), 9, .010 * s, .012 * s, B.mask)
    B = Body(p, z + .01, .02).swell(T(HEAD['face']), .095 * s ** .5, .10 * s).tube([(*T([(-.05, .48)])[0], .035 * s), (*T([(-.08, .58)])[0], .012 * s)], .8).put(); m = B.mask
    Body(p, z + .07 * s, 0).egg(*T([(-.02, .20)])[0], .115 * s * slim, .135 * s, .05 * s).put(.02)                         # cheek
    x, y = T([(.105, .30)])[0]; stroke(p, [(x - .05 * s, y - .01), (x, y + .03 * s), (x + .05 * s, y)], .016 * s, .013 * s, m); Body(p, z + .085 * s, 0).egg(x, y, .03 * s, .02 * s, .03 * s).put(); stroke(p, [(x - .04 * s, y - .02 * s), (x, y - .032 * s), (x + .04 * s, y - .02 * s)], -.012 * s, .01 * s, m)
    stroke(p, T([(.155, -.09), (.18, -.11), (.17, -.14)]), -.022 * s, .014 * s, m); stroke(p, T([(.05, -.125), (.12, -.135), (.18, -.165)]), -.016 * s, .009 * s, m)   # nostril, mouth
    if bridle: harness(p, T([(-.06, .42), (.0, .20), (.07, -.08)]), .010, .011 * s, m); harness(p, T([(-.04, .0), (.08, .03), (.21, .02)]), .010, .011 * s, m); harness(p, T([(-.10, .38), (.06, .41), (.19, .36)]), .010, .011 * s, m)
    Body(p, z + .08 * s, .01).tube([(*T([(-.04, .47)])[0], .045 * s), (*T([(.08, .50)])[0], .05 * s), (*T([(.20, .44)])[0], .035 * s)], .8).put(); fan(p, T([(-.05, .51), (.06, .55), (.18, .49)]), T([(.0, .42), (.12, .44), (.22, .40)]), 5, .010 * s, .011 * s)   # forelock
    return T

def rider(p, u, v, s=1.0, z=0.05, hat='tall', beard=.6, ring=False, bent=True, seed=0, legs=True, face=True):
    """one of the row of riders, close behind one another: only his head, his bowed arms and his horse's front show. (u, v): his chin; the ground lies 1.72 s lower"""
    g = np.random.default_rng(seed); s = s * g.uniform(.96, 1.03); j = lambda: g.normal(0, .010); lean = g.uniform(-.05, .05); T = lambda x, y: (u + (x + lean * (y + .6) + j()) * s, v + (y + j()) * s); Q = lambda P: [(*T(x, y), r * s) for x, y, r in P]
    if legs:   # the horse: standing leg, chest, lifted leg, cloth and tassel at its side
        B = Body(p, z, .03).tube(Q([(-.30, -1.02, .10), (-.36, -1.22, .062), (-.385, -1.42, .05), (-.375, -1.60, .045)]), .8).tube(Q([(-.375, -1.60, .045), (-.33, -1.68, .062)]), .8).put(); q = T(-.38, -1.42); stroke(p, [(q[0] - .05, q[1] + .01), (q[0], q[1] - .01), (q[0] + .05, q[1] + .01)], .010, .014, B.mask)
        if bent:   # the other foreleg: a slim column down from the shoulder to the knee, then the shin folded back to the lower left (b095)
            B = Body(p, z + .015, .035).swell([T(*q) for q in [(.02, -1.00), (.15, -1.00), (.175, -1.12), (.15, -1.27), (.07, -1.41), (-.05, -1.53), (-.17, -1.585), (-.245, -1.53), (-.235, -1.40), (-.15, -1.27), (-.05, -1.14)]], .095 * s, .11 * s).put()
            for L, d in (([(.10, -1.06), (.06, -1.20), (-.06, -1.36), (-.17, -1.47)], -.016), ([(.0, -1.14), (-.09, -1.27), (-.17, -1.37)], -.010), ([(.13, -1.16), (.07, -1.31), (-.05, -1.45)], .010), ([(-.20, -1.42), (-.13, -1.52)], -.010)): stroke(p, [T(*q) for q in L], d, .014, B.mask)
        # the chest with its cloth, drawn to a point over the standing leg; a deep gap; the column of the lifted leg
        B = Body(p, z + .03, .03).swell([T(*q) for q in [(-.37, -.40), (-.395, -.62), (-.375, -.84), (-.37, -1.02), (-.33, -1.13), (-.25, -1.09), (-.15, -1.02), (-.07, -.88), (-.02, -.70), (.0, -.40)]], .10 * s, .11 * s).put()
        for i in range(5): x = -.33 + .064 * i + g.uniform(-.01, .01); stroke(p, [T(x + .02, -.76 - .01 * i), T(x - .005, -.88), T(x - .045 - .01 * i, -1.06 + .035 * i)], -.014, .012, B.mask); stroke(p, [T(x + .045, -.78), T(x + .02, -.90), T(x - .015, -1.02 + .03 * i)], .009, .012, B.mask)
        C = Body(p, z + .035, .02).tube(Q([(.045, -.42, .085), (.055, -.62, .080), (.075, -.82, .075), (.085, -.96, .078), (.095, -1.09, .083)]), .85).put(); stroke(p, [T(.0, -.99), T(.09, -1.025), T(.17, -.99)], -.010, .014, C.mask); stroke(p, [T(.10, -.66), T(.115, -.82), T(.12, -.95)], -.007, .014, C.mask)
        stroke(p, [T(-.385, -.62), T(-.30, -.735), T(-.16, -.765), T(-.02, -.70)], .014, .013, B.mask); stroke(p, [T(-.385, -.655), T(-.30, -.77), T(-.16, -.80), T(-.02, -.735)], -.008, .010, B.mask)   # the breast strap, hanging in a bow
    H = horse_head(p, *T(-.055, -.53), .80 * s, z + .05, 1, True, True, .98); stroke(p, [T(-.40, -.60), T(-.22, -.69), T(.0, -.72)], .012, .012)
    Body(p, z + .05, .02).tube(Q([(.05, -.30, .07), (.17, -.36, .06), (.16, -.46, .05)]), .8).put()                                     # the fist with the reins
    B = Body(p, z + .08, .03).swell([T(*q) for q in [(-.33, .02), (-.30, .10), (-.12, .09), (.10, .07), (.24, .09), (.27, .0), (.20, -.16), (.04, -.25), (-.12, -.26), (-.27, -.15)]], .11 * s, .12 * s).put()
    stroke(p, [T(-.10, .06), T(-.02, -.02), T(.09, .05)], .010, .012, B.mask)
    sleeve(p, Q([(-.27, .02, .085), (-.20, -.13, .088), (-.02, -.20, .08), (.12, -.10, .062)]), z + .12, .7, 5); sleeve(p, Q([(.20, .02, .075), (.22, -.08, .075), (.18, .06, .055), (.14, .12, .045)]), z + .13, .8, 3)
    if face: head(p, *T(0, 0), .30 * s, 1, beard, z + .13, g.uniform(-.16, .12), hat)
    hand(p, *T(.13, .12), .10 * s, 1.75, -1, z + .15, point=True)
    if ring: t = np.linspace(0, 2 * np.pi, 13); stroke(p, np.c_[T(.15, .27)[0] + .075 * np.cos(t), T(.15, .27)[1] + .075 * np.sin(t)], .03, .014, None, 1.6, taper=False)
