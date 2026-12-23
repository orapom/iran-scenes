#!/usr/bin/env python3
"""Writes texts.mjs, the layout tables of this shrine's long bands for the shared thuluth (src/lib/script/README.md): the words cut out of the Tanzil text,
each on the level it has on the photo and at its place along the line (NOTES.md, "Inscriptions"), as broad as its letters ask.
  SCRIPT_THULUTH=.work/script-fonts/thuluth.ttf python3 src/scenes/alaeddin-hossein-shrine/letters/lay.py .work/script-fonts/quran-simple.txt
then bake.py texts.mjs -> bands.js."""
import json, os, subprocess, sys
sys.path.insert(0, 'src/lib/script/bake')
import numpy as np
from hand import box, outline, shape
D = os.path.dirname(os.path.abspath(__file__)); Q = {}
for l in open(sys.argv[1], encoding='utf-8'):
    p = l.rstrip('\n').split('|')
    if len(p) == 3: Q[int(p[0]), int(p[1])] = p[2].lstrip('\ufeff')
BISM = Q[1, 1]; bare = lambda t: ''.join(c for c in t if not (0x64b <= ord(c) < 0x660 or ord(c) in (0x670, 0x640)))
def ayat(s, a, b, start=True):   # verses, the basmala parted from the first
    out = []
    for v in range(a, b + 1):
        t = Q[s, v]
        if v == 1 and bare(' '.join(t.split(' ')[:4])) == bare(BISM): out.append([1, 1, BISM]); t = ' '.join(t.split(' ')[4:])   # (some suras have it as «بِّسْمِ»)
        out.append([s, v, t])
    return out
END = ['said', 'صَدَقَ اللَّهُ الْعَلِيُّ الْعَظِيمُ']
def cut(v, a=None, b=None): s, n, t = v; return [s, n, ' '.join(t.split(' ')[a:b])]
i11 = [s, v, t] = ayat(76, 11, 11)[0]; w11 = [bare(x) for x in t.split(' ')]; k = w11.index('فوقاهم') + 1
turns = lambda say: ''.join(str(i % 2) for i in range(sum(len(p[-1].split(' ')) for p in say)))
insan = [cut(i11, k), *ayat(76, 12, 31), END]; insanh = [*ayat(76, 1, 10), cut(i11, 0, k)]
# say, the field in metres (breadth, height), the two base lines from its upper edge (share), the level of each word: 0 below, 1 above
B = {
 'zalzala': (ayat(99, 1, 8), 6.01, 1.11, (0.85, 0.565), '0101' '0101' '101' '0011' '010' '0101' '010101' '010101' '010101'),
 'qadr': (ayat(97, 1, 5), 5.88, 0.73, (0.86, 0.415), '0101' '10001' '00001' '010101' '010101010' '10101'),
 'nur': ([['said', 'قَالَ اللَّهُ تَبَارَكَ وَتَعَالَىٰ'], *ayat(24, 35, 35), END], 14.25, 0.68, (0.84, 0.43), '0100' '1000' '1101' '0001' '0001' '0010' '0010' '1001' '0010' '0110' '1010' '0100' '1001' '0101'),
 'fil': (ayat(105, 1, 5), 4.35, 0.68, (0.86, 0.43), '0101' '101' '0010' '10100' '1100' '1010' '010'),
 'fajr': ([[1, 1, BISM], *ayat(89, 27, 30)], 4.35, 0.68, (0.86, 0.43), '0101' '0001' '0100' '1110' '01'),
 'insan': (insan, 17.5, 0.72, (0.86, 0.5), None), 'insanh': (insanh, 10.1, 0.64, (0.86, 0.5), None),
}
# The minarets' upper band: every joined piece where c2015-minaret has it (4966 px, laid flat round the shaft): from, to in degrees from the way the camera looked
# (+ to the right), and its base line as a share of the field from the top. Before and after the legible stretch the words stand by turns below and above.
# Three places are ours by up to 6 degrees, where this hand's letters are broader than the writer's and would run into each other: «الأرض», «وقال الإنسان», «أوحى» to «ليروا».
ZAL = dict(r=1.252, h=0.95, em=float(os.environ.get('EM', 138)), narrow=float(os.environ.get('NA', .75)), a0=154, a1=-169, pitch=1.77, read={
  8: [(80, 89, .84), (77.5, 80, .56), (70, 78, .85), (50.5, 75, .57)], 9: [(68.5, 71, .79), (59.5, 69, .85), (56, 65.5, .85), (46.5, 58.5, .8)], 10: [(59.5, 61.7, .52), (49, 60, .53), (41, 48.5, .5)],
  11: [(41, 48, .82), (37.8, 42.6, .83), (32.6, 39.4, .84)], 12: [(32.4, 34.4, .8, 1), (28.2, 32.8, .82, 1), (19.8, 29.8, .81), (22, 34.5, .6)], 13: [(24.5, 33, .5)], 14: [(14.8, 22, .5)],
  15: [(8.5, 23.5, .84), (2, 18, .86)], 16: [(0, 16, .61), (-2.7, 11, .47)], 17: [(2.5, 6, .8), (-8.5, 4.5, .84), (-7.5, 3, .61), (-8, 0, .59)], 18: [(-12.5, -8.8, .86), (-24.5, -13.2, .84)],
  19: [(-19, -10, .58), (-30.5, -14.5, .57)], 20: [(-21.5, -18.5, .82, 1), (-32.5, -20, .82), (-34.5, -20.5, .75)], 21: [(-30.5, -22.5, .49)], 22: [(-46, -32.5, .87), (-52, -40, .89)],
  23: [(-51.5, -31.5, .6), (-52.5, -39.5, .48)], 24: [(-52.5, -50, .81, 1), (-61.5, -52.5, .86), (-72, -58, .84)], 25: [(-55.5, -52.5, .67), (-67, -54.5, .65), (-76, -70, .67)], 26: [(-76, -64, .84), (-84, -72, .84), (-87.5, -85, .8)]})
