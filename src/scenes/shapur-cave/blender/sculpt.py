# The chisel and the damage, on the meshed volumes: folds, belts and ribbons traced in the pixels of the solved photos
# (V gives the crop each was read from: photo, corner, scale), then the stone's own breaks and wear.
import numpy as np, math, json, os
from sdfkit import fbm, vnoise, hewn, cells, facets, sstep, CAMS, HERE
from figure import RB
V = {'sh': ('hk1', 300, 2000, .728), 'e': ('hk7', 760, 180, .7965), 'b': ('trail', 830, 425, 3.8333), 'c': ('hk1', 690, 920, 1.9), 'r': ('2015', 560, 1180, 1.5), 'l': ('pan43', 420, 320, 3.2), 'l2': ('pan43', 290, 480, 2.6), 'rs': ('hk3', 860, 1280, 1.5), 'ls': ('hk1', 1000, 1300, 1.4), 'h': ('hk1', 520, 1240, 1.4), 't': ('hk1', 500, 320, 1.7)}
def px(v, l): c, x, y, k = V[v]; return c, [(x + a / k, y + b / k) for a, b in l]
def pen(s):
    def G(v, w, a, *ls, **k):
        for l in ls: c, q = px(v, l); s.stroke(c, q, w * 1e-3, a * 1e-3, **k)
    return G
RODS = {'sh': [[(545, 207), (530, 262), (527, 310), (536, 350), (540, 398)]], 'h': [[(425, 535), (418, 600), (412, 665)], [(495, 560), (488, 640), (464, 720)]], 'ls': [[(43, 700), (42, 780), (42, 850)], [(135, 710), (132, 780), (126, 840)], [(190, 690), (184, 760), (182, 820)]], 'rs': [[(68, 230), (70, 275)], [(163, 250), (155, 330), (148, 400)], [(262, 265), (245, 320), (238, 360)]]}

# on the concrete, in st-hk1: the joint down his right leg, and cross lines scratched into it
SEAMS = [[(812, 1785), (808, 1950), (803, 2150), (801, 2300), (799, 2430)]]
SCRATCH = [[(722, 1748), (806, 1822)], [(724, 1786), (800, 1862)], [(724, 1826), (796, 1896)], [(806, 1752), (724, 1812)], [(804, 1790), (722, 1856)], [(800, 1836), (728, 1892)], [(722, 1838), (804, 1846)], [(726, 1868), (802, 1858)]]
def carve(s, era='today'):
    """on the measured stone (measured.py): what is too thin for it, traced as below; then wear"""
    if era == 'complete':       # breaks, patches and joints of the ruin are smoothed over before the folds are cut
        x, y, z = s.P.T; s.relax(np.maximum(.5 * sstep(2.78, 2.92, y) * sstep(3.20, 3.05, y) * (z > -.3), np.maximum(.35 * sstep(3.85, 4.0, y) * sstep(5.15, 5.05, y) * (z > 0), .5 * sstep(.55, .66, np.abs(x)) * sstep(4.0, 4.2, y) * sstep(5.0, 4.9, y))), 14)
    traced(s, era); lines(s, era)
    if era == 'complete':       # the beard in small curls, as a few of them survive along the jaw
        x, y, z = s.P.T; e = np.interp(np.abs(x), [0, .10, .17, .22, .26, .30], [5.66, 5.67, 5.70, 5.76, 5.84, 5.96]); j = .010 * np.stack([vnoise(s.P * 11, 31), vnoise(s.P * 11, 32), vnoise(s.P * 11, 33)], 1); s.D += (.62 + .3 * vnoise(s.P * 14, 34)) * curls(s.P + j) * (z > .05) * (np.abs(x) < .315) * (1 - sstep(-.012, .010, y - e)) * sstep(5.47, 5.52, y); s.apply()
    back(s, era); s.vis.clear(); s.near.clear(); finish(s, era)
