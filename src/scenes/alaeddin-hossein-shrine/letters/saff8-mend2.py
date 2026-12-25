"""Third hand on the two plates 61:8 and 58:11, laid on what saff8-mend.py made: words that two blind readers found clotted or torn are written anew, whole, along the middle lines seen on the photos (os1740, os1741, os2129 and the averaged film); the reasons stand in the notes files under "Mended".
  python3 saff8-mend2.py <folder with saff8.draw, saff8-fa.draw, mujadila11.draw, mujadila11-fa.draw as saff8-mend.py left them> <folder for the mended ones>      from the repo's root"""
import sys
sys.path.insert(0,'src/lib/script/bake');import draw,numpy as np
from shapely import affinity
from shapely.ops import unary_union
from shapely.geometry import LineString,Point,box
A,B=sys.argv[1:3]
SH=lambda s:draw.shape({**s,'word':[]})
def rows(t):return [[[float(v) for v in q.split(',')] for q in p.split()] for p in t.split('/')]
def ring(x,y,a,b,w,r=0):          # a closed round head with its eye
    P=[[x+a*np.cos(t)*np.cos(np.radians(r))-b*np.sin(t)*np.sin(np.radians(r)),y+a*np.cos(t)*np.sin(np.radians(r))+b*np.sin(t)*np.cos(np.radians(r)),w*(1+.14*np.cos(t-.7))] for t in np.linspace(0,2*np.pi,17)]
    return [P]
def ink(t):          # a stroke with the breadths given, round at its ends; @x,y,a,b,w[,turn]: a head
    g=[]
    for p in t.split('/'):
        p=p.strip();L=ring(*[float(v) for v in p[1:].split(',')]) if p[0]=='@' else rows(p)
        for q in L:g+=[Point(c[0],c[1]).buffer(c[2]/2,12) for c in draw.curve(q,1.5)]
    return unary_union(g)
def cut(n,g):
    G=sorted((q for q in getattr(g,'geoms',[g]) if q.geom_type=='Polygon' and q.area>60),key=lambda q:-q.area);r=lambda c:[[round(x,1),round(y,1)] for x,y in list(c.coords)[:-1]]
    return [dict(name=n if i==0 else n.split('(')[0].replace('~','')+'~',parts=[r(q.exterior)]+[r(c) for c in q.interiors if draw.Polygon(c).area>40],opt={'cut'}) for i,q in enumerate(G)]
def smooth(g,k=2.5):return g.buffer(k).buffer(-2*k).buffer(k).simplify(.3)
def write(w,*L):
    for n,t in L:w['strokes']+=cut(n,smooth(ink(t),1.5))
def wipe(w,*names):w['strokes']=[s for s in w['strokes'] if s['name'] not in names]
def at(w,n,x,y):          # the stroke n whose frame holds x, y
    for s in w['strokes']:
        b=SH(s).bounds
        if s['name']==n and b[0]-1<=x<=b[2]+1 and b[1]-1<=y<=b[3]+1:return s
    raise SystemExit(f'{n} at {x},{y}?')
def off(w,*L):
    for n,x,y in L:
        s=at(w,n,x,y);w['strokes']=[q for q in w['strokes'] if q is not s]
def shape_to(w,s,f,one=True):
    g=f(SH(s));c=cut(s['name'],g);i=next(i for i,q in enumerate(w['strokes']) if q is s);w['strokes'][i:i+1]=c[:1] if one else c
def head(w,n,x,down,t):          # an upright keeps its head; its shaft and foot are written anew
    s=at(w,n,x,down-5);g=SH(s).intersection(box(0,0,9e3,down));s.update(cut(n,smooth(unary_union([g,ink(t)]),1.5))[0])
def load(f):return draw.read(f'{A}/{f}.draw'),open(f'{A}/{f}.draw',encoding='utf-8').readline().strip()
def save(W,f,H):
    for w in W:
        for s in w['strokes']:s['word']=w['strokes']
    draw.write(W,f'{B}/{f}.draw',H)
def clear(W,x0,x1,gap=6,least=250):          # small marks stand free of the letters, where the photo's blur ran them together (vowel bars cross uprights on the tile: those stay)
    big=unary_union([SH(s) for w in W for s in w['strokes'] if not draw.small(s['name']) and not draw.ISDOT(s['name'])]);Z=big.buffer(gap)
    for w in W:
        for s in list(w['strokes']):
            if not draw.small(s['name']) or s['name'] in('fatha','kasra'):continue
            g=SH(s);b=g.bounds
            if b[0]<x0 or b[2]>x1 or not g.intersects(Z):continue
            r=smooth(g.difference(Z),2);r=max(getattr(r,'geoms',[r]),key=lambda q:q.area)
            if r.area<max(least,.35*g.area):w['strokes']=[q for q in w['strokes'] if q is not s]
            else:s.update(cut(s['name'],r)[0])

