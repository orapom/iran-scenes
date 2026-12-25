# dense.py <h.npz> <cams-out.json> [search px]: points followed through all photos laid on the surface, then all cameras solved again on them
import sys,math; from scipy.ndimage import map_coordinates; from sweep import *; from ortho import ortho; from scipy.spatial.transform import Rotation as R
cell=.003; h=int(round((V1-V0)/cell)); w=int(round((U1-U0)/cell)); H=np.load(sys.argv[1])['H']; k=max(3,int(round(.05/((U1-U0)/H.shape[1])))|1); H=cv2.GaussianBlur(cv2.medianBlur(H,5),(0,0),k/5.); H=cv2.resize(H,(w,h),interpolation=cv2.INTER_LINEAR); SR=int(sys.argv[3]) if len(sys.argv)>3 else 8
cl=cv2.createCLAHE(3,(24,10)); O={}
for n in VIEW: o,m=ortho(H,cell,n); O[n]=(cv2.GaussianBlur(o,(0,0),.8).astype(np.float32),m)
G=[]; hw=13; rng=np.random.default_rng(1)
for y in range(40,h-40,16):
    for x in range(40,w-40,16): G.append((x+int(rng.integers(-5,6)),y+int(rng.integers(-5,6))))
obs=[]; np_=0
for x,y in G:
    s=slice(y-hw,y+hw+1),slice(x-hw,x+hw+1); r=None
    for n in VIEW[:-2]:
        o,m=O[n]
        if m[s].all() and o[s].std()>4: r=n; break
    if r is None: continue
    t=O[r][0][s]; row=[(r,0.,0.)]; g=hw+SR; q=slice(y-g,y+g+1),slice(x-g,x+g+1)
    if y-g<0 or x-g<0 or y+g>=h or x+g>=w: continue
    for n in VIEW:
        if n==r or not O[n][1][q].all(): continue
        a=O[n][0][q]
        if a.std()<1.5: continue
        c=cv2.matchTemplate(a,t,cv2.TM_CCOEFF_NORMED); _,v,_,(i,j)=cv2.minMaxLoc(c)
        if v<.72 or i<1 or j<1 or i>2*SR-1 or j>2*SR-1: continue
        dx=(c[j,i-1]-c[j,i+1])/(2*(c[j,i-1]-2*v+c[j,i+1])+1e-9); dy=(c[j-1,i]-c[j+1,i])/(2*(c[j-1,i]-2*v+c[j+1,i])+1e-9); row.append((n,i-SR+dx,j-SR+dy))
    if len(row)>=3: obs.append((x,y,row))
print('points',len(obs),'obs',sum(len(o[2]) for o in obs),{n:sum(1 for o in obs for r in o[2] if r[0]==n) for n in VIEW})
sh={n:np.array([r[1:] for o in obs for r in o[2] if r[0]==n]) for n in VIEW}; print('shift px median',{n:np.median(s,0).round(2).tolist() for n,s in sh.items() if len(s)})
Hi=lambda x,y: map_coordinates(H,[y,x],order=1,mode='nearest')
ci={n:i for i,n in enumerate(VIEW)}; oc=[];op=[];xs=[];ys=[]
for i,(x,y,r) in enumerate(obs):
    for n,dx,dy in r: oc.append(ci[n]);op.append(i);xs.append(x+dx);ys.append(y+dy)
