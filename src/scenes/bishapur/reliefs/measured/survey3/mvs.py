# depth of a curved face: at every step of depth all photos are laid on it and compared; surface given by a Map (points and outward ways)
import torch,torch.nn.functional as F,numpy as np,json,cv2,os,time
DEV='mps'
class Cam: pass
def cams(names,js):
    J=json.load(open(js)); C={}
    for n in names:
        j=J[n]; f=f'big/{n}.jpg' if os.path.exists(f'big/{n}.jpg') else f'../../refs/raw/{n}.jpg'; im=cv2.imread(f,0).astype(np.float32)/255; c=Cam(); c.n=n; c.W,c.H=j['wh']; c.s=im.shape[1]/c.W; c.f=j['f'];c.k=j['k'];c.k2=j.get('k2',0.);c.p=j.get('p',[0.,0.]);c.c=j['c']; c.R=torch.tensor(j['R'],dtype=torch.float32,device=DEV); c.t=torch.tensor(j['t'],dtype=torch.float32,device=DEV); c.o=torch.tensor(j['o'],dtype=torch.float32,device=DEV); c.im=im; c.lv={}; C[n]=c
    return C
def proj(c,P):
    q=P@c.R.T+c.t; z=q[...,2].clamp(min=.05); u=q[...,0]/z; v=q[...,1]/z; r2=u*u+v*v; r=1+c.k*r2+c.k2*r2*r2; ud=u*r+2*c.p[0]*u*v+c.p[1]*(r2+2*u*u); vd=v*r+c.p[0]*(r2+2*v*v)+2*c.p[1]*u*v; g=torch.stack([(ud*c.f+c.c[0])/c.W*2-1,(vd*c.f+c.c[1])/c.H*2-1],-1); bad=(q[...,2]<.3)|(r2>1.2); return torch.where(bad[...,None],torch.full_like(g,9.),g),z
def tex(c,cell,mm):       # picture shrunk to what one cell can hold; mm: metres a pixel there
    k=max(1,cell/mm*.8); k=2**(round(np.log2(k)*2)/2) 
    if k<1.15: k=1
    if k not in c.lv:
        if len(c.lv)>2: c.lv.clear()
        im=c.im if k==1 else cv2.resize(c.im,None,fx=1/k,fy=1/k,interpolation=cv2.INTER_AREA); c.lv[k]=torch.from_numpy(im)[None,None].to(DEV)
    return c.lv[k]
