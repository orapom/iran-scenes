"""The right half of the long band under the eave of the west face, Shiraz: basmala and the beginning of sura 62, to join jumua-west-half.draw at its left. Drawn after the same flat picture (west-face-flat-rep05, field 33 pixels
high, averaged with a night photo, os1183). west-jumua-notes.txt says which letter runs where, in the drawing's own units (thousandths of the field's height; x as in jumua-west-half.draw, so the two halves share one frame).
Lines without `own` move to the middle of the ink (16 units at most) and take their breadth from it, within the pen's range; `own` ones lie as noted. `v`, `drop`, `slant` and the like: small signs, set by name at x,y,size.
Lines `signs | x0 x1`: between these the small signs no letter claims are set after the photo, each as the nearest of our shapes; `empty | x0 x1 y0 y1`: here none (the ink there is a stroke nobody could name).
  python3 west-jumua-draw.py <work dir with west.npy (never committed)> [out.draw]     from the repo's root"""
import sys,cv2,importlib.util,numpy as np
D='src/scenes/alaeddin-hossein-shrine/letters/';sys.path.insert(0,'src/lib/script/bake');import draw
from scipy.ndimage import gaussian_filter1d,distance_transform_edt
W=sys.argv[1];OUT=sys.argv[2] if len(sys.argv)>2 else D+'west-jumua.draw';NOTES=sys.argv[3] if len(sys.argv)>3 else D+'west-jumua-notes.txt'
q=importlib.util.spec_from_file_location('south',D+'south-draw.py');sys.argv=sys.argv[:2];south=importlib.util.module_from_spec(q);q.loader.exec_module(south)
def ink():
    I=np.load(f'{W}/west.npy').astype(np.float32);w=int(I.shape[1]*4*.923);I=cv2.resize(I,(w,I.shape[0]*4),interpolation=cv2.INTER_CUBIC)[100:1100];return np.pad(I,((0,0),(int(round(620*.923)),0)))
I=ink();o=[];SIGNS=[];EMPTY=[]
for l in open(NOTES,encoding='utf-8'):
    l=l.rstrip();p=[v.strip() for v in l.split('|')]
    if not l or l[0]=='#':continue
    if len(p)<2:o.append(l);continue
    if p[0]=='empty':EMPTY.append([int(v) for v in p[1].split()]);continue
    if p[0]=='signs':SIGNS.append([float(v) for v in p[1].split()]);continue
    if p[0] in south.MARK:
        x,y,*s=map(float,p[1].split(','));s=s[0] if s else 1;N,P=south.MARK[p[0]];o.append(f'{N} | '+' / '.join(' '.join(f'{x+a*s:.1f},{y+b*s:.1f},{w*s**.6:.1f}' for a,b,w in t) for t in P)+' | fix');continue
    if p[0]=='v':x,y,s=map(float,(p[1].split(',')+['1'])[:3]);o.append('v | '+' '.join(f'{x+a*s:.1f},{y+b*s:.1f}'+(',1' if c else '') for a,b,*c in south.HEART)+' | cut');continue
    if p[0]=='slant':(x0,y0),(x1,y1)=[tuple(map(float,v.split(','))) for v in p[1].split()];o.append(f'fatha | {x1:.0f},{y1:.0f},21 {(x0+x1)/2:.0f},{(y0+y1)/2+2:.0f},21 {x0:.0f},{y0:.0f},17 | fix');continue
    t=set(p[2].split()) if len(p)>2 else set()
    if 'own' in t:t=(t-{'own'})|{'fix'}
    if p[0].startswith(('dot','hamza')):t|={'fix'}
    o.append(' | '.join([p[0],p[1]]+([' '.join(sorted(t))] if t else [])))
