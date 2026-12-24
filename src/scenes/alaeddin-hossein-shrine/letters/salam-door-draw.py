"""The panel over the gilt door in a side iwan, «السلام علیک یا سید علاءالدین حسین ابن موسی کاظم علیه السلام», drawn after photo 4996-1 of the shrine's own channel (never committed), as plate-draw.py draws its small nastaliq line: salam-door-notes.txt
says which letter runs where, the edge is the ink's own at half its strength, calmed, its corners kept; dots are four straight sides laid along the edge.
The photo is laid flat between the field's two white lines; the breadth is set by the six-petalled flowers, which must be as broad as high (78 of them: 1.05 +- 0.02 too broad on the photo, taken from below). 1000 units are the field's height.
  python3 salam-door-draw.py <photo 4996-1.jpg> <work folder>      from the repo's root, -> salam-door.draw, <work folder>/salam-door.npy (ink map, 60 units above and below), flat.png, check.png"""
import sys,cv2,numpy as np
sys.path.insert(0,'src/lib/script/bake');import draw
from scipy.ndimage import gaussian_filter1d,maximum_filter1d
from scipy.spatial import cKDTree
from shapely.geometry import Polygon,Point,LineString
from shapely.ops import unary_union
D='src/scenes/alaeddin-hossein-shrine/letters/';photo,W=sys.argv[1:3];OFF=1295;M=60
# ---- flat
a=cv2.imread(photo);lum=a.min(2).astype(np.float32)
def line(y0,y1,side):                    # the inner edge of a white line
    P=[]
    for x in range(20,1200,4):
        c=y0+(y1-y0)*x/1280;ys=np.arange(c-9,c+9,.25);v=cv2.remap(lum,np.full((1,len(ys)),x,np.float32),ys[None].astype(np.float32),1)[0];i=int(v.argmax())
        if v[i]<110 or i in(0,len(v)-1):continue
        t=(v[i]+np.percentile(v,25))/2;j=i
        while 0<j<len(v)-1 and v[j]>t:j+=side
        P.append((x,ys[j]))
    P=np.array(P);m=np.ones(len(P),bool)
    for _ in range(8):c=np.polyfit(P[m,0],P[m,1],3);r=P[:,1]-np.polyval(c,P[:,0]);m=abs(r)<max(.5,1.5*r[m].std())
    return c
T,B=line(332,381,1),line(500,547,-1)
xs=np.linspace(2,1262,4000);h=np.polyval(B,xs)-np.polyval(T,xs);d=1000*np.median(h)/h**2/1.05;X=np.r_[0,np.cumsum((d[1:]+d[:-1])/2*np.diff(xs))]
n=int(X[-1]);u=np.interp(np.arange(n),X,xs);t,b=np.polyval(T,u),np.polyval(B,u);v=np.arange(-M,1000+M)[:,None]/1000
F=cv2.remap(a,np.tile(u,(1000+2*M,1)).astype(np.float32),(t+(b-t)*v).astype(np.float32),cv2.INTER_LANCZOS4);cv2.imwrite(W+'/flat.png',F);F=F[M:M+1000].astype(np.float32);R=F[...,2];warm=cv2.GaussianBlur(F[...,2]-F[...,0],(0,0),3)
# ---- which letter runs where
S=[];words=[];MEND=[]
for l in open(D+'salam-door-notes.txt',encoding='utf-8'):
    l=l.strip()
    if not l or l[0]=='#':continue
    if l.startswith('mend'):MEND.append([float(v) for v in l.split('|')[1].split(',')]);continue
    if l[0]=='=':words.append((l,[]));continue
    p=[q.strip() for q in l.split('|')];s=dict(name=p[0],parts=[np.array([list(map(float,q.split(','))) for q in k.split()]) for k in p[1].split('/')],opt=p[2].split() if len(p)>2 else []);words[-1][1].append(s)
    if draw.ISDOT(s['name']):          # each dot by itself
        words[-1][1].pop();s['subs']=[dict(name='dot',parts=[q[None]],opt=[],of=s) for q in s['parts'][0]];words[-1][1].append(s);S+=s['subs']
    else:S.append(s)
P,own=[],[]
for i,s in enumerate(S):
    for q in s['parts']:
        c=draw.curve(np.c_[q,np.full(len(q),30.)],4.)[:,:2] if len(q)>1 else q;P.append(c);own+=[(i,j) for j in range(len(c))]
