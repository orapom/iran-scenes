"""«يا شافي» and «يا وافي» on the piers of the great hall, after sharper photos than hall-pier-names.draw had (pier-shafi-notes.txt). Points x,y,breadth on the photo of the second name, enlarged six times; laid upright by its
two uprights and its base line into the field of 0.5 x 0.51 m those names have (1000 units = 0.51 m), the second field 1100 units on. Run from the repo's root: writes pier-shafi.draw."""
import sys; sys.path.insert(0, 'src/lib/script/bake')
import numpy as np, draw
A = np.array([[315, 100], [400, 1085], [623, 100], [676, 1085]], float); B = np.array([[287, 122], [287, 838], [515, 122], [515, 838]], float)      # photo -> field
M = np.array([r for (x, y), (u, v) in zip(A, B) for r in ([x, y, 1, 0, 0, 0, -u * x, -u * y], [0, 0, 0, x, y, 1, -v * x, -v * y])]); H = np.r_[np.linalg.solve(M, B.ravel()), 1].reshape(3, 3)
def at(q):
    u, v, w = H @ [q[0], q[1], 1]; return [u / w, v / w] + ([q[2] * .76] if len(q) > 2 else [])
P = lambda t: [[float(v) for v in q.split(',')] for q in t.split()]
YA = [('ي', '843,934,10 860,962,34 878,1008,34 884,1048,28 872,1074,24 838,1086,34'), ('ا', '316,128,26 324,210,37 333,330,39 350,520,40 365,690,42 374,850,44 388,955,46 428,1022,45 500,1060,41 620,1084,39 740,1092,38 838,1086,34'),
      ('dots', '553,1164,34 651,1172,34'), ('dagger', '276,832,14 291,905,24 306,984,5')]
FI = [('ف', '556,440,34 500,436,31 454,404,30 452,356,30 488,328,32 536,352,37 572,408,38 588,466,34 580,520,28 552,556,30'),
      ('ي', '552,556,30 504,572,44 448,580,30 / 470,582,30 530,614,38 590,640,34 612,672,26 594,708,25 530,744,33 440,772,36 340,788,40 254,784,41 196,754,39 158,692,33 146,612,27 158,536,20 178,474,15'),
      ('ي~(tail)', '178,474,15 164,420,27 172,362,29 196,302,20 240,226,4'), ('ي~(head)', '176,420,34 208,428,58 236,424,30'), ('dagger', '588,812,13 597,868,22 603,934,5'), ('dot', '464,192,34')]
WAFI = [('و', '996,616,36 934,618,32 884,594,31 870,548,31 900,508,31 952,508,33 994,556,38 1014,628,39 996,698,39 932,778,41 854,832,42 782,832,38 728,792,30 702,734,20 694,660,12 692,592,5'),
        ('ا', '621,92,9 630,190,35 640,390,39 655,590,42 668,750,42 675,880,36 676,990,8'), ('ا~(barb)', '622,96,10 656,160,25 688,234,13 722,306,4')] + FI + [('dagger', '748,356,10 776,412,27 800,494,6'), ('dagger', '876,320,18 873,392,9')]
# the shin: its base and the three dots after two photos of this name; its teeth, under glare on both, ours in the place the film of 2022 gives them. Already in the field's units
SHIN = [('ش', '800,540,8 816,570,20 827,612,28 815,648,29 790,660,29 766,648,26 754,596,13'), ('ش~(2)', '766,648,26 750,665,29 722,667,29 706,650,26 696,606,13'), ('ش~(3)', '706,650,26 688,672,29 640,683,30 584,680,31 544,660,31 523,614,30'),
        ('ا', '523,614,30 517,500,30 515,360,29 514,240,28 515,136,20'), ('dots', '687,432,26 643,512,26 722,515,26'), ('dagger', '664,268,8 676,310,20 688,356,5')]
def main():
    W = []
    for i, (n, S, own) in enumerate((('شافي', SHIN, FI), ('وافي', WAFI, []))):
        X = lambda q: [q[0] + 1100 * i, *q[1:]]
        for w, flat, photo in (('يا', [], YA), (n, SHIN if i == 0 else [], own if i == 0 else WAFI)):
            W.append(dict(ref='said', word=w, strokes=[dict(name=k, opt=set(), parts=[[X(q) for q in P(p)] for p in t.split('/')]) for k, t in flat] + [dict(name=k, opt=set(), parts=[[X(at(q)) for q in P(p)] for p in t.split('/')]) for k, t in photo]))
    draw.write(W, 'src/scenes/alaeddin-hossein-shrine/letters/pier-shafi.draw', '# two names on the piers of the great hall, Shiraz, after Jawshan Kabir, section 36 (pier-shafi-notes.txt), made by pier-shafi-draw.py; units: thousandths of 0.51 m, x 0 to 980 and 1100 to 2080')
if __name__ == '__main__': main()
