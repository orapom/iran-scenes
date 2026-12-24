# The head: face, beard, diadem, mural crown, tresses and ball curls (same frame as the body). Places from the solved photos'
# marks (photo-cams.json 'marks'); the outline of what is broken from st-2016, st-hk1, st-hk3, st-pan43 and st-hk4.
import numpy as np, math
from sdfkit import Vol, fbm, vnoise, facets, spline, unproject
from figure import N3, rough, cut, board

def both(fn):
    for s in (-1, 1): fn(s)
SK = np.array([(5.46, .15, .13, .22), (5.55, .215, .21, .185), (5.70, .275, .275, .155), (5.88, .300, .315, .125), (6.05, .306, .325, .115), (6.20, .314, .345, .105), (6.40, .325, .365, .10)])   # y, half width, half depth, middle z
def skz(x, y):
    """the face's plain surface at (x, y)"""
    a, b, c = (np.interp(y, SK[:, 0], SK[:, i]) for i in (1, 2, 3)); return c + b * np.clip(1 - np.abs(x / a) ** 2.5, 0, 1) ** (1 / 2.5)
def on(x, y, out=0.0): return (x, y, float(skz(x, y)) + out)
CY = .10                                                    # the crown's middle, z
def ang(x, z): return np.degrees(np.arctan2(x, z - CY))     # 0 = front, + toward his left

def face(v, era):
    v.tube([(0, y, c, a, b) for y, a, b, c in SK], .02, p=2.5, n=30)
    v.tube([(0, 5.15, .03, .36, .30), (0, 5.40, .03, .335, .30), (0, 5.60, .02, .32, .29), (0, 5.9, .0, .30, .30)], .015)       # the neck
    # brow bones: two joined arches, thin at the edge
    both(lambda s: v.tube([on(s * .030, 6.070, -.004) + (.020,), on(s * .075, 6.126, .002) + (.020,), on(s * .135, 6.150, .002) + (.018,), on(s * .20, 6.138, .000) + (.016,), on(s * .262, 6.092, -.003) + (.012,)], .022))
    # sockets and the big eyes with heavy lids
    both(lambda s: v.ell(on(s * .150, 6.035, .040), (.112, .078, .058), .035, 'cut'))
    both(lambda s: v.ell(on(s * .150, 6.030, -.073), (.106, .080, .086), .006))
    lid = lambda s, rows, r: v.tube([on(s * x, y, o) + (r * k,) for x, y, o, k in rows], .006, n=30)
    both(lambda s: lid(s, [(.056, 6.008, -.012, .8), (.083, 6.054, .004, 1), (.118, 6.082, .016, 1.1), (.155, 6.089, .018, 1.1), (.195, 6.076, .012, 1), (.230, 6.047, -.002, .9), (.252, 6.016, -.012, .7)], .0105))
    both(lambda s: lid(s, [(.058, 6.006, -.013, .8), (.093, 5.980, .004, 1), (.135, 5.964, .010, 1), (.175, 5.965, .009, 1), (.215, 5.984, .000, .9), (.250, 6.013, -.012, .7)], .0090))
    both(lambda s: v.tube([on(s * .062, 6.060, -.012) + (.008,), on(s * .10, 6.106, .000) + (.008,), on(s * .150, 6.118, .002) + (.008,), on(s * .21, 6.104, -.004) + (.007,)], .008))      # the fold over the lid
    both(lambda s: v.ell(on(s * .165, 5.880, -.045), (.095, .080, .050), .06))                                    # cheeks
    # the nose
    v.tube([(0, 6.10, .452, .040, .030), (0, 6.03, .470, .042, .040), (0, 5.95, .490, .050, .050), (0, 5.88, .500, .058, .056), (0, 5.84, .490, .062, .046)], .030); v.ell((0, 5.795, .425), (.095, .055, .055), .03)
    both(lambda s: v.ell((s * .060, 5.838, .450), (.038, .036, .050), .025))
    if era == 'complete':
        v.tube([(0, 6.05, .480, .032, .035), (0, 5.95, .535, .036, .045), (0, 5.865, .585, .040, .042), (0, 5.835, .580, .034, .03)], .03); both(lambda s: v.ell((s * .028, 5.805, .540), (.014, .010, .024), .008, 'cut'))
    # mouth and moustache; the beard's block standing off the neck
    v.ell((0, 5.700, .335), (.170, .120, .120), .05)
    v.tube([(-.135, 5.722, .425, .009, .03), (-.05, 5.718, .465, .012, .04)] + ([(0, 5.714, .475, .012, .04), (.05, 5.718, .465, .012, .04), (.105, 5.722, .435, .009, .03)] if era == 'complete' else [(-.015, 5.714, .475, .010, .03)]), .004, 'cut', side=(0, 1, 0))
    if era == 'complete': v.tube([on(-.055, 5.685, .012) + (.018,), on(0, 5.680, .016) + (.022,), on(.055, 5.685, .012) + (.018,)], .014)
    mo = lambda s, r: v.tube(([(s * .010, 5.765, .482, r, r * 1.1)] if era == 'complete' else []) + [(s * .060, 5.752, .462, r * .8, r), (s * .115, 5.742, .450, r * .9, r), (s * .165, 5.750, .424, r * .7, r * .9), (s * .215, 5.792, .384, r * .4, r * .7)], .006, n=40)
    mo(-1, .021 if era == 'complete' else .017)
    if era == 'complete': mo(1, .021)
    v.tube([(0, 5.80, .24, .286, .215), (0, 5.68, .235, .272, .220), (0, 5.60, .245, .225, .200), (0, 5.555, .255, .155, .150)], .02, p=2.3)
    both(lambda s: v.tube([(s * .296, 6.02, .15, .018, .05), (s * .298, 5.90, .17, .022, .06), (s * .285, 5.78, .20, .028, .07)], .025))
    if era == 'complete':       # the beard's curls gathered and drawn through a ring under the chin
        v.tube([(0, 5.60, .36, .150, .11), (0, 5.47, .38, .105, .085), (0, 5.40, .385, .060, .055)], .03); v.tube([(.062 * math.cos(q), 5.385 + .004 * math.sin(q), .385 + .058 * math.sin(q), .016) for q in np.linspace(0, 6.283, 20)], .003)
        v.tube([(0, 5.36, .385, .055, .05), (0, 5.29, .39, .082, .066), (0, 5.23, .39, .062, .052), (0, 5.19, .388, .025, .02)], .01)
        for k in range(5): v.tube([on(-.20 + .1 * k, 5.80 - .03 * abs(k - 2), .0) + (.004,), on(-.2 + .1 * k, 5.79 - .03 * abs(k - 2), 0) + (.004,)], .01)
    if era == 'today':      # the nose struck off, and the lips and moustache left of it
        cut(v, (0, 5.90, .533), (0, -.30, 1), .11, .022, 9, 41, .025); cut(v, (.10, 5.74, .455), (.35, -.10, 1), .15, .035, 8, 43, .015); cut(v, (0, 5.62, .452), (.05, -.35, 1), .18, .035, 6, 45, .03)
    # ears under the hair, earrings
    both(lambda s: v.ell((s * .315, 5.93, .10), (.035, .085, .055), .02)); both(lambda s: v.ell((s * .372, 5.815, .125), (.048, .052, .048), .006))