# ---- 58:11
W,H=load('mujadila11');by=lambda w,n=0:[x for x in W if x['word']==w][n]
w=by('يَرْفَعِ');slit=LineString([(6112,614),(6150,602),(6215,583)]).buffer(4)
for n,x,y in(('ع',5990,500),('ر',6400,470)):shape_to(w,at(w,n,x,y),lambda g:g.difference(slit))
shape_to(w,at(w,'ع',5990,500),lambda g:smooth(g.union(box(5945,232,6010,280).intersection(ink('6060,262,56 5970,264,40')))).difference(affinity.scale(Point(6046,264).buffer(1),13,8)))
w=by('آمَنُوا');wipe(w,'م','ن','و');off(w,('drop',5195,470))
write(w,('م','@5338,343,26,27,29 / 5322,368,26 5290,384,32 5250,392,34 5225,396,32'),('ن','5226,348,16 5226,370,28 5212,394,32 5182,390,30'),
 ('و','@5130,344,35,30,31 / 5164,345,32 5180,385,37 5162,430,40 5100,474,40 5035,494,37 4996,497,22'),('drop','5207,436,10 5211,450,19 5207,466,11'))
head(w,'ا',5067,110,'5067,95,43 5067,400,43 5067,590,41 5067,636,26')
w=by('مِنكُمْ');wipe(w,'م','ن','ك','م(2)','alef-small');off(w,('hook',4900,250),('hook',4750,320),('fatha',4860,280))
write(w,('م','@4914,538,23,21,27 / 4898,552,28 4865,573,34 4832,566,32'),('ن','4812,506,14 4818,532,27 4830,562,32 4795,560,34'),
 ('ك','4908,140,14 4955,117,30 4990,80,36 4966,49,36 4880,41,38 4730,62,40 4552,98,40 / 4552,98,40 4568,170,42 4604,280,42 4638,390,42 4654,480,40 4684,544,38 4735,562,38 4795,560,35'),
 ('م(2)','4636,455,28 4608,520,30 4594,585,34 / 4684,596,30 4640,607,35 4590,604,38 4490,625,36 4405,655,30 4369,645,24 4382,603,20 4416,568,10'),
 ('hook','4953,212,12 4925,189,24 4892,206,26 4884,233,16'),('fatha','4800,294,29 4880,284,31 4972,279,28'),('hook','4764,309,28 4735,344,26 4692,372,12'),('alef-small','4972,322,14 4966,380,20 4955,448,12'))
w['strokes'].append(dict(name='dot',parts=[[[4794,454,19]]],opt=set()));shape_to(w,at(w,'v',4570,450),lambda g:smooth(g,8))
w=by('وَالَّذِينَ');wipe(w,'ي','و','و~');write(w,('و','@4760,128,33,31,30 / 4794,136,30 4810,168,35 4794,208,38 4740,245,38 4680,267,36 4612,291,30'));off(w,('drop',4300,600))
for n,x,y in(('ذ',4340,540),('ن',3900,560)):shape_to(w,at(w,n,x,y),lambda g:smooth(g,6))
write(w,('ي','4252,372,34 4215,398,36 4170,398,36 4132,420,34'),('drop','4303,592,10 4308,612,22 4303,632,13'))
w=by('الْعِلْمَ');wipe(w,'ع');off(w,('drop',3765,473),('drop',3767,230))
head(w,'ا',3640,110,'3641,95,40 3641,400,42 3638,560,40 3636,636,32');head(w,'ل',3722,110,'3722,95,41 3720,400,42 3710,500,42 3693,556,38 3664,567,34 3630,556,32')
write(w,('ع','3506,480,18 3555,465,36 3618,458,38 3660,474,33 3652,510,33 3602,540,35 3545,557,36 3492,547,34 3462,550,30 / 3602,540,35 3632,557,32'),('drop','3766,446,12 3768,470,23 3764,494,12'))
head(w,'ل(2)',3470,110,'3471,95,38 3471,300,40 3470,440,40 3458,540,40 3448,592,30')
q=by('أُوتُوا');head(q,'ا',3810,110,'3812,95,42 3811,400,42 3809,600,40 3809,638,28')
for n,x,y in(('م',3300,620),):shape_to(w,at(w,n,x,y),lambda g:smooth(g,4))
shape_to(w,at(w,'v',3725,640),lambda g:smooth(g.difference(SH(at(w,'kasra',3640,630)).buffer(8)),3))
d=by('دَرَجَاتٍ');wipe(d,'د');off(d,('hook',3300,60))
write(d,('د','3442,190,24 3500,211,34 3553,248,38 3548,296,37 3492,328,36 3422,355,30 3388,344,22 3381,316,16 3394,290,9'),('hook','3286,106,24 3340,83,30 3398,59,27 3432,48,14 / 3300,92,20 3304,66,23 3314,42,22'))
w=by('بِمَا');wipe(w,'ب','م');off(w,('dot',2619,545))
write(w,('ب','2578,512,16 2550,530,30 2527,562,34 2520,598,32'),('م','@2571,606,27,22,28 / 2552,618,30 2505,612,34 2440,628,38'));w['strokes'].append(dict(name='dot',parts=[[[2620,542,18]]],opt=set()))
q=by('وَاللَّهُ');head(q,'ا',2664,110,'2664,95,42 2664,300,41 2663,500,40 2663,662,34')
clear(W,2360,6600);save(W,'mujadila11',H)