open(f'{W}/raw','w',encoding='utf-8').write('\n'.join(o)+'\n')
S=draw.read(f'{W}/raw');draw.LEVEL=.5;draw.fit(S,I)
for w in S:
    for s in w['strokes']:
        s['opt']-={'fix'}
        if draw.ISDOT(s['name']):s['parts']=[[[q[0],q[1],q[2] if len(q)>2 else 23] for q in p] for p in s['parts']];continue
        if draw.small(s['name']):continue
        for p in s['parts']:
            for q in p:
                if len(q)>2:q[2]=float(np.clip(q[2],17,33))
                q[1]=float(np.clip(q[1],6,988))
            if len(p)>4 and 'cut' not in s['opt']:                # a soft photo makes the line tremble: a calmer one, never far from it
                Q=draw.curve([[*q[:2],q[2] if len(q)>2 else 29.] for q in p],4.);g=gaussian_filter1d(Q,3,axis=0,mode='nearest');g[0],g[-1]=Q[0],Q[-1];p[:]=draw.thin(g,1.).tolist()
S=south.clean(S)
# small signs no letter claims, after the photo
E=dict(ref='said',word='…',strokes=[]);N=I.shape[1];V=np.zeros((1000,N),np.float32)
for a in range(0,N,3000):
    X=[w for w in S if any(a-1500<q[0]<a+4500 for s in w['strokes'] for p in s['parts'] for q in p)]
    if X:b=min(N,a+3000);V[:,a:b]=draw.raster(X,a,b)[:,:b-a]
busy=(V>.4).astype(np.uint8);R=((I>.58)&(distance_transform_edt(busy==0)>12)).astype(np.uint8);ok=np.zeros(N,bool)
for a,b in SIGNS:ok[int(a):int(b)]=True
R[:,~ok]=0
for a,b,c,d in EMPTY:R[c:d,a:b]=0
R[:12]=0;R[985:]=0;n,Zc,T,C=cv2.connectedComponentsWithStats(R);m=0
def dist(x0,x1):return distance_transform_edt(np.pad(busy[:,x0:x1]==0,((1,1),(0,0))))[1:-1]
for i in np.argsort(-T[:,4]):
    if i==0 or T[i,4]<380:continue
    q=np.argwhere(Zc[:,T[i,0]:T[i,0]+T[i,2]]==i)[:,::-1].astype(float)+[T[i,0],0];c=q.mean(0);w,v=np.linalg.eigh(np.cov((q-c).T));l=4*w[1]**.5;b=4*max(w[0],1)**.5;x,y=int(c[0]),int(c[1]);lo=max(0,x-200);d=dist(lo,x+200)
    if d[y,x-lo]<20:continue
    if l>80 and l>2*b and abs(v[0,1])>.5:
        h=min(l,150)
        while h>64 and min(d[int(np.clip(y-t*np.sin(np.radians(28)),0,999)),int(np.clip(x-lo+t*np.cos(np.radians(28)),0,d.shape[1]-1))] for t in np.linspace(-h/2,h/2,9))<17:h-=8
        if h>64:e=h/2;k,s=np.cos(np.radians(28)),np.sin(np.radians(28));E['strokes'].append(dict(name='fatha',parts=[[[x+e*k,y-e*s,21.],[x,y+2.,21.],[x-e*k,y+e*s,17.]]],opt=set()));cv2.line(busy,(int(x-e*k),int(y+e*s)),(int(x+e*k),int(y-e*s)),1,24);m+=1;continue
    if d[y,x-lo]>36 and T[i,4]>1500:k=min(1,d[y,x-lo]/52);E['strokes'].append(dict(name='v',parts=[[[x+a*k,y+b_*k]+([1] if f else []) for a,b_,*f in south.HEART]],opt={'cut'}));cv2.circle(busy,(x,y),int(42*k),1,-1);m+=1
    else:k=float(np.clip(d[y,x-lo]/32,.6,1.25));nm,P=south.MARK['drop'];E['strokes'].append(dict(name=nm,parts=[[[x+a*k,y+b_*k,w_*k**.6] for a,b_,w_ in t] for t in P],opt=set()));cv2.circle(busy,(x,y),int(34*k),1,-1);m+=1
print(m,'small signs after the photo');S+=[E] if E['strokes'] else []
for w in S:
    for s in w['strokes']:
        for p in s['parts']:
            for q in p:q[0]=round(q[0],1);q[1]=round(min(q[1],996),1)
draw.write(S,OUT,'# right half of the long band of the west face, Shiraz: the basmala and sura 62 (see west-jumua-notes.txt for what stands here and what is left out), drawn after photos; same frame as jumua-west-half.draw. Units: thousandths of the navy field\'s height')
