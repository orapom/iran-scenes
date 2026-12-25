"""The long band under the eave of the west face, Shiraz: the basmala and 62:1 to 62:9 «آمنوا», drawn after one flat picture (west-face-flat-rep05, field 33 pixels high), on the right averaged with a night photo (os1183).
jumua-west-notes.txt says which letter runs where, in the flat picture's own units; our pen is laid along the lines and moves to the middle of the ink, 16 units at most. The picture was taken from below and is flattened: its
field is 26450 units long; with the hidden end at the corner it is laid 0.923 as broad, 24986 units = 17.8 m at 0.7124 m, the measure of the sister band.
  python3 jumua-west-draw.py <work dir with west.npy (never committed)> [out.draw]     from the repo's root"""
import sys,cv2,importlib.util,re,numpy as np
D='src/scenes/alaeddin-hossein-shrine/letters/';sys.path.insert(0,'src/lib/script/bake');import draw
from scipy.ndimage import gaussian_filter1d
W=sys.argv[1];OUT=sys.argv[2] if len(sys.argv)>2 else D+'jumua-west.draw';NOTES=sys.argv[3] if len(sys.argv)>3 else D+'jumua-west-notes.txt'
q=importlib.util.spec_from_file_location('south',D+'south-draw.py');sys.argv=sys.argv[:2];south=importlib.util.module_from_spec(q);q.loader.exec_module(south)
OFF,K=620,.923
I=np.load(f'{W}/west.npy').astype(np.float32);I=cv2.resize(I,None,fx=4,fy=4,interpolation=cv2.INTER_CUBIC)[100:1100];I=np.pad(I,((0,0),(OFF,0)))
o=[]
for l in open(NOTES,encoding='utf-8'):
    p=[v.strip() for v in l.split('|')]
    if l[0]=='#' or len(p)<2:o.append(l.rstrip());continue
    if p[0] in south.MARK:
        x,y,*s=map(float,p[1].split(','));s=s[0] if s else 1;N,P=south.MARK[p[0]];o.append(f'{N} | '+' / '.join(' '.join(f'{x+a*s/K:.1f},{y+b*s:.1f},{w*s**.6:.1f}' for a,b,w in t) for t in P)+' | fix');continue
    if p[0]=='v':x,y,s=map(float,(p[1].split(',')+['1'])[:3]);o.append('v | '+' '.join(f'{x+a*s/K:.1f},{y+b*s:.1f}'+(',1' if c else '') for a,b,*c in south.HEART)+' | cut');continue
    if p[0]=='slant':(x0,y0),(x1,y1)=[tuple(map(float,v.split(','))) for v in p[1].split()];o.append(f'fatha | {x1:.0f},{y1:.0f},21 {(x0+x1)/2:.0f},{(y0+y1)/2+2:.0f},21 {x0:.0f},{y0:.0f},17 | fix');continue
    t=set(p[2].split()) if len(p)>2 else set()
    if 'own' in t:t=(t-{'own'})|{'fix'}
    if p[0].startswith(('dot','hamza')):t|={'fix'}
    o.append(' | '.join([p[0],p[1]]+([' '.join(sorted(t))] if t else [])))
open(f'{W}/raw','w',encoding='utf-8').write('\n'.join(o)+'\n')
S=draw.read(f'{W}/raw');draw.LEVEL=.5;HEAD={}
for w in S:
    for s in w['strokes']:
        for p in s['parts']:
            for q in p:q[0]+=OFF
        if s['name'][0] in 'وفق' and sum(len(q)>2 for q in s['parts'][0])>=4:HEAD[id(s)]=s
draw.fit(S,I)
for w in S:
    for s in w['strokes']:
        fix='fix' in s['opt'];s['opt']-={'fix'}
        if draw.ISDOT(s['name']):s['parts']=[[[q[0]*K,q[1],24] for q in p] for p in s['parts']];continue
        for p in s['parts']:
            own=all(len(q)>2 for q in p)
            for q in p:
                if len(q)>2 and not draw.small(s['name']):q[2]=float(np.clip(q[2],14 if own else 25,58 if own else 35))
                if not draw.small(s['name']):q[1]=float(np.clip(q[1],6,986))
            if len(p)>4 and not draw.small(s['name']) and 'cut' not in s['opt']:       # a soft photo makes the line tremble: a calmer one, never far from it
                Q=draw.curve([[*q[:2],q[2] if len(q)>2 else 29.] for q in p],4.);g=gaussian_filter1d(Q,6,axis=0,mode='nearest');g[0],g[-1]=Q[0],Q[-1];p[:]=draw.thin(g,1.2).tolist()
            for q in p:q[0]*=K
for w in S:
    for s in w['strokes']:
        if id(s) in HEAD:
            P=np.array(draw.curve([[*q[:2],0.] for q in s['parts'][0]],4.))[:,:2];d=np.r_[0,np.cumsum(np.hypot(*np.diff(P,axis=0).T))];k=next((i for i in range(len(P)) if d[i]>70 and P[i,1]>P[0,1]+14),None)      # the eye closes under the head
            if k:s['parts'].append([[*P[0].tolist(),26.],[float(P[0,0]*.55+P[k,0]*.45),float(max(P[0,1],P[k,1])+5),26.],[*P[k].tolist(),26.]])