# ---- its Persian line
W,H=load('mujadila11-fa')
for w in W:w['strokes']=[s for s in w['strokes'] if not(s['name'].endswith('~') and SH(s).area<330)]
w=by('خداوند');wipe(w,'خ','د','و','ن','د(2)')
write(w,('خ','6160,842,11 6182,831,21 6224,827,15 / 6222,828,15 6206,858,29 6168,881,29'),('د','6134,838,13 6147,860,26 6138,882,28 6096,891,11 / 6168,881,28 6138,882,28'),('و','@6044,824,12,11,19 / 6056,828,20 6054,858,25 6026,888,9'),
 ('ن','5990,830,12 5996,854,22 5980,877,24'),('د(2)','5954,840,11 5962,862,23 5950,879,25 5912,889,8 / 5980,877,24 5950,879,25'))
w=by('مقام');wipe(w,'م','ق','ا','ا~','م(2)','dots')
write(w,('م','@5924,806,13,12,19 / 5912,815,22 5890,826,26'),('ق','@5858,834,18,15,17 / 5890,826,24 5872,834,22 / 5850,850,26 5818,862,30 5797,852,24'),('ا','5797,854,24 5794,815,20 5802,778,11'),('م(2)','@5756,769,13,11,20 / 5744,770,32 5711,790,29 5697,830,19 5692,880,14 5690,920,8'))
w['strokes'].append(dict(name='dots',parts=[[[5834,752,16]],[[5866,737,16]]],opt=set()))
w=by('اهل');wipe(w,'ه');write(w,('ه','@5592,737,32,18,21,-16 / 5566,748,26 5536,754,26'))
w=by('ایمان');wipe(w,'ی','م','ا(2)');write(w,('ی','5368,797,12 5346,830,25 5310,857,28'),('م','@5288,867,15,12,20 / 5312,856,27 5300,864,24'),('ا(2)','5288,710,10 5281,770,21 5270,840,21 5270,874,20'))
w=by('دانشمندان');wipe(w,'ا(2)','ن(3)');write(w,('ا(2)','4727,784,13 4723,815,21 4717,848,12'),('ن(3)','4666,782,12 4673,830,27 4652,892,34 4602,928,34 4562,914,26 4549,890,12'))
w=by('عالم');wipe(w,'ع','ا','م~');write(w,('ع','4554,827,9 4530,811,18 4510,826,20 4524,846,20 4542,850,10 / 4524,847,20 4508,868,26 4476,877,26'),('ا','4472,766,12 4474,810,19 4474,876,24'),('م~','4376,836,24 4370,880,19 4362,940,11'))
w=by('را');r=ink('4314,742,20 4312,790,22 4306,822,15');wipe(w,'ا');w['strokes']=cut('ا',r)+w['strokes']
for q,n in((w,'ر'),(by('درو'),'د')):
    for s in list(q['strokes']):
        if s['name']==n:shape_to(q,s,lambda g:smooth(g.difference(r.buffer(7))))
