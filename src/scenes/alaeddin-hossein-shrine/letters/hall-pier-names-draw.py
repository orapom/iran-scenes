"""Eight names down the piers of the great hall, each with «يا» before it (after Jawshan Kabir, section 36): hall-pier-names.draw. Every name is a field of 0.5 x 0.51 m, 1100 units after the one before. Run from the repo's root.
kafi, muafi: the strokes noted earlier from a photo of the doors' side (hall-names.draw, one unit there 0.443 mm); the other six noted on stills of a film (hall-pier-names-notes.txt): shafi, wafi in the units of
kafi, whose «يا» and «في» they repeat as the wall does; qadi, hadi, dai, radi in steps of a grid laid over the still: x, y, then (ax, by) the middle of the upright of «يا» and the bottom of its bowl."""
import pathlib, sys
D = pathlib.Path(__file__).resolve().parent; sys.path.insert(0, str(D.parents[3] / 'src/lib/script/bake'))
import draw
B = 33      # the pen's breadth where none is given
def old(name):
    on, w, out = False, None, []
    for l in (D / 'hall-names.draw').read_text(encoding='utf8').splitlines():
        if l.startswith('# name '): on = l[7:].strip() == name; continue
        if not on: continue
        if l.startswith('= said '): w = l[7:].strip(); out.append((w, [])); continue
        if ' | ' not in l or w == '…': continue
        k, p = l.split(' | ', 1); out[-1][1].append((k, [[float(v) for v in q.split(',')] for q in p.split()]))
    return [o for o in out if o[0] != '…']
KAFI = old('kafi')
FI = [s for s in KAFI[1][1] if s[0][0] in 'في' and s[0] not in ('dot',)]
FI += [('dagger', [[492,735,18],[512,815,10]])]
def pts(t): return [[float(v) for v in q.split(',')] for q in t.split()]
def grid(ax, by, words):
    out = []
    for w, S in words: out.append((w, [(k, [[(q[0] - ax) * 7.67 + 320, (q[1] - by) * 7.67 + 938] + ([q[2]] if len(q) > 2 else []) for q in pts(t)]) for k, t in S]))
    return out
