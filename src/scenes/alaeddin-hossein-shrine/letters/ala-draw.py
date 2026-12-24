"""Sura 87 over the end wall of the great mirrored hall, gold mirror cut flat on turquoise. ala-notes.txt says which letter runs where; the letters' edge is the ink's own where the pictures are sharp (x 3850 to 16930), cut among the letters by
the lines noted; beyond, and wherever a line says `own`, our pen is laid along the line (draw.py). Dots and small signs that no line touches are followed round their edge.
  python3 ala-draw.py <work dir with ala.npy (four pictures laid flat over each other, never committed)>      from the repo's root, -> ala.draw"""
import sys,cv2,subprocess,json,os,numpy as np
sys.path.insert(0,'src/lib/script/bake');import draw
from scipy.ndimage import distance_transform_edt as E,gaussian_filter1d,binary_dilation
from shapely.geometry import Polygon,box
from shapely.ops import unary_union
from shapely.validation import make_valid
from shapely import affinity
W=sys.argv[1];D='src/scenes/alaeddin-hossein-shrine/letters/';py=sys.executable;A,B=4010,16220;A1,B1=3836,16262          # (a letter's middle between A and B: its edge from the ink; no ink is read outside A1 and B1)
TOL=.3          # how much of a letter may lie elsewhere under our pen before the ink's own edge is taken: a pen line is calm, the ink on the photos is torn by glare
T=[];like=[];K=[]
for l in open(D+'ala-notes.txt',encoding='utf-8'):
    p=[v.strip() for v in l.split('|')]
    if p[0]=='not':a,b=[tuple(map(int,q.split(','))) for q in p[1].split()];K.append((a[0],b[0],a[1],b[1]));continue
    if l.startswith('like '):like.append([[tuple(map(float,q.split(','))) for q in v.split()] for v in p[1:]]);continue
    if len(p)>1 and l[0]!='#':
        o=set(p[2].split()) if len(p)>2 else set()
        if 'own' in o:o|={'st','fix'}
        l=' | '.join([p[0],p[1]]+([' '.join(sorted(o))] if o else []))+'\n'
    T.append(l)
open(W+'/n.txt','w',encoding='utf-8').write(''.join(T))
subprocess.run([py,D+'trace.py',W+'/n.txt',W+'/a.draw',W+'/ala.npy'],check=True)
I=np.load(W+'/ala.npy')[60:1060];H,N=I.shape;S=draw.read(W+'/a.draw')
mid=lambda s:np.mean([q[0] for p in s['parts'] for q in p])
pen=lambda s:bool(s['opt']&{'own','nib'}) or draw.ISDOT(s['name']) or not A<mid(s)<B
# --- the pen's letters
import copy
P=copy.deepcopy(S);draw.fit(P,I)
for w,wd in zip(P,S):
    for s,sd in zip(w['strokes'],wd['strokes']):
        w0=sd['parts']
        if draw.ISDOT(s['name']):s['parts']=[[[q[0],q[1],q[2] if len(q)>2 else 26] for q in p] for p in s['parts']];continue
        if draw.small(s['name']) or s['opt']&{'own','area'}:continue
        for p in s['parts']:
            for q in p:q[2]=float(np.clip(q[2],15 if len(p)>2 and not any(len(v)>2 for t in w0 for v in t) else 20 if len(p)<3 else 6,40))
M=np.zeros((H,N),np.uint8)
def paint(M,g,v=1):
    for p in draw.rings(g):
        r=[np.round(np.array(c)).astype(np.int32) for c in p];x0,y0=np.maximum(r[0].min(0)-2,0);x1,y1=r[0].max(0)+3;t=np.zeros((max(1,y1-y0),max(1,x1-x0)),np.uint8);cv2.fillPoly(t,[c-[x0,y0] for c in r],1);u=M[y0:y1,x0:x1];u[t[:u.shape[0],:u.shape[1]]>0]=v
M6=M.copy();M16=M.copy()
for w in P:
    for s in w['strokes']:
        s['word']=w['strokes'];g=draw.shape(s);paint(M6,g.buffer(6));paint(M16,g.buffer(17))
        if pen(s):paint(M,g)
# --- the ink's edge
J2=np.load(W+'/ala-loose.npy')[60:1060];C=np.where((M6>0)|(M16==0),np.maximum(I,J2),I);C[:18]=0;C[975:]=0;C[:,:A1]=0;C[:,B1:]=0
for x0,x1,y0,y1 in K:C[y0:y1,x0:x1]=0
C=cv2.GaussianBlur(C,(0,0),1.1);m=(C>.5).astype(np.uint8)
n,Z,st,_=cv2.connectedComponentsWithStats(1-m,connectivity=4)
for i in range(1,n):
    if st[i,4]<230:x,y,w_,h_,a=st[i];b=Z[y:y+h_,x:x+w_]==i;C[y:y+h_,x:x+w_][b]=.9
