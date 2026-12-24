"""Sura 97 round the foot of the east minaret, second drawing (NOTES.md). The words up to «هي» are the shared library's (src/lib/script/drawn/qadr-east.draw, after five photos), each upright brought to the place where it stands on this wall: qadr.draw for the
right half, and from «ألف شهر» to the end the near picture of March 2026 (eitaa 3624-2), unrolled as a shaft (nine uprights fitted, 1.2 pixels at most beside). «سلام», «حتى», the four uprights of «مطلع الفجر» and «صد» with the bowl of its qaf are drawn on that
picture; the lower «مطلع الفجر» after qadr-notes.txt. Behind the white strip and its board nothing is seen: the closing formula goes on there as it stands, seen near, on the west iwan (buruj-ends.py).
  python3 qadr2-draw.py      from the repo's root, -> qadr2.draw"""
import sys,re
import numpy as np
from scipy.interpolate import PchipInterpolator
sys.path.insert(0,'src/lib/script/bake');import draw,take
D='src/scenes/alaeddin-hossein-shrine/letters/';L='src/lib/script/drawn/'
K=[(8328,10305),(8194,10202),(8086,10114),(7872,9918),(7757,9834),(7508,9615),(7281,9402),(7198,9315),(7022,9132),(6934,9043),(6828,8944),(6735,8851),(6649,8768),(6279,8392),(5823,7914),(5724,7796),(5638,7700),(5542,7598),(5465,7510),(5298,7297),(5130,7132),(5040,7030),(4902,6871),
   (4474,6356),(4391,6262),(3967,5693),(3903,5588),(3834,5462),(3706,5362),(2949,4516),(2412,3931),(2340,3856),(2098,3587)]
K=sorted(K);K=[(K[0][0]-900,K[0][1]-900*1.09)]+K+[(K[-1][0]+200,K[-1][1]+200)];F=PchipInterpolator(*zip(*K))
bare=lambda s:re.sub('[\u064b-\u0670\u0640…]','',s)
OUT=[];lib=draw.read(L+'qadr-east.draw')
RIGID=lambda s:draw.ISDOT(s['name']) or s['name'][0].isascii()
def moved(w,f,fy=lambda y:y,b=1,names=None):
    o=dict(ref=w['ref'],word=w['word'],strokes=[])
    for s in w['strokes']:
        if names and s['name'] not in names:continue
        P=[q for p in s['parts'] for q in p];cx=(min(q[0] for q in P)+max(q[0] for q in P))/2;cy=sum(q[1] for q in P)/len(P);t=dict(name=s['name'],opt=set(s['opt']),parts=[])
        for p in s['parts']:t['parts'].append([[(q[0]-cx)+float(f(cx)) if RIGID(s) else float(f(q[0])),q[1]-cy+fy(cy) if RIGID(s) else fy(q[1]),*[c*b for c in q[2:3]],*q[3:]] for q in p])
        o['strokes'].append(t)
    return o
for w in lib:
    b=bare(w['word'])
    if w['ref'].strip() in ('97:5',) and b in ('مطلع','الفجر','حتى','سلام') or not w['ref'] or 'line' in w['word']:continue
    if w['word'] in ('','line') or not w['ref'][0].isdigit():continue
    OUT.append(moved(w,F))
N=take.nib
for w in OUT:                                  # the first lam and mim as the near picture has them: the mim's eye to the right of the lam's foot
    if bare(w['word']) in('الملئكة','الملائكة'):
        for s in w['strokes']:
            if s['name']=='م':s['parts']=[N(q) for q in ([[5492,392],[5512,358],[5548,352],[5574,388],[5560,426],[5520,440],[5488,428],[5492,392]],[[5494,430],[5440,432],[5400,424],[5372,415]])];s['opt']={'fix'}
            if s['name']=='ل(1)':s['parts']=[[[5452,45,33],[5466,150,37],[5478,300,37],[5486,400,35],[5492,428,30]]]
def new(ref,word,rows):
    o=dict(ref=ref,word=word,strokes=[])
    for r in rows:
        name,parts,opt=(r+(('',)))[:3];ps=[]
        for p in parts.split('/'):
            q=[[float(v) for v in t.split(',')] for t in p.split()];ps.append([[*a[:2],25.] for a in q] if name.startswith('dot') else q if len(q[0])>2 else [[*a[:2],(37. if 'up' in opt else None) or 37.] for a in q] if 'up' in opt else N(q))
        o['strokes'].append(dict(name=name,parts=ps,opt=set(opt.replace('up','').split())|{'fix'}))
    OUT.append(o)
new('97:5','سَلَامٌ',[('س','3812,300 3816,345 3800,378 3775,384 3760,352 / 3760,352 3745,388 3722,400 3700,360 / 3700,360 3682,395 3655,410 3618,385'),('ل','3590,45,32 3596,150,36 3604,260,37 3612,350,36 3622,388,30','barb'),('ا','3345,135 3400,190 3470,262 3540,335 3590,392 3618,388'),
 ('م','3700,150 3718,112 3750,118 3766,150 3748,186 3712,188 3698,152 / 3706,186 3670,222 3610,256 3530,272'),('hook','3500,40,14 3503,75,24 3500,120,16','whole'),('fatha','3672,328,10 3740,295,17 3818,250,12','whole'),('hook','3672,50,12 3662,80,22 3668,100,18 / 3700,52,12 3690,80,22 3698,104,18','whole')])
