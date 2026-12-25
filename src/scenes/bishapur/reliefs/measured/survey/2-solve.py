# all cameras of relief II together: start from the flat panel (last pass's homography of f163), then points and cameras by least squares
import numpy as np,json,cv2,math,sys,pickle
from scipy.spatial.transform import Rotation as R
Z=np.load('match.npz'); K={k[2:]:Z[k] for k in Z.files if k[:2]=='K_'}; S={n:Z['S_'+n] for n in K}
FM=dict(c56=34/23.6,c59=52/23.6,c62=42/23.6,c63=18/23.6*4928/4860,c96=9/9.8,c106=.751,c107=13/36,c144=18/23.5,c146=18/23.5,c147=38/23.5,c148=30/23.5,c149=52/23.5,c354=50/23.5)   # focal length over the picture's long side
FM['c96']=91/36*4032/4032*36/36 if False else None
FM={k:v for k,v in FM.items() if v}
par={}
def fd(a):
    while par.setdefault(a,a)!=a: par[a]=par[par[a]]; a=par[a]
    return a
SKIP=set(sys.argv[1].split(',')) if len(sys.argv)>1 else set()
for k in Z.files:
    if k[:2]!='M_': continue
    a,b=k[2:].split()
    if a in SKIP or b in SKIP: continue
    for i,j in Z[k]: par[fd((a,int(i)))]=fd((b,int(j)))
T={}
for q in list(par): T.setdefault(fd(q),[]).append(q)
T=[t for t in T.values() if len(t)>=2 and len({c for c,_ in t})==len(t)]; print('tracks',len(T),'3+',sum(len(t)>2 for t in T),'5+',sum(len(t)>4 for t in T))
# flat start: homographies to the panel, spread from f163 over the strongest links
H0=pickle.load(open('../r2/topanel.pkl','rb')); Hp={'f163':H0['f163']}; W={}
for k in Z.files:
    if k[:2]=='M_': a,b=k[2:].split(); W[a,b]=Z[k]; W[b,a]=Z[k][:,::-1]
todo=[n for n in K if n not in SKIP and n!='f163']
while todo:
    P={n:([],[]) for n in todo}
    for n in todo:
        for m in Hp:
            if (n,m) in W: g=W[n,m]; P[n][0].append(K[n][g[:,0]]); q=np.c_[K[m][g[:,1]],np.ones(len(g))]@Hp[m].T; P[n][1].append(q[:,:2]/q[:,2:])
    n=max(todo,key=lambda n:sum(map(len,P[n][0]))); A=np.concatenate(P[n][0]);B=np.concatenate(P[n][1]); H,k=cv2.findHomography(A,B,cv2.RANSAC,.05); Hp[n]=H; todo.remove(n); print(n,len(A),int(k.sum()),end='; ')
print()
cam={}
def frompanel(n,f):
    w=S[n]; Ki=np.linalg.inv(np.array([[f,0,w[0]/2],[0,f,w[1]/2],[0,0,1.]])); G=Ki@np.linalg.inv(Hp[n]); s=2/(np.linalg.norm(G[:,0])+np.linalg.norm(G[:,1])); G=G*s
    if G[2]@[6.2,2.2,1]<0: G=-G
    r1,r2,t=G.T; M=np.stack([r1,r2,np.cross(r1,r2)],1); u,_,v=np.linalg.svd(M); M=u@np.diag([1,1,np.linalg.det(u@v)])@v; err=abs(r1@r2)+abs(np.linalg.norm(r1)-np.linalg.norm(r2)); return np.concatenate([R.from_matrix(M).as_rotvec(),t,[math.log(f),0,0,0]]),err
for n in Hp:
    L=max(S[n])
    if n in FM: cam[n],e=frompanel(n,FM[n]*L)
    else:
        o=[(frompanel(n,k*L)[1],k) for k in np.exp(np.linspace(math.log(.55),math.log(4),60))]; e,k=min(o); cam[n],_=frompanel(n,k*L)
    M=R.from_rotvec(cam[n][:3]).as_matrix(); print(n,'f/L %.2f'%(math.exp(cam[n][6])/L),'flat err %.3f'%e,'at',(-M.T@cam[n][3:6]).round(2))
def und(c,p,wh):
    u=(p-wh/2-c[8:10]*max(wh))/math.exp(c[6]); v=u.copy()
    for _ in range(6): v=u/(1+c[7]*(v**2).sum(1))[:,None]
    return v