# The minarets' lower band, in the same way from bl18 (3280 px; the view worked out from the lozenges over it, 14 round the shaft): from «أنزلناه» to «الملائكة»
QAD = dict(r=1.332, h=0.73, em=float(os.environ.get('EM', 120)), narrow=float(os.environ.get('NA', .8)), a0=95, a1=-153, read={
  4: [(54.5, 56.5, .85), (47.5, 53.5, .88)], 5: [(45.5, 47.2, .88), (35.5, 45, .89), (36.5, 44.5, .64), (32, 36, .7)], 6: [(28.5, 35.5, .88)], 7: [(24.8, 33.5, .59)], 8: [(29.8, 31.2, .4), (20.5, 29.4, .39), (20.6, 26.6, .13)],
  9: [(23.3, 28.5, .85), (17.8, 22.6, .9)], 10: [(15.6, 17.2, .9), (10, 15.4, .87), (9.6, 15, .64), (14, 15.4, .4), (5.2, 13.6, .39)], 11: [(6.2, 9.4, .9)], 12: [(-4.6, 4.9, .89)], 13: [(0, 1.4, .4), (-10, -.6, .39), (-9.6, -4.8, .11)],
  14: [(-18.6, -6.2, .88)], 15: [(-14.8, -13.4, .4), (-25.6, -16.7, .39), (-26.2, -19.4, .14)], 16: [(-30, -18.4, .86)], 17: [(-33, -24.4, .19)], 18: [(-31.4, -29.8, .9), (-46, -32.4, .88)], 19: [(-46, -33.4, .37)],
  20: [(-56, -45.5, .84), (-63, -55, .85)], 21: [(-48, -46.4, .4), (-55.5, -48.4, .4), (-68, -55.8, .39)]})
