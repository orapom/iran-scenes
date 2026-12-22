"""The big iwan's front above and beside the arch, 11.9 x 10.6 m (the merlons stand on it): trees of life on the two
pilasters, the streamers at the springing, the winged victories, the crescent, the ashlar face. The archivolt's two
mouldings are their own ring (front.js). Traced by eye from close photos."""
from kit import *
OW, SP = 7.7, 4.95   # opening, springing

def tree(s, cx, y0, h, seed):
    # photo wm-05: the panel 530 px wide (365-895), its field from y 310 to 1640
    k = h / 1330; r = s.r; f = lambda x, y: (cx + (x - 612) * k, y0 + (1640 - y) * k); F = lambda P: [f(*p[:2]) + tuple(q * k for q in p[2:3]) + tuple(p[3:]) for p in P]; z = -.06
    def flower(x, y, R):
        c = f(x, y); R *= k
        for q in range(9): a = q * .698; s.ell(c[0] + R * .62 * math.cos(a), c[1] + R * .62 * math.sin(a), R * .4, R * .3, z, .06, a)
        s.ell(*c, R * .42, R * .42, z + .02, .06)
        for q in range(5): a = q * 1.257; s.bump(c[0] + R * .2 * math.cos(a), c[1] + R * .2 * math.sin(a), R * .12, .012)
    def bud(x, y, R, rot):
        c = f(x, y); R *= k; s.ell(*c, R * .75, R * 1.15, z, .08, rot)
        for q in (-1, 0, 1): d = np.array([-math.sin(rot), math.cos(rot)]) * R; n = np.array([math.cos(rot), math.sin(rot)]) * R * .3 * q; s.groove([np.array(c) - d + n * .4, np.array(c) + n * 1.5, np.array(c) + d * .9 + n * .3], .008, .02)
    s.limb(F([(590, 1540, 14, z), (598, 1380, 22, z), (598, 1130, 12, z), (610, 1040, 24, z), (612, 900, 24, z), (612, 660, 10, z)]), k=1)
    for sd in (-1, 1):
        X = lambda x: 606 + sd * (x - 606); M = lambda P: [(X(p[0]),) + tuple(p[1:]) for p in P]
        for y1 in (1540, 1095):   # the two calyxes of acanthus, curling at the top
            d = y1 - 1540; 
            O = resample(spline(M([(618, 1510 + d), (690, 1490 + d), (752, 1400 + d), (768, 1290 + d), (735, 1190 + d), (690, 1130 + d), (672, 1085 + d)]), 8), 60)
            s.puff(F([tuple(o) for o in O] + M([(640, 1100 + d), (640, 1200 + d), (668, 1300 + d), (690, 1370 + d), (668, 1440 + d)])), z, .06, .08)
            for q in range(10):   # the lobes hang from the outer rib in toward the stem, each cut by its own vein
                o = O[8 + q * 5]; t = q / 9; e = (X(632 + 34 * math.sin(t * 3.0) * (1 - t)), o[1] + 62 - 30 * t); s.feather(f(*o), f(*e), (24 - 9 * t) * k, z + .03, .07)
            s.limb([f(*o) + (.028 - .012 * i / 60, z + .06) for i, o in enumerate(O[::3])], k=1)
            s.ell(*f(X(668), 1085 + d), .06, .045, z + .04, .08); t = np.linspace(0, 4.4, 12); s.limb([(f(X(668), 0)[0] + sd * (.095 - .016 * a) * math.cos(a), f(0, 1440 + d)[1] + (.095 - .016 * a) * math.sin(a), .022, z + .02) for a in t], k=1)
            for q in range(4): s.ell(*f(X(640 + q * 9), 1435 + d - q * 14), .035, .02, z + .04, .04, .5 * sd)
        # the stems and their scrolls
        s.limb(F(M([(606, 1540, 9, z), (680, 1500, 10, z), (760, 1500, 10, z), (820, 1460, 8, z)])), k=1.1); bud(X(818), 1440, 34, -sd * .5)
        t = np.linspace(-1.4, 3.6, 20); s.limb(F([(606 + sd * 14, 1095, 9, z)] + M([(700, 1050, 10, z)]) + [(X(775 + (92 - 9 * a) * math.cos(a)), 1140 - (92 - 9 * a) * math.sin(-a), 10 - a, z) for a in t]), k=1.1); flower(X(770), 1150, 62)
        s.limb(F(M([(790, 1050, 7, z), (830, 1010, 7, z), (850, 950, 7, z)])), k=1.1); flower(X(835), 925, 52); bud(X(860), 990, 28, -sd * 1.0); bud(X(785), 1000, 24, sd * .5)
        t = np.linspace(-1.2, 3.9, 22); s.limb(F([(606 + sd * 10, 690, 8, z)] + [(X(772 + (100 - 9 * a) * math.cos(-a)), 700 + (100 - 9 * a) * math.sin(a) * (-1 if False else 1), 10 - a * .8, z) for a in t[::1]]), k=1.1)
        for q in range(5): a = q * 1.1 + .4; s.feather(f(X(780), 720), f(X(780 + 62 * math.cos(a)), 720 - 62 * math.sin(a)), .05, z + .01, .07)
        s.limb(F(M([(612, 650, 8, z), (690, 590, 9, z), (790, 580, 9, z), (815, 550, 8, z)])), k=1.1); bud(X(840), 510, 52, -sd * .25); flower(X(695), 390, 48)
        for q in range(4): s.limb(F(M([(625, 610, 6, z), (660 + q * 16, 550, 5, z), (680 + q * 26, 500 + q * 8, 5, z)])), k=1); s.hairball(*f(X(682 + q * 27), 488 + q * 10), .035, z)
        for q in range(4): s.feather(f(X(612), 640), f(X(640 + q * 22), 520 + q * 18), .035, z + .02, .05)
        for q in range(5): s.groove(F(M([(612, 445 + q * 7), (660, 440 + q * 7), (735, 425 + q * 7)])), .008, -.02)
    for q in range(5): s.ell(*f(612, 470 - q * 28), .11 - q * .017, .045, z + .02, .08); 
    for q in range(-1, 2): s.feather(f(612 + q * 34, 360), f(612 + q * 40, 312), .045, z + .02, .06)
    s.ell(*f(612, 655), .06, .045, z + .02, .07); s.ell(*f(598, 1112), .07, .045, z + .02, .08); s.ell(*f(606, 580), .05, .1, z + .02, .06)

