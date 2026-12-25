# points followed through all photos laid on the measured surface; then every camera solved once more on them
import sys; from mvs import *; import face,rock
from scipy.spatial.transform import Rotation as R
inp,out,tag=sys.argv[1:4]; names=[n for n in json.load(open(inp)) if n not in os.environ.get('SKIP','').split()]; C=cams(names,inp); J=json.load(open(inp)); obs=[];PT=[];np0=0; t0=time.time()
def follow(M,H,cell,step,win,good):
    global np0
    h,w=H.shape; r_=torch.arange(h,device=DEV);c_=torch.arange(w,device=DEV); Ht=torch.from_numpy(H.astype(np.float32)).to(DEV); P=M(r_,c_,cell,Ht); Pn=M(r_,c_,cell,Ht+.01)-P; Pn=Pn/Pn.norm(dim=-1,keepdim=True); O={};K={}
    clahe=lambda a,m:(np.clip((a-cv2.GaussianBlur(a*m,(0,0),12)/np.maximum(cv2.GaussianBlur(m,(0,0),12),.02))/np.sqrt(np.maximum(cv2.GaussianBlur(((a-cv2.GaussianBlur(a*m,(0,0),12)/np.maximum(cv2.GaussianBlur(m,(0,0),12),.02))**2)*m,(0,0),12)/np.maximum(cv2.GaussianBlur(m,(0,0),12),.02),1e-5))*50+128,0,255)*m)
    S=0;Wt=0; mmed={}
    for n in names:
        g,z=proj(C[n],P); mm=z/(C[n].f*C[n].s); d=C[n].o-P; cs=((d*Pn).sum(-1)/d.norm(dim=-1)); inn=(g.abs()<.99).all(-1)&~hidden(C[n],P)&(cs>.22)&(mm<cell*2.2)
        if inn.float().mean()<.02: continue
        m0=float(mm[inn].median()); a=F.grid_sample(tex(C[n],cell,m0),g[None],align_corners=False,padding_mode='border')[0,0].cpu().numpy(); m=cv2.erode(inn.cpu().numpy().astype(np.uint8),np.ones((9,9),np.uint8)).astype(np.float32); O[n]=clahe(a,m).astype(np.uint8); K[n]=m; q=(cell/max(m0,cell*.6)); S=S+O[n].astype(np.float32)*m*q; Wt=Wt+m*q; mmed[n]=m0
    ref=np.where(Wt>0,S/np.maximum(Wt,1e-3),0); cnt=sum(K.values()); cv2.imwrite(tag+'ref.jpg',ref); ref8=np.clip((ref-128)*1.5+128,0,255).astype(np.uint8); jj,ii=np.mgrid[step//2:h-step//2:step,step//2:w-step//2:step]; pts=np.stack([ii.ravel(),jj.ravel()],1); ok=(cnt[pts[:,1],pts[:,0]]>=3)&good[pts[:,1],pts[:,0]]; pts=pts[ok].astype(np.float32); print('points',len(pts),flush=True)
    Pc=P.cpu().numpy(); PT.append(Pc[pts[:,1].astype(int),pts[:,0].astype(int)])
    for n in O:
        # against the mean without itself
        q=cell/max(mmed[n],cell*.6); re=(S-O[n].astype(np.float32)*K[n]*q)/np.maximum(Wt-K[n]*q,.05); re=np.clip((re-128)*1.5+128,0,255).astype(np.uint8); have=(Wt-K[n]*q)>.4
        lk=dict(winSize=(win,win),maxLevel=2,criteria=(3,40,.005),minEigThreshold=2e-3); p1,s1,e1=cv2.calcOpticalFlowPyrLK(re,O[n],pts[:,None],None,**lk); p0,s0,_=cv2.calcOpticalFlowPyrLK(O[n],re,p1,None,**lk); fb=np.linalg.norm(p0[:,0]-pts,axis=1); d=p1[:,0]-pts; k=(s1.ravel()>0)&(s0.ravel()>0)&(fb<.25)&(np.abs(d).max(1)<9)&(K[n][pts[:,1].astype(int),pts[:,0].astype(int)]>0)&have[pts[:,1].astype(int),pts[:,0].astype(int)]
        if k.sum()<40: continue
        # coherent with its neighbours
        idx=np.where(k)[0]; from scipy.spatial import cKDTree; T=cKDTree(pts[idx]); _,nb=T.query(pts[idx],min(12,len(idx))); md=np.median(d[idx][nb],1); keep=np.linalg.norm(d[idx]-md,axis=1)<1.0; idx=idx[keep]; q1=p1[idx,0]
        mp=lambda A:np.stack([cv2.remap(A[...,e].astype(np.float32),q1[:,0].reshape(-1,1),q1[:,1].reshape(-1,1),cv2.INTER_LINEAR).ravel() for e in range(A.shape[-1])],1)
        if len(idx)>32000: continue
        g,_=proj(C[n],torch.from_numpy(mp(Pc)).to(DEV)); g=g.cpu().numpy(); px=np.stack([(g[:,0]+1)/2*C[n].W,(g[:,1]+1)/2*C[n].H],1); obs.append((n,np0+idx,px,np.median(np.linalg.norm(d[idx],axis=1)))); print('%s %d %.2f'%(n,len(idx),obs[-1][3]),end='; ',flush=True)
    np0+=len(pts); print()
Z=np.load(tag+'2.npz') if os.path.exists(tag+'2.npz') else np.load('a2.npz'); H=cv2.GaussianBlur(cv2.medianBlur(Z['H'],5),(0,0),1.2); cell=.005; g=(cv2.blur(Z['cf'],(9,9))>.15); follow(face.M,H,cell,14,31,g)
if os.path.exists('k1.npz') and not os.environ.get('NOROCK'): Z=np.load('k1.npz'); follow(rock.M,cv2.GaussianBlur(cv2.medianBlur(Z['H'],5),(0,0),1.5),.018,8,25,cv2.blur(Z['cf'],(9,9))>.3)
X=np.concatenate(PT); names=[n for n in names if any(o[0]==n for o in obs)]; ci={n:i for i,n in enumerate(names)}; c=np.concatenate([np.full(len(o[1]),ci[o[0]]) for o in obs]); p=np.concatenate([o[1] for o in obs]); q=np.concatenate([o[2] for o in obs]); print('cams',len(names),'obs',len(c),'%.0f s'%(time.time()-t0))
n_=np.bincount(p,minlength=len(X)); k=n_[p]>=3; c,p,q=c[k],p[k],q[k]; use=np.unique(p); inv=np.full(len(X),-1); inv[use]=np.arange(len(use)); p=inv[p]; X=X[use]
WH=np.array([J[n]['wh'] for n in names],float); L=WH.max(1); D=13
P0=np.array([np.r_[R.from_matrix(J[n]['R']).as_rotvec(),J[n]['t'],np.log(J[n]['f']),J[n]['k'],J[n].get('k2',0),(np.array(J[n]['c'])-np.array(J[n]['wh'])/2)/max(J[n]['wh']),J[n].get('p',[0,0])] for n in names]); C_=P0.copy(); X0=X.copy(); sc=L/3000; w=1/sc[c]
def f(C,X,c=c,p=p,q=q,w=w):
    r=np.einsum('kij,kj->ki',R.from_rotvec(C[:,:3]).as_matrix()[c],X[p])+C[c,3:6]; u=r[:,0]/r[:,2];v=r[:,1]/r[:,2]; r2=u*u+v*v; g=1+C[c,7]*r2+C[c,8]*r2*r2; ud=u*g+2*C[c,11]*u*v+C[c,12]*(r2+2*u*u); vd=v*g+C[c,11]*(r2+2*v*v)+2*C[c,12]*u*v; F_=np.exp(C[c,6]); return np.stack([(ud*F_+WH[c,0]/2+C[c,9]*L[c]-q[:,0])*w,(vd*F_+WH[c,1]/2+C[c,10]*L[c]-q[:,1])*w],1)
PRI=np.array([0,0,0,0,0,0,4e3,3e3,3e3,1e6,1e6,3e6,3e6],float); WX=.02/ (.01**2)      # calm priors on the lens; the points held loosely where they were (1 cm), which keeps the frame
def rob(e): return 2*(np.sqrt(1+(e**2).sum(1)/.5)-1)*.5
def cost(C,X): return rob(f(C,X)).sum()+(((C-P0)**2)*PRI)[:,6:7].sum()+((C[:,7:]**2)*PRI[7:]).sum()+WX*((X-X0)**2).sum()*.01
e=f(C_,X); cc=cost(C_,X); lam=1e-4; nc=len(names); print('start median %.2f'%np.median(np.linalg.norm(e,axis=1)))
for it in range(30):
    W=1/np.sqrt(1+(e**2).sum(1)/.5); m=len(e); Jc=np.zeros((m,2,D)); Jp=np.zeros((m,2,3)); h=1e-6
    for a in range(D): C2=C_.copy();C2[:,a]+=h; Jc[:,:,a]=(f(C2,X)-e)/h
    for a in range(3): X2=X.copy();X2[:,a]+=h; Jp[:,:,a]=(f(C_,X2)-e)/h
    V=np.zeros((len(X),3,3));np.add.at(V,p,np.einsum('mai,maj,m->mij',Jp,Jp,W)); V+=np.eye(3)*WX*.01; gp=np.zeros((len(X),3));np.add.at(gp,p,np.einsum('mai,ma,m->mi',Jp,e,W)); gp+=WX*.01*(X-X0); U=np.zeros((nc,D,D));np.add.at(U,c,np.einsum('mai,maj,m->mij',Jc,Jc,W)); gc=np.zeros((nc,D));np.add.at(gc,c,np.einsum('mai,ma,m->mi',Jc,e,W)); 
    for a in range(6,D): U[:,a,a]+=PRI[a]; gc[:,a]+=PRI[a]*(C_[:,a]-(P0[:,a] if a==6 else 0))
    ok=False
    for _ in range(8):
        Vi=np.linalg.inv(V+np.einsum('pii->pi',V)[:,:,None]*np.eye(3)*lam); A=np.zeros((nc*D,nc*D)); g=gc.copy(); B=np.einsum('mai,maj,m->mij',Jc,Jp,W); BV=np.einsum('mij,mjk->mik',B,Vi[p]); np.add.at(g,c,-np.einsum('mik,mk->mi',BV,gp[p]))
        import scipy.sparse as sp; Bs=sp.bsr_matrix((np.eye(1)[[0]]*0,([0],[0])),shape=(nc*D,len(X)*3)) if False else None
        ri=(c[:,None,None]*D+np.arange(D)[None,:,None]).repeat(3,2); ci_=(p[:,None,None]*3+np.arange(3)[None,None,:]).repeat(D,1); S1=sp.csr_matrix((BV.ravel(),(ri.ravel(),ci_.ravel())),shape=(nc*D,len(X)*3)); S2=sp.csr_matrix((B.ravel(),(ri.ravel(),ci_.ravel())),shape=(nc*D,len(X)*3)); A=-(S1@S2.T).toarray()
        for a in range(nc): A[a*D:a*D+D,a*D:a*D+D]+=U[a]+np.diag(np.diag(U[a])*lam+1e-9)
        dc=-np.linalg.solve(A,g.ravel()).reshape(nc,D); t_=gp.copy(); np.add.at(t_,p,np.einsum('mij,mi->mj',B,dc[c])); dX=-np.einsum('pij,pj->pi',Vi,t_); c2=cost(C_+dc,X+dX)
        if c2<cc: ok=True;break
        lam*=8
    if not ok: break
    rel=(cc-c2)/cc; C_+=dc;X=X+dX;e=f(C_,X);cc=c2;lam=max(lam/6,1e-9)
    if rel<1e-5: break
en=np.linalg.norm(e,axis=1); print('end it',it,'median %.2f px at 3000 wide'%np.median(en),{n:'%.2f/%d'%(np.median(en[c==i]) if (c==i).any() else 9,(c==i).sum()) for n,i in ci.items()}); print('points moved median mm %.1f'%(np.median(np.linalg.norm(X-X0,axis=1))*1000),'%.0f s'%(time.time()-t0))
Jn={}
for i,n in enumerate(names):
    Ri=R.from_rotvec(C_[i,:3]).as_matrix(); t=C_[i,3:6]; Jn[n]=dict(wh=J[n]['wh'],f=float(np.exp(C_[i,6])),k=float(C_[i,7]),k2=float(C_[i,8]),c=(WH[i]/2+C_[i,9:11]*L[i]).tolist(),p=C_[i,11:13].tolist(),R=Ri.tolist(),t=t.tolist(),o=(-Ri.T@t).tolist())
json.dump(Jn,open(out,'w'))
