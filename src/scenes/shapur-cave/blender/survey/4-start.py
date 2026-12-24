# the volumes moved onto the solved points (smoothly), as a better start for the sweeps
import sys; from vol import *; import scipy.ndimage as nd; from scipy.spatial import cKDTree
X=np.load('pts-s.npz')['X']; X=X[(np.abs(X[:,0])<1.5)&(X[:,1]>.1)&(X[:,1]<6.9)&(np.abs(X[:,2])<.9)]; z=np.load('f1.npz'); g=Grid(float(z['cell'])); g.f=torch.from_numpy(z['f'].astype(np.float32)); b0=base(.010)
# beyond its narrow band the old volumes' distances
assert tuple(b0.n)==tuple(g.n); far=g.f.abs()>.0395; g.f=torch.where(far&(b0.f.abs()>.05),b0.f,g.f)
def cor(f,X,s,rs=(.05,.10,.22,.45),q=.02):
    lo=LO; n=[int((HI[i]-LO[i])/q)+2 for i in range(3)]; E=np.zeros(n,np.float32); W=np.zeros(n,np.float32); ij=np.rint((X-lo)/q).astype(int); np.add.at(E,tuple(ij.T),s); np.add.at(W,tuple(ij.T),1); tot=np.zeros_like(E); have=np.zeros_like(E)
    for r in rs: a=nd.gaussian_filter(E,r/q,truncate=3); b=nd.gaussian_filter(W,r/q,truncate=3); nb=(2*math.pi)**1.5*(r/q)**3; h=np.clip(b*nb/2.5,0,1)*(1-have); tot+=a/np.maximum(b,1e-9)*h; have+=h
    return tot,q
def clean(X,s,r=.10,lim=.02):
    t=cKDTree(X); k=np.zeros(len(X),bool)
    for i,nb in enumerate(t.query_ball_point(X,r)):
        k[i]=len(nb)>=4 and abs(s[i]-np.median(s[nb]))<lim
    return k
s=g.sample(torch.tensor(X,dtype=torch.float32)).numpy(); k=np.abs(s)<.07; X,s=X[k],s[k]; k=clean(X,s,.12,.03); X,s=X[k],s[k]; print('points used',len(X))
rng=np.random.default_rng(0); hold=rng.random(len(X))<.15
def apply(f,E,q):
    # E moves the surface: new distance = old - ... (points with s>0 lie outside the volumes: the surface must come out to them)
    ax=[torch.tensor(LO[i]+g.cell*np.arange(g.n[i]),dtype=torch.float32) for i in range(3)]; Et=torch.from_numpy(E.astype(np.float32)); m=torch.tensor(np.array(E.shape)-1,dtype=torch.float32); o=f.clone()
    for i in range(0,g.n[0],24):
        P=torch.stack(torch.meshgrid(ax[0][i:i+24],ax[1],ax[2],indexing='ij'),-1); u=(P-torch.tensor(LO,dtype=torch.float32))/q/m*2-1; o[i:i+24]-=F.grid_sample(Et[None,None],u[None].flip(-1),align_corners=True,padding_mode='border')[0,0]
    return o
E,q=cor(None,X[~hold],s[~hold]); g2=Grid(.010); g2.f=apply(g.f,E,q); r=g2.sample(torch.tensor(X[hold],dtype=torch.float32)).numpy(); print('held out: before %.1f mm, after median |.| %.1f mm, 84%% %.1f'%(np.median(np.abs(s[hold]))*1000,np.median(np.abs(r))*1000,np.percentile(np.abs(r),84)*1000))
E,q=cor(None,X,s); f=apply(g.f,E,q); g2.f=f; s2=g2.sample(torch.tensor(X,dtype=torch.float32)).numpy(); E2,q=cor(None,X,s2); f=apply(f,E2,q)
np.savez('b1.npz',f=f.numpy(),cell=.010); np.savez('pts-ok.npz',X=X); print('moved up to',np.abs(E).max())
