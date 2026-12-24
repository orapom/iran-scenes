"""Two of the round shields on the Fatimiyya tent, drawn after dh-tent-1 (1280 px, a shield of 196 and 147 px): each laid flat (ellipse to circle, .work/shflat.py makes the 1400 px pictures), its cream ink found by the red
channel, every piece followed round its edge and smoothed. Pieces that cross are parted by the fields below, so that each bears the names of its letters (shields.draw; check-texts.mjs spells them).
Run from the repo's root; needs numpy, opencv, scipy, shapely. Units: the flat picture's pixels; the shield's whole radius is 875 of them, its middle 700, 700."""
import cv2,json,numpy as np
from scipy.ndimage import gaussian_filter1d
from shapely.geometry import Polygon,LineString
from shapely.ops import unary_union
from shapely.validation import make_valid
D='src/scenes/alaeddin-hossein-shrine/letters/'
# word: (its pieces: letters, field that holds them, thin joints the photo has lost), signs by a point in them
S={'amir':dict(t=.5,r=626,words=[
 ('يا',[('يا',[(670,350),(670,180),(900,180),(945,440),(1000,430),(1080,600),(1090,830),(930,830),(925,480),(880,330),(800,260),(740,270)],[])],[('dots',1110,690)]),
 ('على',[('ع',[(893,815),(1170,800),(1170,1000),(1000,1060),(885,1010),(890,960)],[]),('لى',[(765,350),(830,350),(870,900),(910,1000),(890,1100),(700,1215),(560,1220),(455,1110),(480,1060),(520,1110),(600,1150),(830,1080),(830,1040),(700,1040),(700,980),(800,900)],[])],[]),
 ('بن',[('بن',[(590,780),(745,780),(745,870),(680,910),(655,1010),(520,1110),(380,1145),(270,1100),(225,980),(250,970),(300,1065),(480,1060),(620,980),(625,910),(590,870)],[])],[('dot',685,1085),('dot',345,925)]),
 ('ابى',[('ا',[(595,140),(620,140),(680,250),(700,480),(715,700),(702,810),(685,810),(640,400)],[]),('بى',[(495,160),(570,200),(590,300),(480,410),(430,465),(560,475),(1130,465),(1130,515),(560,540),(400,530),(395,430),(540,330)],[])],[('dot',720,405)]),
 ('طالب',[('طا',[(120,300),(400,300),(560,560),(560,700),(300,770),(150,740),(120,430)],[]),('لب',[(540,370),(605,460),(600,520),(620,780),(540,850),(250,870),(80,840),(80,710),(110,700),(180,810),(400,790),(500,740),(530,790),(570,790),(560,520)],[])],[('dot',495,905)])]),
 'zahra':dict(t=.5,r=652,words=[
 ('يا',[('يا',[(750,200),(960,200),(1000,380),(1025,640),(1080,650),(1130,700),(1110,810),(1010,810),(985,560),(965,390),(940,330),(750,330)],[((948,312),(966,350),(978,392)),((993,515),(1000,550))])],[('dots',1150,845)]),
 ('فاطمة',[('فا',[(805,330),(850,330),(895,880),(1000,900),(1145,900),(1145,1130),(890,1130),(880,1040),(872,700)],[]),('طمة',[(655,130),(725,130),(770,900),(880,875),(980,900),(980,1010),(900,1035),(725,1080),(780,1200),(640,1180),(560,1060),(470,1200),(360,1115),(480,990),(600,990),(690,1090),(720,1000),(740,940)],[])],[('dot',990,850),('dots',420,985)]),
 ('الزهراء',[('ا',[(555,130),(640,130),(670,820),(640,900),(500,950),(500,920),(620,850)],[((656,805),(651,838))]),('لز',[(455,150),(520,150),(545,480),(570,620),(575,780),(560,810),(330,935),(200,1010),(140,950),(250,950),(400,835),(530,785),(530,620),(500,480)],[((556,768),(552,795))]),('هر',[(395,440),(480,440),(600,520),(600,620),(440,640),(275,720),(150,830),(60,750),(250,680),(395,600)],[]),('ا',[(205,280),(265,280),(295,660),(320,1090),(290,1090),(250,700)],[])],[('dot',360,770),('ء',-1,-1)])])}
def edges(m):
    P=[]
    cs,hr=cv2.findContours(m.astype(np.uint8),cv2.RETR_CCOMP,cv2.CHAIN_APPROX_NONE)
    if hr is None:return None
    out=[];holes=[]
    for q,h in zip(cs,hr[0]):
        q=q[:,0].astype(float)
        if len(q)<12:continue
        s=gaussian_filter1d(q,5,axis=0,mode='wrap');d=np.hypot(*(s-q).T);w=gaussian_filter1d(np.clip((d-2.6)/2.5,0,1),3,mode='wrap')[:,None];s=s*(1-w)+gaussian_filter1d(q,1.8,axis=0,mode='wrap')*w
        g=make_valid(Polygon(s).buffer(.5)).simplify(.7);(holes if h[3]>=0 else out).append(g)
    return unary_union(out).difference(unary_union(holes)) if holes else unary_union(out)
