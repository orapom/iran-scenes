# the face as heights over the panel's plane: at every depth all photos are laid on the panel and compared; coarse to fine
import torch,torch.nn.functional as F,numpy as np,json,cv2,sys,time
DEV='mps'; J=json.load(open('cams.json')); U0,U1,V0,V1=-.30,12.90,-.35,4.95
import os; CAMF=os.environ.get('CAMF','cams.json'); J=json.load(open(CAMF)); VIEW='c149 c354 c96 c147 c62 c148 c56 c59 c146 c63 c106 c371 c372 c144 f163 f159'.split()+os.environ.get('EXTRA','').split()
class Cam: pass
C={}
for n in VIEW:
    j=J[n]; im=cv2.imread(f'big/{n}.jpg' if n[0]=='c' else f'../../refs/raw/{n}.jpg',0).astype(np.float32)/255; c=Cam(); c.s=im.shape[1]/j['wh'][0]; c.R=torch.tensor(j['R'],dtype=torch.float32,device=DEV); c.t=torch.tensor(j['t'],dtype=torch.float32,device=DEV); c.f=j['f'];c.k=j['k'];c.k2=j.get('k2',0);c.c=j['c'];c.W,c.H=j['wh']; c.o=-(np.array(j['R']).T@np.array(j['t'])); c.mm=np.linalg.norm(c.o-[c.o[0],2.2,0])/(j['f']*c.s)*1000; c.im=im; C[n]=c; print(n,im.shape,'%.2f mm/px'%c.mm)
def proj(c,P):
    q=P@c.R.T+c.t; z=q[...,2].clamp(min=.1); u=q[...,0]/z; v=q[...,1]/z; r2=u*u+v*v; r=1+c.k*r2+c.k2*r2*r2; return torch.stack([(u*r*c.f+c.c[0])/c.W*2-1,(v*r*c.f+c.c[1])/c.H*2-1],-1)