# The front's middle panel from c2017-1 (4160 px, straightened): all 56 words, in hundredths of the panel's length from its left end. Two words are spelled there
# after the old Quran hands: «السموات» and «كمشكوة», with the round ta standing over the waw.
NUR = dict(w=14.25, h=0.68, em=float(os.environ.get('EM', 146)), narrow=float(os.environ.get('NA', .92)), gaps=5.5, gapsize=0.45, bold=100, spelling=True, read={
  0: [(97.8, 99.3, .8), (95.9, 97.7, .82)], 1: [(96.9, 97.3, .42), (95.1, 96.8, .39)], 2: [(94.8, 96.1, .6), (94.2, 95.3, .76), (93.7, 94.8, .81)], 3: [(93.9, 95.1, .54), (91.9, 93.3, .84), (92.2, 94, .5)],
  4: [(91.7, 92, .42), (89.9, 91.6, .38)], 5: [(90.2, 91.6, .84), (89.1, 90.2, .82)], 6: [(89.6, 89.9, .85), (87.4, 89.4, .74), (87.3, 87.6, .85), (87.6, 89.1, .54)], 7: [(87.2, 88.5, .32), (86.9, 87.2, .82, 1), (85.5, 86.8, .82, 1), (84.9, 85.8, .87), (85.1, 87.2, .5)],
  8: [(84.8, 86.3, .28, 1)], 9: [(84, 85.3, .6), (83.6, 84.7, .88), (83.8, 84.3, .4)], 10: [(80.8, 84.4, .77), (81.2, 81.7, .28)], 11: [(80.9, 82.6, .54)], 12: [(77.9, 80.5, .74), (78.4, 80, .4)], 13: [(77.7, 78, .84), (74.7, 77.4, .75), (75, 76.4, .4)],
  14: [(72.4, 74.4, .76)], 15: [(72, 73.5, .5), (71, 72.6, .8), (70.7, 73, .28)], 16: [(70.3, 70.6, .82), (68.9, 70.1, .8), (67.8, 69.1, .74), (67.3, 69.8, .28)], 17: [(65.7, 67.6, .8), (64.3, 65.8, .78)], 18: [(62.8, 64.4, .79), (61, 64, .68)],
  19: [(59.8, 61, .78), (58, 59.9, .74), (59, 60.9, .42)], 20: [(56.4, 58.6, .77), (56.3, 58.3, .43)], 21: [(54, 56.4, .73)], 22: [(53.4, 56.4, .38), (53.5, 54.2, .24)], 23: [(52, 53.6, .79), (51.8, 53.4, .46), (50.7, 52.5, .67)], 24: [(48.9, 50.2, .84), (48.6, 50.5, .54), (49, 50.3, .25)],
  25: [(46, 48.7, .8)], 26: [(45.5, 47.8, .74), (45.8, 48.2, .35)], 27: [(44.6, 45.8, .78), (42.9, 45.4, .5)], 28: [(42.1, 44.3, .74), (42.6, 44.6, .31)], 29: [(40.7, 42.4, .78), (40.8, 42.1, .32)], 30: [(39.3, 40.6, .76), (37.9, 39.6, .74)],
  31: [(37.3, 40.4, .34)], 32: [(36.8, 37.9, .78), (35.7, 37.1, .78)], 33: [(34.7, 35.8, .76)], 34: [(32.9, 36.8, .36)], 35: [(33.9, 34.7, .75), (34.2, 35.5, .2)], 36: [(32.6, 33.8, .79), (31.3, 32.7, .77)],
  37: [(30.2, 32.6, .56)], 38: [(30.5, 32, .37), (29.2, 30.6, .34)], 39: [(27.6, 30, .8), (27.7, 29.6, .48)], 40: [(27.9, 28.2, .42), (25.9, 27.6, .38)], 41: [(25.1, 27, .8), (24, 25.2, .78), (24.5, 25.1, .56)], 42: [(23.5, 25.3, .36)], 43: [(22.2, 23.9, .78), (21.7, 22.2, .76)],
  44: [(21.9, 23.1, .37), (19.6, 21.7, .74), (18.4, 20.2, .64)], 45: [(20.8, 21.1, .42), (19, 20.6, .38)], 46: [(18.8, 19.1, .82), (16.6, 18.5, .82), (16, 17.4, .78), (14, 15.9, .79)], 47: [(13.5, 15.2, .7), (12.4, 14.4, .42)], 48: [(12.3, 13.4, .78), (12.2, 12.5, .42), (10.6, 12.1, .38)],
  49: [(9.6, 12.2, .8)], 50: [(8, 10.2, .74)], 51: [(6.6, 9.6, .46)], 52: [(3.5, 6.2, .78), (5.3, 7, .43)], 53: [(5.6, 5.9, .42), (3.5, 5.2, .38)], 54: [(4, 4.3, .78), (1.6, 3.9, .73)], 55: [(3, 3.3, .42), (.9, 2.9, .4)]})