def traced(s, era):
    """the carver's own lines, followed on the photos (strokes.json: photo, half width in mm, strength, points): grooves beside folds, locks and hems, and crests"""
    L = json.load(open(os.path.join(HERE, 'strokes.json'))); by = s.share(sorted({q[0] for q in L})); y = s.P[:, 1]
    full = np.ones(len(s.P)) if era == 'today' else .62 + .38 * sstep(.45, .62, np.abs(s.P[:, 0])); keep = np.ones(len(s.P)) if era == 'today' else sstep(2.95, 3.15, y) * (1 - ((np.abs(s.P[:, 0]) < .34) * (s.P[:, 2] > .15) * sstep(5.42, 5.50, y) * sstep(5.98, 5.90, y)))
    face = (s.P[:, 2] > .12) * (np.abs(s.P[:, 0]) < .33) * (y > 5.30); keep = keep * (1 - .2 * face) * (1 - .8 * sstep(2.25, 2.1, y))      # (the face is measured finely enough by itself; on the concrete lines are mostly stains)
    for c, w, a, p in L:
        q = np.array(p); long_ = np.linalg.norm(np.diff(q, axis=0), axis=1).sum() / s.seen(c)[2]; a *= .30 + .70 * sstep(.05, .17, long_) if era == 'today' else sstep(.07, .19, long_)      # short marks are mostly pits and stains
        s.stroke(c, p, max(w, 5) * 1e-3 * (1.35 if c == 'hk7' else 1.9), a * (.66e-3 if c == 'hk7' else 1.10e-3), kind='groove' if a < 0 else 'line', taper=.35, by=by[c] * keep * full)
    s.apply()
def lines(s, era):
    G = pen(s)
    # eyes, from st-hk7: the rims of the lids, the crease over the upper one, the brows' upper edges
    G('e', 7, 9, [(55, 152), (68, 142), (85, 143), (100, 155), (107, 166)], [(55, 165), (70, 177), (88, 180), (103, 172)], [(146, 165), (155, 150), (170, 140), (190, 137), (207, 143), (218, 158)], [(150, 172), (170, 176), (190, 180), (215, 173)], taper=.3)
    G('e', 6, -7, [(50, 143), (62, 131), (82, 130), (99, 143)], [(143, 153), (152, 139), (170, 129), (192, 127), (212, 134), (224, 150)], [(60, 159), (78, 168), (98, 164)], [(152, 163), (175, 160), (208, 163)], taper=.3)
    G('e', 9, 7, [(40, 134), (58, 118), (78, 113), (95, 118), (108, 134)], [(134, 150), (142, 131), (160, 119), (185, 115), (210, 121), (233, 135)], taper=.3)
    if era == 'today':       # small curls of the beard left along his left jaw
        x, y, z = s.P.T; s.D += .55 * curls(s.P) * (z > .02) * sstep(.10, .15, x + .03 * vnoise(s.P * 9, 35)) * (x < .325) * (1 - sstep(-.012, .010, y - np.interp(x, [.10, .17, .22, .26, .30], [5.68, 5.72, 5.79, 5.87, 6.00]))) * sstep(5.47, 5.52, y)
    # thin cuts across the breast, the two edges of the slanting belt, its knot's cords, the ribs of the four ribbon ends
    G('c', 4, -5, [(340, 110), (480, 330), (600, 740)], [(410, 420), (530, 560), (590, 740)], [(560, 20), (480, 130), (400, 230)], taper=.1)
    H = lambda l: px('h', l)[1]
    s.band('hk1', H([(380, 170), (490, 205), (600, 260), (715, 352)]), H([(380, 243), (530, 300), (655, 362), (715, 392)]), .008); s.band('hk1', H([(790, 378), (880, 412), (965, 440)]), H([(790, 446), (850, 476), (965, 512)]), .008)
    G('h', 20, 8, [(728, 372), (700, 398), (665, 430)], [(742, 375), (757, 400), (768, 440)], taper=.3)
    for l, w, n in (([(438, 312), (436, 365), (430, 425)], .062, 6), ([(545, 335), (548, 380), (555, 432)], .064, 7), ([(660, 430), (650, 500), (642, 588)], .070, 8), ([(766, 440), (770, 520), (774, 600)], .060, 9)): c, q = px('h', l); s.ladder(c, q, w * 1.06, n, .008, .0048 if era == 'today' else .0075)      # (their ribs are among the traced lines)
    if era == 'today':
        G('h', 5, -12, [(555, 703), (700, 712), (830, 705), (890, 690)], [(215, 598), (260, 600), (320, 640), (405, 640)], taper=.1)       # cracks where the pieces were joined
        for l in SEAMS: s.stroke('hk1', l, .010, -.012, taper=.1)
        for l in SCRATCH: s.stroke('hk1', l, .007, -.002, taper=.2)
        for v, ls in RODS.items(): G(v, 9, -11, *ls, taper=.1); G(v, 5, 13, *ls, taper=.1)
    s.apply()