S=south.clean(S)
# small signs no letter claims: left of 15800 after the photo, each as the nearest of our shapes; right of it ours, where the net has a hole
from scipy.ndimage import distance_transform_edt;from shapely.geometry import Point
EDGE=(15800+OFF)*K;N=int((26250+OFF)*K);V=draw.raster(S,0,N)>.5;J=cv2.resize(I,(int(I.shape[1]*K),1000),interpolation=cv2.INTER_AREA)[:,:N];J=np.pad(J,((0,0),(0,max(0,N-J.shape[1]))));E=dict(ref='said',word='…',strokes=[]);rng=np.random.default_rng(5)
def mark(kind,x,y,k,a=0,L=120):
    if kind=='slant':
        h=L/2;c,s=np.cos(np.radians(28)),np.sin(np.radians(28));E['strokes'].append(dict(name='fatha',parts=[[[round(x+h*c),round(y-h*s),21.],[round(x),round(y+2),21.],[round(x-h*c),round(y+h*s),17.]]],opt=set()));cv2.line(busy,(int(x-h*c),int(y+h*s)),(int(x+h*c),int(y-h*s)),1,24)
    elif kind=='v':E['strokes'].append(dict(name='v',parts=[[[round(x+a_*k,1),round(y+b*k,1)]+([1] if c else []) for a_,b,*c in south.HEART]],opt={'cut'}));cv2.circle(busy,(int(x),int(y)),int(42*k),1,-1)
    else:
        nm,P=south.MARK[kind];E['strokes'].append(dict(name=nm,parts=[[[round(x+a_*k,1),round(y+b*k,1),round(w*k**.6,1)] for a_,b,w in t] for t in P],opt=set()));cv2.circle(busy,(int(x),int(y)),int(34*k),1,-1)
busy=V.astype(np.uint8).copy();R=((J>.6)&(distance_transform_edt(~V)>11)).astype(np.uint8);R[:,int(EDGE):]=0;R[:14]=0;R[978:]=0;R[380:560,:int((40+OFF)*K)]=0;R[690:965,int((9590+OFF)*K):int((9760+OFF)*K)]=0
n,Zc,T,C=cv2.connectedComponentsWithStats(R)
for i in np.argsort(-T[:,4]):
    if i==0 or T[i,4]<420:continue
    q=np.argwhere(Zc==i)[:,::-1].astype(float);c=q.mean(0);w,v=np.linalg.eigh(np.cov((q-c).T));L=4*w[1]**.5;b=4*max(w[0],1)**.5;x,y=int(c[0]),int(c[1]);lo=max(0,x-200);d=distance_transform_edt(busy[:,lo:x+200]==0)
    if d[y,x-lo]<24:continue
    if L>85 and L>2.2*b:
        h=min(L,170)
        while h>70 and min(d[int(np.clip(y-t*np.sin(np.radians(28)),0,999)),int(np.clip(x-lo+t*np.cos(np.radians(28)),0,d.shape[1]-1))] for t in np.linspace(-h/2,h/2,9))<15:h-=12
        if h>70:mark('slant',c[0],c[1],1,L=h);continue
    if d[y,x-lo]>38 and T[i,4]>1500:mark('v',c[0],c[1],min(1,d[y,x-lo]/54))
    else:mark('drop',c[0],c[1],float(np.clip(d[y,x-lo]/34,.6,1.3)))
print(len(E['strokes']),'small signs after the photo');seq=['v','drop','drop','v','drop','drop','drop','v'];j=0
for a_0 in range(int(EDGE),N,600):
    lo,hi=a_0-150,min(N,a_0+750)
    while True:
        d=distance_transform_edt(np.pad(busy[:,lo:hi]==0,((1,1),(0,0))))[1:-1];g=d.copy();g[:,:150]=0;g[:,750:]=0;y,x=np.unravel_index(g.argmax(),g.shape);x+=lo
        if g.max()<40:break
        kind=seq[j%8];r=d[y,x-lo]
        if kind=='slant':
            h=150
            while h>80 and min(d[int(np.clip(y-t*np.sin(np.radians(28)),0,999)),int(np.clip(x-lo+t*np.cos(np.radians(28)),0,d.shape[1]-1))] for t in np.linspace(-h/2,h/2,9))<18:h-=10
            if h>80:mark('slant',x,y,1,L=h)
            else:mark('drop',x,y,1.2)
        else:mark(kind,x,y,float(np.clip(r/{'v':54,'drop':28}[kind],.6,1.0 if kind=='v' else 1.5)))
        j+=1
print(j,'small signs of ours');S.append(E)
for w in S:
    for s in w['strokes']:
        for p in s['parts']:
            for q in p:q[0]=round(q[0],1)
draw.write(S,OUT,'# the basmala and 62:1 to 62:9 «آمنوا», long band of the west face, Shiraz, right to left; drawn after photos (jumua-west-notes.txt, jumua-west-draw.py). Units: thousandths of the navy field\'s height')