# height of the crown's top edge by angle: today the front merlon is broken along its top, the side ones have lost their corners
TOP = {'today': [(-180, 6.63), (-168, 6.60), (-160, 6.68), (-150, 6.62), (-141, 6.58), (-136, 6.30), (-128, 6.33), (-125, 6.58), (-121, 6.70), (-115, 6.745), (-109, 6.70), (-104, 6.715), (-98, 6.67), (-93, 6.69), (-86, 6.64), (-80, 6.635), (-74, 6.56), (-69, 6.555), (-63, 6.48), (-60, 6.53), (-55, 6.52), (-53, 6.40), (-47, 6.39), (-45.5, 6.60), (-34, 6.605), (-31, 6.645), (-22, 6.64), (-19, 6.67), (-12, 6.70), (4, 6.685), (18, 6.655), (30, 6.60), (45, 6.560), (46.5, 6.38),
                 (54, 6.37), (56, 6.49), (62, 6.52), (70, 6.545), (76, 6.50), (84, 6.52), (91, 6.57), (98, 6.60), (105, 6.61), (112, 6.68), (119, 6.65), (123, 6.52), (127, 6.32), (138, 6.30), (141, 6.55), (150, 6.60), (160, 6.66), (170, 6.60), (180, 6.63)]}
def step3(a, c):        # a whole merlon: three steps to its top
    d = abs(((a - c + 180) % 360) - 180); return 6.92 if d < 13 else 6.80 if d < 22 else 6.68 if d < 31 else 6.56 if d < 40 else 6.38