def body(s, era='today'):
    x, y, z = s.P.T; stone = 1 - conc(s.P) if era == 'today' else np.ones(len(s.P)); s.relax(.5 * stone, 10); G = pen(s); flank(s, stone, era)
    # ---- his right side: long flame-like folds, steep toward his back
    up = lambda l: l[::-1]
    for w, a, l in ((24, 30, [(375, 180), (352, 250), (322, 310), (303, 360), (330, 420), (318, 450), (288, 500), (290, 550)]), (22, 30, [(455, 200), (435, 290), (420, 350), (445, 410), (425, 450), (418, 495)]), 
                    (20, 26, [(215, 250), (212, 340), (235, 380), (215, 430), (190, 500), (172, 560)]), (16, 18, [(255, 240), (243, 330), (243, 400), (225, 470)]), (20, 24, [(105, 290), (118, 380), (130, 480), (150, 560), (155, 630)]), (20, 24, [(140, 280), (152, 370), (152, 470), (182, 570), (182, 690), (200, 790)]),
                    (15, 18, [(178, 380), (183, 470), (168, 560), (188, 660), (190, 740)]), (18, 24, [(235, 520), (232, 640), (250, 740), (275, 830)]), (18, 22, [(270, 530), (262, 640), (290, 740), (290, 840)]), (24, 34, [(340, 540), (345, 650), (378, 700), (345, 770), (330, 845)]), (18, 18, [(388, 540), (407, 660), (397, 740), (375, 840)]),
                    (20, 28, [(500, 510), (502, 620), (550, 690), (515, 730), (490, 790), (488, 850)]), (12, 14, [(645, 640), (665, 720), (680, 810), (690, 880)])): G('r', w, a * (1.8 if era == 'today' else 1.2), up(l), kind='fold', taper=.25)
    if era == 'today': G('r', 11, 13, [(545, 290), (575, 345), (572, 380), (555, 405)], [(635, 240), (632, 310), (675, 365), (650, 410), (645, 460)]); G('r', 8, -10, [(530, 290), (560, 345), (558, 380)], [(620, 240), (617, 310), (658, 365), (635, 410)])
    # ---- the breast: a few shallow flames, and the thin lines cut across it
    if era == 'today': G('c', 13, 6, [(490, 150), (497, 230), (530, 290), (505, 340), (550, 390)], [(600, 160), (612, 240), (650, 290), (632, 350), (655, 400)], [(280, 150), (265, 260), (240, 310), (275, 350), (230, 420)])
    G('c', 18, 26, [(630, 560), (700, 650), (715, 720), (750, 790)], [(660, 430), (692, 530), (715, 600)], [(725, 410), (772, 520), (770, 600)], kind='fold', taper=.4)
    G('c', 4, -4.5, [(340, 110), (480, 330), (600, 740)], [(410, 420), (530, 560), (590, 740)], [(560, 20), (480, 130), (400, 230)], taper=.1)
    G('t', 6, 8, [(960, 880), (990, 950), (968, 1000)], kind='fold')
    # ---- his left side
    for w, a, l in ((18, 26, [(200, 20), (250, 130), (280, 190), (275, 215)]), (20, 30, [(165, 110), (180, 180), (240, 230), (235, 262)]), (14, 18, [(205, 130), (240, 190), (240, 250)]), (16, 20, [(95, 180), (110, 260), (105, 320)]), (18, 26, [(170, 200), (187, 260), (175, 300)]), (18, 24, [(185, 260), (217, 340), (200, 370)]), (20, 28, [(255, 105), (290, 180), (300, 245)]),
                    (14, 18, [(330, 90), (370, 170), (368, 205)]), (18, 24, [(245, 250), (265, 320), (258, 355)]), (22, 30, [(285, 250), (330, 330), (338, 370)]), (16, 20, [(140, 330), (140, 400), (165, 470)]), (20, 30, [(172, 335), (210, 400), (237, 460), (230, 488)]), (22, 32, [(290, 310), (310, 400), (347, 440), (325, 490)]), (20, 30, [(118, 450), (160, 510), (160, 560), (145, 605)]),
                    (20, 28, [(255, 470), (300, 540), (322, 600)]), (16, 20, [(290, 470), (328, 550)]), (12, 12, [(20, 220), (42, 330)]), (14, 18, [(180, 520), (197, 570), (207, 605)])): G('l', w * 1.15, a * (1.5 if era == 'today' else 1.0), l, kind='fold', taper=.35)
    G('t', 16, 18, [(1190, 1120), (1208, 1190), (1185, 1245)], [(1350, 1040), (1340, 1160), (1318, 1235)], [(1255, 1150), (1262, 1230), (1240, 1290)], [(235, 1120), (218, 1185), (232, 1240)], [(268, 1170), (290, 1240), (322, 1290)], [(180, 1100), (165, 1180)], kind='fold')
    # ---- pleats between belt and strap, the strap, its knot's cords, the ribbon ends
    G('ls', 13, 17, [(40, 85), (55, 180), (50, 260)], [(75, 85), (98, 200), (100, 270)], [(112, 82), (135, 180), (140, 270)], [(145, 80), (168, 160), (188, 240)], [(168, 80), (198, 150), (218, 215)], taper=.3)
    G('l2', 13, 17, [(470, 100), (480, 170), (490, 235)], [(515, 95), (535, 170), (535, 230)], [(575, 92), (612, 150), (620, 205)], [(600, 92), (642, 160), (655, 215)], taper=.3)
    H = lambda l: px('h', l)[1]
    s.band('hk1', H([(380, 170), (490, 205), (600, 260), (715, 352)]), H([(380, 243), (530, 300), (655, 362), (715, 392)]), .012); s.band('hk1', H([(790, 378), (880, 412), (965, 440)]), H([(790, 446), (850, 476), (965, 512)]), .012)
    G('h', 20, 13, [(728, 372), (700, 398), (665, 430)], [(742, 375), (757, 400), (768, 440)], taper=.3)
    for l, w, n in (([(438, 312), (436, 365), (430, 425)], .062, 6), ([(545, 335), (548, 380), (555, 432)], .064, 7), ([(660, 430), (650, 500), (642, 588)], .070, 8), ([(766, 440), (770, 520), (774, 600)], .060, 9)): c, q = px('h', l); s.ladder(c, q, w, n, .009, .010)
    # ---- the skirt
    for w, a, l in ((13, 22, [(50, 50), (25, 180), (6, 260)]), (13, 22, [(62, 50), (42, 180), (24, 300)]), (13, 22, [(76, 60), (60, 180), (44, 270)]), (13, 18, [(90, 60), (78, 170), (64, 240)]), (22, 40, [(168, 90), (150, 200), (105, 290), (112, 330), (95, 395)]), (22, 38, [(248, 125), (215, 210), (185, 270), (207, 335)]), (16, 20, [(118, 160), (120, 240), (95, 300)]),
                    (18, 28, [(590, 280), (548, 385), (530, 412), (542, 482)]), (13, 18, [(575, 330), (572, 420), (588, 485)]), (14, 18, [(480, 610), (440, 660), (428, 710)]), (12, 14, [(500, 630), (455, 700)])): era == 'today' and G('rs', w, a, up(l), kind='fold', taper=.4)
    if era == 'today': G('h', 9, 13, [(430, 500), (455, 580), (440, 650), (425, 700)], [(500, 530), (478, 590), (502, 640), (490, 690)], [(520, 550), (547, 620), (540, 690)], [(462, 520), (470, 600), (458, 680)], [(590, 590), (578, 650), (597, 695)], kind='fold')
    if era == 'today': G('l2', 14, 22, [(490, 330), (510, 400), (505, 470), (520, 515)], [(465, 350), (470, 430), (468, 480)], [(545, 520), (590, 590), (620, 650)], [(545, 550), (580, 630), (600, 690)], [(560, 380), (575, 440), (560, 500)], [(600, 400), (590, 450)], kind='fold')
    if era == 'today':
        G('h', 5, -12, [(555, 703), (700, 712), (830, 705), (890, 690)], [(215, 598), (260, 600), (320, 640), (405, 640)], taper=.1)       # cracks where the pieces were joined
        G('ls', 5, -10, [(5, 838), (60, 850), (130, 842), (180, 838)], taper=.1)
        for l in SEAMS: s.stroke('hk1', l, .010, -.012, taper=.1)
        for l in SCRATCH: s.stroke('hk1', l, .007, -.002, taper=.2)
        for v, ls in RODS.items(): G(v, 9, -11, *ls, taper=.1); G(v, 5, 13, *ls, taper=.1)
    s.apply(); s.relax(.35 * stone, 1)
    back(s, era)
    s.vis.clear(); s.near.clear(); finish(s, era)

