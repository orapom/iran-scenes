# Figures at relief III's small scale (men ~1.05 m high): modelled in the kit's own full size on a little panel of their own, then set
# down on the big one at their scale. x: metres from the figure's middle, y: metres over the ground it stands on.
from contextlib import contextmanager
import numpy as np
import kit
from kit import *
from men import *

@contextmanager
def at(main, u0, u1, v0, v1, s=.53, z=0.0, deep=.70):
    """yields (panel, X): X turns metres on the big panel into the little one's units; radii as a third number"""
    R = kit.RES; i0, i1 = max(0, int(round(u0 / R))), min(main.nx, int(round(u1 / R))); j0, j1 = max(0, int(round((main.h - v1) / R))), min(main.ny, int(round((main.h - v0) / R)))
    p = Panel.__new__(Panel); p.nx, p.ny, p.w, p.h = i1 - i0, j1 - j0, (i1 - i0) * R / s, (j1 - j0) * R / s; p.H = np.zeros((p.ny, p.nx), np.float32); p.last = None
    a, b = i0 * R, main.h - j1 * R; X = lambda *P: [((q[0] - a) / s, (q[1] - b) / s, *(r / s for r in q[2:])) for q in P]
    kit.RES = R / s
    try: yield p, X
    finally: kit.RES = R
    H = main.H[j0:j1, i0:i1]; main.H[j0:j1, i0:i1] = np.where(p.H > 0, np.maximum(H, p.H * s * deep + z), H)

def leg3(p, L, foot, z, folds=5): leg(p, L, foot, z, folds, cuff=.86)

def trousers(p, X, x, y, k=1.0, w=1.15, z=.05, turn=(-1, 1), hip=.50, bare=False):
    """two legs apart in wide trousers tied over the ankle, the feet turned out"""
    for s, t in zip((-1, 1), turn):
        L = X((x + s * .050 * w, y + hip * k, .055), (x + s * .070 * w, y + .30 * k, .058), (x + s * .084 * w, y + .165 * k, .054), (x + s * .092 * w, y + .070 * k, .024)); leg(p, L, X((x + s * .088 * w + t * .060, y + .018))[0], z, 0 if bare else 6, .8, bare, cuff=None if bare else .84)

def coat(p, X, x, y, k=1.0, z=.09, hem=.29, waist=.54, sh=.80, w=.118, lean=0.0, folds=7, collar=True):
    a = X((x - .098, y + waist * k), (x + .098, y + waist * k)); h = X((x - .142, y + (hem + .012) * k), (x - .05, y + (hem - .016) * k), (x + .05, y + (hem - .010) * k), (x + .148, y + (hem + .018) * k))
    skirt(p, (a[0][0], a[1][0], a[0][1]), h, z, .11, folds, d=.012); t = X((x + lean - w, y + sh * k), (x + lean + w, y + sh * k)); n = X((x + lean, y + (sh + .012) * k))[0]
    torso(p, (t[0][0], t[1][0], t[0][1]), (a[0][0], a[1][0], a[0][1]), z + .02, .13, n if collar else None); belt(p, a[0][0], a[1][0], a[0][1], z + .12)

def arm(p, X, P, h=None, z=.17, s=.13, fist=True, folds=4, point=False):
    """shoulder, elbow, wrist in metres; h: which way the hand points (radians)"""
    r = (.040, .037, .034, .027); Q = X(*[(q[0], q[1], r[min(3, i + (0 if i < len(P) - 1 else 1))]) for i, q in enumerate(P)]); sleeve(p, Q, z, .85, folds)
    if h is not None: hand(p, Q[-1][0], Q[-1][1], s, h, 1, z + .02, point=point, fist=fist)

def face(p, X, x, y, d=-1, hair='bob', beard=.3, z=.13, s=.155, tilt=0.0): q = X((x, y))[0]; head(p, q[0], q[1], s / .53, d, beard, z, tilt, hair)

def swags(p, X, x0, x1, y0, y1, n, mask, d=.020, sag=.05, w=.014):
    """the hanging bows of a cloak's folds between two edges"""
    for i in range(n):
        k = (i + .5) / n; y = y0 + (y1 - y0) * k; g = sag * (.7 + .6 * k); q = .55 + .45 * k; m = (x0 + x1) / 2; a, b = m + (x0 - m) * q ** .3, m + (x1 - m) * q ** .3
        L = X((a, y + g * .7), ((a * 3 + b) / 4, y - g * .15), (m, y - g * .5), ((a + b * 3) / 4, y - g * .15), (b, y + g * .7)); stroke(p, L, -d, w, mask); stroke(p, [(u, v + w * 1.5) for u, v in L], d * .8, w, mask)