TOP['complete'] = [(a, max(step3(a, c) for c in (0, 90, 180, -90))) for a in np.arange(-180, 180.5, .5)]
def crown(v, era):
    A, T = np.array(TOP[era]).T
    def fn(x, y, z):
        an = ang(x, z); t = np.clip((y - 6.36) / .36, -.2, 1.6); tp = np.maximum(t, 0); ts = np.clip((y - 6.08) / .55, 0, 1.5)
        aa = np.clip((np.where(np.abs(an) > 90, 180 - np.abs(an), np.abs(an)) - 36) / 40, 0, 1); side = aa * aa * (3 - 2 * aa); back = np.clip(-np.cos(np.radians(an)), 0, 1)
        a = .327 + .012 * np.clip((y - 6.2) / .16, 0, 1); b = .366
        flare = .065 * (1 - side) * tp + (np.where(x > 0, .315, .245) * side * ts ** 1.9 if era == 'today' else .235 * side * np.minimum(ts, 1.3) ** 1.6) + .16 * back * (1 - side) * tp
        r = np.sqrt(x * x + (z - CY) ** 2) + 1e-6; q = np.sqrt((np.abs(x) / a) ** 2.35 + (np.abs(z - CY) / b) ** 2.35) if False else ((np.abs(x) / a) ** 2.5 + (np.abs(z - CY) / b) ** 2.5) ** (1 / 2.5)
        R = r / np.maximum(q, 1e-3) + flare; th = .150
        shell = np.maximum(r - R, R - th - r); top = np.interp(an, A, T).astype(np.float32)
        if era == 'today': top = top + .8 * rough(x, y, z, .018, 11, 5, np.maximum(np.abs(y - top), shell))
        body = np.maximum(shell, (y - top) * .9); inner = np.maximum(r - R + .02, y - 6.40)
        return np.maximum(np.minimum(body, inner), 6.17 - y) * .85
    v.field(fn, (-.95, 6.10, -.75), (.95, 6.97, .72), .004)
    # the diadem: a broad smooth band with thin edges, its knot at the back
    for y, r in ((6.205, .0030), (6.372, .0035)):
        v.tube([((1.004 + (.10 if y > 6.3 else .03) * max(0, abs(math.sin(q)) - .6) * 2) * .331 * math.copysign(abs(math.sin(q)) ** .8, math.sin(q)), y + .012 * math.cos(q), CY + 1.006 * .366 * math.copysign(abs(math.cos(q)) ** .8, math.cos(q)), r) for q in np.linspace(0, 6.2832, 60)], .008, n=100)
    if era == 'today': v.tube([(0, 6.36, .06, .028), (0, 6.45, .06, .028)], .0, 'cut')     # the borehole of the lost metal globe

def ball(v, c, r, d, sp=1, turn=0.0, k=.012, groove=.0135, q=(1, 1, 1)):
    """a curl's end: a ball with a spiral cut into the side that faces d"""
    c = np.array(c, float); d = np.array(d, float); d /= np.linalg.norm(d); u = np.cross([0, 1., 0], d); u /= np.linalg.norm(u); w = np.cross(d, u); v.ell(c, (r * q[0], r * q[1], r * q[2]), k)
    P = []
    for t in np.linspace(0, 1, 26):
        th = math.radians(8 + 96 * t ** .8); q = turn + sp * 5.4 * t; P.append(tuple(c + (r * 1.02) * (d * math.cos(th) + (u * math.cos(q) + w * math.sin(q)) * math.sin(th))) + (groove * (.55 + .45 * math.sin(math.pi * min(t * 1.15, 1))),))
    v.tube(P, .004, 'cut', n=44)
def E(l, z):
    """points read off the face photo (st-2016, crop at 480,420 enlarged 1.4508) -> the frame, at depths z along the line"""
    a = np.array(l, float); return unproject('2016', 480 + a[:, 0] / 1.4508, 420 + a[:, 1] / 1.4444, np.interp(np.linspace(0, 1, len(a)), np.linspace(0, 1, len(z)), z))
def tress(v, C, r, grooves=2):
    """a thick wavy lock along the points C, with long grooves between its strands"""
    n = 90; D = spline(C, n); T = np.gradient(D, axis=0); T /= np.linalg.norm(T, axis=1)[:, None]; F = np.tile([0, .12, 1.0], (n, 1)); F -= T * (F * T).sum(1)[:, None]; F /= np.linalg.norm(F, axis=1)[:, None]; W = np.cross(F, T)
    t = np.linspace(0, 1, n); R = r * (.82 + .18 * np.minimum(t * 4, 1)); v.tube(np.concatenate([D, R[:, None], (R * 1.05)[:, None]], 1), .008, n=n)
    for j in range(grooves):
        o = (j + 1) / (grooves + 1) * 2 - 1; th = o * 1.05; Q = D + (W * math.sin(th) + F * 1.05 * math.cos(th)) * R[:, None]; v.tube(np.concatenate([Q, np.full((n, 1), r * .17)], 1), .010, 'cut', n=n)