def flank(s, stone, era='today'):
    """under the arms the coat hangs in close, long wavy folds"""
    x, y, z = s.P.T; a = np.arctan2(z - .02, np.abs(x)); w = vnoise(s.P * np.array([1.6, 2.6, 1.6]), 7); sd = np.where(x > 0, 0, 5.0)
    f = stone * sstep(.62, .85, np.abs(s.N[:, 0])) * sstep(3.80, 3.86, y) * sstep(4.85, 4.5, y) * (np.abs(x) < .80); ph = a * 6.6 + .22 * np.sin(y * 9 + 3 * w + sd) + .35 * w; t = ph - np.floor(ph)
    s.D += (.009 if era == 'today' else .022) * f * (np.where(t < .28, sstep(0, .28, t), 1 - sstep(.28, 1, t)) - .45)
def conc(P):
    """the concrete legs of 1958 and the plaster on them (0..1)"""
    x, y, z = P.T; top = np.where(x < -.05, 2.80 - .26 * np.clip((.16 - z) / .15, 0, 1), np.where(x < .06, 2.70, 2.235)); return 1 - sstep(-.012, .012, y - top)
def ribbon(P):
    """the board of the two ribbons on the back: 1 on it (figure.board has their shape)"""
    x, y, z = P.T; e = {k: np.interp(y, RB['y'], RB[k]) for k in 'lr'}; return ((x < e['l'] + .03) & (x > e['r'] - .03) & (y > 3.90) & (y < 6.1) & (z < -.30)).astype(float)
