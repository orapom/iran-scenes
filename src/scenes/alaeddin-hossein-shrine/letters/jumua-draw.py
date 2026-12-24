"""62:10, 62:11 and the closing words on the halls' south face, west wing, drawn after two photos laid flat over each other. jumua-notes.txt says which letter runs where; our pen is laid along the lines (draw.py) and takes its place and
breadth from the ink, 16 thousandths of the field's height at most. Small marks are set by name at x,y,size: sh shadda, dm damma, hz hamza, drop, v; `slant`: x,y x,y a vowel's stroke; `edge | x,y`: a mark whose kind is not sure, followed round its edge.
  python3 jumua-draw.py <work dir with jumua.npy (never committed)>      from the repo's root, -> jumua.draw"""
import sys,cv2,importlib.util,numpy as np
D='src/scenes/alaeddin-hossein-shrine/letters/';sys.path.insert(0,'src/lib/script/bake');import draw
A=sys.argv;W=A[1];sys.argv=A[:2]
q=importlib.util.spec_from_file_location('south',D+'south-draw.py');south=importlib.util.module_from_spec(q);q.loader.exec_module(south)          # the marks' shapes and the common outline
from scipy.ndimage import gaussian_filter1d
R_=11140          # the first word's right edge
I=np.load(f'{W}/jumua.npy').astype(np.float32)[60:1060,:R_];o=[]
for l in open(D+'jumua-notes.txt',encoding='utf-8'):
    p=[v.strip() for v in l.split('|')]
    if l[0]=='#' or len(p)<2:o.append(l.rstrip());continue
    n,q=p[0],p[1].split()
    if n=='edge':
        x,y=map(float,q[0].split(','));r=int(float(p[2])) if len(p)>2 else 60;x0,y0=max(0,int(x)-r),max(0,int(y)-r);C=cv2.GaussianBlur(I[y0:int(y)+r,x0:int(x)+r],(0,0),2);k=C[int(y)-y0,int(x)-x0];m=(C>max(.3,k*.6)).astype(np.uint8);_,Z=cv2.connectedComponents(m,connectivity=4);c=Z[int(y)-y0,int(x)-x0]
        if not c:print('no mark at',x,y);continue
        c,_=cv2.findContours((Z==c).astype(np.uint8),cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE);c=max(c,key=len)[:,0].astype(float);c=gaussian_filter1d(c,5,axis=0,mode='wrap')[::7]+[x0,y0];o.append('fill | '+' '.join(f'{a:.1f},{b:.1f}' for a,b in c)+' | cut');continue
    if n=='v':x,y,k=map(float,(q[0].split(',')+['1'])[:3]);o.append('v | '+' '.join(f'{x+a*k:.1f},{y+b*k:.1f}'+(',1' if c else '') for a,b,*c in south.HEART)+' | cut');continue
    if n in south.MARK:
        x,y,*k=map(float,q[0].split(','));k=k[0] if k else 1;N,P=south.MARK[n];o.append(f'{N} | '+' / '.join(' '.join(f'{x+a*k:.1f},{y+b*k:.1f},{w*k**.6:.1f}' for a,b,w in s) for s in P)+' | whole');continue
    if n=='slant':          # its breadth from the ink
        (x0,y0),(x1,y1)=[tuple(map(float,v.split(','))) for v in q];u=np.linspace(.12,.88,9);h=np.arange(-26,27);e=np.array([y1-y0,x0-x1])/np.hypot(x1-x0,y1-y0);T=[]
        for k in u:X=np.clip((x0+(x1-x0)*k+e[0]*h).astype(int),0,R_-1);Y=np.clip((y0+(y1-y0)*k+e[1]*h).astype(int),0,999);T.append(int((I[Y,X]>.42).sum()))
        b=float(np.clip(np.median(T),15,26));o.append(f'fatha | {x1:.0f},{y1:.0f},{b:.1f} {(x0+x1)/2:.0f},{(y0+y1)/2+2:.0f},{b:.1f} {x0:.0f},{y0:.0f},{b*.8:.1f} | fix');continue
    t=set(p[2].split()) if len(p)>2 else set()
    if 'own' in t:t=(t-{'own'})|{'fix'}
    o.append(' | '.join([n,p[1]]+([' '.join(sorted(t))] if t else [])))
open(f'{W}/jumua.raw','w',encoding='utf-8').write('\n'.join(o)+'\n')
S=draw.read(f'{W}/jumua.raw');HEAD={id(s):[q[:2] for q in s['parts'][0][:4]] for w in S for s in w['strokes'] if 'fix' not in s['opt'] and sum(len(q)>2 for q in s['parts'][0])>=4};draw.LEVEL=.5;draw.fit(S,I)
for w in S:
    for s in w['strokes']:
        if s['opt']&{'fix','cut','whole'}:s['opt']-={'fix'};continue
        if draw.ISDOT(s['name']):s['parts']=[[[q[0],q[1],25] for q in p] for p in s['parts']];continue
        lo,hi=(12,24) if draw.small(s['name']) else (22,40)
        for p in s['parts']:
            for q in p:
                if len(q)>2:q[2]=float(np.clip(q[2],lo,hi))
for w in S:                 # nothing runs over the field's two lines
    for s in w['strokes']:
        if draw.small(s['name']) or draw.ISDOT(s['name']) or s['name']=='fill':
            b=draw.shape({**s,'word':[]}).bounds;d=min(0,996-b[3])+max(0,4-b[1])
            for p in s['parts']:
                for q in p:q[1]+=d
        else:
            for p in s['parts']:
                for q in p:h=.5*(q[2] if len(q)>2 else 30);q[1]=float(np.clip(q[1],6,994-h if abs(p[-1][0]-p[0][0])>40 else 990))
for w in S:                 # the heads of f, q and w are nearly full on the tile: only a trace of an eye
    for s in w['strokes']:
        if s['name'][0] in 'وفق' and id(s) in HEAD:
            P=HEAD[id(s)];c=np.mean(P,0);s['parts'].append([[*P[0],30.],[float(c[0]),float(c[1]),34.],[*P[2],30.]])
F=[[s for s in w['strokes'] if s['name']=='fill'] for w in S]
for w in S:w['strokes']=[s for s in w['strokes'] if s['name']!='fill']
S=south.clean(S)
for w,q in zip(S,F):w['strokes']+=q
from shapely.ops import unary_union;from shapely.geometry import Polygon
B=unary_union([draw.shape({**s,'word':[]}) for w in S for s in w['strokes'] if s['name']!='fill' and not draw.small(s['name'])]).buffer(8)          # a blurred mark runs into its neighbour on the photo: it is drawn clear of the letters
for w in S:
    t=[]
    for s in w['strokes']:
        if s['name']=='fill':
            g=Polygon([q[:2] for q in s['parts'][0]]).buffer(0).difference(B).buffer(-3).buffer(3);g=max(getattr(g,'geoms',[g]),key=lambda v:v.area)
            if g.area<260:print('mark too small, left out',[round(v) for v in g.bounds]);continue
            s['parts']=[[[round(x,1),round(y,1)] for x,y in g.simplify(.4).exterior.coords[:-1]]]
        t.append(s)
    w['strokes']=t
draw.write(S,D+'jumua.draw','# 62:10, 62:11 and the closing words, long band of the halls\' south face, west wing, Shiraz; drawn after two photos laid flat over each other (jumua-notes.txt, jumua-draw.py). Units: thousandths of the navy field\'s height')
V=draw.raster(S,0,R_);np.save(f'{W}/jumua-ours.npy',V);draw.check(S,I,0,R_,f'{W}/jumua-check.png')
