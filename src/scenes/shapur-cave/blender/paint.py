# Colour from rules only (no picture is sampled): warm beige limestone, greyer below the belt, ochre dust on what faces up,
# dark drips, blue-grey concrete legs with white plaster, rust on the iron rods. Values are linear.
import numpy as np
from sdfkit import fbm, vnoise, sstep, spline
import sculpt
lin = lambda *c: np.array([((v / 255 + .055) / 1.055) ** 2.4 for v in c])
# ratios of the colours after five photos (blue to red: shoulders .90, cheek .93, breast .96, belly 1.0, thigh block 1.05, concrete 1.03-1.08, hair .83)
BEIGE, PALE, GREY, OCHRE, DARK = lin(202, 191, 175), lin(217, 211, 200), lin(166, 164, 165), lin(200, 176, 142), lin(94, 91, 90)
CONC, CONCD, CONCL, WHITE, RUST = lin(172, 174, 176), lin(132, 134, 138), lin(194, 193, 189), lin(226, 225, 221), lin(66, 46, 38)
def mix(a, b, t): return a + (b - a) * np.clip(t, 0, 1)[:, None]
def hollow(s, it=18):
    """how far each vertex lies under its smoothed surroundings (metres)"""
    P0 = s.P.copy(); s.relax(.6, it); d = ((s.P - P0) * s.N).sum(1); s.P = P0; s.normals(); return d
def paint(s, era='today', kind=None):
    P, N = s.P, s.N; x, y, z = P.T; h = hollow(s); n1, n2, n3 = fbm(P * 1.6, 4, 80), fbm(P * 6, 4, 81), fbm(P * 24, 3, 82)
    old = 1.0 if era == 'today' else .35; c = np.tile(BEIGE, (len(P), 1))
    c = mix(c, PALE, .45 + .9 * n2)
    low = sstep(5.1, 3.4, y + .5 * n1) * (kind is None); fr = sstep(-.2, .5, N[:, 2])
    c = mix(c, GREY, old * (low * (.62 + .8 * n2) * (.5 + .5 * fr) + .55 * sstep(.05, .45, n1 + .4 * n2)))
    c = mix(c, GREY, old * sstep(5.42, 5.6, y) * sstep(.37, .30, np.abs(x) - .9 * np.maximum(y - 6.12, 0)) * fr * sstep(.02, .16, z) * (.34 + .9 * n2))                                  # face and crown's front, washed grey
    c = mix(c, OCHRE, old * (.75 * sstep(.35, .9, N[:, 1] + .25 * n2) + .35 * sstep(.05, .4, n2 - .2) + .5 * sstep(.002, .012, h)))      # dust on top and in the hollows
    c = mix(c, PALE, .55 * sstep(-.002, -.010, h) * old)                                                                               # worn edges
    st = vnoise(np.stack([x * 9, y * .8, z * 9], 1), 84) + .5 * vnoise(np.stack([x * 21, y * 1.6, z * 21], 1), 85); drip = sstep(.45, .95, st) * sstep(.6, .1, np.abs(N[:, 1]))
    c = mix(c, DARK, old * drip * (.10 + .30 * low)); c = mix(c, PALE * 1.1, old * .5 * sstep(.5, .9, vnoise(np.stack([x * 48, y * 2.6, z * 48], 1), 86)) * sstep(6.2, 6.5, y) * fr)      # pale droppings down the crown
    c = mix(c, DARK, old * .6 * sstep(.80, .88, vnoise(P * 47 + 3 * n3[:, None], 87)) * sstep(.0, .4, vnoise(P * 3.1, 91)))                                                            # lichen specks
    if era == 'today':         # white scratches and flakes in streaks, brown spots, grey films: what makes the breast of st-hk7 look like old stone
        a = sstep(-.1, .45, vnoise(P * 2.7, 101)); c = mix(c, lin(224, 222, 217), .75 * a * sstep(.42, .75, vnoise(np.stack([x * 60 + 9 * y, y * 9 - 12 * x, z * 60], 1), 102)))
        c = mix(c, lin(140, 118, 92), .40 * sstep(.52, .82, vnoise(P * np.array([30, 17, 30]), 103)) * sstep(-.2, .4, vnoise(P * 3.3, 104))); c = mix(c, lin(132, 131, 134), .55 * sstep(.12, .5, fbm(P * np.array([5, 2.4, 5]), 4, 105)))
    if era == 'today' and kind is None:
        k = sculpt.conc(P); g = np.tile(CONC, (len(P), 1)); g = mix(g, CONCD, .45 + 1.9 * n1 + .8 * n2); g = mix(g, CONCL, sstep(.05, .5, fbm(P * np.array([5, 1.2, 5]), 3, 88))); g = mix(g, CONCL, .8 * sstep(.62, .3, y)); g = mix(g, CONCD * .7, .75 * sstep(.35, .9, st)); g = mix(g, CONCL, .35 * sstep(.55, .85, vnoise(np.stack([x * 60, y * 7, z * 60], 1), 92)))
        g = mix(g, lin(172, 164, 148), sstep(1.95, 2.2, y + .12 * n2) * (x > 0) + (x < 0) * sstep(2.2, 2.5, y + .2 * n2) * sstep(.1, -.1, z))
        q = sculpt.plaster(P); g = mix(g, WHITE, q); c = mix(c, g, k)
        t = (y < 2.75) * (y > 2.2) * (x > .05) * (1 - k) * sstep(2.75, 2.66, y + .03 * n2) * sstep(-.35, -.1, z); c = mix(c, lin(140, 136, 134), t * (.75 + n2)); c = mix(c, DARK, t * .6 * sstep(.2, .7, fbm(P * 7, 3, 89)))        # the grey block of his left thigh
        s.vis.clear(); s.near.clear(); m = np.zeros(len(P))
        for v, ls in sculpt.RODS.items():
            for l in ls: cam, q = sculpt.px(v, l); i, b, tt, sg, vis = s.trace(cam, q, .02); m[i] = np.maximum(m[i], (1 - sstep(.005, .010, b)) * vis)
        c = mix(c, RUST, m)
        for ls, col, w, k in ((sculpt.SEAMS, DARK * .7, .008, .8), (sculpt.SCRATCH, lin(188, 187, 182), .004, .38)):
            m = np.zeros(len(P))
            for l in ls: i, b, tt, sg, vis = s.trace('hk1', l, .03); m[i] = np.maximum(m[i], (1 - sstep(w * .6, w * 1.5, b)) * vis)
            c = mix(c, col, k * m)
    if era == 'complete':       # limestone cut not long ago: a warm pale grey, darker where the rock itself is, no dirt; the traces of red paint that are reported are not shown
        c = mix(c, lin(178, 170, 158), .72 + .5 * n1); c = mix(c, lin(152, 146, 138), .8 * sstep(.05, .5, n2 + .5 * n1)); c = mix(c, lin(198, 192, 182), .5 * sstep(.1, .5, n3))
    c = c * 1.12 * (1 + .10 * n3 + .05 * vnoise(P * 90, 90))[:, None] * (1 - .35 * sstep(.004, .022, h))[:, None]
    return np.clip(c, .01, .95)