def hair(v, era):
    v.field(board, (-.56, 5.14, -.72), (.48, 6.08, -.18), .010)
    # the filled mass behind the tresses on each side, down to the shoulders
    L = lambda s: v.tube([(s * .46, 6.02, -.15, .19, .20), (s * .53, 5.86, -.17, .28, .25), (s * .54, 5.66, -.18, .29, .25), (s * .52, 5.52, -.18, .24, .20)], .08, p=2.6)
    L(1); L(-1)
    v.ell((0, 5.95, -.18), (.40, .40, .33), .06)
    out = lambda c: np.array([c[0] * .6, .05, c[2] + .45])
    # his left: four tresses, whole, each ending in a ball. Traced on the photo; the other side has its own traces
    LEFT = [([(1105, 575), (1165, 610), (1200, 700), (1240, 785), (1300, 760), (1345, 700), (1395, 750), (1430, 840), (1490, 815), (1530, 755), (1585, 770)], (.10, .16, .19, .20, .17), .076), ([(1125, 690), (1175, 745), (1200, 835), (1265, 900), (1325, 870), (1365, 930), (1395, 1000), (1455, 985), (1500, 930)], (.09, .14, .17, .18, .17), .073),
            ([(1125, 890), (1180, 930), (1215, 990), (1275, 985), (1305, 1050), (1335, 1125), (1400, 1115), (1430, 1075)], (.08, .13, .16, .165, .16), .066), ([(1130, 1010), (1165, 1080), (1215, 1100), (1245, 1160), (1300, 1185), (1350, 1175)], (.08, .11, .13, .13), .054)]
    RIGHT = [([(590, 570), (520, 590), (485, 660), (450, 745), (400, 735), (370, 675), (325, 690), (300, 775), (262, 800)], (.10, .15, .17, .15), .076), ([(575, 690), (530, 740), (490, 805), (440, 830), (400, 795), (365, 835), (340, 910), (290, 945), (220, 940)], (.09, .13, .15, .15, .11), .070),
             ([(575, 810), (515, 870), (475, 945), (420, 940), (375, 960), (345, 1030), (370, 1095), (320, 1110)], (.08, .12, .14, .14), .064), ([(570, 960), (525, 1000), (495, 1065), (440, 1085), (420, 1130)], (.08, .10, .11, .11), .052), ([(420, 1130), (330, 1135), (230, 1140)], (.11, .10, .08), .055)]
    def left(s, front=True):
        for l, zz, r in (LEFT if front else RIGHT): C = E(l, zz); C = C * np.array([s, 1, 1]) if front else C; tress(v, C, r)
        r = .100
        if front:
          for l, z, r1, sp, tu in (((1545, 835), .185, .096, 1, .4), ((1500, 1010), .190, .105, 1, 2.6), ((1432, 1130), .185, .092, 1, 2.2), ((1562, 1185), .0, .104, 1, 1.2)): c = E([l], (z,))[0]; ball(v, (s * c[0], c[1], c[2]), r1, (s * .35, -.08, 1), sp * s, tu)
        # the balls behind them, wrapping round to the back in three rows
        for c, tu, q in ((((.885, 5.92, -.015), 0, .85), ((.905, 5.735, -.035), 1.2, 1.0)) if front else ()) + (((.88, 5.85, -.22), .5, .94), ((.885, 5.665, -.235), 2, .96), ((.825, 5.475, -.27), 3, .94)): ball(v, (s * c[0], c[1], c[2]), r * q, (s * .9, 0, .35 + c[2]), s, tu)
        # behind: three rows of round curl ends lying close together like scales, each row over the next, from the ribbons outward (night-startrail, st-hk4)
        for j, (y, z, x1) in enumerate(((5.95, -.40, .76), (5.80, -.450, .84), (5.63, -.480, .86), (5.46, -.475, .84), (5.335, -.42, .74))):
            xs = np.arange(.31 + .05 * (j % 2), x1, .152)
            for i, x in enumerate(xs): q = max(x - .52, 0); ball(v, (s * x, y + .012 * math.sin(i * 2.1 + j), z + .75 * q ** 1.5), .112 + .006 * math.sin(i * 3 + j * 2), (s * (.12 + 1.5 * q), -.12, -1), s, i * 1.3 + j, k=.018, groove=.010, q=(1.0, 1.12, .92))
    left(1)
    if era == 'complete': left(-1); return
    # his right: the four tresses run into a rough slab, where their ends and the balls in front were struck off
    left(-1, front=False)
    v.tube([(-.63, 5.97, -.14, .12, .14), (-.69, 5.85, -.06, .165, .19), (-.715, 5.68, -.05, .175, .21), (-.70, 5.50, -.07, .155, .18)], .03, p=3.2)
    cut(v, (-.765, 5.76, .095), (-.42, .10, .90), .33, .085, 4, 31, .004); cut(v, (-.845, 5.70, -.05), (-.96, .02, .25), .40, .08, 4, 33, .004)

def build(cell, era='today'):
    v = Vol((-1.10, 5.14, -.78), (1.10, 6.99, .72), cell, .07); face(v, era); hair(v, era); crown(v, era); return v
