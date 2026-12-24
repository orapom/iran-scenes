import os
# joint solve of the statue photos: tracks from match.npz, start from photo-cams.json, one focal + one radial term per photo
import numpy as np,json,cv2,math,sys
from scipy.optimize import least_squares
from scipy.sparse import lil_matrix, coo_matrix
from scipy.spatial.transform import Rotation as R
Z=np.load('match.npz'); N=[k[2:] for k in Z.files if k[:2]=='K_']; K={n:Z['K_'+n] for n in N}; S={n:Z['S_'+n] for n in N}
par={}
def fd(a):
    while par.setdefault(a,a)!=a: par[a]=par[par[a]]; a=par[a]
    return a
for k in Z.files:
    if k[:2]!='M_': continue
    a,b=k[2:].split()
    for i,j in Z[k]: par[fd((a,int(i)))]=fd((b,int(j)))
T={}
for q in list(par): T.setdefault(fd(q),[]).append(q)
for k_ in list(T): T[k_]=[q for q in T[k_] if q[0] not in ('hk2','pan43')]
T=[t for t in T.values() if len(t)>=2 and len({c for c,_ in t})==len(t)]; print('tracks',len(T),'3+',sum(len(t)>2 for t in T))
C0=json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','photo-cams.json')))['cams']
def ax(c):
    y,p,r=c['yaw'],c['pitch'],c['roll']; f=np.array([-math.sin(y)*math.cos(p),math.sin(p),-math.cos(y)*math.cos(p)]); q=np.array([math.cos(y),0,-math.sin(y)]); u=np.cross(q,f); cr,sr=math.cos(r),math.sin(r); return np.stack([q*cr+u*sr,-(u*cr-q*sr),f])
cam={}   # name -> rotvec(3) t(3) logf k1 ; x = R X + t, image y down
for n in C0:
    if n in N: M=ax(C0[n]); o=np.array(C0[n]['o']); cam[n]=np.concatenate([R.from_matrix(M).as_rotvec(),-M@o,[math.log(C0[n]['f']),0]])
def proj(c,X,wh):
    q=R.from_rotvec(c[:3]).apply(X)+c[3:6]; z=np.maximum(q[:,2],.05); u=q[:,:2]/z[:,None]; r2=(u**2).sum(1); return u*(1+c[7]*r2)[:,None]*math.exp(c[6])+wh/2+c[8:10]*max(wh),q[:,2]
def und(c,p,wh):
    u=(p-wh/2-c[8:10]*max(wh))/math.exp(c[6]); v=u.copy()
    for _ in range(5): v=u/(1+c[7]*(v**2).sum(1))[:,None]
    return v
X=np.full((len(T),3),np.nan)
def tri(thr):
    A={}
    Ms={n:np.hstack([R.from_rotvec(c[:3]).as_matrix(),c[3:6,None]]) for n,c in cam.items()}
    for i,t in enumerate(T):
        o=[(n,j) for n,j in t if n in cam]
        if len(o)<2: X[i]=np.nan; continue
        rows=[]
        for n,j in o: v=und(cam[n],K[n][j][None],S[n])[0]; P=Ms[n]; rows+= [v[0]*P[2]-P[0],v[1]*P[2]-P[1]]
        h=np.linalg.svd(np.array(rows))[2][-1]; x=h[:3]/h[3]; ok=True; cs=[]
        for n,j in o:
            p,z=proj(cam[n],x[None],S[n]); ok&=z[0]>.2 and np.linalg.norm(p[0]-K[n][j])<thr*S[n][0]/1920; cs.append(-Ms[n][:,:3].T@Ms[n][:,3])
        an=0
        for a in range(len(cs)):
            for b in range(a): va,vb=x-cs[a],x-cs[b]; an=max(an,math.acos(np.clip(va@vb/np.linalg.norm(va)/np.linalg.norm(vb),-1,1)))
        X[i]=x if ok and an>.02 else np.nan