def back(s, era):
    G = pen(s)
    # ---- the back (night-startrail): the slanting belt running round, folds at the sides and shoulders, the seat's swags and the torn hem
    G('b', 13, 16, [(238, 1050), (258, 965), (330, 915), (450, 886), (560, 870), (640, 872), (692, 892), (724, 955)], taper=.1)
    G('b', 18, 22, [(252, 470), (262, 560), (290, 640), (296, 720), (284, 800)], [(300, 420), (296, 520), (322, 610), (318, 700)], [(742, 540), (716, 620), (706, 700), (690, 780)], [(664, 440), (672, 560), (700, 640), (692, 720)], [(640, 330), (690, 420), (700, 500), (722, 560)], [(180, 440), (232, 520), (246, 580)], [(800, 420), (770, 480), (762, 540)], kind='fold', taper=.4)
    G('b', 22, 20, [(262, 1180), (330, 1155), (420, 1192), (500, 1180)], [(300, 1225), (400, 1215), (480, 1235)], [(560, 1190), (640, 1175), (700, 1110)], [(240, 1170), (228, 1080), (244, 1000)], [(330, 960), (300, 1060), (270, 1140)], [(690, 960), (720, 1040), (740, 1120)], kind='fold', taper=.4)
    era == 'today' and G('b', 26, 34, [(205, 1240), (300, 1262), (420, 1238), (530, 1262), (620, 1222), (700, 1130), (764, 1150)], kind='step', w2=.10, taper=.2)
    x, y, z = s.P.T; w = vnoise(s.P * np.array([2, 1.7, 2]), 8)
    f = (ribbon(s.P) == 0) & (s.N[:, 2] < -.25) & (y > 3.95) & (y < 5.0); a = np.abs(x); s.D += np.where(f, .010 * np.maximum(np.sin((a * 4.6 + .55 * (y - 3.8) * (a - .3) + .10 * np.sin(y * 7 + 2 * w)) * 9), 0) ** 2.5 * sstep(5.0, 4.5, y) * sstep(.36, .46, a), 0)
    s.apply()