def victory(s, sd, broken=False):
    # photo itto-tagh-bostan-rock-relief-kermanshah: 1400 px wide; her height, crown of the hair to the hem, about 2.75 m
    k = 3.1 / 900; f = lambda x, y: (sd * (3.0 + (x - 480) * k), 8.95 + (600 - y) * k); F = lambda P: [f(*p[:2]) + tuple(q * k for q in p[2:3]) + tuple(p[3:]) for p in P]; z = 0.0
    def wing(root, tips, lens, n, zz):
        root = np.array(root, float); A = resample(spline([root] + tips[0], 8), n); 
        for row, (off, r) in enumerate(((0, 15), (.36, 14), (.62, 12))):
            for q in range(n - 1, -1, -1):
                a = A[q]; L = lens[0] + (lens[1] - lens[0]) * q / n; d = np.array(tips[1], float); d = d + np.array(tips[2], float) * q / n; d /= np.hypot(*d); e = a + d * L * (1 - off)
                if row == 0 or q < n * (1 - .12 * row): s.feather(f(*(a + d * L * .02)), f(*e), r * k * 1.35, zz + row * .035, .05)
        s.limb([f(*a) + (.055 * (1 - .5 * i / n), zz + .08) for i, a in enumerate(A)], k=.8)
    wing((600, 395), [[(640, 320), (690, 245), (760, 232), (850, 285), (925, 350)], (.25, 1), (.35, 0)], (130, 170), 20, z)
    wing((440, 430), [[(390, 370), (330, 348), (270, 355), (225, 400)], (-.05, 1), (-.25, .1)], (110, 120), 14, z); 
    if not broken:
        for q in range(7): s.feather(f(270 + q * 20, 560 + q * 14), f(380 + q * 28, 700 + q * 28), .06, z, .06)
    # the skirt flying back in long folds, the feet at the edge
    s.puff(F([(470, 700), (560, 650), (650, 610), (720, 650), (800, 760), (905, 850), (900, 960), (800, 930), (690, 880), (590, 820), (520, 760)]), z + .02, .2, .14); s.folds(F([(540, 740), (680, 860), (890, 950)]), F([(670, 630), (770, 760), (900, 860)]), 12, .015, .035)
    s.puff(F([(640, 580), (740, 590), (760, 640), (830, 700), (915, 660), (915, 720), (860, 740), (920, 760), (920, 820), (830, 820), (770, 750), (700, 680)]), z, .13, .07); s.folds(F([(650, 590), (760, 680), (915, 690)]), F([(680, 640), (780, 740), (915, 810)]), 6, .012, .03)
    s.limb(F([(500, 730, 30, z + .1), (600, 800, 36, z + .12), (720, 860, 28, z + .1)])); s.limb(F([(890, 930, 16, z + .04), (930, 965, 13, z + .04)]))
    s.puff(F([(460, 740), (480, 670), (560, 640), (640, 610), (680, 640), (640, 690), (560, 720), (510, 735)]), z + .08, .18, .08); s.folds(F([(480, 670), (640, 615)]), F([(470, 735), (660, 670)]), 5, .012, .025)
    s.puff(F([(430, 430), (500, 410), (570, 400), (640, 430), (640, 500), (600, 620), (520, 660), (450, 640), (440, 540), (412, 490)]), z + .08, .26, .16); s.ell(*f(460, 510), .15, .14, z + .2, .17); s.ell(*f(545, 485), .14, .13, z + .2, .17)
    s.limb(F([(440, 450, 34, z + .16), (380, 490, 32, z + .2), (300, 530, 28, z + .2), (225, 520, 22, z + .2), (180, 490, 18, z + .22)])); s.folds(F([(400, 455), (230, 495)]), F([(400, 530), (240, 550)]), 9, .01, .02)
    s.limb(F([(620, 440, 36, z + .16), (610, 540, 32, z + .22), (560, 600, 28, z + .27), (480, 635, 22, z + .3), (415, 635, 16, z + .32)])); s.folds(F([(590, 480), (520, 590)]), F([(650, 490), (560, 640)]), 8, .01, .02)
    s.puff(F([(375, 555), (438, 550), (430, 580), (415, 600), (400, 600), (382, 582)]), z + .25, .14, .06); s.hairball(*f(405, 550), .09, z + .24)
    s.head(*f(478, 345), 118 * k, z + .12, -.2, False); s.groove(F([(430, 305), (480, 288), (535, 300)]), .02, -.04)
    for q in range(22): a = math.radians(-35 + q * 12); s.ell(*f(486 + 68 * math.cos(a), 335 - 66 * math.sin(a)), .052, .052, z + .12, .1)
    t = np.linspace(0, 2 * math.pi, 26); s.limb([(f(122, 0)[0] + .18 * math.cos(a), f(0, 490)[1] + .18 * math.sin(a), .04, z + .1) for a in t])
    for a in t: s.bump(f(122, 0)[0] + .18 * math.cos(a), f(0, 490)[1] + .18 * math.sin(a), .026, .024)
    s.pleats(F([(95, 540), (50, 560), (10, 560)]), F([(150, 560), (110, 590), (60, 580)]), 9, z, .08); s.pleats(F([(60, 480), (10, 440), (-40, 430)]), F([(60, 510), (10, 500), (-40, 520)]), 9, z, .07)

