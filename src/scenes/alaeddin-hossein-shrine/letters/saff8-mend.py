"""Second hand on the two plates 61:8 and 58:11, laid on what saff8-draw.py made (its work pictures are not kept): run once each, after saff8-draw.py; the reasons stand in the notes files under "Mended".
  python3 saff8-mend.py <folder with saff8.draw, saff8-fa.draw, mujadila11.draw as saff8-draw.py left them> <folder for the mended ones>      from the repo's root"""
import sys
sys.path.insert(0,'src/lib/script/bake');import draw
from shapely import affinity
from shapely.ops import unary_union
from shapely.geometry import LineString,Point
A,B=sys.argv[1:3]
def P(t):return [[[float(v) for v in q.split(',')] for q in p.split()] for p in t.split('/')]
def S(n,t,*o):return dict(name=n,parts=P(t),opt=set(o))
def cut(n,g):
    G=sorted((q for q in getattr(g,'geoms',[g]) if q.geom_type=='Polygon' and q.area>40),key=lambda q:-q.area);r=lambda c:[[round(x,1),round(y,1)] for x,y in list(c.coords)[:-1]]
    return [dict(name=n if i==0 else n.split('(')[0].replace('~','')+'~',parts=[r(q.exterior)]+[r(c) for c in q.interiors if draw.Polygon(c).area>12],opt={'cut'}) for i,q in enumerate(G)]
def word(W,w,n=0):return [x for x in W if x['word']==w][n]
def drop(w,*names):w['strokes']=[s for s in w['strokes'] if s['name'] not in names]
def get(w,n):return next(s for s in w['strokes'] if s['name']==n)
def pen(w,*L):          # our own pen, its strokes of one letter melted into one outline with round ends
    for n,t in L:
        g=unary_union([unary_union([Point(q[0],q[1]).buffer(q[2]/2) for q in draw.curve(p,2.)]) for p in P(t)]);w['strokes']+=cut(n,(lambda q:draw.Polygon(q.exterior,[c for c in q.interiors if draw.Polygon(c).area>60]) if q.geom_type=='Polygon' else q)(g.buffer(2).buffer(-2)).simplify(.3))
def load(f):return draw.read(f'{A}/{f}.draw'),open(f'{A}/{f}.draw',encoding='utf-8').readline().strip()

# ---- 61:8
W,H=load('saff8');w=word(W,'يُرِيدُونَ');drop(w,'و~(upright)')
g=draw.shape(get(w,'و'));w['strokes']=[q for s in w['strokes'] for q in (cut('و',unary_union([g.difference(draw.box(4760,0,4860,190)),Point(4789,212).buffer(41).difference(Point(4781,223).buffer(9)).intersection(draw.box(4740,150,4860,225))]).buffer(4).buffer(-8).buffer(4)) if s['name']=='و' else [s])]
w['strokes'].append(dict(name='drop',parts=[[[4797,60,14],[4803,88,22],[4794,116,11]]],opt=set()))
draw.write(W,B+'/saff8.draw',H)