P=np.vstack(P);own=np.array(own);yy,xx=np.mgrid[0:1000,0:n];x0,x1=int(P[:,0].min())-90,min(n,int(P[:,0].max())+90)
dist,near=cKDTree(P).query(np.c_[xx[:,x0:x1].ravel(),yy[:,x0:x1].ravel()],distance_upper_bound=75);dist=dist.reshape(1000,-1);near=near.reshape(1000,-1);hit=np.isfinite(dist);near[~hit]=0
# ---- ink: how red between the ground about it (the veil of the blur at the right lifts both) and the letter itself; a flower is as light but never as warm
free=~hit
low=R[:,x0:x1].copy();sm=lambda v,g:cv2.GaussianBlur(v.astype(np.float32),(0,0),g)
for _ in range(3):g=sm(low*free,30)/np.maximum(sm(free,30),1e-3);sd=np.sqrt(sm((low-g)**2*free,30)/np.maximum(sm(free,30),1e-3));free=free&(low<g+.6*sd+4)      # flowers and leaves drop out, the navy stays
at=np.clip(np.round(P).astype(int),0,[n-1,999]);loc=np.array([np.percentile(R[max(0,y-9):y+10,max(0,x-9):x+10],80) for x,y in at]);pk=loc-g[at[:,1],at[:,0]-x0]
for i in range(len(S)):
    k=own[:,0]==i;q=pk[k];pk[k]=np.maximum(gaussian_filter1d(maximum_filter1d(np.maximum(q,np.median(q)*.35),13,mode='nearest'),6,mode='nearest'),12)      # an end is measured by the stroke it ends
ink=np.where(hit,(R[:,x0:x1]-g)/pk[near],0)
base=sm(warm[:,x0:x1]*free,30)/np.maximum(sm(free,30),1e-3);wk=warm[:,x0:x1]-base;wp=np.array([wk[max(0,y-9):y+10,max(0,x-x0-9):x-x0+10].max() for x,y in at]);cool=wk<.38*wp[near]
ink[cool]=np.minimum(ink[cool],.25);ink=np.clip(ink,0,1).astype(np.float32)
G=lambda m:cv2.GaussianBlur(m,(0,0),5);V=ink+.03;Q=V.copy()
for _ in range(5):Q=Q*G(V/np.maximum(G(Q),1e-3))      # the photo's blur (a pixel is 6 units) taken out: points and small gaps come back
ink=cv2.GaussianBlur(np.clip(Q-.03,0,1).astype(np.float32),(0,0),2)
# joints between the tiles are thin dark lines across a letter: closed
ink=np.maximum(ink,cv2.GaussianBlur(np.minimum(cv2.morphologyEx(ink,cv2.MORPH_CLOSE,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(13,13))),1),(0,0),1.6)*(dist<14))
full=np.zeros((1000+2*M,n),np.float32);full[M:M+1000,x0:x1]=ink
full=cv2.copyMakeBorder(full,0,0,OFF,10000-OFF-n if 10000-OFF-n>0 else 0,cv2.BORDER_CONSTANT)[:,:10000];np.save(W+'/salam-door.npy',full)
# ---- edges
Z=3;big=cv2.resize(ink,None,fx=Z,fy=Z,interpolation=cv2.INTER_CUBIC);lab=own[near,0];lab[~hit]=-1
def calm(q):                             # smooth, but a corner stays a corner
    q=q.astype(float);s=gaussian_filter1d(q,30,axis=0,mode='wrap');f=gaussian_filter1d(q,9,axis=0,mode='wrap');d=np.hypot(*(s-f).T);w=maximum_filter1d(np.clip((d-3.5)/4,0,1),41,mode='wrap');w=gaussian_filter1d(w,14,mode='wrap')[:,None];return s*(1-w)+f*w
def outline(m):
    C,H=cv2.findContours(m.astype(np.uint8),cv2.RETR_CCOMP,cv2.CHAIN_APPROX_NONE);R=[Polygon(calm(c[:,0])/Z+[x0,0]).buffer(0) if len(c)>40*Z/2 else None for c in C];o=[]
    for i,g in enumerate(R):
        if g is None or H[0][i][3]>=0:continue
        for j,q in enumerate(R):
            if q is not None and H[0][j][3]==i and q.area>70:g=g.difference(q)
        o.append(g)
    return unary_union(o)