def calm(V,tol):
    V=np.asarray(V,float);d=np.hypot(*np.diff(np.r_[V,V[:1]],axis=0).T);s=np.r_[0,np.cumsum(d)];n=max(12,int(s[-1]/2));t=np.linspace(0,s[-1],n,endpoint=False);Q=np.r_[V,V[:1]];V=np.c_[np.interp(t,s,Q[:,0]),np.interp(t,s,Q[:,1])];S=V
    for g in(1.5,3,6,10):
        if g*6>n:break
        Tt=gaussian_filter1d(S,g,axis=0,mode='wrap');e=np.hypot(*(Tt-V).T);w=np.clip(1.7-e/tol,0,1);w=gaussian_filter1d(np.minimum(w,gaussian_filter1d(w,g,mode='wrap')),g/2,mode='wrap')[:,None];S=S*(1-w)+Tt*w
    return S
def outline(F,x0,y0,tol):      # field -> smooth polygons
    U=cv2.resize(F,None,fx=2,fy=2,interpolation=cv2.INTER_CUBIC);cs,hr=cv2.findContours((U>.5).astype(np.uint8),cv2.RETR_CCOMP,cv2.CHAIN_APPROX_NONE);out=[];eyes=[]
    if hr is None:return Polygon()
    for c,q in zip(cs,hr[0]):
        c=c[:,0].astype(float)/2-.25+[x0,y0]
        if len(c)<20:continue
        g=make_valid(Polygon(calm(c,1.9 if len(c)>300 else 1.3)));(eyes if q[3]>=0 else out).append(g)
    g=unary_union(out);return g.difference(unary_union(eyes)) if eyes else g
pad=60;J=np.pad(C,pad);G=[]
n,Z,st,_=cv2.connectedComponentsWithStats((C>.5).astype(np.uint8),connectivity=8)
line=np.zeros((H,N),np.int32);R=[]
for w in S:
    for s in w['strokes']:
        if draw.small(s['name']):continue
        R.append((w,s));k=len(R)
        for p in s['parts']:
            if draw.ISDOT(s['name']):
                for q in p:cv2.circle(line,(int(q[0]),int(q[1])),9,k,-1)
            else:cv2.polylines(line,[np.round(draw.curve([[*q[:2],30] for q in p],3.)[:,:2]).astype(np.int32).reshape(-1,1,2)],False,k,3)
fill=[];piece={}
near=E(M==0)<9
for i in range(1,n):
    x,y,w_,h_,a=st[i]
    if a<70:continue
    x0,y0,x1,y1=max(0,x-6),max(0,y-6),min(N,x+w_+6),min(H,y+h_+6);b=Z[y0:y1,x0:x1]==i;b=binary_dilation(b,iterations=4);F=np.where(b,C[y0:y1,x0:x1],0).astype(np.float32);L=line[y0:y1,x0:x1]*(b)
    if not L.any() :
        body=(Z[y0:y1,x0:x1]==i);ov=(M[y0:y1,x0:x1]&body).sum()/a
        if ov>.12:                     # belongs to a letter laid by the pen: only what stands well clear of it is a sign of its own
            body&=~near[y0:y1,x0:x1];body=cv2.morphologyEx(body.astype(np.uint8),cv2.MORPH_OPEN,np.ones((9,9)));k,q,t,_=cv2.connectedComponentsWithStats(body)
            for j in range(1,k):
                if t[j,4]>330:fill.append((outline(np.where(binary_dilation(q==j,iterations=5)&(F>.5),F,0).astype(np.float32),x0,y0,1.5),'part'))
            continue
        g=outline(F,x0,y0,1.5);
        if g.area>230 and not g.buffer(-3.5).is_empty:fill.append((g,'own'))
        continue
    g=outline(F,x0,y0,1.9);d,ix=E(L==0,return_indices=True);lab=L[ix[0],ix[1]];lab[(d>46)&(Z[y0:y1,x0:x1]==i)]=-1;dark=(np.arange(x0,x1)[None]<5450)|(np.arange(x0,x1)[None]>15950);F=np.where(dark&(M16[y0:y1,x0:x1]==0),0,F).astype(np.float32);g=outline(F,x0,y0,1.9)
    for k in np.unique(lab[b]):
        r=binary_dilation((lab==k)&b,iterations=7).astype(np.uint8);r=np.pad(r,2);cs,_=cv2.findContours(r,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE)
        q=unary_union([make_valid(Polygon(c[:,0].astype(float)+[x0-2,y0-2])).simplify(1.) for c in cs if len(c)>4]);h=g.intersection(q)
        if h.is_empty or h.area<40:continue
        if k<0:
            if h.bounds[0]>A1+60 and h.bounds[2]<B1-60:fill.append((h,'rest'))
        elif pen(R[k-1][1]):continue
        else:piece.setdefault(k,[]).append(h)