def proj(c,X,wh):
    q=R.from_rotvec(c[:3]).apply(X)+c[3:6]; z=np.maximum(q[:,2],.05); u=q[:,:2]/z[:,None]; r2=(u**2).sum(1); return u*(1+c[7]*r2)[:,None]*math.exp(c[6])+wh/2+c[8:10]*max(wh),q[:,2]
# observations as arrays
names=list(cam); ci={n:i for i,n in enumerate(names)}; oc=np.array([ci[n] for t in T for n,_ in t]); op=np.array([i for i,t in enumerate(T) for _ in t]); oq=np.array([K[n][j] for t in T for n,j in t]); sc=np.array([max(S[n])/3000 for n in names]); sc=np.maximum(sc,.34)
WH=np.array([S[n] for n in names]); on=np.ones(len(oc),bool)
def rays():
    v=np.zeros((len(oc),2))
    for i,n in enumerate(names): k=oc==i; v[k]=und(cam[n],oq[k],S[n])
    Ms=R.from_rotvec(np.array([cam[n][:3] for n in names])).as_matrix(); O=-np.einsum('kji,kj->ki',Ms,np.array([cam[n][3:6] for n in names])); d=np.einsum('kji,kj->ki',Ms[oc],np.c_[v,np.ones(len(v))]); d/=np.linalg.norm(d,axis=1)[:,None]; return d,O
def resid(X):
    e=np.zeros(len(oc))
    for i,n in enumerate(names): k=oc==i; p,_=proj(cam[n],X[op[k]],S[n]); e[k]=np.linalg.norm(p-oq[k],axis=1)/sc[i]
    return e
def tri(thr):
    global on
    d,O=rays(); on[:]=True
    for it in range(5):
        P=np.eye(3)[None]-np.einsum('ki,kj->kij',d,d); w=on.astype(float); A=np.zeros((len(T),3,3)); b=np.zeros((len(T),3)); np.add.at(A,op,P*w[:,None,None]); np.add.at(b,op,np.einsum('kij,kj->ki',P,O[oc])*w[:,None]); X=np.linalg.solve(A+np.eye(3)*1e-7,b[...,None])[...,0]
        e=resid(X); t_=max(thr,[60,30,15,8,0][it]) ; on=e<t_
    n=np.bincount(op[on],minlength=len(T)); m=np.zeros((len(T),3)); np.add.at(m,op,d*on[:,None]); an=np.sqrt(np.clip(1-(np.linalg.norm(m,axis=1)/np.maximum(n,1))**2,0,1)); good=(n>=2)&(an>.03)&(np.abs(X[:,2])<14); on&=good[op]; return X,good