new('97:5','حَتَّى',[('ح','3515,192 3440,172 3345,146 3260,150 / 3515,194 3440,205 3370,255 3300,266 3262,240'),('ت','3262,240 3252,200 3228,190 3205,215 3192,242'),('ى','3192,242 3200,275 3250,300 3285,330 3262,378 3180,420 3105,436 3050,412 3026,350 3030,280 3052,215'),('dot','3162,136'),('dot','3210,132'),
 ('fatha','3182,38,10 3225,70,26 3272,95,18','whole'),('fatha','3375,78,10 3410,62,17 3448,50,12','whole'),('hook','3332,402,8 3350,350,18 3370,322,12 / 3370,322,12 3388,360,20 3420,364,20 3418,334,10','whole')])
s=draw.read(D+'qadr.draw')
low={bare(w['word']):w for w in s if w['ref']=='97:5'}
notes={}
new('97:5','مَطْلَعِ',[('م','3245,718 3275,680 3315,674 3325,705 3298,742 3245,718'),('ط','3245,718 3170,757 3090,765 3012,745 / 3025,715 3090,668 3140,648 3192,662 3186,705 3150,752'),('ط~(stem)','3100,45,33 3108,200,37 3112,400,37 3106,560,36 3096,664,30','barb'),
 ('ل','2966,40,33 2974,200,37 2984,400,37 2985,600,37 2988,690,35 3006,738,32 3040,758,28','barb'),('ع','2738,642 2790,652 2850,672 / 3012,752 2985,748 2925,738 2885,715 2856,676 / 2738,638 2830,618 2930,625 / 2930,632 2870,668 2800,710 2752,780 2738,850 2772,908 2860,930 2950,915 3030,878 3085,832'),
 ('hook','2918,205,10 2928,250,22 2936,310,12','whole'),('sukun','3215,585,14 3190,600,14 3192,625,14 3218,626,14 3222,600,14','whole'),('fatha','2885,428,10 2925,408,17 2975,395,12','whole'),('hook','2920,820,12 2908,846,22 2918,868,14','whole')])
new('97:5','الْفَجْرِ',[('ا','2850,45,33 2858,200,37 2868,400,37 2866,600,37 2858,760,36 2850,890,24','barb'),('ل','2694,45,33 2702,200,37 2712,400,37 2712,600,37 2700,690,35 2655,728,34 2600,725,33 2572,705,28','barb'),('ف','2572,705 2553,655 2576,612 2602,645 2582,704'),('ج','2572,705 2530,724 2470,702 / 2405,632 2470,612 2560,636 / 2560,642 2500,688 2440,733 2395,765'),
 ('ر','2425,742 2395,765 2340,795 2285,852 2230,890 2196,866 2190,806'),('dot','2580,532'),('dot','2635,892'),('hook','2770,110,10 2780,150,22 2784,200,12','whole'),('damma','2792,315,20 2812,322,22 2812,345,20 2800,380,10','whole'),('fatha','2432,545,10 2475,528,17 2520,518,12','whole'),('kasra','2380,952,10 2430,930,17 2490,915,12','whole')])
new('said','صَدَقَ',[('ص','2518,408 2580,338 2650,316 2692,345 2662,398 2590,428 2518,420 / 2518,420 2500,400 2494,382 / 2494,385 2488,418 2455,438'),('د','2455,438 2420,432 2388,392 2345,300 2290,182'),
 ('ق','2592,158 2560,166 2540,140 2556,110 2584,114 2594,150 / 2594,150 2592,205 2550,258 2470,288 2370,300 2270,298 2225,284'),('dot','2520,62'),('dot','2570,60'),('fatha','2310,85,10 2400,62,17 2505,38,12','whole'),('hook','2300,418,10 2330,390,24 2368,352,14','whole')])
for w in draw.read(D+'buruj2.draw')[-8:]:       # the closing words as they stand on the west iwan's left foot, where a near picture shows them (buruj-ends.py): «الله العلي» high, «العظيم» low
    if w['ref']!='said' or bare(w['word']) not in('الله','العلي','العظيم'):continue
    for s in w['strokes']:
        for p in s['parts']:
            for q in p:
                q[0]+=12965
                if len(q)>2 and not draw.ISDOT(s['name']):q[2]*=1.15
        if s['name']=='ي' and bare(w['word'])=='العلي':s['parts'][0]=[q for q in s['parts'][0] if q[0]<1900 or q[1]<480]
    OUT.append(w)
for w in OUT:                                   # a small sign of the library's drawing that falls into the ya's bowl here
    if bare(w['word'])=='هي':w['strokes']=[s for s in w['strokes'] if not(s['name'][0].isascii() and not draw.ISDOT(s['name']) and 3430<sum(q[0] for q in s['parts'][0])/len(s['parts'][0])<3495)]
hi=next(w for w in OUT if bare(w['word'])=='هي');OUT.remove(hi);OUT.insert(next(i for i,w in enumerate(OUT) if bare(w['word'])=='سلام')+1,hi)
for w in OUT:
    if bare(w['word'])=='ربهم':
        for s in w['strokes']:
            if s['name']=='shadda':
                for p in s['parts']:
                    for q in p:q[0]-=30
draw.write(OUT,D+'qadr2.draw','# The basmala, sura 97 and the closing formula round the foot of the east minaret, Shiraz, late 1980s; how each part was drawn: qadr2-draw.py, NOTES.md. Units: thousandths of the height between its lines, from right to left')
