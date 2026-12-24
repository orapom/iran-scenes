import numpy as np,torch,torch.nn.functional as F,json,math,cv2
import os
LO=np.array([-1.75,-.10,-1.0]);HI=np.array([1.55,7.05,1.05]); GROUND=bool(os.environ.get('GROUND'))
if GROUND: LO=np.array([-4.2,-.8,-4.2]);HI=np.array([4.2,1.5,4.7])
PH={'hk1':'st-hk1','hk2':'st-hk2','hk3':'st-hk3','hk4':'st-hk4','hk6':'st-hk6','hk7':'st-hk7','2015':'st-2015','2016':'st-2016','man':'statue-with-man','pan43':'st-pan43','pan44':'st-pan44','pan46':'st-pan46','hadi6':'st-hadi6','hadi7':'st-hadi7','c2011':'cave-2011','ohf':'old-head-front','ofront':'old-front-1970s','panw':'cave-pan-gh','hk8':'st-hk8','hk9':'st-hk9'}
class Cam:
    def __init__(s,n,c,wh,scale=1.0): s.n=n; s.R=np.array(c['R']);s.t=np.array(c['t']);s.f=c['f']*scale;s.k=c['k'];s.W,s.H=[int(round(v*scale)) for v in wh];s.o=-s.R.T@s.t; s.s=scale; s.cx=s.W/2+c['pp'][0]*scale; s.cy=s.H/2+c['pp'][1]*scale
    def rays(s,x0,y0,w,h,step=1.0):
        """ray directions (z=1 in the camera) of a crop's pixels"""
        u=(x0+(np.arange(w)+.5)*step-s.cx)/s.f; v=(y0+(np.arange(h)+.5)*step-s.cy)/s.f; u,v=np.meshgrid(u,v); a,b=u,v
        for _ in range(6): r=1+s.k*(a*a+b*b); a,b=u/r,v/r
        d=np.stack([a,b,np.ones_like(a)],-1); return (d@s.R).astype(np.float32)
def cams(scale=1.0,big=False):
    C=json.load(open('cams.json')); out={}
    for n,c in C.items():
        if n not in PH: continue
        im=cv2.imread(f'refs/{PH[n]}.jpg',0); out[n]=Cam(n,c,(im.shape[1]*scale,im.shape[0]*scale)); out[n].f=c['f']*scale
    return out
def image(n,cam):
    import os
    b=f'big/{PH[n]}.jpg'; im=cv2.imread(b if os.path.exists(b) and cam.W>1920*(1 if cam.H>cam.W or True else 1) else f'refs/{PH[n]}.jpg',0)
    if im.shape!=(cam.H,cam.W): im=cv2.resize(im,(cam.W,cam.H),interpolation=cv2.INTER_AREA if im.shape[1]>cam.W else cv2.INTER_CUBIC)
    return im
class Grid:
    def __init__(s,cell): s.cell=cell; s.n=np.ceil((HI-LO)/cell).astype(int)+1; s.f=None
    def sample(s,P,f=None):
        """P (...,3) torch -> trilinear value"""
        f=s.f if f is None else f; g=(P-torch.tensor(LO,dtype=torch.float32))/s.cell; g=g/torch.tensor(s.n-1,dtype=torch.float32)*2-1; sh=g.shape[:-1]
        return F.grid_sample(f[None,None],g.reshape(1,1,1,-1,3).flip(-1),align_corners=True,padding_mode='border').reshape(sh)
    def grad(s,P,h=None,f=None):
        h=h or s.cell; E=torch.eye(3)*h; return torch.stack([s.sample(P+E[i],f)-s.sample(P-E[i],f) for i in range(3)],-1)/(2*h)
    def cast(s,cam,x0,y0,w,h,step=1.0,it=90,near=None):
        """sphere tracing: the depth (camera z) of the surface at every pixel, nan where missed"""
        d=torch.from_numpy(cam.rays(x0,y0,w,h,step)).reshape(-1,3); o=torch.tensor(cam.o,dtype=torch.float32); L=d.norm(dim=1)
        a=(torch.tensor(LO,dtype=torch.float32)-o)/d; b=(torch.tensor(HI,dtype=torch.float32)-o)/d; t0=torch.minimum(a,b).amax(1).clamp(min=.3); t1=torch.maximum(a,b).amin(1); t=t0.clone(); act=torch.nonzero(t0<t1)[:,0]; hit=torch.zeros(len(d),dtype=torch.bool)
        for k in range(it):
            if not len(act): break
            v=s.sample(o+d[act]*t[act,None]); t[act]+=v/L[act]*.92; done=v.abs()<s.cell*.04; hit[act[done]]=True; act=act[(~done)&(t[act]<t1[act])]
        r=v.new_full((len(d),),float('nan')) if False else torch.full((len(d),),float('nan')); hit[act]=s.sample(o+d[act]*t[act,None]).abs()<s.cell*.6 if len(act) else hit[act]; r[hit]=t[hit]; return r.reshape(h,w),d.reshape(h,w,3)
def base(cell):
    g=Grid(cell); ax=[torch.tensor(LO[i]+cell*np.arange(g.n[i]),dtype=torch.float32) for i in range(3)]; g.f=torch.full(tuple(g.n),.19)
    for nm in ('body','head'):
        z=np.load(f'vol-{nm}.npz'); f=torch.from_numpy(z['f']); lo,c=z['lo'],float(z['cell']); band=float(f.max()); hi=lo+c*(np.array(f.shape)-1)
        i0=np.maximum(np.ceil((lo-LO)/cell),0).astype(int); i1=np.minimum(np.floor((hi-LO)/cell)+1,g.n).astype(int); sl=tuple(slice(a,b) for a,b in zip(i0,i1)); P=torch.stack(torch.meshgrid(*[a[s_] for a,s_ in zip(ax,sl)],indexing='ij'),-1)
        q=((P-torch.tensor(lo,dtype=torch.float32))/c)/torch.tensor(np.array(f.shape)-1,dtype=torch.float32)*2-1; v=F.grid_sample(f[None,None],q[None].flip(-1),align_corners=True,padding_mode='border')[0,0]
        v=torch.where(v>=band*.98,torch.tensor(.19),v); g.f[sl]=torch.minimum(g.f[sl],v)
    return g
