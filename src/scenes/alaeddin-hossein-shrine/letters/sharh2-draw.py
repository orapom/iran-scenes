"""Sura 94 round the foot of the west minaret, second drawing: its beginning (the basmala, «ألم نشرح») drawn anew under the band's own broad pen, on the middle lines read off the same sheet as before
(foot-draw.py; one far picture, os1572, shows this stretch). All from «لك» of 94:1 on is sharh.draw unchanged. sharh2-notes.txt says what the picture shows and what is ours.
  python3 sharh2-draw.py      from the repo's root; writes letters/sharh2.draw"""
import sys,copy,math
sys.path.insert(0,'src/lib/script/bake');sys.path.insert(0,'src/scenes/alaeddin-hossein-shrine/letters')
import draw
from importlib import import_module
z=import_module('zalzala2-draw');L=z.L
OLD=draw.read(L+'sharh.draw')
# sheet -> drawing: the band's upper line lies at 8, its lower at 984; what stands right of 9207 is an eighth longer (foot-draw.py)
fx=lambda x:x+.12*max(0,x-9207)
fy=lambda y:(y-8)/.976
def P(*q):return [(fx(a),fy(b),*c) for a,b,*c in q]
def S(n,*parts,o='',full=37):return z.S(n,*[P(*p) for p in parts],o=o,full=full)
def U(n,*q,o='head',end=None):return z.U(n,*P(*q),o=o,b=(25,31,31,29),end=end)
at=lambda f,x,y,*a:f(fx(x),fy(y),*a)
def T(*q):return z.dots(*P(*q))
W=[z.word('1:1','بِسْمِ',S('ب',[(10628,440),(10644,520),(10652,590),(10640,642),(10606,664),(10584,666)],o='leaf'),
     S('س',[(10588,660),(10566,676),(10546,600)],[(10547,634),(10522,682),(10500,604)],[(10501,638),(10476,686),(10452,610)],[(10453,644),(10432,688),(10404,686)]),
     S('م',[(10406,688),(10382,634),(10350,598),(10322,628),(10312,690),(10320,740),(10340,776)],[(10444,812),(10402,786),(10342,780),(10270,808),(10200,862)]),
     T((10556,778)),at(z.fat,10594,150,64),at(z.fat,10616,214,64),at(z.fat,10190,944,120,'kasra'),at(z.fat,10448,950,130,'kasra')),
   z.word('1:1','اللَّهِ',U('ا',(10494,50),(10492,300),(10488,600),(10486,900),end=10),
     S('ل(1)',[(10548,316),(10572,390),(10606,456),(10614,498),(10582,518),(10530,520),(10492,504)],o='leaf'),
     S('ل(2)',[(10462,312),(10476,410),(10468,484),(10430,524),(10388,532),(10350,512),(10336,480)],o='leaf'),
     S('ه',[(10338,486),(10336,400),(10316,302)],[(10316,302),(10296,400),(10268,486),(10232,508),(10206,470),(10200,420)]),
     at(z.shad,10440,246),at(z.smal,10520,250)),
   z.word('1:1','الرَّحْمَٰنِ',U('ا',(10398,50),(10394,300),(10390,600),(10387,930),end=10),
     dict(U('لر',(10284,50),(10280,300)),parts=[[[fx(a),fy(b),c] for a,b,c in ((10284,50,25),(10280,300,32),(10272,560,31),(10264,680,31),(10240,732,32),(10180,772,35),(10120,800,35),(10072,822,20))]]),
     S('ح',[(10032,230),(10110,234),(10220,258),(10334,278)],[(10334,278),(10220,298),(10136,330),(10072,346),(10030,322),(10004,262)]),
     S('م',[(10004,264),(9962,258),(9934,292),(9944,344),(9998,388),(10046,402),(10064,430),(10038,454),(10002,442),(9984,404)]),
     S('ن',[(9992,398),(9930,424),(9866,474),(9800,530),(9742,566),(9698,570),(9668,540),(9662,500)]),
     T((9928,650)),at(z.smal,9905,190),at(z.fat,10212,72,150),at(z.suk,10178,196)),
   z.word('1:1','الرَّحِيمِ',U('ا',(10128,50),(10124,300),(10120,520),(10114,745),end=10),
     dict(U('لر',(9894,50),(9890,300)),parts=[[[fx(a),fy(b),c] for a,b,c in ((9894,50,25),(9890,300,32),(9880,520,31),(9872,660,31),(9850,716,32),(9790,748,35),(9726,776,35),(9684,812,32),(9648,866,16))]]),
     S('حي',[(9932,530),(9980,512),(10050,514),(10140,534),(10232,566)],[(10232,566),(10150,602),(10080,638),(10000,686),(9900,752),(9800,826)],[(9934,532),(9950,580),(9994,626),(10034,656)]),
     S('م~',[(10036,658),(10074,676),(10108,712),(10104,746),(10072,752),(10044,722),(10036,684)],full=33),
     S('م',[(9905,748),(9850,789),(9800,826),(9742,872),(9700,908),(9672,936)]),
     T((9962,866),(10006,842)),at(z.fat,10020,96,170),at(z.fat,9822,900,110,'kasra')),
   z.word('94:1','أَلَمْ',U('ا(أ)',(9812,50),(9806,300),(9794,560),(9780,815),end=10),
     dict(U('ل',(9704,50),(9700,300)),parts=[[[fx(a),fy(b),c] for a,b,c in ((9704,50,25),(9700,300,32),(9691,560,31),(9684,684,31),(9658,732,32),(9610,748,34),(9568,732,30))]]),
     S('م',[(9572,730),(9544,744),(9550,786),(9592,808),(9626,786),(9612,750),(9570,730)],[(9546,770),(9522,806),(9518,846),(9532,874)]),at(z.suk,9596,646),at(z.suk,9742,640)),
   z.word('94:1','نَشْرَحْ',S('ن',[(9722,302),(9754,372),(9782,436),(9766,474),(9704,484),(9650,486),(9628,474)],o='leaf'),
     S('ش',[(9694,488,26),(9676,506,27),(9658,424,14)],[(9659,462,19),(9638,512,27),(9614,428,14)],[(9615,466,19),(9594,518,27),(9570,434,14)],[(9571,470,19),(9552,508,26),(9540,506,24)]),
     S('ر',[(9549,492,24),(9556,540,30),(9542,586,34),(9508,628,35),(9468,650,26),(9440,642,11)]),
     S('ح',[(9300,170),(9400,170),(9520,180),(9640,197)],[(9640,197),(9540,235),(9440,288),(9372,346),(9318,430),(9282,510),(9262,590)],[(9302,182),(9350,236),(9414,286)],[(9280,530,20),(9330,506,32),(9380,498,35),(9424,506,28),(9456,516,18),(9474,522,10)]),
     S('ح~',[(9340,388),(9430,388),(9530,390),(9596,414),(9642,462)]),
     at(z.dot,9754,196),T((9618,272),(9588,328),(9650,332)),at(z.fat,9508,322,64),at(z.fat,9450,448,140),at(z.suk,9604,72),at(z.suk,9372,66),at(z.suk,9384,596))]