def rings(g):
    return [[np.array(r.coords)[:-1] for r in (p.exterior,*p.interiors)] for p in getattr(g,'geoms',[g]) if p.geom_type=='Polygon' and p.area>40]
F,LINES,txt=[],{},['# two shields of the Fatimiyya tent, after dh-tent-1 (shields-draw.py): the edge of every piece, x,y in units of the shield (middle 700,700, radius 875); after a / the next ring']
for n,o in S.items():
    r=cv2.GaussianBlur(cv2.imread(f'.work/sh/{n}.png')[...,2].astype(np.float32),(0,0),2.0);I=((r-70)/120).clip(0,1);y,x=np.mgrid[:1400,:1400];I[np.hypot(x-700,y-700)>o['r']]=0
    k,L,st,_=cv2.connectedComponentsWithStats((I>o['t']).astype(np.uint8),connectivity=4);C={i:edges(L==i) for i in range(1,k) if st[i,4]>=(150)};C={i:g for i,g in C.items() if g is not None and not g.is_empty};used=set();big=[i for i in C if st[i,4]>5000 or C[i].length>300];ink=[];say=[]
    txt.append(f'# shield {n}')
    for w,parts,signs in o['words']:
        txt.append('= said '+w);say.append(w)
        for name,field,joins in parts:
            f=Polygon(field).buffer(6);g=[]
            for i in C:
                q=C[i].intersection(f)
                if q.area>.55*C[i].area or (st[i,4]>12000 and q.area>900):g+=[p for p in getattr(q,'geoms',[q]) if p.geom_type=='Polygon' and p.area>500 or q.area>.55*C[i].area];used.add(i)
            g=unary_union([p for p in g if p.geom_type=='Polygon']+[LineString(j).buffer(6.5) for j in joins]).buffer(.01);ink.append(g);txt.append(name+' | '+' / '.join(' '.join(f'{a:.0f},{b:.0f}' for a,b in q) for P in rings(g) for q in P)+' | area')
        for name,X,Y in signs:
            if X<0:      # the small hamza by the last alif, a few pixels on the photo: its two strokes
                h=unary_union([LineString(q).buffer(6.5) for q in ([(96,541),(76,545),(66,560),(74,574),(94,574)],[(52,600),(72,590),(100,578)])]);ink.append(h);[used.add(i) for i in C if C[i].distance(h)<12];txt.append(name+' | '+' '.join(f'{a:.0f},{b:.0f}' for a,b in rings(h)[0][0])+' | area');continue
            i=min(C,key=lambda i:C[i].distance(Polygon([(X-3,Y),(X,Y+3),(X+3,Y)])));used.add(i);ink.append(C[i]);txt.append(name+' | '+' '.join(f'{a:.0f},{b:.0f}' for a,b in rings(C[i])[0][0])+' | area')
    rest=[C[i] for i in C if i not in used and np.hypot(C[i].centroid.x-700,C[i].centroid.y-700)<598];left=unary_union([C[i] for i in used]).difference(unary_union(ink).buffer(3)) if used else None
    print(n,'pieces left out of the fields:',[(round(p.centroid.x),round(p.centroid.y),round(p.area)) for p in getattr(left,'geoms',[left]) if p.area>60],'small signs',len(rest))
    ink.append(unary_union(list(getattr(left,'geoms',[left]))));
    if len(rest):txt+=['= said …']+['fill | '+' '.join(f'{a:.0f},{b:.0f}' for a,b in rings(g)[0][0])+' | area' for g in rest if rings(g)]
    im=np.zeros((1400,1400),np.uint8)
    for key,G in ((n,unary_union(ink).buffer(3).buffer(-3)),(n+'-fill',unary_union(rest))):
        F.append('/'.join(' '.join(f'{a:.0f} {1400-b:.0f}' for a,b in r) for P in rings(G) for r in P));LINES.setdefault(n,dict(t=' '.join(say),w=1400,h=1400,k=[1e6,1e6],g=[],o=[]))['g' if key==n else 'o']+=[len(F)-1,0,0]
        for P in rings(G):
            for j,r in enumerate(P):cv2.fillPoly(im,[np.round(r*8).astype(np.int32)],0 if j else 255,cv2.LINE_AA,3)
    cv2.imwrite(f'.work/sh/{n}-ours.png',im)
open(D+'shields.draw','w',encoding='utf-8').write('\n'.join(txt)+'\n')
open(D+'shields.js','w',encoding='utf-8').write('// made by letters/shields-draw.py: two shields of the tent, drawn after the original; do not edit\nexport const FORMS = '+json.dumps(F).replace('", "','",\n"')+';\nexport const LINES = '+json.dumps(LINES,ensure_ascii=False)+';\n')