rnd=lambda r:[[round(x,1),round(y,1)] for x,y in list(r.coords)[:-1]]
def strokes(name,g):
    o=[]
    for p in getattr(g,'geoms',[g]):
        if p.geom_type!='Polygon' or p.area<30:continue
        p=p.simplify(.45);o.append(dict(name=name,parts=[rnd(p.exterior)]+[rnd(r) for r in p.interiors if Polygon(r).area>20],opt={'cut'}))
    return o
def near_(n):               # all the ink round a stroke, whosesoever
    x0,y0,x1,y1=[int(v) for v in n.bounds];x0-=8;y0=max(0,y0-8);x1+=8;y1=min(H,y1+8);m=np.pad((C[y0:y1,x0:x1]>.5).astype(np.uint8),1);cs,_=cv2.findContours(m,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_SIMPLE)
    return unary_union([make_valid(Polygon(c[:,0].astype(float)+[x0-1,y0-1])) for c in cs if len(c)>3])
def line_(g):               # a slanting stroke among the small signs: by the pen, its ends cut
    (cx,cy),(a,b),an=cv2.minAreaRect(np.array(g.convex_hull.exterior.coords,np.float32));l,w=max(a,b),min(a,b)
    if l<85 or w>42 or g.area<.62*l*w or l/(g.area/l)<4:return None
    P=np.array(g.convex_hull.exterior.coords);c=P.mean(0);d=np.linalg.svd(P-P.mean(0))[2][0];d*=np.sign(d[0]);t=(P-[cx,cy])@d;e=t.max()-7,t.min()+7;q=[[cx+d[0]*k,cy+d[1]*k] for k in(e[1],(e[0]+e[1])/2,e[0])];return dict(name='fatha',parts=[[[round(x,1),round(y,1),round(min(27,g.area/l*1.04),1)] for x,y in q]],opt=set())
out=[];lost=[];tally=[]
for w,v in zip(S,P):
    t=[]
    for s,z in zip(w['strokes'],v['strokes']):
        if pen(s):t.append(z);continue
        k=next(i+1 for i,(_,q) in enumerate(R) if q is s);g=unary_union(piece.get(k,[]));z['word']=v['strokes'];n_=draw.shape(z)
        if not g.is_empty:           # where our pen gives the same letter it is laid: calmer sides, true heads and ends
            a=g.difference(n_.buffer(7)).area/g.area;b=n_.buffer(-5).difference(g.buffer(6).union(near_(n_))).area/max(1,n_.area);tally.append((round(a,3),round(b,3),w['word'],s['name']))
            if a<TOL and b<TOL+.005:t.append(z);continue
        h=strokes(s['name'],g)
        if not h:lost.append((w['word'],s['name'],s['parts'][0][0][:2]));continue
        first=s['name'];more=first if draw.ISDOT(first) else first.split('(')[0].replace('~','')+'~'
        for j,q in enumerate(sorted(h,key=lambda q:-Polygon(q['parts'][0]).area)):t.append({**q,'name':first if j==0 else more})
    out.append(dict(ref=w['ref'],word=w['word'],strokes=t))
for m_,*to in like:          # a small mark set again
    (mx,my),=m_;g=min((g for g,k in fill if k=='own'),key=lambda g:np.hypot(g.centroid.x-mx,g.centroid.y-my));c=((g.bounds[0]+g.bounds[2])/2,(g.bounds[1]+g.bounds[3])/2);print('like',m_,[round(v) for v in g.bounds])
    for x,y in to[0]:u=draw.luck(x,y,3);fill.append((affinity.rotate(affinity.scale(affinity.translate(g,x-c[0],y-c[1]),1+.05*u[0],1+.05*u[1]),4*u[2]),'like'))
out.append(dict(ref='said',word='…',strokes=[q for g,k in fill for q in ([line_(g)] if k=='own' and line_(g) else strokes('fill',g))]))
print('by the pen',sum(a<TOL and b<TOL+.005 for a,b,*_ in tally),'of',len(tally));json.dump(tally,open(W+'/tally.json','w'))
print('lost',lost);print('small signs',len(fill))
json.dump([[*map(round,g.bounds),round(g.area),k] for g,k in fill],open(W+'/fill.json','w'))
for w in out:
    for s in w['strokes']:s['opt']-={'own','fix','nib'}
draw.write(out,D+'ala.draw','# Sura 87 over the end wall of the great mirrored hall, Shiraz; drawn after four pictures laid over each other (ala-notes.txt, ala-draw.py). Units: thousandths of the turquoise field\'s height')
V=np.zeros((H,N),np.uint8)
for w in out:
    for s in w['strokes']:s['word']=w['strokes'];paint(V,draw.shape(s),255 if s['name']!='fill' else 170)
np.save(W+'/ours.npy',V)