def robed(p, X, x, y, k=1.0, z=.06, w=.125, side=1, hem=.10, sh=.80, n=8, legs=True, lean=0.0, low=.56):
    """a man in tunic and cloak: bows of folds from the shoulders, long upright folds, the cloak's edge falling in a zigzag"""
    X0 = X; X = lambda *P: X0(*[(a[0] + lean * max(0, a[1] - y - .3) ** 1.5, *a[1:]) for a in P])
    if legs:
        for s in (-1, 1): leg(p, X((x + s * .05, y + .25, .035), (x + s * .05, y + .06, .026)), X((x + s * .05 + side * .045, y + .015))[0], z, 0, .8, True)
    B = Body(p, z + .02, .02).swell(X((x - w * .92, y + (sh - .06) * k), (x - w * .72, y + sh * k), (x, y + (sh + .035) * k), (x + w * .72, y + sh * k), (x + w * .92, y + (sh - .06) * k), (x + w * .95, y + .45 * k), (x + w * .82, y + hem * k), (x, y + (hem - .012) * k), (x - w * .80, y + hem * k), (x - w * .95, y + .45 * k)), .15, .16).put(); m = B.mask
    fan(p, X((x - w * .85, y + .60 * k), (x, y + .50 * k), (x + w * .85, y + .60 * k)), X((x - w * .8, y + (hem + .02) * k), (x, y + (hem + .01) * k), (x + w * .8, y + (hem + .02) * k)), n, .021, .014, m, .012); swags(p, X, x - w * .8, x + w * .75, y + (sh - .07) * k, y + low * k, 4, m)
    e = x + side * w * .35; L = X((e, y + .55 * k), (e + .012 * side, y + .45 * k), (e - .022 * side, y + .37 * k), (e + .016 * side, y + .31 * k), (e - .020 * side, y + .24 * k), (e + .012 * side, y + .18 * k), (e - .02 * side, y + (hem + .015) * k)); stroke(p, L, .034, .017, m); stroke(p, [(u + side * .03, v) for u, v in L], -.030, .014, m)
    h = X((x - w * .8, y + (hem + .012) * k), (x, y + hem * k), (x + w * .8, y + (hem + .012) * k)); stroke(p, h, .012, .012, m, taper=False); return B

def man(main, x, y, hd=-1, hair='bob', beard=.35, arms=(), k=1.0, turn=(-1, 1), z=.05, dress='coat', lean=0.0, head_at=None, after=None, tilt=0.0, hem=.29, off=0.0, folds=7, bare=False, x0=.42, x1=.42):
    """a bearer of tribute, 1.05 m high; arms: [(points, hand's direction, how far out)]; after(p, X): what he carries"""
    with at(main, x - x0, x + x1, y - .02, y + 1.16, z=off) as (p, X):
        if dress == 'coat': trousers(p, X, x, y, k, 1, z, turn, bare=bare); coat(p, X, x, y, k, z + .04, hem, lean=lean, folds=folds)
        else: robed(p, X, x, y, k, z, side=turn[0])
        u, v = head_at or (x + lean + hd * .010, y + .845 * k); face(p, X, u, v, hd, hair, beard, z + .09, tilt=tilt)
        for P, h, *q in arms: arm(p, X, P, h, z + (q[0] if q else .13))
        if after: after(p, X)