def pieces_of(t):               # letters, from, to (font units) of each joined piece
    pieces, _ = shape(t); ends = [min(g[2] for g in p) for p in pieces] + [len(t)]; b = [[box(sum(outline(n), [])) for n, *_ in p] for p in pieces]
    return [[t[ends[i]:ends[i + 1]], min(q[0] + g[1] for q, g in zip(c, p)), max(q[2] + g[1] for q, g in zip(c, p))] for i, (p, c) in enumerate(zip(pieces, b))]
def measured(z, say, level, base):
    ws = ' '.join(p[-1] for p in say).split(' '); mm = (lambda a: a / 100 * z['w'] * 1000) if 'w' in z else (lambda a: (a - z['a1']) * np.pi / 180 * z['r'] * 1000); H = z['h'] * 1000; lay = [None] * len(ws); done = sorted(z['read'])
    for i, row in z['read'].items():
        ps = pieces_of(ws[i]); assert len(ps) == len(row), (ws[i], len(ps)); lay[i] = [[p[0], round(mm(a), 1), round(mm(b), 1), round(H * y, 1), {'up': round(H * .03, 1), **({'stay': 1} if q[3:] else {})}] for p, q in zip(ps, row) for a, b, y in [((q[0] + q[1] - (q[1] - q[0]) * z['narrow']) / 2, (q[0] + q[1] + (q[1] - q[0]) * z['narrow']) / 2, q[2])]]
    for run, a, b in () if 'w' in z else ((range(0, done[0]), z['a0'] - 1.5, max(q[1] for q in z['read'][done[0]])), (range(done[-1] + 1, len(ws)), min(q[0] for q in z['read'][done[-1]]), z['a1'] + 1.5)):
        ps = [pieces_of(ws[i]) for i in run]; lo = [min(q[1] for q in p) for p in ps]; nat = np.array([max(q[2] for q in p) for p in ps]) - np.array(lo); n = np.array([len(bare(ws[i])) for i in run], float); need = .5 * nat / nat.sum() + .5 * n / n.sum(); c = np.cumsum(need) - need / 2
        for k, i in enumerate(run):
            mid = mm(a + (b - a) * c[k]); d = nat[k] * z['em'] / 1000 * 1.1
            for q in (-1, 1):   # not into the next word of its own level
                j = k + q
                while 0 <= j < len(ps) and level[run[j]] != level[i]: j += q
                if 0 <= j < len(ps): d = min(d, 1.94 * abs(c[j] - c[k]) * abs(mm(b) - mm(a)) * nat[k] / (nat[k] + nat[j]))
            f = d / nat[k]; y = H * base[int(level[i])]; lay[i] = [[t, round(mid - d / 2 + (u - lo[k]) * f, 1), round(mid - d / 2 + (v - lo[k]) * f, 1), round(y, 1), {'up': round(H * .03, 1)}] for t, u, v in ps[k]]
    W = z['w'] * 1000 if 'w' in z else mm(z['a0']); print('measured', len(ws), 'words,', round(W), 'mm'); return dict(hand='thuluth', w=round(W / 1000, 4), h=z['h'], gaps=z.get('gaps', 30), gapsize=z.get('gapsize', 0.7), say=say, **({'spelling': True} if z.get('spelling') else {}), photo=[round(W, 1), H], em=z['em'], opt={'cross': 40}, bold=z.get('bold', 88), lay=lay)
