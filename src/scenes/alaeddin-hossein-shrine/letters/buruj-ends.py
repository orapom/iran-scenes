"""The two ends of sura 85 round the side iwans (buruj.draw holds the middle, after two films). Left end: «الله العلي» on the upper storey, its last ya drawn back as the white line between the storeys, and «العظيم» on the lower one, stroke by stroke after the picture of the
west iwan's left foot (eitaa 2381-5, laid flat on the uprights both share); the east film shows the same beginning («العـ» low, its eye filled dark red). Right end: the basmala; the film shows only the long low tail before «والسماء»: its letters are those of the east
minaret's lower band (src/lib/script/drawn/qadr-east.draw), the nearest band on two storeys, drawn together where the field narrows to its lobe.
  python3 buruj-ends.py      from the repo's root, -> buruj2.draw (the whole band, both iwans)"""
import sys,re
import numpy as np
from scipy.interpolate import PchipInterpolator
sys.path.insert(0,'src/lib/script/bake');import draw,take
D='src/scenes/alaeddin-hossein-shrine/letters/';L='src/lib/script/drawn/';bare=lambda s:re.sub('[\u064b-\u0670\u0640…]','',s)
W=draw.read(D+'buruj.draw');N=[]
low=PchipInterpolator([7370,7591,8060,8438],[10455,10760,11110,11400]);top=PchipInterpolator([7370,7591,8060,8438],[10672,10745,11110,11400]);sq=PchipInterpolator([10400,10900,11150,11400],[1,1,.8,.68])
for w in draw.read(L+'qadr-east.draw'):
    if w['ref']!='1:1':continue
    o=dict(ref='1:1',word=w['word'],strokes=[])
    for s in w['strokes']:
        P=[q for p in s['parts'] for q in p];c=sum(q[0] for q in P)/len(P);dot=draw.ISDOT(s['name']);fx=low if sum(q[1] for q in P)/len(P)>870 else top      # only the low tail runs on under «و»
        X=lambda x:float(fx(c))+(x-c) if dot else float(fx(x))
        if s['name']=='shadda' and 'ح' in bare(w['word']):continue
        if not dot and max(q[1] for q in P)-min(q[1] for q in P)<130 and s['name'][0].isascii() and s['name'] not in('fatha','kasra','shadda'):continue      # the smallest filling signs have no room here
        o['strokes'].append(dict(name=s['name'],opt=set(s['opt'])|{'fix'},parts=[[[X(q[0]),500+(q[1]-500)*float(sq(X(q[0]))),*([q[2]*(.62 if s['name'][0]=='م' and 'ن' in bare(w['word']) else .8)] if len(q)>2 else []),*q[3:]] for q in p] for p in s['parts']]))
    N.append(o)
def new(word,rows):
    o=dict(ref='said',word=word,strokes=[])
    for r in rows:
        name,parts=r[0],r[1];t=set(r[2].split()) if len(r)>2 else set();ps=[]
        for p in parts.split('/'):
            q=[[float(v) for v in k.split(',')] for k in p.split()];ps.append([[*a[:2],20.] for a in q] if name.startswith('dot') else q if len(q[0])>2 else [[*a,25.] for a in q] if 'head' in t else take.nib(q,27,10))
        o['strokes'].append(dict(name=name,parts=ps,opt=t|{'fix'}))
    N.append(o)
new('اللَّهُ',[('ا','-10702,30 -10700,250 -10696,500 -10690,676','head'),('ل(1)','-10738,318 -10752,370 -10764,420 -10786,452 -10806,440 -10816,410'),('ل(2)','-10808,300 -10812,360 -10818,415 -10838,450 -10862,440 -10872,405'),('ه','-10872,405 -10868,350 -10884,318 / -10884,318 -10912,350 -10932,395 -10928,436 -10904,440 -10880,415 -10872,405'),('shadda','-10822,232,9 -10818,256,12 -10834,258,11 / -10834,258,11 -10838,240,10 -10842,260,12 -10858,258,11 -10862,234,9','whole')])
new('الْعَلِيِّ',[('ا','-10966,112 -10962,300 -10956,470 -10950,560','head'),('ل(1)','-11068,146 -11064,250 -11062,340 -11068,390 -11088,414','head'),('ع','-11088,414 -11118,404 -11146,372 -11182,344 -11196,336 / -11190,344 -11140,336 -11096,334 / -11096,336 -11118,366 -11150,396 -11200,410 -11238,408'),
 ('ل(2)','-11258,150 -11252,260 -11246,340 -11244,390 -11238,408','head'),('ي','-11240,404 -11290,424 -11340,446 -11366,470 -11368,490 -11350,500 -11300,502 -11100,501 -10900,500 -10798,500'),('kasra','-11130,452,8 -11180,462,12 -11230,470,9','whole')])
new('الْعَظِيمِ',[('ا','-10790,74 -10788,300 -10784,600 -10780,760 -10778,892','head'),('ل','-10854,86 -10850,300 -10846,560 -10846,700 -10856,765 -10884,800','head'),('ع','-10884,800 -10912,790 -10936,760 -10958,728 -10964,716 / -10960,720 -10920,716 -10884,722 / -10884,724 -10906,760 -10950,792 -11010,808 -11050,802 -11080,776 -11092,738'),
 ('ظ','-11092,738 -11084,690 -11040,664 -10990,662 -10940,650 -10910,618 -10920,588 -10950,586 -10984,612 -11012,652'),('ظ~(stem)','-11012,136 -11008,300 -11004,500 -11004,640','head'),('ي','-11040,664 -11056,628 -11062,596 / -11062,600 -11080,650 -11088,676'),
 ('م','-11104,692 -11082,676 -11050,680 -11036,702 -11048,728 -11080,732 -11102,716 -11104,692'),('م~(tail)','-11102,708 -11140,718 -11190,742 -11240,776 -11272,784 -11288,768 -11276,728 -11250,692'),('dot','-10898,546'),('dot','-11134,770'),('dot','-11172,792')])
for w in N[-3:]:                               # a hand further on: in the drawing the stem of «محفوظ» stands that much to the left of the picture's
    for s in w['strokes']:
        for p in s['parts']:
            for q in p:q[0]-=58
draw.write(W+N,D+'buruj2.draw','# buruj2: basmala, sura 85 and the closing formula round the opening of the side iwans; buruj.draw with its two ends (buruj-ends.py). Units: thousandths of the navy field\'s height; x from the arch\'s tip')
t=open(D+'buruj2.draw',encoding='utf-8').read().rstrip()+'\n= said …\nline | 11330,502,24 11000,502,24 10715,502,24\n= said red\nfill | -10962,728 -11000,728 -10984,752 -10970,744 | area pen=red\n'
open(D+'buruj2.draw','w',encoding='utf-8').write(t)