# ---- its Persian line
W,H=load('saff8-fa')
w=word(W,'خدا');drop(w,'خ','د','خ~','د~');pen(w,('خ','5320,847,9 5336,837,17 5356,839,15 / 5356,839,9 5340,857,15 5320,880,19 5303,893,18'),('د','5291,846,12 5299,866,20 5301,889,21 5278,902,19 5253,910,8'))
w=word(W,'نور');drop(w,'ر','ر~');pen(w,('ر','5394,861,11 5389,882,20 5369,908,19 5342,926,8'))
w=word(W,'باطل');drop(w,*{s['name'] for s in w['strokes'] if s['name']!='dot'});pen(w,('ب','4752,843,12 4748,866,22 4728,876,18'),('ا','4720,781,12 4722,812,20 4724,870,18'),('ط','4650,757,8 4676,727,11 4702,714,15 4716,728,17 4714,748,19 4685,765,19 4643,774,14'),('ط~','4683,686,7 4685,712,13 4683,758,12'),('ل','4640,704,11 4643,740,19 4641,800,21 4626,872,23 4598,918,27 4558,942,29 4524,928,23 4512,900,15 4519,866,8'))
w=word(W,'کافران',1);drop(w,'ا(2)','ن','ا(2)~','ا~','ن~');pen(w,('ا(2)','2448,779,9 2445,815,16 2439,870,9'),('ن','2413,806,9 2407,850,17 2392,895,21 2355,935,25 2318,946,25 2290,928,21 2280,895,13 2290,860,8'))
if not any(s['name']=='ا' for s in w['strokes']):raise SystemExit('alif gone')
w=word(W,'کفار');drop(w,'shadda');w['strokes'].append(S('shadda','1480,805,6 1485,818,8 1494,819,8 1499,807,6 / 1499,807,6 1505,818,8 1514,816,8 1519,802,6'))
w=next(x for x in W if x['word']=='و' and any(s['name']=='و~' and draw.shape(s).bounds[0]<1200 for s in x['strokes']));drop(w,'و~')
w=word(W,'محفوظ');drop(w,*{s['name'] for s in w['strokes'] if not draw.ISDOT(s['name'])})
pen(w,('م','1131,752,14 1116,776,23 1097,798,18'),('ح','1097,798,18 1076,810,15 1057,811,13 / 1088,806,12 1066,832,17 1044,850,18'),('ف','1044,850,18 1034,836,12 1021,843,12 1022,860,13 1038,858,14 / 1038,856,14 1016,874,16'),('و','1016,874,16 1000,866,13 1002,850,12 1014,856,14 1014,876,20 1003,902,19 978,926,8'),('ظ','921,893,10 938,866,11 958,846,13 976,842,16 982,856,18 966,880,19 935,899,20 907,907,12'),('ظ~','947,766,8 943,810,14 938,866,11'))
w=word(W,'خواهد');keep=[s for s in w['strokes'] if draw.ISDOT(s['name']) or s['name'][0]in'خوا' and draw.shape(s).bounds[0]>778];w['strokes']=keep;pen(w,('ه','741,844,9 747,866,17 752,884,21'),('ه~','753,928,7 749,945,17 738,966,7'),('د','752,885,21 739,897,18 718,902,9'))
w=word(W,'داشت');drop(w,'د','د~','ا~');pen(w,('د','687,824,14 691,850,19 693,884,20 / 693,887,18 678,901,16 656,909,7'))
w=word(W,'خدا',1);s=get(w,'خ');s.update(cut('خ',unary_union([draw.shape(s),Point(3246,869).buffer(9)]))[0])
for w in W:          # slits and burrs where two pieces of a word met on a blurred edge
    L=[s for s in w['strokes'] if 'cut' in s['opt']];U=unary_union([draw.shape(s) for s in L]);C=U.buffer(3.5).buffer(-7).buffer(3.5);gain=[q for q in getattr(C.difference(U),'geoms',[C.difference(U)]) if q.area>1]+[draw.Polygon(c) for q in getattr(U,'geoms',[U]) for c in q.interiors if draw.Polygon(c).area<60]
    for s in L:
        g=draw.shape(s);mine=[q for q in gain if q.distance(g)<.5];gain=[q for q in gain if q not in mine];g=unary_union([g]+[q.buffer(.4) for q in mine]);g=max(getattr(g,'geoms',[g]),key=lambda q:q.area);g=draw.Polygon(g.exterior,[c for c in g.interiors if draw.Polygon(c).area>60]);s.update(cut(s['name'],g)[0])
draw.write(W,B+'/saff8-fa.draw',H)

# ---- 58:11
W,H=load('mujadila11');w=next(x for x in W if x['ref']=='said' and x['word']=='وَ');m=word(W,'بِمَا');rest=[s for s in w['strokes'] if s['name']!='و'];W.remove(w)
v=draw.shape(get(word(W,'وَاللَّهُ'),'v'));m['strokes']+=rest+cut('v',affinity.translate(affinity.rotate(affinity.scale(v,.95,.95),-5),-2,392))
w=word(W,'وَاللَّهُ');g=draw.shape(get(w,'ا'));w['strokes']=[q for s in w['strokes'] for q in (cut('ا',g.difference(unary_union([draw.box(2600,585,2643,700),draw.box(2683,585,2720,700)])).buffer(-4).buffer(4)) if s['name']=='ا' else [s])]          # its foot, where the waw's tail crossed it
w=word(W,'أُوتُوا');drop(w,'dot','alef-small');w['strokes'].append(S('dots','3880,42 3917,92'))
w=word(W,'خَبِيرٌ');w['strokes'].append(S('ي~','1512,534,32 1488,538,33 1462,527,34 1434,508,34','round'))
draw.write(W,B+'/mujadila11.draw',H)