def pyr(cell):
    for n,c in C.items():
        k=max(1,cell*1000/c.mm*.8); im=c.im
        if k>1.15: im=cv2.resize(im,None,fx=1/k,fy=1/k,interpolation=cv2.INTER_AREA)
        c.T=torch.from_numpy(im)[None,None].to(DEV)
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
def level(cell,H0,rng,step,win,P1,P2,vis=None,big=.4,tile=700,pad=24,views=VIEW,wpow=1.):
    """H0: start height (h,w) at this cell size; row 0 = top. returns height, confidence, per-view agreement"""
    pyr(cell); h,w=H0.shape; offs=torch.arange(-rng,rng+1e-6,step); D=len(offs); HH=np.zeros((h,w),np.float32); CF=np.zeros((h,w),np.float32); AG=np.zeros((len(views),(h+3)//4,(w+3)//4),np.float32) if vis is None else None
    for ty in range(0,h,tile):
        for tx in range(0,w,tile):
            j0,j1,i0,i1=max(ty-pad,0),min(ty+tile+pad,h),max(tx-pad,0),min(tx+tile+pad,w); base=torch.from_numpy(H0[j0:j1,i0:i1]).to(DEV); uu=U0+(torch.arange(i0,i1,device=DEV)+.5)*cell; vv=V1-(torch.arange(j0,j1,device=DEV)+.5)*cell; V_,U_=torch.meshgrid(vv,uu,indexing='ij'); wv=[]
            for q,n in enumerate(views):
                wt=torch.full(base.shape,(1/max(C[n].mm,cell*700))**wpow,device=DEV)
                # looking along the face counts less
                o=C[n].o; cs=o[2]/torch.sqrt((U_-o[0])**2+(V_-o[1])**2+o[2]**2); wt=wt*cs**2; wt=wt*(torch.where(U_<3.4,.25,1.) if n=='c106' else 1.)
                if vis is not None: wt=wt*F.interpolate(torch.from_numpy(vis[q])[None,None].to(DEV),size=(h,w),mode='bilinear')[0,0,j0:j1,i0:i1]
                wv.append(wt)
            wv=torch.stack(wv); vol=torch.empty((j1-j0,i1-i0,D),device=DEV)
            for k,o in enumerate(offs):
                P=torch.stack([U_,V_,base+float(o)],-1); Zs=[];M=[]
                for n in views:
                    g=proj(C[n],P); inn=(g.abs()<.995).all(-1).float(); a=F.grid_sample(C[n].T,g[None],align_corners=False,padding_mode='border')[0,0]; Zs.append(a);M.append(inn)
                Z=torch.stack(Zs);M=torch.stack(M); m=box(Z,win); s=torch.sqrt((box(Z*Z,win)-m*m).clamp(min=1e-6)); z=(Z-m)/s; ww=M*wv; A=(z*ww).sum(0); raw=(A*A-(z*z*ww*ww).sum(0))[None]; den=(ww.sum(0)**2-(ww*ww).sum(0)).clamp(min=1e-3*ww.max()); vol[...,k]=(box(raw,win)[0]*(1-big)+box(raw,win*2+3)[0]*big)/den
            cost=(1-vol)*.5; S=sgm(cost,P1,P2); b=S.argmin(-1); bi=b.clamp(1,D-2)[...,None]; c0,c1,c2=(S.gather(-1,bi+q)[...,0] for q in (-1,0,1)); sub=((c0-c2)/(2*(c0-2*c1+c2)).clamp(min=1e-6)).clamp(-.6,.6); out=base-rng+(bi[...,0]+sub)*step; conf=vol.gather(-1,b[...,None])[...,0]; conf=torch.where((b<=0)|(b>=D-1),conf*.3,conf); y,x=slice(ty-j0,min(ty+tile,h)-j0),slice(tx-i0,min(tx+tile,w)-i0); HH[ty:ty+tile,tx:tx+tile]=out[y,x].cpu(); CF[ty:ty+tile,tx:tx+tile]=conf[y,x].cpu(); del vol,S,cost; torch.mps.empty_cache()
    return HH,CF
def agree(cell,H,win,views=VIEW):
    """how well each photo agrees with the mean of all on the surface found (0..1): low where something hides the place from it"""
    pyr(cell); h,w=H.shape; b=torch.from_numpy(H).to(DEV); uu=U0+(torch.arange(w,device=DEV)+.5)*cell; vv=V1-(torch.arange(h,device=DEV)+.5)*cell; V_,U_=torch.meshgrid(vv,uu,indexing='ij'); P=torch.stack([U_,V_,b],-1); Z=[];M=[]
    for n in views: g=proj(C[n],P); M.append((g.abs()<.995).all(-1).float()); Z.append(F.grid_sample(C[n].T,g[None],align_corners=False,padding_mode='border')[0,0])
    Z=torch.stack(Z);M=torch.stack(M); m=box(Z,win); s=torch.sqrt((box(Z*Z,win)-m*m).clamp(min=1e-6)); z=(Z-m)/s*M; wt=torch.tensor([(1/max(C[n].mm,cell*700)) for n in views],device=DEV,dtype=torch.float32)[:,None,None]*M; r=[]
    for q in range(len(views)): o=(z*wt).sum(0)-z[q]*wt[q]; mo=box(o[None],win)[0]; so=torch.sqrt((box((o*o)[None],win)[0]-mo**2).clamp(min=1e-6)); r.append(((box((o*z[q])[None],win)[0])/so).clamp(0,1)*M[q])
    # hidden by geometry
    A=torch.stack(r); 
    for q,n in enumerate(views):
        o=torch.tensor(C[n].o,dtype=torch.float32,device=DEV); hid=torch.zeros_like(b)
        for st in np.geomspace(.02,1.2,14):
            d=(o-P); d=d/d.norm(dim=-1,keepdim=True); Q=P+d*float(st); gx=(Q[...,0]-U0)/(w*cell)*2-1; gy=(V1-Q[...,1])/(h*cell)*2-1; hq=F.grid_sample(b[None,None],torch.stack([gx,gy],-1)[None],align_corners=False,padding_mode='border')[0,0]; hid=torch.maximum(hid,(hq-Q[...,2]-.008))
        A[q]*=(hid<=0).float()
    return A.cpu().numpy()
def rs(a,w,h): return cv2.resize(a,(w,h),interpolation=cv2.INTER_LINEAR)
def shade(H,cell,l=(-.55,.6,.6)):
    gy,gx=np.gradient(H,cell); k=1/np.sqrt(1+gx*gx+gy*gy); l=np.array(l)/np.linalg.norm(l); return np.clip((-gx*l[0]+gy*l[1]+l[2])*k,0,1)
if __name__=='__main__':
    t0=time.time()
    def dim(c): return int(round((U1-U0)/c)),int(round((V1-V0)/c))
    c=.010; w,h=dim(c); H,cf=level(c,np.zeros((h,w),np.float32),.75,.010,9,.010,.06); print('coarse',time.time()-t0,'conf',np.median(cf)); cv2.imwrite('h0.png',shade(H,c)*255); np.savez('h0.npz',H=H,cf=cf)
    for i,(c,rng,step,win,p1,p2,med) in enumerate(((.006,.10,.005,9,.014,.10,5),(.004,.030,.0025,11,.016,.10,5),(.003,.012,.0012,11,.018,.10,3))):
        A=agree(.010,cv2.resize(H,dim(.010),interpolation=cv2.INTER_AREA),9); vis=np.stack([rs(cv2.GaussianBlur(a,(0,0),1.5),*[x//2 for x in dim(.010)]) for a in A])**1.5+.02; H=cv2.medianBlur(H,med); w,h=dim(c); H0=cv2.resize(H,(w,h),interpolation=cv2.INTER_LINEAR); H,cf=level(c,H0,rng,step,win,p1,p2,vis=vis); print(c,time.time()-t0,'conf',np.median(cf),flush=True); cv2.imwrite(f'h{i+1}.png',shade(H,c)*255); np.savez(f'h{i+1}.npz',H=H,cf=cf,vis=vis.astype(np.float32))