def ba(thr,it=30,cap=30000):
    use=[i for i in range(len(T)) if not np.isnan(X[i,0])]
    names=list(cam); ci={n:k for k,n in enumerate(names)}; O=[(ci[n],k,K[n][j],S[n][0]) for k,i in enumerate(use) for n,j in T[i] if n in cam]
    c=np.array([o[0] for o in O]); p=np.array([o[1] for o in O]); q=np.array([o[2] for o in O]); w=1920/np.array([o[3] for o in O],float); WH=np.array([S[n] for n in names])/2
    nc=len(names); C=np.array([cam[n] for n in names]); P=X[use].copy(); m=len(O); D=10
    def f(Cc,Pp):
        r=R.from_rotvec(Cc[:,:3]).apply(Pp)+Cc[:,3:6]; z=np.maximum(r[:,2],.05); u=r[:,:2]/z[:,None]; r2=(u**2).sum(1); return (u*((1+Cc[:,7]*r2)*np.exp(Cc[:,6]))[:,None]+WH[c]+Cc[:,8:10]*2*WH[c].max(1)[:,None]-q)*w[:,None]
    rob=lambda e:2*(np.sqrt(1+(e**2).sum(1))-1)
    F0=dict(hk1=3323,hk2=6893,hk3=2215,hk4=2215,hk6=4185,hk7=3431,hk8=0,hk9=0); F0['2016']=5735; F0['2015']=2075; wf=np.array([2e4 if F0.get(n) else 0 for n in names]); lf=np.array([math.log(F0[n]) if F0.get(n) else 0 for n in names]); wk=np.array([WK if n[:2]=='hk' or n=='2016' else 8e3 for n in names])
    wp=np.array([PPW if n[:2]=='hk' or n in('pan43','pan44','ohf','ohs','pan46','2016','2015','man','c2011') else 2e5 for n in names])
    PR=lambda C:((C[:,8:10]**2).sum(1)*wp).sum()+(C[:,7]**2*wk).sum()+((C[:,6]-lf)**2*wf).sum()
    lam=1e-3; e=f(C[c],P[p]); cost=rob(e).sum()+PR(C)
    for k_ in range(it):
        W=1/np.sqrt(1+(e**2).sum(1)); Jc=np.zeros((m,2,D)); Jp=np.zeros((m,2,3)); h=1e-6
        for k in range(D): C2=C.copy(); C2[:,k]+=h; Jc[:,:,k]=(f(C2[c],P[p])-e)/h
        for k in range(3): P2=P.copy(); P2[:,k]+=h; Jp[:,:,k]=(f(C[c],P2[p])-e)/h
        Vp=np.zeros((len(P),3,3)); np.add.at(Vp,p,np.einsum('mai,maj,m->mij',Jp,Jp,W)); gp=np.zeros((len(P),3)); np.add.at(gp,p,np.einsum('mai,ma,m->mi',Jp,e,W))
        U=np.zeros((nc,D,D)); np.add.at(U,c,np.einsum('mai,maj,m->mij',Jc,Jc,W)); gc=np.zeros((nc,D)); np.add.at(gc,c,np.einsum('mai,ma,m->mi',Jc,e,W)); U[:,7,7]+=wk; U[:,8,8]+=wp; U[:,9,9]+=wp; gc[:,8]+=wp*C[:,8]; gc[:,9]+=wp*C[:,9]; gc[:,7]+=wk*C[:,7]; U[:,6,6]+=wf; gc[:,6]+=wf*(C[:,6]-lf)
        WW=np.zeros((len(P),nc,D,3),np.float64) if len(P)*nc<6e5 else np.zeros((len(P),nc,D,3),np.float32); np.add.at(WW,(p,c),np.einsum('mai,maj,m->mij',Jc,Jp,W)); ok=False
        for _ in range(8):
            Vi=np.linalg.inv(Vp+np.eye(3)[None]*(1e-9)+np.einsum('pii->pi',Vp)[:,:,None]*np.eye(3)[None]*lam); Y=np.einsum('pcij,pjk->pcik',WW,Vi); A=-np.einsum('pcik,pdjk->cidj',Y,WW,optimize=True); g=gc-np.einsum('pcik,pk->ci',Y,gp)
            for k in range(nc): A[k,:,k,:]+=U[k]+np.diag(np.diag(U[k]))*lam
            A=A.reshape(nc*D,-1); g=g.reshape(-1); A[range(6),range(6)]+=1e12
            dc=-np.linalg.solve(A,g).reshape(nc,D); dp=-np.einsum('pij,pj->pi',Vi,gp+np.einsum('pcij,ci->pj',WW,dc)); e2=f((C+dc)[c],(P+dp)[p]); c2=rob(e2).sum()+PR(C+dc)
            if c2<cost: ok=True; break
            lam*=6
        if not ok: break
        rel=(cost-c2)/cost; C=C+dc;P=P+dp;e=e2;cost=c2;lam=max(lam/4,1e-9)
        if rel<1e-5: break
    for n,v in zip(names,C): cam[n]=v
    X[use]=P; e=np.linalg.norm(e,axis=1); print('BA cams',nc,'pts',len(use),'obs',m,'it',k_,'median px %.2f'%np.median(e),{n:'%.2f/%d'%(np.median(e[c==k]),(c==k).sum()) for n,k in ci.items()},flush=True)