w=by('درو');shape_to(w,next(s for s in w['strokes'] if s['name']=='د'),lambda g:smooth(g.difference(box(4270,780,4330,860)),5))
w=by('جهان');wipe(w,'ج','ه','ا','ن')
write(w,('ج','4096,783,18 4068,777,33 4044,784,22 / 4070,779,33 4048,822,38 3995,866,40 3950,884,38'),('ه','3950,884,38 3900,895,37 3850,899,36'),('ا','3850,899,36 3805,894,33 3776,868,26 3770,830,20 3772,792,12'),('ن','3733,814,12 3724,860,25 3696,914,32 3652,937,30 3618,920,20 3621,893,9'))
w=by('گرداند');wipe(w,'ر','ر~','د','د~','ا','ا~','ن','د(2)')
write(w,('ر','3262,768,28 3272,800,32 3254,850,30 3220,890,27 3194,906,10'),('د','3172,840,12 3181,866,24 3172,888,24 3148,901,9'),('ا','3137,790,16 3129,840,22 3117,887,13'),('ن','3084,838,12 3088,864,22 3072,888,24'),('د(2)','3048,842,13 3057,872,24 3042,891,24 3012,902,9 / 3072,888,24 3042,891,24'))
w=by('خداوند',1);off(w,('hook',2810,785));write(w,('hook','2826,772,15 2802,796,22 2764,826,9'))
save(W,'mujadila11-fa',H)

# ---- 61:8
W,H=load('saff8')
w=by('قَالَ');s=at(w,'ل',6300,600);shape_to(w,s,lambda g:smooth(unary_union([g.difference(box(6000,490,6130,680)),ink('6160,656,38 6128,651,38 6096,628,38 6079,592,33 6073,552,23 6071,518,10')]),2));off(w,('kasra',6100,580));write(w,('kasra','6112,580,24 6160,567,26 6203,553,22'))
w=by('اللَّهُ');off(w,('heh-small',5900,300));write(w,('heh-small','@5912,298,21,15,16,-12 / 5894,312,16 5880,328,13 5868,342,6'))
w=by('تَبَارَكَ');wipe(w,'ر');head(w,'ك',5704,370,'5704,350,38 5700,455,37 5689,510,35 5656,542,34 5600,558,36 5500,571,38 5424,566,34 5392,546,28 5380,512,20 5380,484,10')
write(w,('ر','5727,478,13 5736,505,26 5737,545,32 5712,581,36 5644,611,36 5550,635,33 5486,646,20'))
w=by('نُورَ');wipe(w,'و','ر')
write(w,('و','@3922,453,35,30,31 / 3950,466,34 3961,505,36 3930,566,38 3872,606,38 3812,614,33 3782,604,18 / 3956,476,30 3984,474,32'),('ر','3816,392,32 3831,440,38 3832,488,38 3799,534,38 3750,561,38 3680,588,36 3586,621,18'))
w=by('نُورِهِ');wipe(w,'ر','ه')
write(w,('ر','2641,43,24 2662,73,38 2666,108,38 2641,144,35 2582,175,32 2511,203,28 2452,221,14'),('ه','2487,38,18 2514,68,30 2546,102,30 2540,141,28 2503,152,25 2491,130,23 2511,98,24 2541,68,24 2584,33,14'))
r,h=[SH(next(s for s in w['strokes'] if s['name']==n)) for n in('ر','ه')]
shape_to(w,at(w,'ن',2580,260),lambda g:smooth(g.difference(r.buffer(8))));shape_to(w,at(w,'fatha',2450,140),lambda g:g.difference(unary_union([r,h]).buffer(8)))
clear(W,2400,6600);save(W,'saff8',H)

# ---- its Persian line
W,H=load('saff8-fa')
for w in W:w['strokes']=[s for s in w['strokes'] if not(s['name'].endswith('~') and SH(s).area<330)]
w=by('خدا');wipe(w,'خ','د');write(w,('خ','5312,846,11 5330,836,20 5360,835,13 / 5358,837,14 5342,862,24 5318,884,24'),('د','5282,849,12 5294,870,25 5286,893,26 5252,913,9 / 5318,884,24 5286,893,25'))
w=by('بگفتار');wipe(w,'ب','گ','گ~','ف')
write(w,('ب','5150,846,11 5157,862,24 5136,879,26 5108,872,26'),('گ','5186,741,18 5150,757,26 5119,779,28 5111,806,26 5105,840,26 5094,866,28 / 5192,707,9 5164,714,19 5130,738,11'),('ف','@5064,842,17,14,20 / 5094,866,28 5062,871,28 5030,873,30'))
save(W,'saff8-fa',H)
