"""The greeting on the light plate in the gable of the canopy over the way in: letters drawn as an outline. The middle of that line is read off the flat plate (plate-salam-notes.txt), 5 pixels to one of the photo's, plate 1100 x 485;
`x,y,1` is a corner. Two drawings come of it, letter by letter: plate-salam.draw, the letters to the line's outer edge (to be painted dark), plate-salam-in.draw, to its inner edge (painted light over the first). Run from the repo's root."""
import sys; sys.path.insert(0, 'src/lib/script/bake')
import draw
from shapely.geometry import Polygon, box
D = 'src/scenes/alaeddin-hossein-shrine/letters/'; LINE, K = 7.5, 1000 / 485
R = lambda t, x0: ' '.join(','.join([f'{x0 + float(q[0]) / 2.5:.1f}', f'{50 + float(q[1]) / 2.5:.1f}'] + q[2:]) for q in (p.split(',') for p in t.split()))      # noted on two pieces enlarged 2.5 times, from x 40 and x 540
PIECES = {
 'سل': R('895,62 925,92 930,160 930,260 938,350 950,410 975,450 1010,467 1040,458 1080,420,1 1105,440 1130,452 1165,410,1 1190,425 1216,448,1 1222,400 1236,378,1 1272,376,1 1280,430 1262,490 1215,518 1155,512 1105,532 1060,526 1010,545 960,535 925,508 '
         '890,464,1 865,510 815,565 750,605 690,615 630,600 580,568 548,530,1 600,541 680,545 735,526 775,490,1 802,455 830,408 845,345 850,250 850,150 866,88', 540),
 'ا': R('590,107 612,108 650,138 700,185 750,250 785,300 800,345 810,385 822,420,1 800,455 775,490,1 762,430 752,370 735,327 692,284,1 668,300 638,293 610,258 590,210 575,165 577,125', 540),
 'م': R('547,385,1 520,350 470,330 420,322 385,335 368,370 382,410,1 352,440 326,470,1 328,520 335,600 345,700 355,800 368,882 390,907 411,880 412,800 405,700 395,600 386,515 386,482 402,466 450,460 510,435', 540),
 'عليكم': ' '.join([
   R('325,470,1 290,442 240,450 190,450 140,430 116,405 130,386 175,380 230,394 268,398,1 272,370 258,336 228,310 190,300 140,325 90,350 60,385 53,430 45,482,1', 540),
   R('1262,445 1245,380 1232,280 1218,160 1210,95 1194,75 1168,92 1156,130 1165,220 1175,320 1188,400 1184,455 1162,480 1132,464 1105,430,1 1082,458 1060,476 1022,484,1 1045,440 1054,388 1036,342 990,315 940,310 850,323 700,340 550,352 440,356 385,352 346,336,1 385,300 450,263 '
     '540,235 600,195 632,155 641,121,1 600,126 520,155 430,205 340,268 294,325 285,366 306,403 380,424 500,420 650,405 800,390 900,381 950,386 976,410,1 940,425 850,436 700,457 500,466 350,468 272,462,1 245,430 210,412 180,420 150,450 98,488 68,545 61,620 70,700 80,800 87,882 110,915 '
     '134,882 131,800 127,700 118,620 116,560 126,532 151,521,1 175,556 200,583 226,583 246,545,1 350,546 550,538 750,518 880,511 936,505,1 962,540 1010,564 1060,556 1100,541 1150,555 1195,545 1222,514,1 1250,546', 40),
   R('45,570 110,542 200,516 322,496,1', 540)]),
 'dots': R('1030,655 1042,620 1070,599 1106,620,1 1145,600 1178,622 1190,655 1165,698 1135,697 1106,688,1 1080,702 1046,690', 40)}
# where one letter ends and the next begins, on the plate
CUT = {'سل': [('س', 916, 1100), ('ل', 0, 916)], 'ا': [('ا', 0, 1100)], 'م': [('م', 0, 1100)], 'عليكم': [('ع', 556, 1100), ('ل(2)', 501, 556), ('ي', 466, 501), ('ك', 146, 466), ('م(2)', 0, 146)], 'dots': [('dots', 0, 1100)]}
WORDS = [('سلام', ['سل', 'ا', 'م']), ('عليكم', ['عليكم', 'dots'])]
body = {k: Polygon(draw.rounded([[float(v) for v in q.split(',')] for q in t.split()])).buffer(0) for k, t in PIECES.items()}
def out(path, d, head):
    o = ['# ' + head]
    for w, ps in WORDS:
        o.append('= said ' + w)
        for p in ps:
            g = body[p].buffer(d, 12)
            for n, a, b in CUT[p]:
                h = g.intersection(box(a - .6, -50, b + .6, 600))
                for i, q in enumerate(sorted(getattr(h, 'geoms', [h]), key=lambda q: -q.area)):
                    if q.geom_type != 'Polygon' or q.area < 25: continue
                    q = q.simplify(.12); pts = [q.exterior.coords[:-1]] + [r.coords[:-1] for r in q.interiors]
                    name = n + '~' * (i > 0)      # a sliver of the neighbour's edge is no second letter
                    o.append(f'{name} | ' + ' / '.join(' '.join(f'{x * K:.1f},{y * K:.1f}' for x, y in r) for r in pts) + ' | cut')
    open(D + path, 'w', encoding='utf-8').write('\n'.join(o) + '\n')
out('plate-salam.draw', LINE / 2, 'the greeting on the canopy\'s light plate, to the outer edge of its line (plate-salam-draw.py); units: thousandths of the plate\'s height; plate x 0 to 2268')
out('plate-salam-in.draw', -LINE / 2, 'the same, to the inner edge of the line: the light inside of the letters')