def spot(s):q=[a for p in s['parts'] for a in p];return sum(a[0] for a in q)/len(q),sum(a[1] for a in q)/len(q)
FILL=[t for w in OLD if w['word']=='…' for t in w['strokes']]
new={(w['ref'],w['word']) for w in W}
for w in OLD:
    if (w['ref'],w['word']) in new:continue
    w=copy.deepcopy(w)
    if w['word']=='…':w['strokes']=[s for s in w['strokes'] if spot(s)[0]<9290]      # the soft marks this far picture gave: drawn anew above, or left out
    for t in w['strokes']:
        q=t['parts'][0]
        if len(q)<2:continue
        if w['word']=='صَدْرَكَ' and t['name']=='ك':      # behind the eye of the waw the picture shows no upright: it is broken there, not led round the eye
            t['parts'][:1]=[[[8821,30,22],[8817,100,24],[8814,158,20]],[[8808,262,22]]+[a for a in q if a[1]>270]]
        elif w['word']!='…' and q[0][1]<130 and abs(q[0][0]-q[1][0])<40 and t['opt']&{'lam','head'} and any(abs(spot(f)[0]-q[0][0])<22 and spot(f)[1]<q[0][1]+4 for f in FILL):q.insert(0,[q[0][0]+4,q[0][1]-32,q[0][2]])      # an upright's head drawn as a mark of its own: grown together
    if w['word']=='…':w['strokes']=[s for s in w['strokes'] if math.dist(spot(s),(8223,724))>12 and math.dist(spot(s),(9056,515))>12]      # a crumb at the ain of «ووضعنا» (nothing there on the sheet); a round spot where the sheet shows a small ain, drawn below
    W.append(w)
def sign(x,y,X,Y):      # a small sign of the photographed stretch, drawn again where the band is bare
    t=copy.deepcopy(min(FILL,key=lambda f:abs(spot(f)[0]-x)+abs(spot(f)[1]-y)));a,b=spot(t)
    for p in t['parts']:
        for q in p:q[0]+=X-a;q[1]+=Y-b
    return t
W[-1]['strokes']+=[sign(*q) for q in ((8340,850,9476,930),(8890,930,9640,900),(8340,850,10430,900),(8890,930,10260,716),(8180,850,10150,935))]
ain=sign(8334,919,9054,505)
for p in ain['parts']:
    for q in p:q[0]=9054+(q[0]-9054)*.8;q[1]=505+(q[1]-505)*.8
W[-1]['strokes'].append(ain)
if __name__=='__main__':draw.write(W,L+'sharh2.draw','# Sura 94 round the foot of the west minaret, Shiraz (dated 1367): sharh.draw with its beginning, x 9290 to 10830, drawn anew (sharh2-draw.py, sharh2-notes.txt). Units: thousandths of the height between its lines')
