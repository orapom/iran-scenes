# The excavated buildings made whole for the era `complete`: from the traced walls (../plan/*.js, dumped as JSON), or from the tracings
# below (Building 33 of 2600-2450 BC; the compound of the Central Quarters), to rooms, doors, roofs and wall faces.
# node -e "...JSON of PLANS" > plans.json; python3 whole.py plans.json [check folder]   writes ../plan/whole.js
# The lines are shared by all that meets there: net.py.
# What the ground does not give is added here and marked: `made` walls close a building where the trench ended, `cut` doors (0) join
# rooms that have none left. PLAN.md, "The city of 2500 BC", says which. Needs numpy, opencv.
import sys, os, json, math
import numpy as np, cv2
from net import trace, loops, nest, fill, area
PL = json.load(open(sys.argv[1])); CHK = sys.argv[2] if len(sys.argv) > 2 else None; OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'plan'); R = .05
el = lambda r: cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (int(round(r / R)) * 2 + 1,) * 2)
def grow(m, r): return (cv2.distanceTransform((m == 0).astype(np.uint8), cv2.DIST_L2, 5) <= r / R).astype(np.uint8) * 255
def shrink(m, r): return (cv2.distanceTransform((m > 0).astype(np.uint8), cv2.DIST_L2, 5) > r / R).astype(np.uint8) * 255
def opened(m, r): return grow(shrink(m, r), r + .02) & m
def closed(m, r): return shrink(grow(m, r), r) | m
def affine(P, G): P, G = np.array(P, float), np.array(G, float); X, *_ = np.linalg.lstsq(np.c_[P, np.ones(len(P))], G, rcond=None); return X.T
ap = lambda M, p: np.atleast_2d(np.asarray(p, float)) @ M[:, :2].T + M[:, 2]

# --- two tracings of our period
def b33():                                            # report vol. 3, fig. 19 (PDF page 171), 27.8 px a metre; its inner trench corner laid on that of fig. 23
    L3 = affine([(195, 318), (483, 283), (512, 610), (229, 640)], [(128.9, -442.6), (140.6, -442.8), (141.7, -429.9), (130.0, -427.6)]); a = ap(L3, [(470, 645)])[0]; t = math.radians(-1.5); c, s = math.cos(t) / 27.8, math.sin(t) / 27.8
    M = np.array([[c, -s, 0], [s, c, 0]]); M[:, 2] = a - ap(M, [(727, 1102)])[0]
    W = [(18, (268, 642), (462, 612), (738, 585)), (18, (541, 575), (960, 532)), (32, (745, 552), (762, 760)), (24, (760, 740), (768, 804)), (18, (462, 615), (487, 790), (507, 1005)), (22, (524, 905), (552, 1165)), (16, (565, 575), (583, 800), (602, 995)),
         (16, (572, 678), (745, 662)), (12, (476, 692), (572, 682)), (14, (490, 802), (580, 795)), (17, (590, 808), (772, 796)), (13, (362, 628), (370, 710)), (15, (268, 692), (335, 684)), (16, (370, 706), (474, 692)), (14, (272, 640), (290, 850), (440, 842)), (14, (440, 842), (442, 925), (530, 1398)), (14, (437, 916), (500, 906)),
         (24, (505, 885), (590, 880)), (26, (598, 872), (655, 858)), (22, (643, 855), (724, 1140)), (14, (603, 950), (664, 940)), (30, (532, 1010), (682, 1004)), (24, (488, 1180), (738, 1152)), (22, (655, 1170), (680, 1382)), (14, (668, 1300), (745, 1294)), (16, (526, 1396), (755, 1378)), (16, (727, 1140), (755, 1378)),
         (15, (888, 540), (992, 1040)), (15, (724, 1096), (1002, 1066)), (12, (785, 848), (840, 845)), (14, (788, 894), (842, 888)), (15, (957, 532), (1004, 1068)), (13, (838, 1086), (838, 1052))]
    return M, W, (100, -475, 165, -400)
def cq():                                             # report of 1997, fig. 2 (PDF page 4), 8.53 px a metre; place from the squares map of the report vol. 2 (18-33 m of error)
    M = affine([(987, 97), (1553, 97), (987, 878), (1556, 876)], [(262, -262), (328.2, -267), (270.2, -171.0), (336.6, -176.0)])
    W = [(8, (1235, 98), (1547, 98), (1555, 875), (990, 878), (989, 476)), (8, (1235, 141), (1504, 140), (1511, 832), (1033, 835), (1033, 478)), (8, (1066, 455), (1068, 791), (1310, 789)), (8, (1060, 455), (1076, 455)),
         (8, (985, 102), (1235, 100)), (8, (985, 102), (988, 480)), (8, (1061, 102), (1064, 345)), (8, (1148, 102), (1148, 265)), (8, (1196, 102), (1196, 222)), (8, (1232, 102), (1232, 265)), (8, (985, 222), (1235, 222)), (8, (985, 265), (1235, 264)), (8, (1148, 145), (1232, 145)), (8, (985, 343), (1135, 343)),
         (8, (1030, 225), (1032, 480)), (6, (1032, 363), (1064, 363)), (6, (1032, 386), (1064, 386)), (8, (1066, 343), (1067, 398)), (8, (1060, 397), (1076, 397)), (8, (985, 470), (1066, 470)), (7, (1033, 535), (1066, 535)),
         (8, (1312, 650), (1312, 835)), (8, (1355, 650), (1355, 832)), (8, (1398, 650), (1398, 790)), (8, (1465, 650), (1467, 832)), (8, (1308, 651), (1469, 651)), (8, (1312, 688), (1398, 688)), (8, (1398, 707), (1465, 707)), (8, (1312, 720), (1398, 720)), (12, (1312, 753), (1432, 753)), (8, (1312, 790), (1467, 790)), (6, (1312, 811), (1467, 811)),
         (6, (1335, 690), (1335, 751)), (6, (1357, 735), (1396, 735)), (6, (1430, 760), (1430, 832)), (6, (1398, 770), (1466, 768))]
    return M, W, (255, -275, 345, -160)

