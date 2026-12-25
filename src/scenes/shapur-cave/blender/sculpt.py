# On the measured stone with its fine relief (relief.py): irons, lids, belt and ribbon ends traced in the pixels of the solved photos
# (V gives the crop each was read from: photo, corner, scale), then the stone's own breaks and wear.
import numpy as np, math, json, os
from sdfkit import fbm, vnoise, hewn, cells, facets, sstep, CAMS, HERE
from figure import RB
import relief
V = {'f': ('hk7', 345.6, 665.6, 1.5960), 'sh': ('hk1', 300, 2000, .728), 'e': ('hk7', 760, 180, .7965), 'b': ('trail', 830, 425, 3.8333), 'c': ('hk1', 690, 920, 1.9), 'r': ('2015', 560, 1180, 1.5), 'l': ('pan43', 420, 320, 3.2), 'l2': ('pan43', 290, 480, 2.6), 'rs': ('hk3', 860, 1280, 1.5), 'ls': ('hk1', 1000, 1300, 1.4), 'h': ('hk1', 520, 1240, 1.4), 't': ('hk1', 500, 320, 1.7)}
def px(v, l): c, x, y, k = V[v]; return c, [(x + a / k, y + b / k) for a, b in l]
def pen(s):
    def G(v, w, a, *ls, **k):
        for l in ls: c, q = px(v, l); s.stroke(c, q, w * 1e-3, a * 1e-3, **k)
    return G
RODS = {'sh': [[(545, 207), (530, 262), (527, 310), (536, 350), (540, 398)]], 'h': [[(425, 535), (418, 600), (412, 665)], [(495, 560), (488, 640), (464, 720)]], 'ls': [[(43, 700), (42, 780), (42, 850)], [(135, 710), (132, 780), (126, 840)], [(190, 690), (184, 760), (182, 820)]], 'rs': [[(68, 230), (70, 275)], [(163, 250), (155, 330), (148, 400)], [(262, 265), (245, 320), (238, 360)]]}

LIDS = [(7, 9, [(55, 152), (68, 142), (85, 143), (100, 155), (107, 166)], [(55, 165), (70, 177), (88, 180), (103, 172)], [(146, 165), (155, 150), (170, 140), (190, 137), (207, 143), (218, 158)], [(150, 172), (170, 176), (190, 180), (215, 173)]),
        (6, -7, [(50, 143), (62, 131), (82, 130), (99, 143)], [(143, 153), (152, 139), (170, 129), (192, 127), (212, 134), (224, 150)], [(60, 159), (78, 168), (98, 164)], [(152, 163), (175, 160), (208, 163)]),
        (9, 7, [(40, 134), (58, 118), (78, 113), (95, 118), (108, 134)], [(134, 150), (142, 131), (160, 119), (185, 115), (210, 121), (233, 135)])]
TASSELS = [([(438, 312), (436, 365), (430, 425)], .062, 6), ([(545, 335), (548, 380), (555, 432)], .064, 7), ([(660, 430), (650, 500), (642, 588)], .070, 8), ([(766, 440), (770, 520), (774, 600)], .060, 9)]
# the loose folds of the thin coat over breast and sleeves, like drops and flames, one by one in st-hk7 (crest lines; the dark cut lies on their right, for the last group on their left)
FLAMES = [(1, .012, 1.0, [[(975, 430), (985, 500), (1008, 560), (974, 600), (976, 630), (1015, 660), (1030, 715)], [(1115, 450), (1130, 520), (1163, 575), (1148, 640), (1165, 680), (1158, 720)], [(1190, 420), (1180, 520), (1172, 600), (1165, 650)], [(1240, 440), (1270, 540), (1303, 610), (1285, 690), (1310, 760), (1310, 830)],
              [(1305, 420), (1312, 520), (1345, 600), (1383, 640), (1355, 685), (1385, 750), (1365, 830)], [(1360, 440), (1400, 540), (1438, 580), (1405, 660), (1420, 760)], [(1400, 350), (1438, 440), (1448, 520)], [(1215, 740), (1217, 840), (1195, 900), (1225, 980)], [(1250, 760), (1280, 860), (1310, 970)]]),
          (1, .009, .7, [[(1310, 160), (1275, 190), (1303, 225), (1275, 255)], [(1225, 260), (1220, 320)], [(1590, 420), (1605, 540), (1600, 590), (1572, 640), (1600, 680)], [(1540, 470), (1590, 570)], [(1700, 420), (1690, 540)], [(1800, 480), (1790, 560), (1762, 610)]]),
          (-1, .011, .9, [[(690, 430), (678, 500), (642, 570), (638, 610), (665, 655), (640, 690), (610, 730)], [(655, 450), (665, 520), (688, 545), (662, 580)], [(545, 560), (540, 610), (552, 650)], [(500, 470), (480, 580), (440, 690), (430, 800), (440, 900)], [(235, 440), (215, 500), (180, 550)], [(260, 480), (270, 560), (250, 640), (270, 700)]])]
STRAPS = [[(625, 230), (720, 440), (830, 660), (960, 960)], [(740, 270), (850, 480), (950, 680), (1070, 960)], [(1340, 90), (1190, 200), (1040, 310), (930, 450)]]
def flames(s, k):
    """each a rounded crest with the cut beside it; k = 1: about 8 mm high and as deep"""
    G = pen(s)
    for e, w, a, L in FLAMES:
        G('f', w * 1e3, 8 * a * k, *L, taper=.5); G('f', w * 700, -8.5 * a * k, *[[(x + e * w * 1150, y) for x, y in l] for l in L], taper=.5)
    G('f', 4, -3.5 * min(k, 1.2), *STRAPS, taper=.1)
