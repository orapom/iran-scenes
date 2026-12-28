"""A close-set band from its flat ink map: middle lines of the ink, split at crossings and joined where the pen runs on, each laid down anew by our pen (draw.sweep), dots cut as tile.
  auto.py ink.npy X0 out.pkl [notes]      ink: 1000 rows, a column a unit, .5 = the letters' edge; X0: the unit of its first column
Notes, by hand after looking:  gap x0,y0 x1,y1 breadth  (no ink along this line)   ink x0,y0 x1,y1 ... breadth  (ink along it)   eye x,y r    drop x,y r (leave this small piece out)   dot x,y    nodot x,y"""
import sys,pickle,numpy as np,cv2
sys.path.insert(0,str(__import__('pathlib').Path(__file__).resolve().parents[3]/'lib/script/bake'));import draw
from skimage.morphology import skeletonize
from scipy.ndimage import distance_transform_edt,gaussian_filter1d,label,convolve
from shapely.ops import unary_union
I=np.load(sys.argv[1]).astype(np.float32);X0=int(sys.argv[2]);OUT=sys.argv[3];K=2
DOT,NODOT,DROP,NOEYE,EY=[],[],[],[],[]
if len(sys.argv)>4:
    for l in open(sys.argv[4],encoding='utf-8'):
        l=l.split('#')[0].split()
        if not l:continue
        k,*a=l;pt=lambda s:[float(v) for v in s.split(',')]
        if k in('gap','ink'):
            P=np.array([[x-X0,y] for x,y in map(pt,a[:-1])]);P=draw.curve(P,3.) if len(P)>2 else P;m=np.zeros(I.shape,np.uint8);cv2.polylines(m,[np.round(P*8).astype(np.int32)],False,255,int(float(a[-1])),cv2.LINE_AA,3);m=cv2.GaussianBlur(m.astype(np.float32)/255,(0,0),2);I=I*(1-m)+m*(1. if k=='ink' else 0.)
        elif k=='eye':x,y=pt(a[0]);r=float(a[1]);EY.append((x,y,r));Y,X=np.ogrid[:I.shape[0],:I.shape[1]];x-=X0;b=slice(max(0,int(x-90)),int(x+90));d=np.hypot((X[:,b]-x)*1.15,Y-y);I[:,b]=np.minimum(I[:,b],np.clip((d-r)/8+.5,0,1.2));I[:,b]=np.where(abs(d-r-14)<8,np.maximum(I[:,b],.75),I[:,b])
        elif k=='dot':DOT.append(pt(a[0]))
        elif k=='nodot':NODOT.append(pt(a[0]))
        elif k=='noeye':NOEYE.append(pt(a[0]))
        elif k=='drop':DROP.append(pt(a[0]))
BAND=X0==-200
EDGE=[(24800,-5),(24850,60),(24900,130),(24976,222),(24992,312),(25034,402),(25044,520),(24986,650),(24994,740),(24966,796),(24908,856),(24880,936),(24790,1005)]
yy=np.arange(1000);ex=np.interp(yy,[p[1] for p in EDGE],[p[0]-8 for p in EDGE]);xx=np.arange(I.shape[1])+X0
if BAND:
    for y in yy:I[y,xx>ex[y]]=0
    I[:,xx<660]=0
SPUR=float(__import__('os').environ.get('SPUR','1.05'));EYES=float(__import__('os').environ.get('EYES','0'))
if EYES:
    b=cv2.GaussianBlur(I,(0,0),4);ring=np.stack([np.roll(b,(int(26*np.sin(t)),int(23*np.cos(t))),(0,1)) for t in np.arange(12)*np.pi/6]);lo=np.sort(ring,0)[1];dip=lo-b;pk=(cv2.dilate(dip,np.ones((41,41)))==dip)&(dip>EYES)&(b>.42)&(lo>.62);n=0
    for nx,ny in NOEYE:pk[max(0,int(ny)-25):int(ny)+25,int(nx-X0)-25:int(nx-X0)+25]=0
    for y,x in np.argwhere(pk):
        r=9+min(5,14*dip[y,x]);Y,X=np.ogrid[:I.shape[0],:I.shape[1]];c=slice(max(0,x-60),x+60);d=np.hypot((X[:,c]-x)*1.1,Y-y);I[:,c]=np.minimum(I[:,c],np.clip((d-r)/8+.5,0,1.2));n+=1
    print('eyes opened',n);print(' '.join(f'{x+X0},{y}:{dip[y,x]:.2f}' for y,x in np.argwhere(pk)))