def finish(s, era):
    P = s.P; x, y, z = P.T; c = conc(P) if era == 'today' else np.zeros(len(P)); st = 1 - c
    wear = 1.0 if era == 'today' else .25
    s.D += st * wear * (.004 * fbm(P * 2.6, 3, 40) + .0034 * fbm(P * 11, 3, 41))                # weathering: broad and small unevenness
    s.D -= st * wear * .007 * sstep(.52, .80, vnoise(P * 9, 43)) * sstep(.1, .5, vnoise(P * 2.3, 44))         # chips
    s.D += st * .0012 * fbm(P * 60, 3, 45)
    if era == 'today':
        # the plaster patch over the hand and the torn coat on his left hip
        h = np.exp(-(((x + .50) / .20) ** 2 + ((y - 3.48) / .12) ** 2) ** 2) * (z > .15); s.D += h * .016 * hewn(P * 9, 50)
        t = sstep(.62, .74, x) * sstep(2.2, 2.4, y) * sstep(3.72, 3.5, y); s.D += t * (.030 * hewn(P * np.array([6, 3.2, 6]), 51) + .014 * hewn(P * 14, 52))
        a = np.maximum(sstep(.93, 1.02, -x) * sstep(4.86, 4.74, y + .30 * (-x - 1.0)), sstep(.80, .86, x) * sstep(4.66, 4.58, y)) * (y > 4.2); s.D += a * (.030 * facets(P * 6.5, 54) + .014 * facets(P * 15, 55) + .008 * fbm(P * 26, 3, 56))      # the arms' broken ends
        # concrete: board marks, pitting, the broken front of his left shin with its iron, the rough cement under the stone
        s.D += c * (.0016 * fbm(P * np.array([60, 6, 60]), 2, 60) + .0014 * fbm(P * 45, 3, 61))
        pl = plaster(P); s.D += c * pl * (.010 * fbm(P * 16, 3, 62) + .006 * facets(P * 22, 63))
        r = c * ((x < 0) * sstep(2.20, 2.42, y + .10 * vnoise(P * 5, 64)) * sstep(.12, -.05, z + .3 * x + .1) + (x > 0) * sstep(1.95, 2.1, y + .08 * vnoise(P * 6, 65)) * .7); s.D += r * (.022 * facets(P * 15, 66) + .010 * fbm(P * 30, 2, 67))
    s.apply()