N = {
 'shafi': [KAFI[0], ('شافي', [
   ('ش', pts('893,610,12 912,640,24 926,690,32 912,728,34 884,742,34 856,728,30 842,668,18')), ('ش~(2)', pts('856,728,30 838,748,34 806,750,34 788,730,30 776,682,16')), ('ش~(3)', pts('788,730,30 768,756,34 712,768,34 648,762,34 604,738,34 580,690,33')),
   ('dots', pts('778,452 736,528 838,524')), ('ا', pts('580,690,33 574,560,32 573,400,32 574,260,32 576,140,28'))] + FI + [('dot', pts('432,215')), ('dagger', pts('660,225,20 678,300,10')), ('dagger', pts('750,225,20 768,300,10'))])],
 'wafi': [KAFI[0], ('وافي', [
   ('و', pts('892,440,28 840,452,30 796,430,32 794,384,32 826,346,32 868,350,32 900,400,33 908,470,34 892,560,34 846,632,34 780,682,35 712,700,34 652,684,26')),
   ('ا', pts('578,50,26 576,200,32 577,400,32 580,600,32 586,820,28'))] + FI + [('dot', pts('422,190')), ('dagger', pts('690,320,20 706,395,10')), ('dagger', pts('792,226,20 808,300,10'))])],
 'kafi': KAFI, 'muafi': old('muafi'),
 'qadi': grid(41.5, 122, [('يا', [('ي', '105,105,26 107,111 101,117 84,122 62,123 49,119'), ('ا', '49,119 42,109 41,90 42,60 44,35 46,12,27'), ('dots', '58,134 71.5,134')]),
   ('قاضي', [('ق', '118,79,28 108,81,30 101,77,31 101,70,31 107,65,31 114,68,31 118,77 117,86 110,92 101,94.5 94,92'), ('dots', '115,53 127,53'), ('ا', '94,92 88,84 87,65 88,40 91,9,27'),
     ('ض', '75,51,26 77,41,30 84,34,32 94,31 103,34 106,42 101,51 91,56 80,56 69,52'), ('ض~(2)', '69,52 64,47,28 62,40,14'), ('dot', '70,27'),
     ('ي', '69,52 59,54,24 51,61,30 60,66 68,69 66,77 55,84 42,88 27,92 15,87 11,77 13,65,28 18,55,16'), ('ي~(head)', '16,57,30 19,53,48 16,50,26'), ('dagger', '58,100,20 60,109,10')])]),
 'hadi': grid(34, 117, [('يا', [('ي', '94,97,26 95,105 91,111 80,115.5 60,117 43,116'), ('ا', '43,116 34,110 31.8,97 33,65 35,35 37.5,10,27'), ('dots', '48.5,130 61,130')]),
   ('هادي', [('ه', '97,63,20 105,71,31 113,80,32 116,88 110,93 98,92 89,87,31 89,79,28 95,77,28 102,83,30 100,91,30'), ('ه~(2)', '98,92 88,93 79,91 75.5,84'), ('ا', '75.5,84 76.5,60 79,35 82,8,27'),
     ('د', '71,28,14 77,35,30 87,43 96,50 95,58 85,65 73,72 61,74 54,71,20'),
     ('ي', '64,21,16 57,25,31 49,33 47,42 55,47 61,53 59,60 48,65 32,68 18,68 10,62 11,50,28 17,34,20'), ('ي~(head)', '19,35,30 21,30,48 21,25,24'), ('dagger', '46,85,20 48,96,10')])]),
 'dai': grid(43, 121, [('يا', [('ي', '103,99,26 105,107 101,115 86,120 63,121 49,118'), ('ا', '49,118 42,109 42,88 45,50 49.5,11,27'), ('dots', '58,133 72,133')]),
   ('داعي', [('د', '112,33,14 119,40,30 129,47 137,55 129,65 116,73 103,81 94,79,20'), ('ا', '87,11,27 85,45 81,80 76,112,27'),
     ('ع', '87,21,16 76,23,30 68,31 68,40 77,45,30'), ('ع~(2)', '106,39,14 94,44,30 77,47 64,51 55,58'),
     ('ي', '55,58 64,62 71,67 69,75 57,81 44,84.5 28,86 14,82 8,71 11,57,28 17,48,18'), ('ي~(head)', '18,50,30 20.5,46,48 21,41,24'), ('dagger', '65,91,20 66,99,10'), ('dagger', '58,15,20 60,23,10')])]),
 'radi': grid(37, 122, [('يا', [('ي', '99,99,26 102,107 97,115 82,121 60,123 45,119'), ('ا', '45,119 36,110 35.5,88 38,55 40,30 43,9,27'), ('dots', '52.5,134 66,134')]),
   ('راضي', [('ر', '110,45,14 114,55,30 117,66 107,77 92,87 76,95 58,98,14'), ('ا', '82,9,27 79,45 76,80 72,112,27'),
     ('ض', '73,48,26 75,39,30 81,31,32 91,27 101,29 106,38 99,46 87,50 76,51 66,50'), ('ض~(2)', '66,50 62,45,28 61,37,14'), ('dot', '69.5,16'),
     ('ي', '66,50 55,51,24 46,57,30 56,61 67,64 64,73 54,81 42,86 28,91 15,89 9,79 10,64,28 12.5,52,18'), ('ي~(head)', '12,54,30 15,49,48 14,44,24'), ('dagger', '52,34,20 54,43,10')])]),
}
def main():
    k = .443 / .51; out = []
    for i, (n, W) in enumerate(N.items()):
        for w, S in W:
            o = dict(ref=n, word=w, strokes=[]); out.append(o)
            for name, P in S:
                q = [[i * 1100 + 490 + (p[0] - 540) * k, 500 + (p[1] - 560) * k, (p[2] if len(p) > 2 else 30 if 'dot' in name else B) * k] for p in P]
                o['strokes'].append(dict(name=name, opt=set(), parts=[q]))
    draw.write(out, str(D / 'hall-pier-names.draw'), '# hall-pier-names: eight names on the piers of the great hall, Shiraz, after Jawshan Kabir, section 36 (hall-pier-names-notes.txt). Made by hall-pier-names-draw.py')
main()