# The front's two side panels: the middle of each word along the line and its level, from c2017-1 straightened; within a word the hand's own spacing
def anchored(say, level, base, w, h, em, mids, gaps=7, part=0):    # part: words of one level that would run into each other are moved apart, up to this share of their breadth
    ws = ' '.join(p[-1] for p in say).split(' '); assert len(ws) == len(mids), (len(ws), len(mids)); H = h * 1000; W = w * 1000; m = [W * v for v in mids]; ps = [pieces_of(t) for t in ws]
    lo = [min(q[1] for q in p) for p in ps]; nat = [max(q[2] for q in p) - a for p, a in zip(ps, lo)]; lay = []
    if part:                    # the nearest places to those read, at which no two of a level meet (isotonic regression), then the same for the order of all, by turns
        half = np.array([n * em / 2000 for n in nat]); aim = np.array(m); x = aim.copy()
        def chain(x, idx, f):   # x[idx] falls from right to left with room f * (half + half) between neighbours; f 0: each word begins (its right end) at least 45 mm after the one before
            a = half[idx]; c = np.concatenate([[0], np.cumsum(f * (a[1:] + a[:-1]) if f else 45 + a[1:] - a[:-1])]); y = x[idx] + c; st = []
            for v in y:
                st.append([v, 1])
                while len(st) > 1 and st[-2][0] < st[-1][0]: v2, n2 = st.pop(); v1, n1 = st.pop(); st.append([(v1 * n1 + v2 * n2) / (n1 + n2), n1 + n2])
            y = np.clip(np.concatenate([np.full(n, v) for v, n in st]), c[-1] + half[idx[-1]] * part, W - half[idx[0]] * part); x[idx] = y - c
        
        free = [W] * len(base); level = ''               # which level: the one with most room left there; the lowest first, as the photo stacks them
        for i in range(len(ws)): q = max(range(len(base)), key=lambda q: (min(free[q], aim[i] + half[i] * part), -q)); level += str(q); free[q] = min(free[q], aim[i] + half[i] * part) - 2 * half[i] * part
        lvl = [np.array([i for i in range(len(ws)) if level[i] == str(q)]) for q in range(len(base))]; allw = np.arange(len(ws)); print('    room asked on each level, of', W, 'mm:', [round(float(2 * part * half[q].sum())) for q in lvl])
        for turn in range(300):
            chain(x, allw, 0)
            for idx in lvl: chain(x, idx, part)
        m = x.tolist(); print('    out of order:', [ws[i] for i in range(len(ws) - 1) if m[i] + half[i] <= m[i + 1] + half[i + 1] + 15])
        off = np.abs(np.array(m) - np.array(aim)); print('    moved apart: middle', round(float(np.median(off))), 'mm, most', round(float(off.max())), 'mm')
    for i, p in enumerate(ps):
        d = min(nat[i] * em / 1000 * (1 if part else 1.15), 2 * (W - m[i]), 2 * m[i])
        for q in (-1, 1):
            j = i + q
            while 0 <= j < len(ws) and level[j] != level[i]: j += q
            if 0 <= j < len(ws): d = min(d, 1.96 * abs(m[i] - m[j]) * nat[i] / (nat[i] + nat[j]))
        f = d / nat[i]; print('   ', ws[i], round(f * 1000 / em, 2)) if f * 1000 / em < .7 else 0; lay.append([[t, round(m[i] - d / 2 + (a - lo[i]) * f, 1), round(m[i] - d / 2 + (b - lo[i]) * f, 1), round(H * base[int(level[i])], 1), {'up': round(H * .03, 1)}] for t, a, b in p])
    return dict(hand='thuluth', w=w, h=h, gaps=gaps, gapsize=0.5, say=say, photo=[W, H], em=em, opt={'cross': 40}, bold=84, lay=lay)