def plaster(P):
    x, y, z = P.T; n = .10 * fbm(P * 5, 3, 70) + .05 * fbm(P * 17, 3, 71); R = np.exp(-((y - .60 + n) / .075) ** 2) * (x < 0); f = np.exp(-(((x - .42) / .17) ** 2 + ((y - .74 + n * 1.5) / .30) ** 2)) * (x > 0) * sstep(-.1, .1, z); return sstep(.50, .60, R + f + 2.6 * n + .25 * fbm(P * 26, 2, 72))

def head(s, era='today'):
    P = s.P; x, y, z = P.T; s.relax(.35, 2)
    front = sstep(.05, .30, s.N[:, 2]) * (z > .12) * (np.abs(x) < .32)
    line = np.interp(np.abs(x), [0, .10, .17, .22, .26, .30], [5.70, 5.71, 5.735, 5.80, 5.87, 6.00])       # the beard's upper edge
    beard = (z > .02) * (np.abs(x) < .33) * (1 - sstep(-.012, .010, y - line)) * sstep(-.03, .02, y - np.interp(np.abs(x), [0, .14, .22, .27, .31], [5.46, 5.48, 5.55, 5.66, 5.80])); s.beard = beard
    if era == 'today':
        # beard and nose battered; a few curls left at the cheeks
        q = P + .02 * np.stack([vnoise(P * 9, 1), vnoise(P * 9, 2), vnoise(P * 9, 3)], 1); hit = beard * sstep(.27, .20, np.abs(x) + .03 * vnoise(P * 8, 4))
        s.D += hit * (.024 * fbm(q * 5.5, 5, 5) + .030 * hewn(q * 9, 6) + .012 * np.abs(fbm(q * 30, 3, 12)) - .010) + beard * (1 - hit) * curls(P) * .45 * sstep(-.5, .3, vnoise(P * 7, 11))
        nose = np.exp(-((x / .085) ** 2 + ((y - 5.885) / .075) ** 2) ** 2) * (z > .3); s.D += nose * (.014 * hewn(q * 10, 7) + .018 * fbm(q * 18, 3, 8))
        left = np.exp(-(((x - .13) / .12) ** 2 + ((y - 5.74) / .05) ** 2)) * (z > .2); s.D += left * (.030 * hewn(q * 11, 9) + .016 * fbm(q * 14, 3, 10))       # his moustache's left half
    else:
        s.D += beard * curls(P) * 1.3
    s.apply(); s.relax(np.maximum(beard * .25, .4 * (x < -.42) * (z < .2) * (z > -.3)), 2)
    P = s.P; wear = 1.0 if era == 'today' else .3; hair = (np.abs(P[:, 0]) > .34) * (P[:, 1] < 6.2)
    s.D += wear * (.0045 * fbm(P * 7, 3, 20) + .0032 * fbm(P * 22, 3, 21) - .008 * sstep(.55, .8, vnoise(P * 16, 22)) * sstep(.1, .5, vnoise(P * 3, 23))) * (1 - .3 * front) + .0009 * fbm(P * 90, 2, 24)
    s.apply()
def curls(P):
    """rows of small round curls"""
    x, y, z = P.T; a = np.arctan2(x, z - .05) * .33; v = y / .036; r = np.floor(v); uu = a / .036 + .5 * (r % 2); d = np.hypot(uu - np.floor(uu) - .5, v - r - .5); return .011 * (np.clip(1 - (d / .52) ** 2, 0, 1) - .45) - .004 * np.exp(-(d / .14) ** 2)