def add(n,thr=8):
    P=[];Q=[]
    for i,t in enumerate(T):
        if np.isnan(X[i,0]): continue
        for m,j in t:
            if m==n: P.append(X[i]);Q.append(K[n][j])
    if len(P)<14: return print(n,'too few',len(P)) or False
    P=np.array(P);Q=np.array(Q); best=None
    for k in np.exp(np.linspace(math.log(.6),math.log(3.2),30)):
        f=k*max(S[n]); A=np.array([[f,0,S[n][0]/2],[0,f,S[n][1]/2],[0,0,1]]); ok,r,t,inl=cv2.solvePnPRansac(P,Q,A,None,iterationsCount=600,reprojectionError=thr*S[n][0]/1920,flags=cv2.SOLVEPNP_EPNP)
        if ok and inl is not None and (best is None or len(inl)>best[0]): best=(len(inl),f,r,t,inl)
    if best is None or best[0]<12: return print(n,'no pose') or False
    _,f,r,t,inl=best; A=np.array([[f,0,S[n][0]/2],[0,f,S[n][1]/2],[0,0,1]]); r,t=cv2.solvePnPRefineLM(P[inl[:,0]],Q[inl[:,0]],A,None,r,t); cam[n]=np.concatenate([r.ravel(),t.ravel(),[math.log(f),0]]); print('added',n,len(inl),'of',len(P),'f %.0f'%f); return True

cam={n:np.array(c) for n,c in json.load(open(sys.argv[1])).items()}

def bias():
    Ms={n:R.from_rotvec(c[:3]).as_matrix() for n,c in cam.items()}; O={n:-Ms[n].T@cam[n][3:6] for n in cam}; from collections import defaultdict; D=defaultdict(list)
    for i,t in enumerate(T):
        if np.isnan(X[i,0]) or len(t)<3: continue
        x=X[i]; v={n:(x-O[n])/np.linalg.norm(x-O[n]) for n,_ in t if n in cam}; ns=list(v)
        ang=lambda a,b: math.degrees(math.acos(np.clip(v[a]@v[b],-1,1)))
        if max([ang(a,b) for a in ns for b in ns]+[0])<22: continue
        K_=dict(t)
        for a in ns:
            for b in ns:
                if a<b and 4<ang(a,b)<20:
                    A=[];B_=[]
                    for n in (a,b): u=und(cam[n],K[n][K_[n]][None],S[n])[0]; d=Ms[n].T@np.array([*u,1]); d/=np.linalg.norm(d); W=np.eye(3)-np.outer(d,d); A.append(W);B_.append(W@O[n])
                    y=np.linalg.solve(sum(A),sum(B_)); D[a+' '+b].append(((y-x)@v[a]*1000/.86*.86,x[1]))
    for k,l in sorted(D.items(),key=lambda q:-len(q[1]))[:16]:
        l=np.array(l); m=np.median(l[:,1]); print('  %-12s n %4d  depth bias mm: upper %6.1f lower %6.1f  spread %.1f'%(k,len(l),np.median(l[l[:,1]>=m,0]),np.median(l[l[:,1]<m,0]),np.percentile(np.abs(l[:,0]-np.median(l[:,0])),68)))
X[:]=np.nan
for PPW,WK in ((2e4,4e4),):
    cam={n:np.array(c) for n,c in json.load(open(sys.argv[1])).items() if n not in ('hk2','pan43')}; tri(4); ba(4,40); tri(2.5); ba(2.5,50); tri(2.2); print('PPW',PPW,'WK',WK); bias(); print({n:(round(c[7],3),(c[8:10]*100).round(1).tolist(),round(math.exp(c[6]))) for n,c in cam.items() if n in('hk1','hk2','hk3','hk6','hk7','2016','man','c2011')}); json.dump({n:list(map(float,c)) for n,c in cam.items()},open('cams-ba4.json','w'))

k=~np.isnan(X[:,0]); np.savez('pts4.npz',X=X[k],n=np.array([len(t) for t in T])[k])