# The east face's band, sura 76:11-31, from c2017-4 at 8320 px, straightened (letters 150 px high): where a word stands, in hundredths of the line from its left end,
# and its level (0 below, 1 above); the words between two of these by their letters, by turns below and above. The halls' band before it: evenly by its letters.
INSAN = """الله 98.8 1|اليوم 98 0|نضرة 97.2 1|وسرورا 96.8 0|وجزاهم 95.8 0|صبروا 95.4 1|وحريرا 94.6 0|متكئين 93.7 0|فيها 93.4 1|الأرائك 92.4 0|يرون 91.5 0|شمسا 90.3 0|زمهريرا 89 0|عليهم 87.8 0|ظلالها 86.4 0|قطوفها 85 1|بآنية 83.4 0|فضة 81.7 0|وأكواب 80.7 1
|كانت 80 0|قواريرا 79.2 0|من 78 1|قدروها 76.8 0|ويسقون 75.4 0|كان 74.6 1|زنجبيلا 73.3 0|عينا 73 1|تسمى 71.9 1|سلسبيلا 71.2 0|عليهم 70.1 1|مخلدون 69 0|رأيتهم 67.8 0|حسبتهم 66.9 0|منثورا 65.6 0|رأيت 64.4 0|رأيت 63.5 0|نعيما 63.1 1|وملكا 61.9 0|كبيرا 61 1|ثياب 59.7 0|سندس 59.2 1|خضر 57.8 0|وإستبرق 57.3 1
|أساور 55.4 0|من 55.6 1|وسقاهم 54.2 0|ربهم 54 1|شرابا 53 1|طهورا 52 0|كان 50.6 0|جزاء 49.3 1|وكان 48.6 0|سعيكم 47.2 0|مشكورا 46.5 1|نزلنا 44.8 0|القرآن 43 1|تنزيلا 43.5 0|فاصبر 42 1|لحكم 41 0|ولا 40 1|منهم 39 0|آثما 37.9 0|كفورا 37.2 1|واذكر 36.1 0|بكرة 34 1|وأصيلا 33.5 0|ومن 32.8 1|الليل 32 0
|وسبحه 30.3 0|ليلا 30 1|طويلا 29.2 0|هؤلاء 28 0|يحبون 26.9 0|العاجلة 26.6 1|ويذرون 25.5 0|وراءهم 25.2 1|نحن 23.9 0|خلقناهم 23 0|أسرهم 21.2 0|شئنا 19.7 0|بدلنا 19.4 1|تبديلا 18.2 0|تذكرة 17.4 0|سبيلا 15.4 0|تشاءون 14.5 0|يشاء 13.2 0|الله 12.7 1|الله 11.2 1|كان 11 0|عليما 10.2 1|حكيما 9.7 0
|يشاء 8.3 0|رحمته 7.6 1|والظالمين 6 0|عذابا 4.6 0|أليما 3.7 1|صدق 3.2 0|الله 2.6 1|العلي 1.9 0|العظيم 0.9 1"""
def spread(say, marks, lead=0.4):       # -> the middles (share of the line) and the levels of all its words
    ws = [bare(w) for w in ' '.join(p[-1] for p in say).split(' ')]; n = np.array([len(w) for w in ws], float); c = np.cumsum(n) - n / 2; kx, ky, lv = [0], [100], {}; i = -1
    for m in marks.replace('\n', '').split('|') if marks else []: w, x, l = m.strip().rsplit(' ', 2); i = ws.index(bare(w), i + 1); kx.append(c[i]); ky.append(float(x)); lv[i] = l
    kx.append(c[-1] + n[-1] / 2); ky.append(0); out = []
    for i in range(len(ws)): out.append(lv.get(i) or ('0' if out and out[-1] == '1' else '1' if out else '0'))
    return (np.interp(c, kx, np.minimum.accumulate(ky)) / 100).tolist(), ''.join(out)
T = {}
for name, (say, w, h, base, level) in B.items():
    ws = ' '.join(p[-1] for p in say).split(' '); level = level or turns(say); assert len(level) == len(ws), (name, len(level), len(ws))
    P = []                      # each word's pieces: letters, from, to (font units)
    for t in ws:
        pieces, _ = shape(t); ends = [min(g[2] for g in p) for p in pieces] + [len(t)]; row = []
        for i, p in enumerate(pieces): b = [box(sum(outline(n), [])) for n, *_ in p]; row.append([t[ends[i]:ends[i + 1]], min(q[0] + g[1] for q, g in zip(b, p)), max(q[2] + g[1] for q, g in zip(b, p))])
        P.append(row)
    lo = [min(r[1] for r in p) for p in P]; hi = [max(r[2] for r in p) for p in P]; nat = np.array([b - a for a, b in zip(lo, hi)], float)
    # the middles: by the breadth of the words, both levels running on together, as the legible stretches of the photos have them
    n = np.array([len(bare(t)) for t in ws], float); need = 0.5 * nat / nat.sum() + 0.5 * n / n.sum(); c = np.cumsum(need) - need / 2; mid = w * 1000 * (1 - c); W = w * 1000
    def room(i, em):            # up to the middle ground between it and its neighbours on the same level
        me = nat[i]; d = [2 * (W - mid[i]), 2 * mid[i]]
        for q in (-1, 1):
            j = i + q
            while 0 <= j < len(ws) and level[j] != level[i]: j += q
            if 0 <= j < len(ws): d.append(1.94 * abs(mid[i] - mid[j]) * me / (me + nat[j]))
        return min(d)
    R = np.array([room(i, 0) for i in range(len(ws))]); em = float(np.median(R / nat) * 1000 / 0.98); em = min(em, h * 1000 * (base[0] - base[1]) / 0.95); lay = []
    for i, (p, lv) in enumerate(zip(P, level)):
        d = min(R[i], nat[i] * em / 1000 * 1.18); f = d / nat[i]; x0 = min(max(mid[i] - d / 2, 0), W - d); lay.append([[t, round(x0 + (a - lo[i]) * f, 1), round(x0 + (b - lo[i]) * f, 1), round(h * 1000 * base[int(lv)], 1), {'up': round(h * 1000 * (0.03 if lv == '1' else 0.05), 1)}] for t, a, b in p])
    print(name, len(ws), 'words, em', round(em), 'mm, breadth asked', np.round(np.percentile(np.minimum(R / nat * 1000 / em, 1.18), [0, 10, 50, 90]), 2)); T[name] = dict(hand='thuluth', w=w, h=h, gaps=9, say=say, photo=[round(W), round(h * 1000)], em=round(em, 1), lay=lay)