def build():
    W, H = 11.9, 10.6; s = Relief('front', W, H, 128, 51)
    # ashlar of the upper face: smooth blocks with thin joints, more of them kept on the left as in the photos
    y = SP + .1; j = 0
    while y < H - .1:
        x0, x1 = (-5.45, 5.45); s.groove([(x0, y), (x1, y)], .008, .012, smooth=False, taper=False); x = x0 + (.3 if j % 2 else 0)
        while x < x1:
            if s.r.random() < (.9 if x < 0 else .45): s.groove([(x, y), (x, y + .33)], .008, .012, smooth=False, taper=False)
            if s.r.random() < .2 and x < 0:
                w = s.win(x, y, x + .6, y + .33)
                if w: s.z[w[0]] += s.r.normal() * .012; s.c[w[0]] *= 1 + s.r.normal() * .05
            x += s.r.uniform(.5, .85)
        y += .33; j += 1
    # the borders: a raised strip up each side, the dado band, the framed fields of the pilasters
    for sd in (-1, 1):
        s.puff([(sd * 5.95, SP - .6), (sd * 5.62, SP - .6), (sd * 5.62, H + 1), (sd * 5.95, H + 1)], .0, .12, .03, smooth=False)
        a, b = sd * 3.85, sd * 5.95; s.puff([(a, 0), (b, 0), (b, 4.32), (a, 4.32)], .0, .15, .03, smooth=False); s.puff([(sd * 4.28, .15), (sd * 5.7, .15), (sd * 5.7, 3.72), (sd * 4.28, 3.72)], .0, 0, op='set', smooth=False); s.z[s.mask([(sd * 4.28, .15), (sd * 5.7, .15), (sd * 5.7, 3.72), (sd * 4.28, 3.72)])] = -.06
        tree(s, sd * 4.99, .2, 3.45, 1); s.groove([(sd * 3.98, 0), (sd * 3.98, 4.3)], .02, .03, smooth=False, taper=False)
        # the pleated streamers and the leaf garland that hang at the springing, beside the arch
        s.pleats([(sd * 5.55, 6.5), (sd * 5.5, 5.9), (sd * 5.35, 5.3)], [(sd * 4.75, 6.5), (sd * 4.85, 5.9), (sd * 4.95, 5.35)], 13, .0, .13)
        s.limb([(sd * 5.2, 5.4, .16, .0), (sd * 5.1, 5.0, .14, .0), (sd * 4.75, 4.72, .13, .0), (sd * 4.35, 4.6, .11, .0), (sd * 4.1, 4.72, .08, .0)]); s.folds([(sd * 5.35, 5.3), (sd * 4.8, 4.62), (sd * 4.2, 4.52)], [(sd * 5.05, 5.3), (sd * 4.75, 4.86), (sd * 4.2, 4.8)], 4, .014, .03); s.ell(sd * 4.08, 4.74, .11, .09, .02, .12)
        s.limb([(sd * 4.12, 4.75, .13, .02), (sd * 4.2, 5.4, .14, .02), (sd * 4.12, 6.1, .15, .02)])
        for q in range(12): s.groove([(sd * 4.0, 4.85 + q * .11), (sd * 4.17, 4.92 + q * .11), (sd * 4.33, 4.86 + q * .11)], .015, .035)
    victory(s, 1); victory(s, -1, True)
    # the left victory is broken away below the shoulders
    m = s.mask(spline([(-5.8, 7.4), (-5.8, 10.0), (-4.9, 10.2), (-4.1, 9.3), (-3.3, 8.95), (-3.2, 8.2), (-4.6, 7.0)], 6, True)); m = gaussian_filter(m.astype(np.float32), .05 * s.ppm); s.z = s.z * (1 - m) + np.minimum(s.z, .0) * m
    # the crescent on its streamers at the crown
    a = np.linspace(math.pi + .12, 2 * math.pi - .12, 16); out = [(.5 * math.cos(t), 10.08 + .5 * math.sin(t)) for t in a]; inn = [(.4 * math.cos(t), 10.2 + .36 * math.sin(t)) for t in a[::-1]]; s.puff(out + inn, .02, .16, .07, smooth=False)
    for sd in (-1, 1): s.pleats([(sd * .3, 9.68), (sd * .6, 9.62), (sd * .95, 9.5)], [(sd * .45, 9.98), (sd * .75, 10.02), (sd * 1.05, 9.9)], 7, .0, .1)
    s.puff([(-.7, 9.42), (.7, 9.42), (.65, 9.54), (-.65, 9.54)], .0, .08, .03, smooth=False)
    s.crack([(3.9, 6.0), (4.3, 7.4), (5.3, 7.7)], .012, .02); s.crack([(-5.5, 7.4), (-4.8, 6.9), (-4.4, 5.6)], .012, .02); s.weather(.8, .9, .45)
    _, X, Y = s.win(-W, 0, W, H); s.hole = (np.abs(X) < OW / 2 - .1) & (Y < SP + np.sqrt(np.clip((OW / 2 - .1) ** 2 - X * X, 0, None))); return s