# per building: levels [[polygon, floor over the lowest]], open: a point in each court; cut: doors ours (point, width); no: left out; r: half the widest doorway
near = lambda *p: [list(q) for q in p]
D = {
 'b1': dict(src='b1', nb=[], line=5, shut=[(255.22, -468.93)], r=.72, close=3.2, eps=.5, H=2.9, no=[PL['b1']['lows'][0]['p'], [[216, -513], [244, -513], [244.5, -492.5], [240.2, -491.2], [241, -480], [216, -480]]], keep=[PL['b1']['lows'][1]['p']], levels=[([[238, -494], [240, -466.6], [251.6, -468.4], [251.9, -473.3], [257.6, -474.4], [258.7, -474.2], [258.7, -471.95], [261.55, -472.0], [261.6, -474.7], [262.2, -474.9], [266.4, -475.6], [275.5, -476.6], [273, -497]], 1.5)], land=[[258.75, -473.55], [261.45, -473.75], [261.5, -472.2], [258.75, -472.15]], open=near((259, -466), (246, -487.5), (272.5, -466), (229, -470)), low=[([[252.4, -465.6], [266.35, -466.6], [266.35, -461], [252.4, -460.5]], 1.05), ([[261.2, -474.5], [262.8, -474.6], [262.8, -470.9], [261.2, -470.9]], 2.05), ([[261.2, -470.9], [262.8, -470.9], [262.8, -468.4], [261.2, -468.2]], 1.3)], trim=[[[252.4, -462.42], [267.6, -464.6], [269, -452], [252.4, -452]]], gate=[((260.75, -463.75), 4.1, np.array([.16, .987]))], cut=[[260.1, -474.1, 1.25]], name='b1'),
 'b1w': dict(src='b1', nb=[], r=.6, close=2.5, eps=.5, H=2.6, only=[[229.5, -499.8], [241, -499.8], [244.5, -492.5], [240.2, -491.2], [241, -480], [229.5, -480]], open=near((236, -494), (236, -490)), cut=[]),
 'b20': dict(src='b20', r=.66, close=3.2, eps=.4, H=2.9, open=near((122.9, -683)), cut=[[124.4, -672.2, 1.4]], roofstair=0),
 'burnt': dict(src='burnt', r=.62, close=2.4, eps=.5, H=2.8, open=near((576.6, 68)), cut=[[574.6, 52.7, 1.1, [0, 1]]], no=[[[553, 60], [560.9, 60], [560.9, 80], [553, 80]]]),
 'a26': dict(src='a26', r=.6, close=1.3, H=2.7, open=near((453, -278), (440, -268.6), (455.5, -286)), cut=[[455.4, -268.6, 1.8, [1, 0]]]),
 'w28': dict(src='w28', hull=1, r=.6, close=5, eps=.7, H=2.6, open=near((429.4, -337.4)), cut=[]),
 'found': dict(src='found', nb=['pit', 'stairs', 'xh', 'north'], r=.6, close=1.2, H=2.6, open=[], cut=[]),
 'pit': dict(src='pit', nb=['found', 'stairs', 'xh', 'north'], r=.6, close=4, eps=.6, H=2.6, open=near((715.8, -183.6)), cut=[[709.3, -176.2, .95, [.97, .22]], [707.7, -182.2, .95, [.97, .22]], [714.55, -176.9, .85], [721.0, -178.0, .85]], roofstair=0),
 'stairs': dict(src='stairs', nb=['pit', 'found', 'xh', 'north'], r=.6, close=4, eps=.6, H=2.6, open=near((728.2, -184.1)), cut=[], roofstair=0),
 'xh': dict(src='xh', nb=['pit', 'found', 'stairs', 'north'], r=.6, close=3, eps=.5, H=2.6, open=near((705.5, -143))),
 'north': dict(src='north', nb=['pit', 'found', 'stairs', 'xh'], r=.6, close=4, eps=.6, H=2.6, open=near((700.8, -200.3), (711.4, -202.4), (711, -192.4), (703.8, -191.9))),
 'b33': dict(trace=b33, r=.62, close=.8, H=2.7, open=[], openpx=[(830, 760), (350, 800), (975, 800)]),
 'cq': dict(trace=cq, r=.6, close=.3, H=2.7, open=[], openpx=[(1250, 400), (1530, 500), (1490, 900), (1050, 420), (1480, 200)], cutpx=[(1180, 876, 1.8), (1180, 834, 1.6), (1180, 790, 1.6), (1155, 264, 1.0), (1398, 780, .8), (1310, 700, .9)]),
}
def rast(o, b, w, h, polys, v=255, m=None):
    m = np.zeros((h, w), np.uint8) if m is None else m
    for p in polys: cv2.fillPoly(m, [np.round((np.array(p, float) - b[:2]) / R).astype(np.int32)], v)
    return m
def rings(m, eps=2, least=.1):
    cs, hi = cv2.findContours(m, cv2.RETR_CCOMP, cv2.CHAIN_APPROX_NONE); out, by = [], {}
    for i, c in enumerate(cs):
        if hi[0][i][3] < 0 and cv2.contourArea(c) * R * R > least: by[i] = [cv2.approxPolyDP(c, eps, True)[:, 0]]
    for i, c in enumerate(cs):
        if hi[0][i][3] in by and cv2.contourArea(c) * R * R > least: by[hi[0][i][3]].append(cv2.approxPolyDP(c, eps, True)[:, 0])
    return list(by.values())