isdot=np.array([s['name']=='dot' for s in S]);LB=cv2.resize(lab.astype(np.float32),(big.shape[1],big.shape[0]),interpolation=cv2.INTER_NEAREST).astype(int)
mask=(big>.5)&(LB>=0)&~isdot[LB];cn,cl,st,_=cv2.connectedComponentsWithStats(mask.astype(np.uint8));keep=np.zeros(cn,bool)
for k in range(1,cn):keep[k]=st[k,4]>300*Z*Z
on=np.zeros(cn,int)
for (x,y),i in zip(at,own[:,0]):
    if not isdot[i]:on[cl[min(y*Z+1,cl.shape[0]-1),(x-x0)*Z+1]]+=1
keep&=on>5;keep[0]=False;U=outline(keep[cl])      # what no letter's line runs through is a flower
def rhomb(i):
    c=S[i]['parts'][0][0];m=((big>.5)&(LB==i)).astype(np.uint8);k,l,s,ce=cv2.connectedComponentsWithStats(m);j=1+int(s[1:,4].argmax());C,_=cv2.findContours((l==j).astype(np.uint8),cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE);q=max(C,key=len)[:,0]/Z+[x0,0];c=q.mean(0);v=q-c
    A=[]
    for sx,sy in ((1,-1),(1,1),(-1,1),(-1,-1)):
        k=(v[:,0]*sx>9)&(v[:,1]*sy>9);w=v[k];mean=w.mean(0);_,_,E=np.linalg.svd(w-mean,full_matrices=False);r=abs((w-mean)@E[1]);w=w[r<np.percentile(r,75)+.1];mean=w.mean(0);_,_,E=np.linalg.svd(w-mean,full_matrices=False);A.append((mean,E[0]))
    K=[]
    for (p,e),(r,f) in zip(A,A[1:]+A[:1]):K.append(p+e*np.linalg.solve(np.c_[e,-f],r-p)[0]+c)
    return Polygon(K).buffer(-3).buffer(3,8)
for s in S:s['g']=None
DOTG={}
for i,s in enumerate(S):
    if isdot[i]:DOTG[i]=rhomb(i)
U=U.difference(unary_union([g.buffer(5) for g in DOTG.values()]))      # a dot stands clear of the letters
U=unary_union([g for g in U.geoms if g.area>250])
for x,y,q in MEND:U=U.union(U.intersection(Point(x,y).buffer(q)).convex_hull)      # a joint's nick or a nail's hole in a stroke is no part of the letter: straight across
# each letter's share of the common edge: nearest to its line; neighbours overlap a little, so no seam shows
cells={}
for i in np.unique(lab[lab>=0]):
    if isdot[i]:continue
    m=((lab==i)|cv2.dilate((lab==i).astype(np.uint8),np.ones((5,5),np.uint8)).astype(bool)).astype(np.uint8);C,H=cv2.findContours(m,cv2.RETR_CCOMP,cv2.CHAIN_APPROX_NONE);g=unary_union([Polygon(c[:,0]+[x0,0]).buffer(0) for c,h in zip(C,H[0]) if len(c)>3 and h[3]<0]);
    for c,hh in zip(C,H[0]):
        if hh[3]>=0 and len(c)>3:g=g.difference(Polygon(c[:,0]+[x0,0]).buffer(0))
    cells[i]=g.buffer(.6)
rnd=lambda r:' '.join(f'{x+OFF:.1f},{y:.1f}' for x,y in list(r.coords)[:-1]);idx={id(s):i for i,s in enumerate(S)}
o=['# salam-door: panel over the gilt door in a side iwan, Shiraz, shrine of Sayyid Ala al-Din Husayn; drawn after the photo (salam-door-notes.txt, salam-door-draw.py). Units: thousandths of the field\'s height; x from the panel\'s left end, 10000 in all']
for head,L in words:
    o.append(head)
    for s in L:
        if 'subs' in s:
            for q in s['subs']:o.append('dot | '+rnd(DOTG[idx[id(q)]].simplify(.2).exterior)+' | cut')
            continue
        G=U.intersection(cells[idx[id(s)]]);G=sorted((g for g in getattr(G,'geoms',[G]) if g.geom_type=='Polygon' and g.area>40),key=lambda g:-g.area)
        if not G:print('NOTHING for',head,s['name']);continue
        for j,g in enumerate(G):
            g=g.simplify(.08);nm=s['name'] if j==0 else s['name'].split('(')[0].replace('~','')+'~';o.append(f'{nm} | '+' / '.join(rnd(r) for r in [g.exterior,*g.interiors])+' | cut')
            if j:print('extra piece',head,s['name'],round(g.area),[round(v) for v in g.bounds])
open(D+'salam-door.draw','w',encoding='utf-8').write('\n'.join(o)+'\n')