J=cv2.resize(I,None,fx=1/K,fy=1/K,interpolation=cv2.INTER_AREA);J[:7]=0;J[-7:]=0
M=J>.5;L,n=label(M,np.ones((3,3)));A=np.bincount(L.ravel());M&=~np.isin(L,np.where(A<45)[0]);H,n=label(~M);A=np.bincount(H.ravel());M|=np.isin(H,np.where(A<14)[0])
D=distance_transform_edt(M);L,n=label(M,np.ones((3,3)));A=np.bincount(L.ravel());res=[];small=np.zeros(M.shape,bool)
from scipy.ndimage import find_objects
nd=0;SM=[];KILL=[]
for i,o in enumerate(find_objects(L),1):
    m=L[o]==i;a=int(m.sum());y0,x0=o[0].start,o[1].start;hh,ww=m.shape;q=np.argwhere(m)[:,::-1];c=(q.mean(0)+[x0,y0])*K+[X0,0]
    if any(np.hypot(*(c-d))<30 for d in DROP):M[o]&=~m;KILL.append((o,m));continue
    r=D[o][m].max();pk_=J[o][m].max()
    if a<420 and pk_<.72 or a<230 and pk_<.95 and min(hh,ww)<12:M[o]&=~m;continue
    if a<1100 and max(hh,ww)<62:   # small: a dot, two that touch, or a sign
        ev,vec=np.linalg.eigh(np.cov(q.T)+np.eye(2)*.08);el=np.sqrt(ev[1]/ev[0]);fill=a/(np.pi*r*r)
        if el<1.36 and fill<1.75 and 200<a*K*K<2100 and not any(np.hypot(*(c-d))<30 for d in NODOT):res.append(('dot',[c.tolist()+[float(np.clip(np.sqrt(a*K*K)/1.42,17,25))]]));nd+=1;M[o]&=~m;continue
        T=distance_transform_edt(np.pad(m,1))[1:-1,1:-1];pk=[];U=T.copy();Yg,Xg=np.ogrid[:hh,:ww]
        while len(pk)<4:
            y,x=np.unravel_index(U.argmax(),U.shape)
            if U[y,x]<5.6:break
            pk.append((x,y,T[y,x]));U[np.hypot(Xg-x,Yg-y)<max(12,1.75*T[y,x])]=0
        if len(pk)in(2,3) and a<1.5*sum(np.pi*r_*r_ for *_,r_ in pk) and max(p[2] for p in pk)<11.5:
            neck=[T[tuple(np.round(np.linspace(p[1::-1],q_[1::-1],15)).astype(int).T)].min() for p,q_ in zip(pk,pk[1:])]
            if max(neck)<.9*min(p[2] for p in pk):
                c_=[[(x+x0+.5)*K+X0,(y+y0+.5)*K,float(np.clip(r_*K*1.12,17,24))] for x,y,r_ in pk]
                if not any(np.hypot(*(np.array(q_[:2])-d))<30 for d in NODOT for q_ in c_):res.append(('dots',c_));nd+=len(c_);M[o]&=~m;continue
        z=cv2.resize(np.pad(np.where(m,J[o],np.minimum(J[o],.3)),4),None,fx=4,fy=4,interpolation=cv2.INTER_CUBIC);co_,hh_=cv2.findContours((cv2.GaussianBlur(z,(0,0),2.4)>.5).astype(np.uint8),cv2.RETR_CCOMP,cv2.CHAIN_APPROX_NONE)
        rr=[draw.calm(gaussian_filter1d(q[:,0].astype(float),3,axis=0,mode='wrap'),2.)[::3]*K/4+[(x0-4)*K+X0,(y0-4)*K] for q in co_ if len(q)>30]
        if rr and max(hh,ww)<62:SM.append(rr);M[o]&=~m;continue
for d in DOT:
    res.append(('dot',[list(d)+[21.]]));cv2.circle(mm:=M.astype(np.uint8),(int((d[0]-X0)/K),int(d[1]/K)),12,0,-1);M=mm>0
