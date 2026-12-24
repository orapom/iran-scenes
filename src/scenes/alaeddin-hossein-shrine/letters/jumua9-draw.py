"""62:9 from «إذا» to «تعلمون» on the halls' south face, west wing: the piece right of jumua.draw, in the same frame, by the same rules (jumua-draw.py). jumua9-notes.txt says which letter runs where. Small marks that no letter
claims are followed round their edge where the photo is sharp (left of 12950). What lies right of 15100 is drawn 0.9 as broad (SQ), so that the whole band fits the scene's field (16160 units; measured 16280).
  python3 jumua9-draw.py <work dir with jumua.npy, fuse.npy (never committed)>      from the repo's root, -> jumua9.draw"""
import sys,cv2,importlib.util,numpy as np
D='src/scenes/alaeddin-hossein-shrine/letters/';sys.path.insert(0,'src/lib/script/bake');import draw
from shapely.ops import unary_union;from shapely.geometry import Polygon;from scipy.ndimage import gaussian_filter1d
W=sys.argv[1];q=importlib.util.spec_from_file_location('south',D+'south-draw.py');sys.argv=sys.argv[:2];south=importlib.util.module_from_spec(q);q.loader.exec_module(south)
X0,X1,SOFT,SQ=10600,16400,12950,(15100,.9)
A=np.load(f'{W}/jumua.npy').astype(np.float32)[60:1060,X0:];F=np.load(f'{W}/fuse.npy').astype(np.float32);F=cv2.resize(F,None,fx=4,fy=4,interpolation=cv2.INTER_CUBIC)[120:1120,X0-8800:X1-8800]
I=F.copy();k=np.clip((np.arange(X1-X0)+X0-SOFT)/30+.5,0,1)[None];n=A.shape[1];I[:,:n]=A*(1-k[:,:n])+F[:,:n]*k[:,:n]
o=[]
for l in open(D+'jumua9-notes.txt',encoding='utf-8'):
    p=[v.strip() for v in l.split('|')]
    if l[0]=='#' or len(p)<2:o.append(l.rstrip());continue
    if p[0] in south.MARK:
        x,y,*s=map(float,p[1].split(','));s=s[0] if s else 1;N,P=south.MARK[p[0]];o.append(f'{N} | '+' / '.join(' '.join(f'{x+a*s:.1f},{y+b*s:.1f},{w*s**.6:.1f}' for a,b,w in t) for t in P)+' | fix');continue
    if p[0]=='v':x,y,s=map(float,(p[1].split(',')+['1'])[:3]);o.append('v | '+' '.join(f'{x+a*s:.1f},{y+b*s:.1f}'+(',1' if c else '') for a,b,*c in south.HEART)+' | cut');continue
    if p[0]=='slant':(x0,y0),(x1,y1)=[tuple(map(float,v.split(','))) for v in p[1].split()];o.append(f'fatha | {x1:.0f},{y1:.0f},22 {(x0+x1)/2:.0f},{(y0+y1)/2+2:.0f},22 {x0:.0f},{y0:.0f},18 | fix');continue
    t=set(p[2].split()) if len(p)>2 else set()
    if t&{'own','guess'}:t=(t-{'own','guess'})|{'fix'}
    if p[0].startswith('dot') or p[0]=='dagger':t|={'fix'}
    o.append(' | '.join([p[0],p[1]]+([' '.join(sorted(t))] if t else [])))
open(f'{W}/raw','w',encoding='utf-8').write('\n'.join(o)+'\n')
S=draw.read(f'{W}/raw');HEAD={id(s):[q[:2] for q in s['parts'][0][:4]] for w in S for s in w['strokes'] if s['name'][0] in 'وف' and sum(len(q)>2 for q in s['parts'][0])>=4};draw.LEVEL=.5;draw.fit(S,I,X0)
for w in S:
    for s in w['strokes']:
        s['opt']-={'fix'}
        if draw.ISDOT(s['name']):s['parts']=[[[q[0],q[1],25] for q in p] for p in s['parts']];continue
        if draw.small(s['name']):continue
        for p in s['parts']:
            own=all(len(q)>2 for q in p)
            for q in p:
                if len(q)>2:q[2]=float(np.clip(q[2],14 if own else 29 if q[0]>SOFT else 24,58 if own else 40))
                h=.5*(q[2] if len(q)>2 else 30);q[1]=float(np.clip(q[1],6,994-h if abs(p[-1][0]-p[0][0])>40 else 990))
            if len(p)>4 and np.mean([q[0] for q in p])>SOFT:          # a soft photo makes the line tremble: a calmer one, never far from it
                Q=draw.curve([[*q[:2],q[2] if len(q)>2 else 30.] for q in p],4.);g=gaussian_filter1d(Q,9,axis=0,mode='nearest') if Q.shape[1]>2 else Q
                if Q.shape[1]>2:g[0],g[-1]=Q[0],Q[-1];p[:]=draw.thin(g,1.2).tolist()
for w in S:                 # the heads of f and w are nearly full on the tile
    for s in w['strokes']:
        if id(s) in HEAD:P=HEAD[id(s)];c=np.mean(P,0);s['parts'].append([[*P[0],30.],[float(c[0]),float(c[1]),34.],[*P[2],30.]])
S=south.clean(S)
OLD=draw.read(D+'jumua.draw');old=unary_union([draw.shape({**s,'word':[]}) for w in OLD for s in w['strokes'] if min(q[0] for p in s['parts'] for q in p)>10200])
B=unary_union([old]+[draw.shape({**s,'word':[]}) for w in S for s in w['strokes']])
R=(draw.raster([dict(ref='',word='',strokes=[dict(name='x',parts=[[list(c) for c in g.exterior.coords[:-1]]]+[[list(c) for c in r.coords[:-1]] for r in g.interiors],opt={'cut'})]) for g in getattr(B.buffer(12),'geoms',[B.buffer(12)])],X0,SOFT)>.5)
M=cv2.GaussianBlur(I[:,:SOFT-X0],(0,0),2);m=((M>.45)&~R).astype(np.uint8);m[:6]=0;m[990:]=0;N,Z,T,C=cv2.connectedComponentsWithStats(m,connectivity=4);E=dict(ref='said',word='…',strokes=[])
for i in range(1,N):
    if T[i,4]<420 or min(T[i,2],T[i,3])<14:continue
    c,_=cv2.findContours((Z==i).astype(np.uint8),cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE);c=max(c,key=len)[:,0].astype(float);c=gaussian_filter1d(c,5,axis=0,mode='wrap')[::7]+[X0,0];g=Polygon(c).buffer(0).buffer(-6).buffer(6)
    for v in getattr(g,'geoms',[g]):
        if v.area>420:E['strokes'].append(dict(name='fill',parts=[[[round(x,1),round(y,1)] for x,y in v.simplify(.4).exterior.coords[:-1]]],opt={'cut'}))
S.append(E)
for w in S:
    for s in w['strokes']:
        for p in s['parts']:
            for q in p:q[0]=round(q[0] if q[0]<SQ[0] else SQ[0]+(q[0]-SQ[0])*SQ[1],1)
draw.write(S,D+'jumua9.draw','# 62:9 from «إذا» to «تعلمون», long band of the halls\' south face, west wing, Shiraz: the piece right of jumua.draw in the same frame; drawn after photos (jumua9-notes.txt, jumua9-draw.py). Units: thousandths of the navy field\'s height')
print(len(E['strokes']),'marks')