oc=np.array(oc);op=np.array(op);xs=np.array(xs);ys=np.array(ys); Pw=np.c_[U0+(xs+.5)*cell,V1-(ys+.5)*cell,Hi(xs,ys)]; X=np.array([[U0+(x+.5)*cell,V1-(y+.5)*cell,H[y,x]] for x,y,_ in obs])
D=11; CC=[]; 
for n in VIEW: j=J[n]; CC.append([*R.from_matrix(np.array(j['R'])).as_rotvec(),*j['t'],math.log(j['f']),j['k'],j['c'][0],j['c'][1],j.get('k2',0)])
CC=np.array(CC); L=np.array([max(J[n]['wh']) for n in VIEW]); mid=np.array([np.array(J[n]['wh'])/2 for n in VIEW])
pxs=np.array([max(1.,.0016*1000/C[n].mm)/C[n].s for n in VIEW])   # what a careful match is worth, in the solve's pixels: 1.6 mm on the wall or a pixel of the photo
def f(C,P,c=None,p=None): c=oc if c is None else c; p=op if p is None else p; r=np.einsum('kij,kj->ki',R.from_rotvec(C[:,:3]).as_matrix()[c],P[p])+C[c,3:6]; u=r[:,:2]/r[:,2:]; r2=(u**2).sum(1); return u*((1+C[c,7]*r2+C[c,10]*r2*r2)*np.exp(C[c,6]))[:,None]+C[c,8:10]
q=np.zeros((len(oc),2)); q=f(CC,Pw,oc,np.arange(len(oc))); on=np.ones(len(oc),bool)
from json import load; FE=dict(c56=34/23.6,c59=52/23.6,c62=42/23.6,c63=18/23.6*4928/4860,c106=.751,c144=18/23.5,c146=18/23.5,c147=38/23.5,c148=30/23.5,c149=52/23.5,c354=50/23.5); lf=np.array([math.log(FE[n]*max(J[n]['wh'])) if n in FE else 0 for n in VIEW]); WF=np.array([(1/.012)**2*300 if n in FE else 0 for n in VIEW]); WP=300/(.006*L)**2; WK2=300/.15**2; WK=300/.3**2; f0=X.copy()
def ba(C_,X,it,tau):
    use=on; c=oc[use];p=op[use];qq=q[use];w=1/pxs[c]; nc=len(VIEW); lam=1e-4
    F_=lambda C,P:(f(C,P,c,p)-qq)*w[:,None]; rob=lambda e:2*tau**2*(np.sqrt(1+(e**2).sum(1)/tau**2)-1); w0=1/.03**2*.02
    PR=lambda C,P:(((C[:,8:10]-mid)**2).sum(1)*WP).sum()+(C[:,7]**2*WK).sum()+(C[:,10]**2*WK2).sum()+((C[:,6]-lf)**2*WF).sum()+(((P-f0)**2).sum()*w0)
    C=C_.copy();P=X.copy(); e=F_(C,P); cost=rob(e).sum()+PR(C,P); hs=np.array([1e-6]*8+[1e-3,1e-3,1e-6])
    for k_ in range(it):
        W=1/np.sqrt(1+(e**2).sum(1)/tau**2); m=len(e); Jc=np.zeros((m,2,D)); Jp=np.zeros((m,2,3))
        for k in range(D): C2=C.copy(); C2[:,k]+=hs[k]; Jc[:,:,k]=(F_(C2,P)-e)/hs[k]
        for k in range(3): P2=P.copy(); P2[:,k]+=1e-6; Jp[:,:,k]=(F_(C,P2)-e)/1e-6
        V=np.zeros((len(P),3,3)); np.add.at(V,p,np.einsum('mai,maj,m->mij',Jp,Jp,W)); V+=np.eye(3)*w0; gp=(P-f0)*w0; np.add.at(gp,p,np.einsum('mai,ma,m->mi',Jp,e,W)); U=np.zeros((nc,D,D)); np.add.at(U,c,np.einsum('mai,maj,m->mij',Jc,Jc,W)); gc=np.zeros((nc,D)); np.add.at(gc,c,np.einsum('mai,ma,m->mi',Jc,e,W))
        for k,wt,z in ((7,WK,0),(10,WK2,0),(6,WF,lf),(8,WP,mid[:,0]),(9,WP,mid[:,1])): U[:,k,k]+=wt; gc[:,k]+=wt*(C[:,k]-z)
        B=np.zeros((len(P),nc,D,3)); np.add.at(B,(p,c),np.einsum('mai,maj,m->mij',Jc,Jp,W)); ok=False
        for _ in range(8):
            Vi=np.linalg.inv(V+np.einsum('pii->pi',V)[:,:,None]*np.eye(3)*lam); Y=np.einsum('pcij,pjk->pcik',B,Vi); A=-np.einsum('pcik,pdjk->cidj',Y,B,optimize=True); g=gc-np.einsum('pcik,pk->ci',Y,gp)
            for k in range(nc): A[k,:,k,:]+=U[k]+np.diag(np.diag(U[k]))*lam+np.eye(D)*1e-9
            dc=-np.linalg.solve(A.reshape(nc*D,-1),g.reshape(-1)).reshape(nc,D); dp=-np.einsum('pij,pj->pi',Vi,gp+np.einsum('pcij,ci->pj',B,dc)); e2=F_(C+dc,P+dp); c2=rob(e2).sum()+PR(C+dc,P+dp)
            if c2<cost: ok=True;break
            lam*=8
        if not ok: break
        rel=(cost-c2)/cost; C=C+dc;P=P+dp;e=e2;cost=c2;lam=max(lam/8,1e-10)
        if rel<1e-5: break
    en=np.linalg.norm(e,axis=1); print('BA it',k_,'obs',len(e),'cost %.0f'%cost,'median (in 1.6 mm or pixels) %.3f'%np.median(en),{n:'%.2f/%d'%(np.median(en[c==i]) if (c==i).any() else 9,(c==i).sum()) for n,i in ci.items()},flush=True); return C,P
e=np.linalg.norm(f(CC,X)-q,axis=1)/pxs[oc]; print('before',{n:'%.2f'%np.median(e[oc==i]) for n,i in ci.items() if (oc==i).any()})
for tau,cut in ((1.,9),(.6,2.5),(.5,1.6)):
    CC,X=ba(CC,X,25,tau); e=np.linalg.norm(f(CC,X)-q,axis=1)/pxs[oc]; on=e<cut; n_=np.bincount(op[on],minlength=len(X)); on&=n_[op]>=3
# keep the panel's frame: similarity back onto the old points is held by the weak pull on f0
out={}
for n,i in ci.items():
    c=CC[i]; out[n]=dict(R=R.from_rotvec(c[:3]).as_matrix().tolist(),t=c[3:6].tolist(),f=math.exp(c[6]),k=c[7],k2=c[10],c=c[8:10].tolist(),wh=J[n]['wh']); print(n,'f/L %.3f (%.3f)'%(math.exp(c[6])/L[i],FE.get(n,0)),'k %.3f %.3f'%(c[7],c[10]),'c',((c[8:10]-mid[i])/L[i]*100).round(2),'eye',(-np.array(out[n]['R']).T@c[3:6]).round(2))
json.dump(out,open(sys.argv[2],'w')); d=X-f0; print('points moved mm: median',(np.median(d,0)*1000).round(2),'spread',(d.std(0)*1000).round(1)); np.savez('dense.npz',X=X,d=d)