def box(x,w): return F.avg_pool2d(F.pad(x[None],(w//2,)*4,mode='reflect'),w,stride=1)[0]
def sgm(cost,P1,P2):
    S=torch.zeros_like(cost)
    for ax,rev in ((0,0),(0,1),(1,0),(1,1)):
        c=cost if ax==0 else cost.transpose(0,1); n=c.shape[0]; L=torch.empty_like(c); prev=None
        for i in (range(n) if not rev else range(n-1,-1,-1)):
            if prev is None: L[i]=c[i]
            else: m=prev.amin(1,keepdim=True); a=F.pad(prev,(1,1),value=9.); L[i]=c[i]+torch.minimum(torch.minimum(prev,torch.minimum(a[:,:-2],a[:,2:])+P1),m+P2)-m
            prev=L[i]
        S+=L if ax==0 else L.transpose(0,1)
    return S
def samp(c,P,cell,mm): g,z=proj(c,P); return F.grid_sample(tex(c,cell,mm),g[None],align_corners=False,padding_mode='border')[0,0],(g.abs()<.995).all(-1)
def hidden(c,P,q=6,tol=.012,hw=700):   # what stands before a point as seen from this camera (coarse depth picture of the surface itself)
    g,z=proj(c,P); h=int(hw*c.H/c.W); B=torch.full((h*hw,),1e9,device=DEV); ok=(g.abs()<.999).all(-1); ix=((g[...,0]+1)*.5*hw).long().clamp(0,hw-1); iy=((g[...,1]+1)*.5*h).long().clamp(0,h-1); idx=(iy*hw+ix)[ok]; B.scatter_reduce_(0,idx,z[ok],'amin'); B=B.view(h,hw); B=torch.where(B>1e8,torch.zeros_like(B),B); far=-F.max_pool2d(-torch.where(B==0,torch.full_like(B,1e9),B)[None,None],3,1,1)[0,0]
    zb=far.view(-1)[iy*hw+ix]; px=z/(c.f/c.W*hw); return ok&(z>zb+tol+2.5*px)
def surfn(P):
    dx=F.pad(P[:,2:]-P[:,:-2],(0,0,1,1),mode='replicate') if False else torch.gradient(P,dim=1)[0]; dy=torch.gradient(P,dim=0)[0]; n=torch.cross(dy,dx,dim=-1); return n/(n.norm(dim=-1,keepdim=True)+1e-9)
def level(M,C,cell,H0,rng,step,win,P1,P2,vis=None,big=.4,tile=560,pad=24,wpow=1.2,views=None,maxv=20):
    """M(rows, cols, cell, H) -> points; H0 heights, row 0 on top"""
    views=views or list(C); h,w=H0.shape; offs=torch.arange(-rng,rng+1e-6,step); D=len(offs); HH=np.zeros((h,w),np.float32); CF=np.zeros((h,w),np.float32); NN=np.zeros((h,w),np.float32)
    for ty in range(0,h,tile):
        for tx in range(0,w,tile):
            j0,j1,i0,i1=max(ty-pad,0),min(ty+tile+pad,h),max(tx-pad,0),min(tx+tile+pad,w); base=torch.from_numpy(H0[j0:j1,i0:i1].astype(np.float32)).to(DEV); r_=torch.arange(j0,j1,device=DEV);c_=torch.arange(i0,i1,device=DEV); Pb=M(r_,c_,cell,base); Pn=M(r_,c_,cell,base+.01); nrm=(Pn-Pb); nrm=nrm/nrm.norm(dim=-1,keepdim=True); use=[]
            for n in views:
                c=C[n]; g,z=proj(c,Pb); inn=(g.abs()<.995).all(-1)
                if inn.float().mean()<.04: continue
                d=c.o-Pb; cs=((d*nrm).sum(-1)/d.norm(dim=-1)).clamp(min=0); mm=z/(c.f*c.s); wt=(1/mm.clamp(min=cell*.7))**wpow*cs**2*inn*(cs>.15)
                if vis is not None: wt=wt*F.interpolate(torch.from_numpy(vis[n].astype(np.float32))[None,None].to(DEV),size=(h,w),mode='bilinear')[0,0,j0:j1,i0:i1]
                use.append((float(wt.sum()),n,wt,float(mm[inn].median())))
            if len(use)<2: HH[ty:ty+tile,tx:tx+tile]=H0[ty:ty+tile,tx:tx+tile]; continue
            use=sorted(use,key=lambda q:-q[0])[:maxv]; wv=torch.stack([q[2] for q in use]); wv=wv/wv.amax(0,keepdim=True).clamp(min=1e-6); vol=torch.empty((j1-j0,i1-i0,D),device=DEV)
            for k,o in enumerate(offs):
                P=M(r_,c_,cell,base+float(o)); Zs=[];Ms=[]
                for _,n,wt,mm in use: a,inn=samp(C[n],P,cell,mm); Zs.append(a);Ms.append(inn.float())
                Z=torch.stack(Zs);W=torch.stack(Ms)*wv; m=box(Z,win); s=torch.sqrt((box(Z*Z,win)-m*m).clamp(min=2e-6)); z=(Z-m)/s; A=(z*W).sum(0); raw=(A*A-(z*z*W*W).sum(0))[None]; den=(W.sum(0)**2-(W*W).sum(0)).clamp(min=.02); vol[...,k]=(box(raw,win)[0]*(1-big)+box(raw,win*2+3)[0]*big)/den
            cost=(1-vol)*.5; S=sgm(cost,P1,P2); b=S.argmin(-1); bi=b.clamp(1,D-2)[...,None]; c0,c1,c2=(S.gather(-1,bi+q)[...,0] for q in (-1,0,1)); sub=((c0-c2)/(2*(c0-2*c1+c2)).clamp(min=1e-6)).clamp(-.6,.6); out=base-rng+(bi[...,0]+sub)*step; conf=vol.gather(-1,b[...,None])[...,0]; conf=torch.where((b<=0)|(b>=D-1),conf*.3,conf); nv=(wv>.15).float().sum(0)
            y,x=slice(ty-j0,min(ty+tile,h)-j0),slice(tx-i0,min(tx+tile,w)-i0); HH[ty:ty+tile,tx:tx+tile]=out[y,x].cpu(); CF[ty:ty+tile,tx:tx+tile]=conf[y,x].cpu(); NN[ty:ty+tile,tx:tx+tile]=nv[y,x].cpu(); del vol,S,cost; torch.mps.empty_cache()
    return HH,CF,NN
def agree(M,C,cell,H,win):
    h,w=H.shape; r_=torch.arange(h,device=DEV);c_=torch.arange(w,device=DEV); P=M(r_,c_,cell,torch.from_numpy(H.astype(np.float32)).to(DEV)); Z=[];Ms=[];W=[]
    for n,c in C.items():
        g,z=proj(c,P); mm=z/(c.f*c.s); inn=(g.abs()<.995).all(-1); m0=float(mm[inn].median()) if inn.any() else .01; a=F.grid_sample(tex(c,cell,m0),g[None],align_corners=False,padding_mode='border')[0,0]; Z.append(a);Ms.append(inn.float()*(~hidden(c,P)).float());W.append(1/mm.clamp(min=cell*.7))
    Z=torch.stack(Z);Ms=torch.stack(Ms);W=torch.stack(W)*Ms; m=box(Z,win); s=torch.sqrt((box(Z*Z,win)-m*m).clamp(min=2e-6)); z=(Z-m)/s; S=(z*W).sum(0); R={}
    for q,n in enumerate(C): o=S-z[q]*W[q]; mo=box(o[None],win)[0]; so=torch.sqrt((box((o*o)[None],win)[0]-mo**2).clamp(min=1e-6)); R[n]=((box((o*z[q])[None],win)[0]/so).clamp(0,1)*Ms[q]).cpu().numpy()
    return R
def shade3(P,l=(-.55,.6,.6)):
    n=surfn(P).cpu().numpy(); l=np.array(l)/np.linalg.norm(l); return np.clip(n@l,0,1)
def shadeh(H,cell,l=(-.55,.6,.6)):
    gy,gx=np.gradient(H,cell); k=1/np.sqrt(1+gx*gx+gy*gy); l=np.array(l)/np.linalg.norm(l); return np.clip((-gx*l[0]+gy*l[1]+l[2])*k,0,1)