# on the concrete, in st-hk1: the joint down his right leg, and cross lines scratched into it
SEAMS = [[(812, 1785), (808, 1950), (803, 2150), (801, 2300), (799, 2430)]]
SCRATCH = [[(722, 1748), (806, 1822)], [(724, 1786), (800, 1862)], [(724, 1826), (796, 1896)], [(806, 1752), (724, 1812)], [(804, 1790), (722, 1856)], [(800, 1836), (728, 1892)], [(722, 1838), (804, 1846)], [(726, 1868), (802, 1858)]]
def carve(s, era='today'):
    """on the measured stone (measured.py): its fine relief as the photos show it (relief.py); then what is ours: irons, the unphotographed back, wear"""
    if era == 'today':
        relief.today(s); G = pen(s)
        flames(s, .85)
        for v, ls in RODS.items(): G(v, 5, 9, *ls, taper=.1)
        # the rims of the lids, the crease over them and the brows' upper edges (st-hk7), a little firmer than the tones give them; the ribs of the four ribbon ends (st-hk1)
        for w, a, *L in LIDS: G('e', w, a * .6, *L, taper=.3)
        for l, w, n in TASSELS: c, q = px('h', l); s.ladder(c, q, w * 1.06, n, .005, .0035)
        H = lambda l: px('h', l)[1]
        s.band('hk1', H([(380, 170), (490, 205), (600, 260), (715, 352)]), H([(380, 243), (530, 300), (655, 362), (715, 392)]), .005)
        s.apply()
    else: import whole; whole.dress(s)
    back(s, era); s.vis.clear(); s.near.clear(); finish(s, era)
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
    k = getattr(s, 'sure', np.zeros(len(P))); wear = wear * (1 - .75 * k)      # where the photos give the stone's own wear, little is added
    s.D += st * wear * (.004 * fbm(P * 2.6, 3, 40) + .0034 * fbm(P * 11, 3, 41))                # weathering: broad and small unevenness
    s.D -= st * wear * .007 * sstep(.52, .80, vnoise(P * 9, 43)) * sstep(.1, .5, vnoise(P * 2.3, 44))         # chips
    s.D += st * (.0012 * fbm(P * 60, 3, 45) + .0011 * fbm(P * 150, 2, 46))
    if era == 'today':
        # the plaster patch over the hand and the torn coat on his left hip
        h = np.exp(-(((x + .50) / .20) ** 2 + ((y - 3.48) / .12) ** 2) ** 2) * (z > .15); s.D += (1 - .8 * k) * h * .016 * hewn(P * 9, 50)
        t = sstep(.62, .74, x) * sstep(2.2, 2.4, y) * sstep(3.72, 3.5, y); s.D += (1 - .8 * k) * t * (.030 * hewn(P * np.array([6, 3.2, 6]), 51) + .014 * hewn(P * 14, 52))
        a = np.maximum(sstep(.93, 1.02, -x) * sstep(4.86, 4.74, y + .30 * (-x - 1.0)), sstep(.80, .86, x) * sstep(4.66, 4.58, y)) * (y > 4.2); s.D += (1 - .8 * k) * a * (.030 * facets(P * 6.5, 54) + .014 * facets(P * 15, 55) + .008 * fbm(P * 26, 3, 56))      # the arms' broken ends
        # concrete: board marks, pitting, the broken front of his left shin with its iron, the rough cement under the stone
        s.D += c * (.0016 * fbm(P * np.array([60, 6, 60]), 2, 60) + .0014 * fbm(P * 45, 3, 61))
        pl = plaster(P); s.D += (1 - .7 * k) * c * pl * (.010 * fbm(P * 16, 3, 62) + .006 * facets(P * 22, 63))
        r = c * ((x < 0) * sstep(2.20, 2.42, y + .10 * vnoise(P * 5, 64)) * sstep(.12, -.05, z + .3 * x + .1) + (x > 0) * sstep(1.95, 2.1, y + .08 * vnoise(P * 6, 65)) * .7); s.D += (1 - .7 * k) * r * (.022 * facets(P * 15, 66) + .010 * fbm(P * 30, 2, 67))
    s.apply()
def plaster(P):
    x, y, z = P.T; n = .10 * fbm(P * 5, 3, 70) + .05 * fbm(P * 17, 3, 71); R = np.exp(-((y - .60 + n) / .075) ** 2) * (x < 0); f = np.exp(-(((x - .42) / .17) ** 2 + ((y - .74 + n * 1.5) / .30) ** 2)) * (x > 0) * sstep(-.1, .1, z); return sstep(.50, .60, R + f + 2.6 * n + .25 * fbm(P * 26, 2, 72))

def curls(P):
    """rows of small round curls"""
    x, y, z = P.T; a = np.arctan2(x, z - .05) * .33; v = y / .036; r = np.floor(v); uu = a / .036 + .5 * (r % 2); d = np.hypot(uu - np.floor(uu) - .5, v - r - .5); return .011 * (np.clip(1 - (d / .52) ** 2, 0, 1) - .45) - .004 * np.exp(-(d / .14) ** 2)