def ba(X,it,wk,wpp,wf):
    global cam
    use=np.unique(op[on]); inv=np.full(len(T),-1); inv[use]=np.arange(len(use)); c=oc[on]; p=inv[op[on]]; q=oq[on]; w=1/sc[c]; H=WH[c]/2; L=WH.max(1)
    C=np.array([cam[n] for n in names]); P=X[use].copy(); nc=len(names); D=10; lf=np.array([math.log(FM[n]*max(S[n])) if n in FM else 0 for n in names]); WF=np.array([wf if n in FM else 0 for n in names]); WP=np.array([wpp]*nc); wk=np.array([wk*(40 if math.exp(cam[n][6])/max(S[n])>1.3 else 1) for n in names])
    def f(C,P): r=np.einsum('kij,kj->ki',R.from_rotvec(C[:,:3]).as_matrix()[c],P[p])+C[c,3:6]; z=np.maximum(r[:,2],.05); u=r[:,:2]/z[:,None]; r2=(u**2).sum(1); return (u*((1+C[c,7]*r2)*np.exp(C[c,6]))[:,None]+H+C[c,8:10]*L[c][:,None]-q)*w[:,None]
    rob=lambda e:2*(np.sqrt(1+(e**2).sum(1))-1); PR=lambda C:((C[:,8:10]**2).sum(1)*WP).sum()+(C[:,7]**2*wk).sum()+((C[:,6]-lf)**2*WF).sum()+wg*(P0*0).sum()
    P0=P.copy(); wg=0; lam=1e-3; e=f(C,P); cost=rob(e).sum()+PR(C)
    for k_ in range(it):
        W=1/np.sqrt(1+(e**2).sum(1)); m=len(e); Jc=np.zeros((m,2,D)); Jp=np.zeros((m,2,3)); h=1e-6
        for k in range(D): C2=C.copy(); C2[:,k]+=h; Jc[:,:,k]=(f(C2,P)-e)/h
        for k in range(3): P2=P.copy(); P2[:,k]+=h; Jp[:,:,k]=(f(C,P2)-e)/h
        V=np.zeros((len(P),3,3)); np.add.at(V,p,np.einsum('mai,maj,m->mij',Jp,Jp,W)); gp=np.zeros((len(P),3)); np.add.at(gp,p,np.einsum('mai,ma,m->mi',Jp,e,W)); U=np.zeros((nc,D,D)); np.add.at(U,c,np.einsum('mai,maj,m->mij',Jc,Jc,W)); gc=np.zeros((nc,D)); np.add.at(gc,c,np.einsum('mai,ma,m->mi',Jc,e,W))
        U[:,7,7]+=wk; gc[:,7]+=wk*C[:,7]; U[:,6,6]+=WF; gc[:,6]+=WF*(C[:,6]-lf)
        for k in (8,9): U[:,k,k]+=WP; gc[:,k]+=WP*C[:,k]
        B=np.zeros((len(P),nc,D,3)); np.add.at(B,(p,c),np.einsum('mai,maj,m->mij',Jc,Jp,W)); ok=False
        for _ in range(8):
            Vi=np.linalg.inv(V+np.eye(3)*1e-9+np.einsum('pii->pi',V)[:,:,None]*np.eye(3)*lam); Y=np.einsum('pcij,pjk->pcik',B,Vi); A=-np.einsum('pcik,pdjk->cidj',Y,B,optimize=True); g=gc-np.einsum('pcik,pk->ci',Y,gp)
            for k in range(nc): A[k,:,k,:]+=U[k]+np.diag(np.diag(U[k]))*lam
            A=A.reshape(nc*D,-1); r0=ci['c149']*D; A[range(r0,r0+6),range(r0,r0+6)]+=1e12; A[ci['c147']*D+3,ci['c147']*D+3]+=1e12
            dc=-np.linalg.solve(A,g.reshape(-1)).reshape(nc,D); dp=-np.einsum('pij,pj->pi',Vi,gp+np.einsum('pcij,ci->pj',B,dc)); e2=f(C+dc,P+dp); c2=rob(e2).sum()+PR(C+dc)
            if c2<cost: ok=True; break
            lam*=6
        if not ok: break
        rel=(cost-c2)/cost; C=C+dc;P=P+dp;e=e2;cost=c2;lam=max(lam/8,1e-10)
        if rel<3e-6: break
    cam={n:v for n,v in zip(names,C)}; X=X.copy(); X[use]=P; en=np.linalg.norm(e,axis=1); print('BA pts',len(use),'obs',len(e),'it',k_,'median %.2f'%np.median(en),{n:'%.2f/%d'%(np.median(en[c==i]) if (c==i).any() else 9,(c==i).sum()) for n,i in ci.items()},flush=True); return X
import os
if os.environ.get('WARM'):
    J=json.load(open('cams0.json')); cam={n:np.array(J[n]['c']) for n in cam}
X,g=tri(80 if not os.environ.get('WARM') else 6); X[:,2]=np.clip(X[:,2],-15,15); print('start',g.sum(),on.sum())
X=ba(X,40,1e4,4e8,1e8) if not os.environ.get('WARM') else X
def show():
    for n in names: M=R.from_rotvec(cam[n][:3]).as_matrix(); L=max(S[n]); print('  ',n,'f/L %.3f (%.3f)'%(math.exp(cam[n][6])/L,FM.get(n,0)),'k %.3f'%cam[n][7],'c',(cam[n][8:10]*100).round(1),'at',(-M.T@cam[n][3:6]).round(2))
for thr,wk,wpp,wf in (((25,1e4,1e8,1e8),(8,3e3,4e7,3e7),(3,3e3,4e7,3e7)) if not os.environ.get('WARM') else ((6,3e3,5e6,3e6),(3,3e3,2e6,1e6),(2,3e3,2e6,1e6))):
    X,g=tri(thr); print(thr,g.sum(),on.sum())
    if g.sum()<15000: print('lost'); break
    X=ba(X,40,wk,wpp,wf); show(); k=np.zeros(len(T),bool); k[op[on]]=True; np.savez('pts.npz',X=X[k],n=np.bincount(op[on],minlength=len(T))[k]); json.dump({n:dict(c=list(map(float,cam[n])),wh=[int(x) for x in S[n]]) for n in names},open('cams0.json','w'))