def build(k, o):
    if 'trace' in o:
        M, W, b = o['trace'](); w, h = int((b[2] - b[0]) / R), int((b[3] - b[1]) / R); m = np.zeros((h, w), np.uint8); kk = math.sqrt(abs(np.linalg.det(M[:, :2]))); P = dict(stairs=[], hearths=[], raised=[])
        for t, *p in W:
            q = (ap(M, p) - b[:2]) / R; T = t * kk / R / 2
            for a, c in zip(q[:-1], q[1:]): d = c - a; u = d / (np.hypot(*d) or 1); n = np.array([-u[1], u[0]]) * T; a2, c2 = a - u * T * .95, c + u * T * .95; cv2.fillPoly(m, [np.round([a2 + n, c2 + n, c2 - n, a2 - n]).astype(np.int32)], 255)
        o['open'] = o['open'] + [list(p) for p in ap(M, o['openpx'])]; o['cut'] = o.get('cut', []) + [[*ap(M, [c[:2]])[0], c[2]] for c in o.get('cutpx', [])]; print(k, 'traced', [round(v, 1) for v in ap(M, [(600, 1080)])[0]] if k == 'b33' else '')
    else:
        P = PL[o['src']]; b = [P['box'][0] - 3, P['box'][1] - 3, P['box'][2] + 3, P['box'][3] + 3]; w, h = int((b[2] - b[0]) / R), int((b[3] - b[1]) / R); m = np.zeros((h, w), np.uint8)
        for wl in P['walls']: cv2.fillPoly(m, [np.round((np.array(r, float) - b[:2]) / R).astype(np.int32) for r in wl], 255)
        if 'only' in o: m &= rast(o, b, w, h, [o['only']])
        if 'no' in o:
            kill = rast(o, b, w, h, o['no'])
            if 'keep' in o: rast(o, b, w, h, o['keep'], 0, kill)
            m[kill > 0] = 0
    px = lambda p: np.array([(p[0] - b[0]) / R, (p[1] - b[1]) / R])

    m = cv2.morphologyEx(m, cv2.MORPH_OPEN, el(.08)); cn, lab, st, _ = cv2.connectedComponentsWithStats(m)
    for i in range(1, cn):
        if st[i, 4] * R * R < .25: m[lab == i] = 0
    pad = int(o['close'] / R) + 4; big = cv2.copyMakeBorder(m, pad, pad, pad, pad, cv2.BORDER_CONSTANT); env = closed(big, o['close'])[pad:-pad, pad:-pad]
    E = np.zeros_like(m); cs, _ = cv2.findContours(env, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE); cs = [c for c in cs if cv2.contourArea(c) * R * R > 6]; cv2.fillPoly(E, [cv2.approxPolyDP(c, o.get('eps', .22) / R, True) for c in cs], 255)
    if 'eps' in o: m &= E
    else: E |= m
    if 'hull' in o: E = rast(o, b, w, h, [cv2.convexHull(np.vstack(cs))[:, 0] * R + b[:2]])
    for t in o.get('trim', []): rast(o, b, w, h, [t], 0, E)
    m &= E
    band = cv2.subtract(E, cv2.erode(cv2.copyMakeBorder(E, 9, 9, 9, 9, cv2.BORDER_CONSTANT), el(.4))[9:-9, 9:-9]) if o['close'] > .5 else np.zeros_like(m)
    new = cv2.subtract(band, cv2.dilate(m, el(.3))); new = cv2.morphologyEx(new, cv2.MORPH_OPEN, el(.12)); band = cv2.dilate(new, el(.42)) & band; S = m | band
    if 'land' in o: rast(o, b, w, h, [o['land']], 0, S)
    LV = np.zeros_like(S)
    for j, (p, y) in enumerate(o.get('levels', [])): rast(o, b, w, h, [p], j + 1, LV)
    cuts = []
    def cut(x, z, wd, dirn=None):
        c = px((x, z)); ins = 255 - S; dt = cv2.distanceTransform(S, cv2.DIST_L2, 5); 
        if dirn is None:                                                   # across the wall: the way out that is shortest both ways
            best = 1e9
            for a in np.arange(0, 180, 3):
                u = np.array([math.cos(math.radians(a)), math.sin(math.radians(a))]); n = 0
                for sg in (-1, 1):
                    for t in np.arange(0, 2.2 / R):
                        q = (c + u * sg * t).astype(int)
                        if not (0 <= q[0] < w and 0 <= q[1] < h) or not S[q[1], q[0]]: break
                        n += 1
                if n < best: best, dirn = n, u
        L = 1.6 / R; f = {}
        for sg in (-1, 1):
            t = 0
            while t < L and 0 <= int(c[0] + dirn[0] * sg * t) < w and 0 <= int(c[1] + dirn[1] * sg * t) < h and S[int(c[1] + dirn[1] * sg * t), int(c[0] + dirn[0] * sg * t)]: t += 1
            f[sg] = t + 1.5
        n = np.array([-dirn[1], dirn[0]]) * wd / 2 / R; a, e = c - dirn * f[-1], c + dirn * f[1]; cv2.fillPoly(S, [np.round([a + n, e + n, e - n, a - n]).astype(np.int32)], 0); cuts.append(c)
    for c in o.get('cut', []): cut(*c[:3], *([np.array(c[3])] if len(c) > 3 else []))
    for (p, *g) in o.get('gate', []): cut(*p, *g)
    # thin leftovers between a wall and the straightened outline are not rooms: off the building with them
    fr = E & ~S; wide = grow(shrink(cv2.copyMakeBorder(fr, 30, 30, 30, 30, cv2.BORDER_CONSTANT), .42), .75)[30:-30, 30:-30]; cn, lab, st, _ = cv2.connectedComponentsWithStats(fr & ~wide, connectivity=4); near_ = cv2.dilate(cv2.bitwise_not(E), el(.1))
    for i in range(1, cn):
        q = lab == i
        if st[i, 4] * R * R > .12 and (q & (near_ > 0)).sum() * R > .5 and not any(np.hypot(*(np.argwhere(q)[:, ::-1].mean(0) - c)) * R < .8 for c in cuts): E[q] = 0
    outer = cv2.bitwise_not(E); wayout = outer.copy()                      # the way out: not through the house next door
    for nb in o.get('nb', []): hull = cv2.convexHull(np.round((np.vstack([np.array(r[0], float) for r in PL[nb]['walls']]) - b[:2]) / R).astype(np.int32)); cv2.fillPoly(wayout, [hull], 0); wayout[grow(cv2.fillPoly(np.zeros_like(wayout), [hull], 255), .5) > 0] = 0
    core_ = shrink(cv2.copyMakeBorder(wayout, 1, 1, 1, 1, cv2.BORDER_CONSTANT, value=255), .36)[1:-1, 1:-1]; l_ = cv2.connectedComponents(core_, connectivity=4)[1]; big_ = 1 + int(np.argmax(np.bincount(l_[l_ > 0])[1:])); wayout = grow((l_ == big_).astype(np.uint8) * 255, .38) & wayout   # (and not a pocket between walls)
    def split():                                                           # rooms and doorways
        free = E & ~S; pf = cv2.copyMakeBorder(free, 30, 30, 30, 30, cv2.BORDER_CONSTANT); core = opened(pf, o['r'])[30:-30, 30:-30]; rest = cv2.subtract(free, core)
        cn, lab, st, cen = cv2.connectedComponentsWithStats(rest, connectivity=4); rooms = core.copy(); doors = []
        lc = cv2.connectedComponents(core, connectivity=4)[1]
        for i in range(1, cn):
            q = (lab == i).astype(np.uint8); ar = st[i, 4] * R * R
            if ar < .04: rooms[q > 0] = 255; continue
            x0, y0, ww, hh = st[i, :4]; sl = np.s_[max(0, y0 - 6):y0 + hh + 6, max(0, x0 - 6):x0 + ww + 6]; ring = cv2.dilate(q[sl], el(.1)); t = set(np.unique(lc[sl][ring > 0])) - {0}; out = (wayout[sl][ring > 0] > 0).sum() > 22
            (cx, cy), (ra, rb), ang = cv2.minAreaRect(np.argwhere(q)[:, ::-1].astype(np.float32))
            if len(t) + out >= 2 and ar < 3.2 and min(ra, rb) * R > (.5 if out else .33): doors.append((i, q, sorted(t), out))
            else: rooms[q > 0] = 255
        return rooms, doors
    rooms, doors = split()
    for turn in range(80):                                                 # rooms no door leads to: one through the thinnest wall to a neighbour that is joined
        cn, lab, st, cen = cv2.connectedComponentsWithStats(rooms, connectivity=4); par = list(range(cn + 1))
        def find(a):
            while par[a] != a: a = par[a]
            return a
        OUTN = 0
        for i, q, t, out in doors:
            tt = set(np.unique(lab[cv2.dilate(q, el(.1)) > 0])) - {0}
            if 'levels' in o and len({int(np.bincount(LV[lab == x]).argmax()) for x in tt}) > 1: continue   # (a doorway between two floor heights is no way through)
            tt = [find(x) for x in tt] + ([find(OUTN)] if out else [])
            for x in tt[1:]: par[find(x)] = find(tt[0])
        big = [i for i in range(1, cn) if st[i, 4] * R * R > .9]; groups = {}
        for i in big: groups.setdefault(find(i), []).append(i)
        ed = cv2.dilate(wayout, el(.1))
        for i in big:
            if ((lab == i) & (ed > 0)).sum() > 32: par[find(i)] = find(OUTN)
        groups = {}
        for i in big: groups.setdefault(find(i), []).append(i)
        main = find(OUTN); lone = [g for g in groups if g != main]
        if not lone: break
        g = max(lone, key=lambda q: sum(st[i, 4] for i in groups[q])) if turn == 0 or main not in groups else min(lone, key=lambda q: sum(st[i, 4] for i in groups[q]))
        lev = {i: int(np.bincount(LV[lab == i]).argmax()) if 'levels' in o else 0 for i in big}; lg = {lev[i] for i in groups[g]}
        A = np.isin(lab, groups[g]).astype(np.uint8); others = np.isin(lab, [i for i in big if find(i) != g and lev[i] in lg]).astype(np.uint8); A &= (LV == sorted({lev[i] for i in big if find(i) != g and lev[i] in lg} or lg)[0]).astype(np.uint8) if len(lg) > 1 else 1
        if main not in groups and turn == 0 or not others.any(): others = (wayout > 0).astype(np.uint8)
        da = cv2.distanceTransform(1 - A, cv2.DIST_L2, 5); do = cv2.distanceTransform(1 - others, cv2.DIST_L2, 5); s = np.where(S > 0, da + do, 1e9)
        lo = s.min()
        if lo * R > 1.9: print('  ', k, 'no way into a room at', cen[groups[g][0]] * R + b[:2], round(lo * R, 2)); st_ = A * 255; S[A > 0] = 255; rooms[A > 0] = 0; continue
        c = (s < lo + 3).astype(np.uint8); c = c & (np.abs(da - do) < 3).astype(np.uint8); cc, l2, s2, _ = cv2.connectedComponentsWithStats(c); j = 1 + int(np.argmax(s2[1:, 4])); pts = np.argwhere(l2 == j)[:, ::-1]; mdn = pts[np.argmin(np.hypot(*(pts - pts.mean(0)).T))]
        gy, gx = da[min(h - 1, mdn[1] + 3), mdn[0]] - da[mdn[1] - 3, mdn[0]], da[mdn[1], min(w - 1, mdn[0] + 3)] - da[mdn[1], mdn[0] - 3]; u = np.array([gx, gy]) / (math.hypot(gx, gy) or 1); cut(mdn[0] * R + b[0], mdn[1] * R + b[1], .9 if main not in groups and turn == 0 else .7, u); rooms, doors = split()
    # rooms: open or roofed
    cn, lab, st, cen = cv2.connectedComponentsWithStats(rooms, connectivity=4); RM, roof = [], S.copy(); openm = np.zeros_like(S)
    stair = [dict(s) for s in P['stairs']]
    for i in range(1, cn):
        ar = st[i, 4] * R * R
        if ar < 1.0: S[lab == i] = 255; roof[lab == i] = 255; continue
        q = (lab == i).astype(np.uint8); rad = cv2.distanceTransform(cv2.copyMakeBorder(q, 1, 1, 1, 1, cv2.BORDER_CONSTANT), cv2.DIST_L2, 5).max() * R
        op = rad > 2.55 or any(q[int(px(p)[1]), int(px(p)[0])] for p in o['open'] if 0 <= px(p)[0] < w and 0 <= px(p)[1] < h)
        c = max(cv2.findContours(q, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)[0], key=len); (cx, cy), (ra, rb), ang = cv2.minAreaRect(c)
        if ra < rb: ra, rb, ang = rb, ra, ang + 90
        RM.append(dict(l_=int(np.bincount(LV[q > 0]).argmax()), i=i, open=int(op), a=round(ar, 1), p=(cv2.approxPolyDP(c, 2.2, True)[:, 0] * R + b[:2]).round(2).tolist(), box=[round(cx * R + b[0], 2), round(cy * R + b[1], 2), round(ra * R, 2), round(rb * R, 2), round(math.radians(ang), 3)]))
        if not op: roof[q > 0] = 255
        else: openm[q > 0] = 255
    ids = {r['i']: n for n, r in enumerate(RM)}; DR = []
    for i, q, t, out in doors:
        q_ = q; roof[q > 0] = 255; tt = sorted({ids[x] for x in np.unique(lab[cv2.dilate(q, el(.1)) > 0]) if x in ids})
        pts = np.argwhere(q)[:, ::-1].astype(np.float32); cx, cy = pts.mean(0)                        # which way through: from room to room
        nb = cv2.dilate(q, el(.12)) & ~S & ~q; pq = np.argwhere(nb > 0)[:, ::-1] - [cx, cy]; v = pq[np.argmax(np.hypot(*pq.T))]; cov = np.linalg.eigh(np.cov(pq.T))[1][:, 1] if len(pq) > 3 else v / np.hypot(*v)
        (rx, ry), (ra, rb), ang = cv2.minAreaRect(pts); a1 = np.array([math.cos(math.radians(ang)), math.sin(math.radians(ang))]); a2 = np.array([-a1[1], a1[0]]); 
        if abs(a1 @ cov) > abs(a2 @ cov): u, T, wd = a1, ra, rb
        else: u, T, wd = a2, rb, ra
        # measured again on the walls: turned to the narrowest way through, set in the middle of the jambs, as deep as they are
        solid = lambda q: 0 <= int(q[0]) < w and 0 <= int(q[1]) < h and S[int(q[1]), int(q[0])] > 0
        def ray(q, d, lim):
            t = 0
            while t < lim and not solid(q + d * t): t += .5
            return t
        c0 = np.array([rx, ry]) + (.0, .0); best = None
        for da in np.arange(-90, 90, 3):
            a = math.atan2(u[1], u[0]) + math.radians(da); d = np.array([math.cos(a), math.sin(a)]); n = np.array([-d[1], d[0]])
            for off in np.arange(-10, 11, 2.5):
                q = c0 + d * off
                if solid(q): continue
                l, m_ = ray(q, n, 44), ray(q, -n, 44); v = l + m_ + abs(off) * .12 + abs(da) * .01
                if l + m_ > 6 and (best is None or v < best[0]): best = (v, d, n, q + n * (l - m_) / 2, l + m_)
        if best is None: continue
        _, d, n, q0, wide = best
        ok = [k for k in np.arange(-34, 35, 1) if solid(q0 + d * k + n * (wide / 2 + 3)) and solid(q0 + d * k - n * (wide / 2 + 3))]; ok = ok or [k for k in np.arange(-34, 35, 1) if solid(q0 + d * k + n * (wide / 2 + 3)) or solid(q0 + d * k - n * (wide / 2 + 3))] or [-4, 4]
        run_, cur_ = [], [ok[0]]
        for t_ in ok[1:]:
            if t_ - cur_[-1] <= 2: cur_.append(t_)
            else: run_.append(cur_); cur_ = [t_]
        run_.append(cur_); cur_ = max(run_, key=lambda z_: len(z_) - .3 * abs(np.mean(z_))); (rx, ry) = q0 + d * (cur_[0] + cur_[-1]) / 2; u, T, wd = d, min(cur_[-1] - cur_[0], 26), wide - 1
        if len({RM[j]['l_'] for j in tt}) > 1: S[q_ > 0] = 255; continue      # between two floor heights: closed with bricks (sealed doors are known from Building 1)
        if wd * R < .76:                                                      # silted or slumped narrower than anyone could pass: opened to the least width of the reports
            wd = .76 / R; m1 = n * (wd / 2 + .5); m2 = d * (T / 2 + 3); cc_ = np.array([rx, ry]); cv2.fillPoly(S, [np.round([cc_ - m2 - m1, cc_ + m2 - m1, cc_ + m2 + m1, cc_ - m2 + m1]).astype(np.int32)], 0)
        cutm = any(np.hypot(c[0] - rx, c[1] - ry) * R < .6 for c in cuts)
        DR.append(dict(c=[round(rx * R + b[0], 2), round(ry * R + b[1], 2)], u=[round(float(u[0]), 3), round(float(u[1]), 3)], t=round((T + 1) * R, 2), w=round((wd + 1) * R, 2), r=tt, out=int(out), **({'made': 1} if cutm else {})))
    # can a grown person (0.34 m round) come from outside into every room? where not, a straight way of 0.84 m is opened to the nearest place that is joined
    for turn in range(40):
        fr = ((E & ~S) | wayout); F_ = shrink(fr, .34); cn2, l2, s2, _ = cv2.connectedComponentsWithStats(F_, connectivity=4); main_ = set(np.unique(l2[(wayout > 0) & (F_ > 0)])) - {0}; todo = None
        for j, r_ in enumerate(RM):
            if r_['a'] < 1.6: continue
            ls = l2[(lab == r_['i']) & (F_ > 0)]
            if len(ls) and not (set(np.unique(ls)) & main_) and (todo is None or r_['a'] > todo[1]): todo = (j, r_['a'], int(np.bincount(ls).argmax()))
        if todo is None: break
        lv = RM[todo[0]]['l_']; A = l2 == todo[2]; joined = np.isin(l2, list(main_)) & ((LV == lv) | (wayout > 0)); inn_ = joined & (wayout == 0); joined = inn_ if inn_.any() and turn > 0 else joined
        dj, lj = cv2.distanceTransformWithLabels(1 - joined.astype(np.uint8), cv2.DIST_L2, 5, labelType=cv2.DIST_LABEL_PIXEL); ys, xs = np.nonzero(A); m_ = dj[ys, xs]; lim = m_.min() + 1.5; k_ = np.nonzero(m_ <= lim)[0]; k_ = k_[len(k_) // 2]; pa = np.array([xs[k_], ys[k_]], float); jy, jx = np.nonzero(joined & (lj == lj[ys[k_], xs[k_]])); pb = np.array([jx[0], jy[0]], float) if len(jx) else pa
        d = pb - pa; L_ = np.hypot(*d) or 1; d /= L_; n = np.array([-d[1], d[0]]); sol = [t_ for t_ in range(int(L_) + 1) if S[int(pa[1] + d[1] * t_), int(pa[0] + d[0] * t_)]]; hw = .42 / R
        cv2.fillPoly(S, [np.round([pa - n * hw - d * 4, pb - n * hw + d * 4, pb + n * hw + d * 4, pa + n * hw - d * 4]).astype(np.int32)], 0); print('   ', k, 'way opened into room', todo[0], 'length', round(L_ * R, 2))
        if len(sol) * R > .12: c_ = pa + d * (sol[0] + sol[-1]) / 2; o_ = bool(wayout[int(np.clip(pb[1], 0, h - 1)), int(np.clip(pb[0], 0, w - 1))]); DR.append(dict(c=[round(c_[0] * R + b[0], 2), round(c_[1] * R + b[1], 2)], u=[round(float(d[0]), 3), round(float(d[1]), 3)], t=round((sol[-1] - sol[0] + 1) * R, 2), w=.84, r=[todo[0]], out=int(o_), made=1)); roof[(np.abs((np.indices(S.shape)[1] - c_[0]) * n[0] + (np.indices(S.shape)[0] - c_[1]) * n[1]) < hw) & (np.abs((np.indices(S.shape)[1] - c_[0]) * d[0] + (np.indices(S.shape)[0] - c_[1]) * d[1]) < (sol[-1] - sol[0]) / 2 + 1)] = 255
    if 'roofstair' in o:                                                   # the hole over a stair to the roof
        s = P['stairs'][o['roofstair']]; a, e = np.array(s['a']), np.array(s['b']); L = np.hypot(*(e - a)); u = (e - a) / L; n = np.array([-u[1], u[0]]) * (s['w'] / 2 + .04); f = max(0, L - 3.4) if L > 3.4 else 0
        rast(o, b, w, h, [[a + n - u * .3, e + n, e - n, a - n - u * .3]], 0, roof); rast(o, b, w, h, [[a + n, e + n, e - n, a - n]], 0, S)
    fill_ = (closed(cv2.copyMakeBorder(S, 9, 9, 9, 9, cv2.BORDER_CONSTANT), .15)[9:-9, 9:-9] > 0) & (E > 0); roof[fill_ & (S == 0) & (openm == 0)] = 255; S[fill_] = 255     # slits no one could pass
    # one label a spot (net.py). 0 outside, 1 + l open ground at floor l, 10 + l wall under the roof of floor l, 20 + j low wall, 100 + n roofed room, 400 + n court, 1000 + n doorway
    LOW = np.zeros_like(S); iy, ix = np.indices(S.shape)
    for j, (p, y) in enumerate(o.get('low', [])): rast(o, b, w, h, [p], j + 1, LOW)
    G = np.zeros(S.shape, np.int32); G[(E > 0) & (S == 0)] = 1; lvl = np.zeros(S.shape, np.int32)
    for n, r in enumerate(RM): q = lab == r.pop('i'); r['l'] = r.pop('l_'); q &= S == 0; G[q] = (400 if r['open'] else 100) + n
    DR = [q for q in DR if not (q['w'] > 2.2 or LOW[tuple(int(v) for v in px(q['c'])[::-1])])] if o.get('low') else DR
    # a doorway is the straight gap between its jambs; what is left of the passage beside it is walled up, what lies before it belongs to the room there
    loose = (E > 0) & (S == 0) & (G == 1); jam = np.zeros_like(S)
    for n, q in enumerate(DR):
        c_, u_ = px(q['c']), np.array(q['u']); q['t'] = max(q['t'], .3); al, ac = (ix + .5 - c_[0]) * u_[0] + (iy + .5 - c_[1]) * u_[1], (iy + .5 - c_[1]) * u_[0] - (ix + .5 - c_[0]) * u_[1]
        deep = np.abs(al) <= q['t'] / 2 / R; gap = deep & (np.abs(ac) <= q['w'] / 2 / R); side = deep & ~gap & (np.abs(ac) <= (q['w'] / 2 + .3) / R); G[side & (G < 1000)] = 0; S[side & (G < 1000)] = 255; G[gap] = 1000 + n; S[gap] = 0; shut_ = any(math.hypot(q['c'][0] - x_, q['c'][1] - z_) < .4 for x_, z_ in o.get('shut', [])); E[side | gap] = 255; jam[side] = 255
        if shut_: G[gap] = 10; S[gap] = 255
    G[(S > 0) & (G < 1000)] = 10
    land = rast(o, b, w, h, [o['land']]) > 0 if 'land' in o else np.zeros(S.shape, bool); G[land & (S == 0) & (G < 1000)] = 2
    left = (G == 1) & (E > 0)                                              # free ground that is no room: to the nearest room or the outside, whichever is nearer without a wall between
    for _ in range(60):
        g = cv2.dilate(np.where((G >= 100) & (G < 1000), G, 0).astype(np.float32), np.ones((3, 3), np.uint8)); t_ = (G == 1) & (g > 0)
        if not t_.any(): break
        G[t_] = g[t_].astype(np.int32)
    cn_, l_, s_, _ = cv2.connectedComponentsWithStats((G == 1).astype(np.uint8), connectivity=4)
    for i in range(1, cn_):                                                # the end of a long passage belongs to its doorway
        q = l_ == i; e_ = (cv2.dilate(q.astype(np.uint8), np.ones((3, 3), np.uint8)) > 0) & ~q; vs, cs_ = np.unique(G[e_], return_counts=True)
        if 0 in vs or s_[i, 4] * R * R > 2.5: continue
        t_ = [(c, v) for v, c in zip(vs, cs_) if v >= 1000]; G[q] = max(t_)[1] if t_ else 10
    # no roof ends in the air: where a roofed room meets open ground without a doorway, a wall closes it
    isR = ((G >= 100) & (G < 400)).astype(np.uint8); isO = ((G >= 400) & (G < 1000) | (G == 1) | (G == 2) | (G == 0)).astype(np.uint8); bare = (cv2.dilate(isR, el(.12)) & cv2.dilate(isO, el(.12))) > 0; bare = bare & (G != 10) & (G < 1000) & (G > 0)
    n_, l_, s_, _ = cv2.connectedComponentsWithStats(cv2.morphologyEx(bare.astype(np.uint8), cv2.MORPH_CLOSE, el(.06)), connectivity=8)
    for i in range(1, n_):                                                 # with a doorway of its own in the middle, where it is wide enough
        q = (l_ == i) & (G != 10) & (G < 1000); near_r = cv2.dilate(q.astype(np.uint8), el(.1)) > 0; pr, po = np.argwhere(near_r & (isR > 0) & ~q)[:, ::-1], np.argwhere(near_r & (isO > 0) & ~q)[:, ::-1]; pq = np.argwhere(q)[:, ::-1].astype(np.float32)
        if len(pq) < 20: G[q] = 10; continue
        outw = (G[near_r & (isO > 0) & ~q] < 3).mean() > .5 and not land[near_r].any(); d_ = np.linalg.eigh(np.cov((pq - pq.mean(0)).T))[1][:, 1]; ac = (pq - pq.mean(0)) @ d_; span = (ac.max() - ac.min()) * R; u_ = np.array([-d_[1], d_[0]]); tch = G[(cv2.dilate(q.astype(np.uint8), np.ones((3, 3), np.uint8)) > 0) & (G >= 1000)]; G[q] = 10
        if span < .62: continue
        if len(pr) and len(po) and (po.mean(0) - pr.mean(0)) @ u_ < 0: u_ = -u_
        c_ = pq.mean(0) + d_ * (ac.max() + ac.min()) / 2; wd = min(.95 if outw else .8, span - .04); al, ac_ = (ix - c_[0]) * u_[0] + (iy - c_[1]) * u_[1], (ix - c_[0]) * d_[0] + (iy - c_[1]) * d_[1]
        if len(tch) * R > .35:                                             # (it lies before a doorway already there: that one reaches through)
            old = int(np.bincount(tch).argmax()); g_ = G == old; e0 = (np.argwhere(g_ & (cv2.dilate(q.astype(np.uint8), el(.1)) > 0))[:, ::-1] - c_) @ d_; G[q & (ac_ >= e0.min() - .5) & (ac_ <= e0.max() + .5)] = old; DR[old - 1000]['out'] = max(DR[old - 1000]['out'], int(outw)); continue
        G[(np.abs(ac_) <= wd / 2 / R) & (np.abs(al) <= .22 / R) & ((G == 10) & q | (G < 3) & (G > 0))] = 1000 + len(DR); DR.append(dict(c=[round(float(c_[0] * R + b[0]), 2), round(float(c_[1] * R + b[1]), 2)], u=u_.round(3).tolist(), t=.3, w=round(wd, 2), r=[], out=int(outw), made=1)); print('  ', k, 'doorway in the wall that closes', DR[-1]['c'], round(span, 2), 'out' if outw else '')
    for n in range(len(RM)):                                               # a room cut in two by that is two rooms
        v = (400 if RM[n]['open'] else 100) + n; cn_, l_, s_, _ = cv2.connectedComponentsWithStats((G == v).astype(np.uint8), connectivity=4)
        if cn_ < 2: continue
        big_ = 1 + int(np.argmax(s_[1:, 4]))
        for i in range(1, cn_):
            q = l_ == i; ar = s_[i, 4] * R * R
            if i != big_ and ar < .9:
                e_ = (cv2.dilate(q.astype(np.uint8), np.ones((3, 3), np.uint8)) > 0) & ~q; t_ = G[e_ & (G >= 1000)]; G[q] = np.bincount(t_).argmax() if len(t_) else 10; continue
            c = max(cv2.findContours(q.astype(np.uint8), cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)[0], key=len); (cx, cy), (ra, rb), ang = cv2.minAreaRect(c)
            if ra < rb: ra, rb, ang = rb, ra, ang + 90
            new_ = dict(RM[n], a=round(ar, 1), box=[round(cx * R + b[0], 2), round(cy * R + b[1], 2), round(ra * R, 2), round(rb * R, 2), round(math.radians(ang), 3)])
            if i == big_: RM[n] = new_
            else: G[q] = (400 if new_['open'] else 100) + len(RM); RM.append(new_)
    keep_ = []
    for n, q in enumerate(DR):                                             # a doorway leads from one place to another; else it is a niche of the room it opens on
        m1 = G == 1000 + n; e_ = (cv2.dilate(m1.astype(np.uint8), np.ones((3, 3), np.uint8)) > 0) & ~m1; c_, u_ = px(q['c']), np.array(q['u']); sd = (ix - c_[0]) * u_[0] + (iy - c_[1]) * u_[1]; op = e_ & ~np.isin(G, [10])
        a_, b_ = (op & (sd > 0)).sum(), (op & (sd < 0)).sum(); need = .3 / R
        if min(a_, b_) >= need: keep_.append(n); continue
        vs, cs_ = np.unique(G[op & (G >= 100) & (G < 1000)], return_counts=True); G[m1] = vs[np.argmax(cs_)] if len(vs) else 10; print('  ', k, 'niche, no doorway', [float(v) for v in q['c']], q['r'])
    for n, m in enumerate(keep_): G[G == 1000 + m] = 1000 + n
    DR = [DR[m] for m in keep_]
    for _ in range(4):                                                     # and no slit left between roof and open air beside it
        r_, o_ = (G >= 100) & (G < 400), (G >= 400) & (G < 1000) | (G < 3); one = np.ones((3, 3), np.uint8); t_ = r_ & (cv2.dilate(o_.astype(np.uint8), one) > 0)
        if not t_.any(): break
        G[(cv2.dilate(t_.astype(np.uint8), el(.1)) > 0) & (r_ | o_) & (G > 0)] = 10; G[t_] = 10
    # once more: does a way lead from outside into every room, now that the doorways have their jambs?
    for turn in range(30):
        solid_ = (G >= 10) & (G < 100); F_ = shrink(cv2.copyMakeBorder((~solid_).astype(np.uint8) * 255, 9, 9, 9, 9, cv2.BORDER_CONSTANT, value=255), .32)[9:-9, 9:-9]; cn2, l2, s2, _ = cv2.connectedComponentsWithStats(F_, connectivity=4); main_ = set(np.unique(l2[(G == 0) & (F_ > 0) & (wayout > 0)])) - {0}; todo = None
        for j, r_ in enumerate(RM):
            ls = l2[(G == (400 if r_['open'] else 100) + j) & (F_ > 0)]
            if r_['a'] >= 1.6 and len(ls) and not (set(np.unique(ls)) & main_) and (todo is None or r_['a'] > todo[1]): todo = (j, r_['a'], int(np.bincount(ls).argmax()))
        if todo is None: break
        A = l2 == todo[2]; joined = np.isin(l2, list(main_)) & ((LV == RM[todo[0]]['l']) | (G < 3)); inn_ = joined & (G > 2); dj, lj = cv2.distanceTransformWithLabels(1 - joined.astype(np.uint8), cv2.DIST_L2, 5, labelType=cv2.DIST_LABEL_PIXEL); ys, xs = np.nonzero(A); m_ = dj[ys, xs]
        if inn_.any(): d2, lb2 = cv2.distanceTransformWithLabels(1 - inn_.astype(np.uint8), cv2.DIST_L2, 5, labelType=cv2.DIST_LABEL_PIXEL); (dj, lj, joined, m_) = (d2, lb2, inn_, d2[ys, xs]) if d2[ys, xs].min() < m_.min() + 1 / R else (dj, lj, joined, m_)
        k_ = np.nonzero(m_ <= m_.min() + 1.5)[0]; k_ = k_[len(k_) // 2]; pa = np.array([xs[k_], ys[k_]], float); jy, jx = np.nonzero(joined & (lj == lj[ys[k_], xs[k_]])); pb = np.array([jx[0], jy[0]], float); d = pb - pa; L_ = np.hypot(*d) or 1; d /= L_
        al, ac_ = (ix - pa[0]) * d[0] + (iy - pa[1]) * d[1], (ix - pa[0]) * -d[1] + (iy - pa[1]) * d[0]; lane = (al > -8) & (al < L_ + 8) & (np.abs(ac_) <= .42 / R); hit = lane & solid_; ds_ = G[lane & (G >= 1000)]; t0, t1 = al[hit].min(), al[hit].max(); c_ = pa + d * (t0 + t1) / 2
        if len(ds_) * R * R > .12: G[hit] = int(np.bincount(ds_).argmax()); DR[int(np.bincount(ds_).argmax()) - 1000]['w'] = max(.84, DR[int(np.bincount(ds_).argmax()) - 1000]['w'])
        else: G[hit] = 1000 + len(DR); DR.append(dict(c=[round(float(c_[0] * R + b[0]), 2), round(float(c_[1] * R + b[1]), 2)], u=d.round(3).tolist(), t=round(max(.3, (t1 - t0) * R), 2), w=.84, r=[], out=0, made=1))
        print('  ', k, 'way into room', todo[0], 'opened at', [round(float(v), 2) for v in c_ * R + b[:2]], 'through the doorway there' if len(ds_) * R * R > .12 else '')
    for n in range(len(DR)):                                               # two doorways one behind the other are one
        m1 = G == 1000 + n; e_ = (cv2.dilate(m1.astype(np.uint8), np.ones((5, 5), np.uint8)) > 0) & ~m1 & (G >= 1000)
        if e_.sum() / 2 * R < .3: continue
        o_ = int(np.bincount(G[e_]).argmax()) - 1000; q, p_ = DR[n], DR[o_]; G[m1] = 1000 + o_; pts = np.argwhere(G == 1000 + o_)[:, ::-1].astype(np.float32); c_ = pts.mean(0); u_ = np.array(p_['u']) if p_['t'] >= q['t'] else np.array(q['u']); al, ac_ = (pts - c_) @ u_, (pts - c_) @ np.array([-u_[1], u_[0]])
        p_.update(u=[float(v) for v in u_], c=[round(float(c_[0] * R + b[0]), 2), round(float(c_[1] * R + b[1]), 2)], t=round(float(al.max() - al.min() + 1) * R, 2), w=round(min(max(q['w'], p_['w']), float(ac_.max() - ac_.min() + 1) * R), 2), out=max(q['out'], p_['out'])); q['gone'] = 1; print('  ', k, 'two doorways made one', p_['c'])
    keep_ = [n for n, q in enumerate(DR) if not q.get('gone') and (G == 1000 + n).any()]
    for n, m in enumerate(keep_): G[G == 1000 + m] = 1000 + n
    DR = [DR[m] for m in keep_]
    # the floor height a wall is built to: that of the highest room it encloses, through its whole thickness
    ns = len(o.get('levels', []))
    if ns:
        hi = np.isin(G, [(400 if r['open'] else 100) + n for n, r in enumerate(RM) if r['l'] == 1]); W_ = G == 10; up = W_ & (grow(hi.astype(np.uint8) * 255, 1.0) > 0); lo_ = np.isin(G, [(400 if r['open'] else 100) + n for n, r in enumerate(RM) if r['l'] == 0])
        far = W_ & ~up & (LV > 0) & ~(grow(lo_.astype(np.uint8) * 255, .6) > 0); up |= far
        rest = (W_ & ~up).astype(np.uint8) * 255; up |= W_ & ~(opened(cv2.copyMakeBorder(rest | ((G != 10).astype(np.uint8) * 255 & grow(lo_.astype(np.uint8) * 255, .1)), 9, 9, 9, 9, cv2.BORDER_CONSTANT), .2)[9:-9, 9:-9] > 0)   # no thin lower skin in front of a high wall
        up = opened(cv2.copyMakeBorder(up.astype(np.uint8) * 255, 9, 9, 9, 9, cv2.BORDER_CONSTANT), .18)[9:-9, 9:-9] > 0; G[up & W_] = 11
        cn_, l_, s_, _ = cv2.connectedComponentsWithStats((G == 10).astype(np.uint8), connectivity=4); low0 = np.isin(G, [0, 1] + [(400 if r['open'] else 100) + n for n, r in enumerate(RM) if r['l'] == 0])
        for i in range(1, cn_):                                            # a low piece shut in by high ones would be a pit in the roof
            q = l_ == i
            if (cv2.dilate(q.astype(np.uint8), np.ones((3, 3), np.uint8)) > 0)[low0].sum() < 12: G[q] = 11
    nod = grow((G >= 1000).astype(np.uint8) * 255, .4) > 0                  # (a doorway keeps its full wall on both sides)
    for j in range(len(o.get('low', []))): G[(LOW == j + 1) & np.isin(G, [10, 11]) & ~nod] = 20 + j
    for turn in range(2):                                                  # crumbs of a label go to their neighbour
        for v in np.unique(G):
            cn_, l_, s_, _ = cv2.connectedComponentsWithStats((G == v).astype(np.uint8), connectivity=4)
            for i in range(1, cn_):
                if s_[i, 4] * R * R < (.05 if v >= 1000 else .14) and v: q = l_ == i; e_ = (cv2.dilate(q.astype(np.uint8), np.ones((3, 3), np.uint8)) > 0) & ~q; vs, cs_ = np.unique(G[e_], return_counts=True); G[q] = vs[np.argmax(cs_)]
    S = (np.isin(G, [10, 11]) | (G >= 20) & (G < 100)).astype(np.uint8) * 255; E = (G > 0).astype(np.uint8) * 255
    if os.environ.get('DUMP'): np.savez(os.environ['DUMP'], G=G, b=np.array(b), S=S)
    N_ = trace(G, o.get('line', 3.5)); wr = lambda g: [(np.asarray(r) * R + b[:2]).round(2).tolist() for r in g]
    dl = {1000 + n: max([RM[i]['l'] for i in q['r']] or [0]) for n, q in enumerate(DR)}
    def kind(v):                                                           # what it is, its floor height
        if v == 0: return 'x', 0
        if v < 10: return 'o', v - 1
        if v < 20: return 'w', v - 10
        if v < 100: return 'b', v - 19
        if v < 400: return 'r', RM[v - 100]['l']
        if v < 1000: return 'o', RM[v - 400]['l']
        return 'd', dl[v]
    F, DF = [], {}; odd = 0
    for x0, y0, x1, y1, l, r in N_:
        p, q = [round(x0 * R + b[0], 2), round(y0 * R + b[1], 2)], [round(x1 * R + b[0], 2), round(y1 * R + b[1], 2)]
        if p == q: continue
        for A, B_, a, e in ((l, r, p, q), (r, l, q, p)):                   # A in front, B behind; a -> e with A on its left
            (ka, la), (kb, lb) = kind(A), kind(B_); f = [*a, *e]
            if kb == 'w':
                if ka in 'xo': F.append([*f, 1, la, lb, 0])
                elif ka in 'rd': F.append([*f, 0, la, lb, 0]); (F.append([*f, 3, la, lb, 0]) if lb > la else None)
                elif ka == 'b': F.append([*f, 3, 0, lb, la])
                elif ka == 'w' and lb > la: F.append([*f, 3, la, lb, 0])
            elif kb == 'b' and ka in 'xord': F.append([*f, 1, la, 0, lb])
            elif kb == 'b' and ka == 'b' and o['low'][lb - 1][1] > o['low'][la - 1][1]: F.append([*f, 3, -lb, 0, la])
            elif kb == 'd' and ka in 'xor': DF.setdefault(B_, []).append((f, A)); (F.append([*f, 3, la, lb, 0]) if ka == 'r' and lb > la else None)
            elif kb == 'r' and ka in 'xo': odd += math.hypot(a[0] - e[0], a[1] - e[1])
            elif kb == 'r' and ka == 'r' and lb > la: F.append([*f, 3, la, lb, 0])
            elif kb == 'o' and ka in 'xo' and lb > la: F.append([*f, 4, la, lb, 0])
    if odd > .05: print('  ', k, 'roof edge without a wall', round(odd, 2), 'm')
    for n, q in enumerate(DR):                                             # the two mouths of a doorway, each from corner to corner
        L_ = DF.get(1000 + n, []); u_, c_ = np.array(q['u']), np.array(q['c']); q['f'] = []
        L_.sort(key=lambda t: -math.hypot(t[0][0] - t[0][2], t[0][1] - t[0][3])); nn_ = lambda t: np.array([t[0][3] - t[0][1], t[0][0] - t[0][2]]); m1 = L_[0] if L_ else None; m2 = next((t for t in L_ if nn_(t) @ nn_(m1) < 0), None)
        if m1 and nn_(m1) @ u_ < 0: m1, m2 = m2, m1
        rec = lambda t: [*t[0], int(kind(t[1])[0] in 'xo')]
        q['f'] = [rec(t) for t in (m1, m2) if t]; x_ = [rec(t) for t in L_ if t is not m1 and t is not m2]             # (x: small remainders of a mouth round a corner)
        if x_: q['x'] = x_
        if len(q['f']) != 2: print('  ', k, 'doorway with', len(q['f']), 'mouths', q['c'])
        q['r'] = sorted({A - (400 if A >= 400 else 100) for _, A in L_ if A >= 100}) or q['r']; g_ = loops(N_, {1000 + n}); q['p'] = wr(g_[0])[0] if g_ else []
    DR = [q for q in DR if q['f']]
    for n, r in enumerate(RM):
        g_ = loops(N_, {(400 if r['open'] else 100) + n}); r['p'] = wr([max(g_, key=lambda g: abs(area(g[0])))[0]])[0] if g_ else []
        if g_: r['holes'] = wr(max(g_, key=lambda g: abs(area(g[0])))[1:])
        if not r.get('holes'): r.pop('holes', None)
    PADS = [[wr(g), v - 1] for v in (1, 2) for g in loops(N_, {v})]
    vals = [int(v) for v in np.unique(G)]; RF = []
    for j in range(ns + 1):
        T_ = loops(N_, {v for v in vals if v and kind(v)[0] in 'wrd' and kind(v)[1] == j}); m_ = cv2.copyMakeBorder(fill(S.shape, T_), 9, 9, 9, 9, cv2.BORDER_CONSTANT); inn = opened(shrink(m_, .32), .4)[9:-9, 9:-9]; I_ = [[np.asarray(r) + .5 for r in g] for g in rings(inn, 2.5, .6)]
        RF.append(dict(l=j, whole=[wr(g) for g in T_], inner=[wr(g) for g in I_], rim=[wr(g) for g in nest([r for g in T_ for r in g] + [r for g in I_ for r in g])]))
    LT = [[wr(g), v - 19] for v in vals if 20 <= v < 100 for g in loops(N_, {v})]; roof = np.isin(G, [v for v in vals if v and kind(v)[0] in 'wrd']).astype(np.uint8) * 255; openm = (S == 0) & (roof == 0) & (E > 0); lowm = (G >= 20) & (G < 100)
    ES = [wr(g[:1])[0] for g in loops(N_, {v for v in vals if v})]
    d = dict(id=k, net=1, H=o['H'], env=ES, y=[0] + [y for _, y in o.get('levels', [])], low=[y for _, y in o.get('low', [])], levels=[[[round(float(v), 2) for v in q] for q in p] for p, _ in o.get('levels', [])], rooms=RM, doors=DR, faces=F, roofs=RF, lowtops=LT, pads=PADS, stairs=[dict(a=s['a'], b=s['b'], w=s['w'], y=s['y'], n=s['steps'], roof=int(i == o.get('roofstair', -1))) for i, s in enumerate(P['stairs'])], hearths=P['hearths'])
    print(k, 'rooms', len(RM), 'open', sum(r['open'] for r in RM), 'doors', len(DR), 'ours', sum('made' in q for q in DR), 'out', sum(q['out'] for q in DR), 'faces', len(F), 'area', round((E > 0).sum() * R * R))
    if CHK:
        Z_ = 2; im = np.full((h * Z_, w * Z_, 3), 255, np.uint8); pt = lambda g: [np.round((np.array(r) - b[:2]) / R * Z_).astype(np.int32) for r in g]
        for g, l in PADS: cv2.fillPoly(im, pt(g), (190, 235, 235) if l == 0 else (150, 220, 220))
        for f in RF: [cv2.fillPoly(im, pt(g), (120, 120, 120) if f['l'] == 0 else (80, 80, 80)) for g in f['whole']]
        for r in RM: cv2.fillPoly(im, pt([r['p']]), (170, 230, 170) if r['open'] else (225, 235, 245) if r['l'] == 0 else (200, 205, 250))
        for g, l in LT: cv2.fillPoly(im, pt(g), (200, 150, 60))
        for f in RF: [cv2.polylines(im, pt(g), True, (200, 60, 200), 1) for g in f['rim']]
        for q in DR: cv2.fillPoly(im, pt([q['p']]), (90, 90, 255) if 'made' in q else (90, 200, 90)) if q['p'] else None
        for f in F: cv2.line(im, *[tuple(int(v) for v in (np.array(p) - b[:2]) / R * Z_) for p in (f[:2], f[2:4])], {0: (0, 0, 0), 1: (0, 140, 255), 3: (255, 0, 0), 4: (0, 200, 200)}[f[4]], 2)
        for r in RM: cv2.putText(im, str(RM.index(r)), tuple(int(v * Z_) for v in px(r['box'][:2])), 0, 1.2, (0, 0, 0), 3)
        for s in P['stairs']: cv2.arrowedLine(im, tuple(int(v * Z_) for v in px(s['a'])), tuple(int(v * Z_) for v in px(s['b'])), (255, 0, 255), 3)
        cv2.imwrite(f'{CHK}/whole-{k}.png', im)
    return d
if __name__ == '__main__':
    if not CHK: sys.exit('needs the check folder')
    f = lambda k: os.path.join(CHK, k + '.json')                           # one file a building, so that several can be made at once; names after the folder: only these again
    for k in sys.argv[3:] or list(D): d = build(k, D[k]); json.dump(d, open(f(k), 'w'), default=float)
    if any(not os.path.exists(f(k)) for k in D): sys.exit('some still to be made')
    R_ = {k: json.load(open(f(k))) for k in D}
    s = 'export const WHOLE = {\n' + ',\n'.join(f'{k}: ' + json.dumps(v, separators=(',', ':')) for k, v in R_.items()) + ',\n};\n'
    open(OUT + '/whole.js', 'w').write('// The excavated buildings whole: rooms, doorways, roofs and wall faces, made by gen/whole.py from the traced plans: do not edit by hand.\n// `made`: a doorway that is ours. faces: [x0, z0, x1, z1, 1 outside or court | 0 room, floor level in front, level behind, low wall].\n' + s); print(os.path.getsize(OUT + '/whole.js') // 1024, 'KB')