D=distance_transform_edt(M);sk=skeletonize(M);ys,xs=np.nonzero(sk);idx={(y,x):i for i,(y,x) in enumerate(zip(ys,xs))}
N8=[(-1,0),(1,0),(0,-1),(0,1),(-1,-1),(-1,1),(1,-1),(1,1)]
def nb(p):
    out=[];s=[(p[0]+a,p[1]+b) in idx for a,b in N8]
    for k,(a,b) in enumerate(N8):
        if not s[k]:continue
        if k>3 and ((p[0]+a,p[1]) in idx or (p[0],p[1]+b) in idx):continue   # no short cuts round a corner
        out.append((p[0]+a,p[1]+b))
    return out
G={p:nb(p) for p in idx};J_={p for p in G if len(G[p])>2};E_={p for p in G if len(G[p])==1}
lab,cid={},0
for p in J_:
    if p in lab:continue
    st=[p];lab[p]=cid
    while st:
        u=st.pop()
        for v in G[u]:
            if v in J_ and v not in lab:lab[v]=cid;st.append(v)
    cid+=1
nodes={c:[] for c in range(cid)}
for p,c in lab.items():nodes[c].append(p)
pos={c:np.mean(v,0) for c,v in nodes.items()};edges=[];seen=set()
def walk(p,q):
    P=[p,q]
    while q not in J_ and q not in E_:
        r=[v for v in G[q] if v!=P[-2]]
        if not r:break
        q=r[0];P.append(q)
        if len(P)>4 and q==P[0]:break
    return P
for p in list(J_)+list(E_):
    for q in G[p]:
        if q in J_ and p in J_ and lab[p]==lab[q]:continue
        if (p,q) in seen:continue
        P=walk(p,q);seen.add((P[0],P[1]));seen.add((P[-1],P[-2]));edges.append(P)
used={p for P in edges for p in P}|J_
for p in G:                                  # closed rings without a crossing
    if p in used or len(G[p])!=2:continue
    P=[p,G[p][0]];used|=set(P)
    while True:
        r=[v for v in G[P[-1]] if v!=P[-2]]
        if not r or r[0]==p:P.append(p);break
        P.append(r[0]);used.add(r[0])
    edges.append(P)
end=lambda q:lab.get(q)
ED=[dict(P=np.array(P,float)[:,::-1],a=end(P[0]),b=end(P[-1]),n=len(P)) for P in edges]
# spurs off; crossings that fell into two forks made one
def deg():
    d={}
    for e in ED:
        for k in(e['a'],e['b']):
            if k is not None:d[k]=d.get(k,0)+1
    return d
def rad(e,s):x,y=e['P'][0 if s=='a' else -1];return D[int(y),int(x)]
for _ in range(3):
    d=deg();keep=[]
    for e in ED:
        lone=(e['a'] is None)!=(e['b'] is None);c=e['a'] if e['a'] is not None else e['b']
        if lone and d[c]>2:
            R=D[tuple(int(v) for v in np.round(pos[c]))];ln=np.hypot(*np.diff(e['P'],axis=0).T).sum()
            if ln<R*SPUR+3*SPUR:d[c]-=1;continue
        keep.append(e)
    ED=keep
par={};find=lambda c:c if par.get(c,c)==c else find(par[c]);rest=[]
for e in sorted(ED,key=lambda e:e['n']):
    a,b=e['a'],e['b']
    if a is not None and b is not None and find(a)!=find(b):
        ln=np.hypot(*(pos[a]-pos[b]))
        if e['n']<=15 and ln<15 and min(D[int(y),int(x)] for x,y in e['P'])>5.2:
            pa,pb=find(a),find(b);par[pa]=pb;pos[pb]=(pos[pa]+pos[pb])/2;continue
    rest.append(e)
ED=rest
for e in ED:
    for k in'ab':
        if e[k] is not None:e[k]=find(e[k])
at={}
for i,e in enumerate(ED):
    for k in'ab':
        if e[k] is not None:at.setdefault(e[k],[]).append((i,k))