def capped(p, X, x, y, z=.15, beard=.4, k=1.0, wide=1.0, bun=False, tilt=0.0, bare=False):
    """a rider's head, chin at (x, y), looking right and a little outwards; the cap runs up smooth from the brow to a round top"""
    c = lambda *P: X(*[(x + (a[0] + a[1] * tilt) * wide, y + a[1] * k, *a[2:]) for a in P])
    Body(p, z - .04, .02).tube(c((-.008, .03, .040), (-.012, -.045, .046)), .6).put()
    if bun: curls(p, *c((-.066, .045))[0], .035, .055, .030, z - .03, .9, int(x * 100))
    B = Body(p, z, .02).swell(c((-.052, .100), (-.054, .050), (-.030, .008), (.004, -.010 - .045 * beard), (.030, -.012 - .055 * beard), (.050, .006 - .02 * beard), (.050, .034), (.066, .044), (.052, .070), (.044, .080), (.050, .105), (.0, .115)), .17, .11).put(); m = B.mask
    stroke(p, c((.040, .082), (.050, .060), (.052, .047)), .040, .016, m); stroke(p, c((-.004, .074), (.022, .069), (.044, .074)), -.045, .017, m); stroke(p, c((-.004, .090), (.022, .094), (.050, .089)), .034, .015, m); Body(p, z + .155, 0).egg(*c((.022, .073))[0], .026, .015, .022).put()
    stroke(p, c((.020, .024), (.052, .025)), -.040, .011, m); stroke(p, c((.010, .032), (.030, .038), (.054, .033)), .034, .013, m)
    if beard: fan(p, c((-.030, .035), (.0, .018), (.030, .016)), c((-.020, .002), (.006, -.014 - .02 * beard), (.034, -.010 - .02 * beard)), 5, .016, .010, m, .002)
    if bare:   # no cap: hair bound with a band, bushy at the neck
        B = Body(p, z + .02, .02).swell(c((-.070, .020), (-.082, .070), (-.070, .130), (-.040, .162), (.005, .168), (.038, .150), (.052, .118), (.046, .100), (.0, .104), (-.028, .085), (-.032, .040), (-.044, .012)), .17, .12).put(); m = B.mask; fan(p, c((-.060, .125), (-.01, .160), (.044, .132)), c((-.076, .045), (-.045, .06), (.040, .108)), 9, .022, .013, m, .004); stroke(p, c((.052, .112), (.0, .118), (-.066, .098)), .034, .016, m)
        for i in range(5): Body(p, z + .10, .01).egg(*c((-.062 - .008 * (i % 2), .012 + .024 * i))[0], .036, .032, .045).put()
        return
    B = Body(p, z + .025, .02).swell(c((-.062, .040), (-.060, .110), (-.060, .185), (-.045, .222), (-.008, .236), (.030, .226), (.048, .190), (.052, .130), (.054, .094), (.010, .088), (-.030, .086), (-.038, .050)), .16, .12).put(); stroke(p, c((.054, .100), (.005, .096), (-.036, .092), (-.050, .06)), .020, .015, B.mask); stroke(p, c((.054, .112), (.0, .108), (-.058, .108)), -.016, .010, B.mask)