NURSAY = [[*q[:-1], q[-1].replace('مَاوَاتِ', 'مَوَاتِ').replace('كَمِشْكَاةٍ', 'كَمِشْكَوةٍ')] for q in B['nur'][0]]
T['nur'] = measured(NUR, NURSAY, B['nur'][4], None)
for key, marks, w, h in (('insan', INSAN, 17.4, 0.70), ('insanh', None, 10.1, 0.62)):
    say = B[key][0]; mids, lv = spread(say, marks); T[key] = anchored(say, lv, (.875, .61, .35), w, h, 104 if key == 'insan' else 112, mids, gaps=8, part=0.84)
for key, say in (('izza', [['said', 'بِسْمِهِ تَعَالَىٰ'], *ayat(37, 180, 180)]), ('salam37', ayat(37, 181, 181)), ('hamd', ayat(37, 182, 182))): T[key] = dict(hand='thuluth', w=1.0, h=0.29, levels=2, say=say)      # the three panels under it
T['fil'] = anchored(*[B['fil'][i] for i in (0, 4)], (.86, .43), 4.3, 0.55, 95, [(v - 8) / 83.5 for v in (88, 87, 81.5, 81.4, 77, 76.3, 72.4, 72, 67, 66, 60, 61.3, 54.8, 55.5, 50.8, 46, 49.3, 43, 40, 34.6, 36.2, 27.8, 30, 22.2, 16.8, 20, 11.4)])
FAJR = json.loads(subprocess.check_output(['node', '--input-type=module', '-e', "import * as D from './src/lib/script/demo/texts.mjs'; console.log(JSON.stringify(D.TEXTS['laid-fajr']))"])); T['fajr'] = dict(FAJR, bold=44)   # read piece by piece for the library's own example (src/lib/script/laid.js), the last yeh turned back into the long line
T['qadr'] = measured(QAD, *[B['qadr'][i] for i in (0, 4)], (.88, .39))
T['zalzala'] = measured(ZAL, *[B['zalzala'][i] for i in (0, 4)], (.84, .55))
# The names in the front's pier strips (c2017-1): on two or three levels in a lozenge field; the words read there, stacked by the hand itself, for the photo is too small to give each stroke its place
NAMES = {'allah': 'اللَّه', 'muhammad': 'محمد', 'ali': 'على', 'fatima': 'فاطمه', 'hasan': 'حسن', 'husayn': 'حسين', 'sajjad': 'على بن الحسين', 'baqir': 'محمد بن على', 'sadiq': 'جعفر بن محمد', 'kazim': 'موسى بن جعفر', 'riza': 'على بن موسى',
  'hadi': 'الحسن بن على على بن محمد', 'hujja': 'الحجة القائم المهدى', 'ahkam': 'يا احكم الحاكمين', 'adal': 'يا اعدل العادلين', 'asdaq': 'يا اصدق الصادقين', 'athar': 'يا اطهر الطاهرين', 'ahsan': 'يا احسن الخالقين', 'asma': 'يا اسمع السامعين', 'raziqin': 'يا خير الرازقين',
  'allam': 'يا علام الغيوب', 'uyub': 'يا ستار العيوب', 'ghaffar': 'يا غفار الذنوب', 'kashif': 'يا كاشف الكروب', 'muqallib': 'يا مقلب القلوب', 'munavvir': 'يا منور القلوب', 'daim': 'يا دائم البقاء', 'vasi': 'يا واسع العطاء', 'badi': 'يا بديع السماء',
  'bala': 'يا حسن البلاء', 'jamil': 'يا جميل الثناء', 'qadim': 'يا قديم السناء', 'kathir': 'يا كثير الوفاء', 'sharif': 'يا شريف الجزاء', 'sattar': 'يا ستار', 'fattah': 'يا فتاح'}