def tang(e,k,c):
    P=e['P'] if k=='a' else e['P'][::-1];c=pos[c][::-1];d=np.hypot(*(P-c).T);j=np.where(d>9)[0];j0=j[0] if len(j) else 0;j1=min(len(P)-1,j0+16)
    if j1-j0<3:j0=0
    v=P[j1]-P[j0];return v/(np.hypot(*v)+1e-9)
link={}
for c,L_ in at.items():
    C=[]
    for u in range(len(L_)):
        for v in range(u+1,len(L_)):
            if L_[u][0]==L_[v][0] and len(L_)>2 and ED[L_[u][0]]['n']<40:continue
            t=-float(tang(ED[L_[u][0]],L_[u][1],c)@tang(ED[L_[v][0]],L_[v][1],c));C.append((t,L_[u],L_[v]))
    got=set()
    for t,u,v in sorted(C,reverse=True):
        if t<(.35 if len(L_)>2 else -.6) or u in got or v in got:continue
        got|={u,v};link[u]=v;link[v]=u
done=set();S=[]
def chain(i,k):   # leave edge i entering at end k
    out=[];
    while True:
        e=ED[i];P=e['P'] if k=='a' else e['P'][::-1];o='b' if k=='a' else 'a';out.append((P,e[k],e[o]));done.add(i);nx=link.get((i,o))
        if not nx or nx[0] in done:return out
        i,k=nx