# ---- the riders on the left: one behind the other, so that each shows his horse's neck, chest and one lifted leg ----
def horse(p, X, x, y, k=1.0, z=.05, disc=1, bend=0.0, last=False, seed=0, tail=True):
    """x: the left edge of its neck; read off row 5 (rel3-d15, w03): neck and chest one broad flat plane with a quick edge, head tucked in before it, breast strap with its rosette, standing leg, lifted leg, the rider's shoe between them"""
    g = np.random.default_rng(seed); j = lambda a: g.normal(0, a); j = lambda a: float(np.clip(g.normal(0, a), -1.7 * a, 1.7 * a)); q = 1.05 + j(.045); hd = j(.020); lf = j(.034); mu = g.uniform(.6, 1.25); rose = g.random() < .72; c = lambda *P: X(*[(x + (a[0] + (a[1] - .4) * bend) * q, y + a[1] * k, *a[2:]) for a in P])     # hd: this head's own height, lf: how high the leg is lifted
    B = Body(p, z - .02, .02).swell(c((.10, .20), (.14, .10), (.13, .03), (.19, .005), (.26, .02), (.32, .10), (.33, .22)), .05, .06).put(); fan(p, c((.12, .19), (.20, .19), (.30, .20)), c((.13, .03), (.20, .02), (.29, .05)), 6, .016, .014, B.mask, .008)     # trousers and cloth blown under the belly
    B = Body(p, z + .05, .03).tube(c((.305, .43, .030), (.335, .33, .036), (.335, .21, .030), (.315, .09, .022), (.31, .03, .020)), .8).tube(c((.31, .03, .020), (.335, .012, .024)), .8).put()                                   # the far foreleg, half hidden
    fan(p, c((.26, .41), (.29, .40), (.32, .39)), c((.245, .27), (.27, .27), (.30, .28)), 4, .014, .013, B.mask)
    B = Body(p, z + .07, .02).tube(c((.028, .255, .042), (.040, .19, .037), (.032, .13, .025), (.022, .05, .020)), 1.0).tube(c((.022, .05, .019), (.028, .015, .026)), .8).put()     # the standing leg with its knee
    B = Body(p, z + .10, .05).swell(c((.004, .28), (.010, .40), (.022, .50), (.045, .60), (.085, .675), (.145, .712), (.215, .715), (.285, .695), (.300, .64), (.262, .60), (.215, .575), (.192, .52), (.205, .44), (.222, .36), (.215, .28), (.186, .205), (.130, .168), (.060, .170), (.012, .212)), .170, .085).put(); m = B.mask
    Body(p, 0, 0); stroke(p, c((.035, .285), (.05, .235), (.10, .20)), -.014, .03, m); stroke(p, c((.075, .235), (.12, .215), (.17, .235)), -.010, .018, m)
    # the muscles of shoulder and breast, a shallow furrow between neck and chest
    for (a, b, e, f, k_) in ((.070, .33, .040, .085, .030), (.135, .315, .038, .080, .034), (.190, .335, .030, .070, .026)): Body(p, z + .235, .02).egg(*c((a, b))[0], e / .53, f / .53, k_ * mu, .12).put(.03)
    stroke(p, c((.030, .36), (.075, .335), (.105, .27), (.100, .215)), -.016, .020, m); stroke(p, c((.105, .37), (.150, .33), (.168, .26)), -.014, .018, m)
    for a in range(4): stroke(p, c((.255 - .016 * a, .600 - .004 * a), (.215 - .014 * a, .560 - .010 * a), (.196 - .006 * a, .505 - .02 * a)), -.016, .011, m)      # creases of the throat
    stroke(p, c((.05, .628), (.10, .697), (.17, .735), (.24, .735), (.29, .712)), .030, .020)                                                                         # the clipped mane
    # breast strap and rein, the round boss at its end
    harness(p, c((.004, .505), (.075, .465), (.150, .440), (.225, .438)), .020, .014); harness(p, c((.012, .432), (.080, .428), (.165, .408), (.214, .395)), .016, .012, m)
    if disc and rose:   # the rosette: eight petals in a ring
        b = c((.034, .452))[0]; Body(p, z + .215, 0).egg(b[0], b[1], .064, .064, .030).put(); D = p.last; t = np.linspace(0, 6.28, 16); stroke(p, np.c_[b[0] + .056 * np.cos(t), b[1] + .056 * np.sin(t)], .010, .008, taper=False)
        for a in range(8): t = a * np.pi / 4 + .2; stroke(p, [(b[0] + .014 * np.cos(t), b[1] + .014 * np.sin(t)), (b[0] + .048 * np.cos(t), b[1] + .048 * np.sin(t))], -.012, .007, D, smooth=False)
        Body(p, z + .235, 0).egg(b[0], b[1], .016, .016, .016).put()
    # the rider's shoe, pointing down and back between the forelegs, and the hem over it
    sh = j(.018); B = Body(p, z + .13, .02).tube(c((.222, .185 + sh, .030), (.196, .125 + sh, .028), (.150, .085 + sh, .024), (.115, .068 + sh, .012)), .75).put(); stroke(p, c((.215, .150 + sh), (.185, .165 + sh)), .014, .012, B.mask)
    # the lifted leg: shoulder, forearm to the right, knee, shin folded back with its hoof
    Body(p, z + .20, .02).egg(*c((.185, .315))[0], .055, .060, .05).put(.03)
    B = Body(p, z + .12, .03).tube(c((.180, .295, .056), (.250, .262 + lf, .048), (.315, .232 + lf * 1.6, .037)), .95).tube(c((.315, .232 + lf * 1.6, .037), (.290, .160 + lf, .029), (.235, .090, .025), (.190, .050, .023)), .95).tube(c((.190, .05, .022), (.160, .06, .030)), .85).put(); stroke(p, c((.215, .245), (.27, .225), (.30, .215)), -.012, .012, B.mask); stroke(p, c((.292, .262), (.318, .24), (.322, .21)), .014, .012, B.mask)
    # head: brow, eye, straight nose, bridle
    ts = j(.10); h = lambda *P: X(*[(x + (.255 + (a[0] - .255) * 1.06 + (a[1] - .6) * ts + bend * .3) * q, y + (a[1] + hd) * k, *a[2:]) for a in P])
    B = Body(p, z + .17, .02).swell(h((.215, .640), (.250, .672), (.300, .668), (.330, .635), (.332, .570), (.324, .500), (.316, .445), (.290, .418), (.250, .418), (.226, .440), (.214, .490), (.196, .545), (.198, .600)), .105, .060).put(); m = B.mask
    Body(p, z + .30, 0).egg(*h((.232, .572))[0], .066, .080, .030).put(.02); Body(p, z + .31, 0).egg(*h((.300, .612))[0], .032, .021, .03).put(); stroke(p, h((.270, .620), (.300, .637), (.328, .620)), .026, .014, m); stroke(p, h((.275, .597), (.300, .588), (.325, .598)), -.018, .011, m)
    stroke(p, h((.300, .465), (.316, .458), (.314, .442)), -.030, .013, m); stroke(p, h((.236, .446), (.270, .440), (.305, .432)), -.022, .010, m)
    harness(p, h((.196, .535), (.262, .527), (.330, .530)), .020, .012, m); harness(p, h((.232, .655), (.262, .59), (.262, .53), (.250, .455)), .018, .011, m); harness(p, h((.215, .640), (.275, .650), (.330, .632)), .018, .012, m)
    Body(p, z + .22, .01).tube(h((.268, .690, .022), (.310, .705, .024), (.345, .735, .012)), 1).put(); fan(p, h((.262, .70), (.29, .715), (.33, .735)), h((.27, .665), (.305, .67), (.335, .69)), 3, .014, .010)   # the tied forelock
    Body(p, z + .20, .01).tube(c((.215, .70, .018), (.205, .755, .010)), 1).put()                                                                                    # an ear