LOW = ('allah', 'muhammad', 'ali', 'fatima', 'hasan', 'husayn', 'sajjad', 'baqir', 'sadiq', 'kazim', 'riza', 'bala', 'sattar', 'fattah', 'raziqin')
N = {}
for k, say in NAMES.items():
    one = ' ' not in say; low = k in LOW; N[k] = dict(hand='thuluth', w=0.39 if low else 0.35, h=(0.17 if one else 0.225) if low else 0.45, levels=1 if one else 2 if low else 3, bold=84, say=[['said', say]])
    if one: N[k]['sx'] = [0.6, 1.5]
def close(ps, by=dict.fromkeys('ورزدذ', 190) | {'ا': 50}):   # the pieces of a word nearer to one another than type sets them, the next over the tail of the one before, as on the tile
    out, sh = [], 0
    for q in ps: out.append([q[0], q[1] + sh, q[2] + sh]); sh += by.get(bare(q[0])[-1], 0)
    return out
for k, t in N.items():          # the tall ones: «يا» and its word below, the word they lead to above, as the photo stacks them
    ws = NAMES[k].split(' ')
    if k in LOW and k != 'kazim' or k == 'hujja': continue
    rows = [ws[:3], ws[3:]] if k == 'hadi' else [ws[:2], ws[2:]]; W, H = 400, 400 * t['h'] / t['w']; ps = {w: close(pieces_of(w)) for w in ws}; size = lambda w: (min(q[1] for q in ps[w]), max(q[2] for q in ps[w])); gap = 90
    need = max(sum(size(w)[1] - size(w)[0] for w in r) + gap * (len(r) - 1) for r in rows); em = min(W * .97 / need * 1000 * 1.18, 150); lay = []
    for r, y in zip(rows, (.74, .3) if k == 'kazim' else (.8, .44)):
        L = sum(size(w)[1] - size(w)[0] for w in r) + gap * (len(r) - 1); f = min(em / 1000, W * .97 / L); x = (W + L * f) / 2
        for w in r: lo, hi = size(w); x -= (hi - lo) * f; lay.append([[q[0], round(x + (q[1] - lo) * f, 1), round(x + (q[2] - lo) * f, 1), round(H * y, 1), {'up': round(H * (.03 if y < .5 else .05), 1)}] for q in ps[w]]); x -= gap * f
    t.update(photo=[W, round(H, 1)], em=round(em, 1), lay=lay, bold=84, opt={'gap': 3, 'cross': 30, 'reach': [9, 6]}, by=0)
import hashlib
BY = hashlib.md5(open(f'{D}/bake-bands.py', 'rb').read()).hexdigest()[:8]      # so that the bake's store knows when bake-bands.py has changed
for t in [*N.values(), *T.values()]:
    if 'cross' in t.get('opt', {}): t['by'] = BY
open(f'{D}/names.mjs', 'w').write('// Made by lay.py: the names and invocations in the pier strips of the front (NOTES.md, "Inscriptions").\nexport const TEXTS = ' + json.dumps(N, ensure_ascii=False).replace('}, "', '},\n "') + ';\n')
open(f'{D}/texts.mjs', 'w').write('// Made by lay.py: the words (Tanzil text), their levels and places after the photos named in NOTES.md, "Inscriptions".\nexport const TEXTS = ' + json.dumps(T, ensure_ascii=False).replace('}, "', '},\n "') + ';\n')