def emit(ch):
    P,W=[],[]
    for j,(p,a,b) in enumerate(ch):
        w=np.array([D[int(y),int(x)] for x,y in p]);ok=np.ones(len(p),bool)
        for c in(a,b):
            if c is not None:d=np.hypot(*(p-pos[c][::-1]).T);R=max(7.5,D[tuple(int(v) for v in np.round(pos[c]))]*1.15);ok&=d>R
        if a is not None and j==0:P.append([pos[a][::-1]]);W.append([np.nan])
        if ok.sum()>2:P.append(p[ok]);W.append(w[ok])
        elif not (a is not None and b is not None):P.append(p[len(p)//2:len(p)//2+1]);W.append([np.nan])
        if b is not None and j==len(ch)-1:P.append([pos[b][::-1]]);W.append([np.nan])
    P=np.vstack(P);W=np.concatenate(W)
    if np.isnan(W).all():return
    j=np.arange(len(W));W=np.interp(j,j[~np.isnan(W)],W[~np.isnan(W)]);free=(ch[0][1] is None,ch[-1][2] is None);closed=len(ch)==1 and np.allclose(ch[0][0][0],ch[0][0][-1]) and free==(True,True)
    k=np.r_[True,np.hypot(*np.diff(P,axis=0).T)>.01];P,W=P[k],W[k]
    if len(P)<3 and not all(free):return
    d=np.r_[0,np.cumsum(np.hypot(*np.diff(P,axis=0).T))] if len(P)>1 else np.zeros(1)
    if d[-1]<2:return
    u=np.linspace(0,d[-1],max(4,int(d[-1])));P=np.c_[np.interp(u,d,P[:,0]),np.interp(u,d,P[:,1])];W=np.interp(u,d,W)
    if closed:g=lambda v,s:gaussian_filter1d(v,s,axis=0,mode='wrap')
    else:
        def g(v,s):n=min(len(v)-1,int(4*s));q=np.concatenate([2*v[0]-v[n:0:-1],v,2*v[-1]-v[-2:-n-2:-1]]);return gaussian_filter1d(q,s,axis=0)[n:n+len(v)]
    s=min(2.2,len(P)/9);P=g(P,s);W=gaussian_filter1d(W,min(7,len(W)/6),mode='nearest')
    if len(P)>24 and not closed:
        P=draw.calm(P*K,2.4)/K;W=draw.calm(W[:,None]*2*K,4.)[:,0]/2/K
        up=abs(np.gradient(P[:,0]))<.32*abs(np.gradient(P[:,1]))       # uprights are straight
        lb,nn=label(up)
        for i in range(1,nn+1):
            j=np.where(lb==i)[0]
            if (j[-1]-j[0])<70:continue
            c=np.polyfit(P[j,1],P[j,0],3);x=np.polyval(c,P[j,1]);f=np.clip(np.minimum(j-j[0],j[-1]-j)/14.,0,1)
            if j[0]==0:f=np.where(j<j.mean(),1,f)
            if j[-1]==len(P)-1:f=np.where(j>j.mean(),1,f)
            if abs(x-P[j,0]).max()*K<14:P[j,0]=P[j,0]*(1-f)+x*f;m_=np.median(W[j]);W[j]=W[j]*(1-f)+(m_+(W[j]-m_)*.45)*f
    # ends run on to where the ink ends
    Q=np.c_[P*K+[X0+.5,.5],W*2*K-1.]
    for z,f in((0,free[0]),(-1,free[1])):
        if f and not closed and len(Q)>5:
            t=Q[z,:2]-Q[5 if z==0 else -6,:2];t/=np.hypot(*t)+1e-9;l=0
            while l<60:
                x_,y_=Q[z,:2]+t*(l+2);x_=int((x_-X0)/K);y_=int(y_/K)
                if not(0<=y_<M.shape[0] and 0<=x_<M.shape[1]) or not M[y_,x_]:break
                l+=2
            q=np.r_[Q[z,:2]+t*max(3.,l),max(8.,Q[z,2]*(.72 if l<Q[z,2] else .5))];Q=np.vstack([q,Q]) if z==0 else np.vstack([Q,q])
    if closed:Q=np.vstack([Q,Q[:1]])
    
    for z,f in((0,free[0]),(-1,free[1])):                                    # what is cut by the frame runs to it
        if f and not closed and len(Q)>9:
            v=Q[z,:2]-Q[7 if z==0 else -8,:2]
            if abs(v[0])<abs(v[1]):
                if v[1]<0 and Q[z,1]<34:Q[z,:2]=[Q[4 if z==0 else -5,0],7]
                if v[1]>0 and Q[z,1]>966:Q[z,1]=993
    Q[:,2]=np.clip(Q[:,2],9,62);Q[:,1]=np.clip(Q[:,1],5,995);
    if len(Q)<90 and np.ptp(Q[:,1])<26 and (Q[:,1].mean()<24 or Q[:,1].mean()>976) and all(free):return    # the frame's own line
    S.append((draw.thin(Q[::2] if len(Q)>40 else Q,1.),free,closed))
starts=[(i,k) for i,e in enumerate(ED) for k in'ab' if (i,k) not in link]
for i,k in starts:
    if i not in done:emit(chain(i,k))
for i in range(len(ED)):
    if i not in done:emit(chain(i,'a'))
core=cv2.morphologyEx(M.astype(np.uint8),cv2.MORPH_OPEN,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(21,21)))
C=[];co,hi=cv2.findContours(cv2.resize(cv2.GaussianBlur(core.astype(np.float32),(0,0),2),None,fx=2,fy=2).__gt__(.5).astype(np.uint8),cv2.RETR_CCOMP,cv2.CHAIN_APPROX_NONE)
for q,h_ in zip(co,hi[0] if hi is not None else []):
    if len(q)<40 or h_[3]>=0:continue
    q=q[:,0].astype(float);q=gaussian_filter1d(q,6,axis=0,mode='wrap');C.append(q[::4]*K/2+[X0,0])
print('dots',nd+len(DOT),'strokes',len(S));CT=[]
for o,m in KILL:   # what is dropped, or set as a tile by hand, does not come back with the ink's edge
    k=cv2.dilate(cv2.resize(np.pad(m,4).astype(np.uint8),None,fx=K,fy=K,interpolation=0),np.ones((9,9)));y,x=(o[0].start-4)*K,(o[1].start-4)*K;a,b=max(0,-y),max(0,-x);k=k[a:,b:];y+=a;x+=b;q=I[y:y+k.shape[0],x:x+k.shape[1]];q[k[:q.shape[0],:q.shape[1]]>0]=0
for x,y in DOT:cv2.circle(I,(int(x-X0),int(y)),25,0,-1)
co,hi=cv2.findContours((cv2.GaussianBlur(np.pad(I,4),(0,0),2)>.52).astype(np.uint8),cv2.RETR_CCOMP,cv2.CHAIN_APPROX_NONE)
for q,h_ in zip(co,hi[0]):
    if len(q)>70:CT.append((gaussian_filter1d(q[:,0].astype(float),4,axis=0,mode='wrap')[::3]+[X0-4,-4],h_[3]>=0))
pickle.dump((res,S,C,SM,EY,CT),open(OUT,'wb'))