def rider(p, X, x, y, k=1.0, z=.10, hat='tall', beard=.5, fist=True, seed=0, d=1, ribbon=False, curl=False, low=False):
    """x: the middle of his head; shoulders broad to the front, one fist forward over the next horse"""
    g = np.random.default_rng(seed + 50); e = float(np.clip(g.normal(0, .016), -.028, .028)); a = y + (.795 + float(np.clip(g.normal(0, .014), -.022, .022))) * k; w = g.uniform(.88, 1.10); up = g.random() < .4; r = lambda *P: X(*[(x + b[0] * w + e, a + b[1] * k, *b[2:]) for b in P])
    if ribbon: B = Body(p, z - .06, 0).swell(r((-.08, -.01), (-.13, .035), (-.24, -.035), (-.23, -.075), (-.14, -.03), (-.08, -.05)), .05, .04).put(); fan(p, r((-.24, -.035), (-.17, .01), (-.10, .025)), r((-.23, -.075), (-.15, -.035), (-.09, -.04)), 7, .022, .013, B.mask, .002)
    B = Body(p, z, .04).swell(r((-.150, -.02), (-.125, .040), (-.050, .062), (.050, .062), (.125, .040), (.150, -.02), (.140, -.12), (.10, -.21), (-.09, -.21), (-.145, -.12)), .125, .080).put(); m = B.mask
    for s in (0, 1): stroke(p, r((-.072 - .02 * s, .055), (-.045 - .012 * s, .012 - .02 * s), (0, -.004 - .024 * s), (.045 + .012 * s, .012 - .02 * s), (.072 + .02 * s, .055)), (.022, -.018)[s], .013, m)
    fan(p, r((-.11, .02), (0, -.04), (.11, .02)), r((-.09, -.19), (0, -.2), (.09, -.19)), int(g.integers(5, 10)), .017, .012, m, .012)
    sl = r((-.128, .000, .042), (-.110, -.095, .040), (-.015, -.115, .036), (.075, -.055, .028)) if not up else r((-.128, .000, .042), (-.115, -.085, .040), (-.05, -.10, .036), (.03, -.10, .028)); sleeve(p, sl, z + .10, .8, 5); hand(p, sl[-1][0], sl[-1][1], .11, .5, 1, z + .12, fist=True)
    if fist: sl = r((.120, .000, .040), (.150, -.050, .036), (.165, -.010, .028)); sleeve(p, sl, z + .10, .8, 2); q = r((.168, .010))[0]; Body(p, z + .20, .01).egg(*q, .055, .055, .06).put()
    if curl:
        for s in (-1, 1): q = r((s * .095, .115))[0]; curls(p, *q, .085, .085, .040, z + .04, .9, seed + s)
    capped(p, X, x + e, a + .062 * k, z + .06, beard, k ** .4 * g.uniform(.90, 1.02), g.uniform(.90, 1.04), hat == 'bun', float(np.clip(g.normal(-.03, .16), -.30, .24)), hat == 'bare')
