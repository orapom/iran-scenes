# depth of every pixel of each photo by comparing it with its neighbours over the current surface moved in and out; then all depths into one distance field
import sys,time; from vol import *
DEV='mps'; OUT=sys.argv[1]; SRC=sys.argv[2]; RANGE=float(sys.argv[3]); STEP=float(sys.argv[4]); WIN=int(sys.argv[5]); SC=float(sys.argv[6]); CELL=float(sys.argv[7]); SMN=float(sys.argv[8]) if len(sys.argv)>8 else .03
CEN=np.array([0,0,0.]) if GROUND else np.array([0,4,0.])
REFS=['hadi6','hk1','hk3','hadi7','man','c2011','panw','hk9','hk8'] if GROUND else ['hk1','hk6','hk7','hk2','2016','man','hk3','2015','c2011','pan44','pan43','hadi6','hk9','hk8','pan46','ohf']
REFS=[n for n in REFS if n in json.load(open('cams.json'))]
big={'hadi7','panw','hk1','hk2','hk3','hk6','hk7','hk8','hk9','2015','2016','man','c2011','hadi6'}
C=cams(1.0); 
if SC!=1: C={n:Cam(n,json.load(open('cams.json'))[n],(c.W,c.H),SC if n in big else 1.0) for n,c in C.items()}
g=Grid(.008)
if SRC=='base': g=base(.010)
else: z=np.load(SRC); g=Grid(float(z['cell'])); g.f=torch.from_numpy(z['f'].astype(np.float32))
# a smooth copy gives the slope of the sweeping surface
def blur3(f,r):
    k=int(round(r/g.cell)); 
    for ax in range(3):
        for _ in range(2):
            p=[0]*6; p[(2-ax)*2]=p[(2-ax)*2+1]=k; ks=[1,1,1]; ks[ax]=2*k+1; f=F.avg_pool3d(F.pad(f[None,None],p,mode='replicate'),ks,stride=1)[0,0]
    return f
IM={n:torch.from_numpy(image(n,C[n]).astype(np.float32)/255) for n in REFS}
KW=torch.ones(1,1,WIN,1)/WIN
def box(x): return F.avg_pool2d(F.pad(x[None,None],(WIN//2,)*4,mode='reflect'),WIN,stride=1)[0,0]
def crop(c):
    B=np.array([[x,y,z] for x in (LO[0],HI[0]) for y in (LO[1],HI[1]) for z in (LO[2],HI[2])]) if GROUND else np.array([[x,y,z] for x in (-1.6,1.3) for y in (0,6.85) for z in (-.8,.6)]); q=(c.R@B.T).T+c.t; u=q[:,:2]/np.maximum(q[:,2:],.3); r=1+c.k*(u**2).sum(1); p=u*r[:,None]*c.f+[c.cx,c.cy]; a=np.floor(p.min(0)).astype(int)-4; b=np.ceil(p.max(0)).astype(int)+4; x0,y0=np.maximum(a,0); x1,y1=min(b[0],c.W),min(b[1],c.H); return int(x0),int(y0),int(x1-x0),int(y1-y0)
def project(c,P):
    R_=torch.tensor(c.R,dtype=torch.float32,device=P.device); t=torch.tensor(c.t,dtype=torch.float32,device=P.device); q=P@R_.T+t; z=q[...,2].clamp(min=.05); u=q[...,0]/z; v=q[...,1]/z; r=1+c.k*(u*u+v*v); return torch.stack([(u*r*c.f+c.cx)/c.W*2-1,(v*r*c.f+c.cy)/c.H*2-1],-1),z
def sgm(cost,P1,P2):
    """cost H,W,D -> aggregated over 4 ways"""
    H,W,D=cost.shape; S=torch.zeros_like(cost)
    for ax,rev in ((0,0),(0,1),(1,0),(1,1)):
        c=cost if ax==0 else cost.transpose(0,1); n=c.shape[0]; L=torch.empty_like(c); prev=None; o=range(n) if not rev else range(n-1,-1,-1)
        for i in o:
            if prev is None: L[i]=c[i]
            else:
                m=prev.amin(1,keepdim=True); a=F.pad(prev,(1,1),value=9.); L[i]=c[i]+torch.minimum(torch.minimum(prev,torch.minimum(a[:,:-2],a[:,2:])+P1),m+P2)-m
            prev=L[i]
        S+=L if ax==0 else L.transpose(0,1)
    return S
def top(c,k):
    '''mean of the k best along the first way (without a sort: that is slow here)'''
    out=0; c=c.clone()
    for _ in range(k): m,i=c.max(0); out=out+m; c.scatter_(0,i[None],-9.)
    return out/k
offs=np.arange(-RANGE,RANGE+1e-6,STEP); D=len(offs); res={}; T0=time.time()
for n in REFS:
    t0_=time.time(); c=C[n]; x0,y0,w,h=crop(c)
    def surf(X0,Y0,W_,H_,st_=1):
        z0,d=g.cast(c,X0,Y0,W_,H_,st_); ok=~torch.isnan(z0); zf=torch.nan_to_num(z0,nan=0.); P=torch.tensor(c.o,dtype=torch.float32)+d*zf[...,None]; N=torch.zeros_like(P)
        if ok.any(): N[ok]=F.normalize(g.grad(P[ok],SMN),dim=-1)
        V=F.normalize(d,dim=-1); return d,ok,zf,P,N,V,-(N*V).sum(-1)
    d,ok,zf,P,N,V,cs=surf(x0,y0,w//10,h//10,10)
    mm=float(np.linalg.norm(c.o-CEN))/c.f; 
    # which others see the same place at a useful angle
    sc=[]
    for m in REFS:
        if m==n: continue
        cm=C[m]; q=P[ok][::7]; uv,zz=project(cm,q); vm=F.normalize(torch.tensor(cm.o,dtype=torch.float32)-q,dim=-1); vn=-V[ok][::7]; an=torch.rad2deg(torch.acos((vm*vn).sum(-1).clamp(-1,1))); Nn=N[ok][::7]
        see=(uv.abs()<.98).all(-1)&((vm*Nn).sum(-1)>.2)&((vn*Nn).sum(-1)>.2); mmm=float(np.linalg.norm(cm.o-CEN))/cm.f; wa=torch.where(an<4,an/4,torch.where(an>24,(1-(an-24)/24).clamp(min=0),torch.tensor(1.))); sc.append((float((wa*see).mean())*min(1,(mm/mmm)**.7*1.0),m,float(an.median())))
    sc=sorted(sc,reverse=True)[:5]; sc=[s for s in sc if s[0]>.04]
    if not sc: print(n,'no partners'); continue
    KB=min(3,max(1,sum(q[0]>.5 for q in sc)))
    ZN=torch.zeros(h,w); CS=torch.zeros(h,w,dtype=torch.float16); OK=torch.zeros(h,w,dtype=torch.bool); CONF=torch.full((h,w),-1.); TS,M_=832,40; t2=time.time()
    for ty in range(0,h,TS):
      for tx in range(0,w,TS):
        j0,j1,i0,i1=max(ty-M_,0),min(ty+TS+M_,h),max(tx-M_,0),min(tx+TS+M_,w); T_=(slice(j0,j1),slice(i0,i1)); I_=(slice(ty,min(ty+TS,h)),slice(tx,min(tx+TS,w))); J_=(slice(ty-j0,min(ty+TS,h)-j0),slice(tx-i0,min(tx+TS,w)-i0))
        d,ok,zf,P,N,V,cs=surf(x0+i0,y0+j0,i1-i0,j1-j0)
        if not ok.any(): continue
        ref=IM[n][y0+j0:y0+j1,x0+i0:x0+i1].to(DEV); mr=box(ref); sr=(box(ref*ref)-mr*mr).clamp(min=2e-6)
        # moving along the ray by offset/cos (limited), the surface keeps its slope
        t1=time.time(); Pd=P.to(DEV); Vd=V.to(DEV); st=(1/cs.clamp(min=.35)).to(DEV); Nd=N.to(DEV); okd=ok.to(DEV); vol=[]
        for k,o in enumerate(offs):
            Q=Pd-Vd*(st*float(o))[...,None]; cc=[]   # + = outward, towards the camera
            for s_,m,_ in sc:
                uv,zz=project(C[m],Q); im=F.grid_sample(IM[m][None,None].to(DEV) if k==0 and False else SRCI[m] if (m in (SRCI:=globals().setdefault('SRCI',{}))) else SRCI.setdefault(m,IM[m][None,None].to(DEV)),uv[None],align_corners=False,padding_mode='zeros')[0,0]
                mi=box(im); si=(box(im*im)-mi*mi).clamp(min=2e-6); ncc=(box(im*ref)-mi*mr)/torch.sqrt(si*sr); vm=torch.tensor(C[m].o,dtype=torch.float32,device=DEV)-Q; face=(F.normalize(vm,dim=-1)*Nd).sum(-1); cc.append(torch.where((uv.abs()<.99).all(-1)&(face>.12),ncc,torch.full_like(ncc,-.2)))
            cc=torch.stack(cc); kbest=KB; vol.append(top(cc,kbest))
        ncc=torch.stack([v.cpu() for v in vol],-1); del vol; okc=ok; cost=(1-ncc)*.5; cost=torch.where(okc[...,None],cost,torch.full_like(cost,.5)); S=sgm(cost,.012,.10); b=S.argmin(-1); bi=b.clamp(1,D-2)[...,None]; c0,c1,c2=(S.gather(-1,bi+q)[...,0] for q in (-1,0,1)); sub=((c0-c2)/(2*(c0-2*c1+c2)).clamp(min=1e-6)).clamp(-.5,.5); off=float(offs[0])+(bi[...,0]+sub)*STEP
        conf=ncc.gather(-1,b[...,None])[...,0]; edge=(b<=1)|(b>=D-2); conf=torch.where(okc&~edge,conf,torch.tensor(-1.)); tex=torch.sqrt(sr).cpu(); conf=torch.where(tex<.004,conf*.5,conf); off=torch.from_numpy(cv2.medianBlur(off.numpy().astype(np.float32),5)); zn=zf-off*(1/cs.clamp(min=.35))/d.norm(dim=-1); ZN[I_]=zn[J_]; CONF[I_]=conf[J_]; CS[I_]=cs[J_].half(); OK[I_]=ok[J_]

    res[n]=dict(z=ZN.numpy(),conf=CONF.numpy(),ok=OK.numpy(),box=(x0,y0,w,h),cs=CS.numpy()); globals()['SRCI']={}; torch.mps.empty_cache()
    print(f'{n:6s} {w}x{h} {round(time.time()-t2)} s',[(m,round(s_,2),round(a)) for s_,m,a in sc],'sure %.0f%%'%(100*(CONF>.6).sum()/max(1,OK.sum())),'%.0fs'%(time.time()-T0),flush=True)
# agreement between photos: a depth is kept when another photo's depth says the same
def tq(a): return torch.from_numpy(a)
keep={}
for n,r in res.items():
    c=C[n]; bx=r['box']; cnt=torch.zeros(r['z'].shape,dtype=torch.uint8)
    for y_ in range(0,bx[3],600):
        hh=min(600,bx[3]-y_); d=torch.from_numpy(c.rays(bx[0],bx[1]+y_,bx[2],hh)); P=torch.tensor(c.o,dtype=torch.float32)+d*tq(r['z'][y_:y_+hh])[...,None]
        for m,q in res.items():
            if m==n: continue
            uv,zz=project(C[m],P); x=(uv[...,0]+1)/2*C[m].W-q['box'][0]; y=(uv[...,1]+1)/2*C[m].H-q['box'][1]; g2=torch.stack([x/q['box'][2]*2-1,y/q['box'][3]*2-1],-1); zm=F.grid_sample(tq(q['z'])[None,None],g2[None],mode='nearest',align_corners=False)[0,0]; cm=F.grid_sample(tq(q['conf'])[None,None],g2[None],mode='nearest',align_corners=False)[0,0]
            cnt[y_:y_+hh]+=(((zm-zz).abs()<max(.008,3*STEP))&(cm>.5)&(g2.abs()<1).all(-1)).to(torch.uint8)
    keep[n]=((tq(r['conf'])>.62)&(cnt>=1)|(tq(r['conf'])>.5)&(cnt>=2)|(tq(r['conf'])>.88))&tq(r['ok']); print(n,'kept %.0f%%'%(100*keep[n].sum()/max(1,r['ok'].sum())))
# fusion, in two boxes: the body, and the head finer; photos that disagree with the rest count little
def fuse(lo,hi,cell):
    n_=[int(round((b-a)/cell))+1 for a,b in zip(lo,hi)]; ax=[torch.tensor(a+cell*np.arange(k),dtype=torch.float32) for a,k in zip(lo,n_)]; TR=max(.022,4*cell); num=np.zeros(n_,np.float32); den=np.zeros(n_,np.float32); old=np.zeros(n_,np.float32)
    for i in range(0,n_[0],20):
        X=torch.stack(torch.meshgrid(ax[0][i:i+20],ax[1],ax[2],indexing='ij'),-1); b=g.sample(X); old[i:i+20]=b.numpy(); near=b.abs()<RANGE+TR; Q=X[near]
        if not len(Q): continue
        SS=[];WW=[]
        for n,r in res.items():
            uv,zz=project(C[n],Q); x=(uv[...,0]+1)/2*C[n].W-r['box'][0]; y=(uv[...,1]+1)/2*C[n].H-r['box'][1]; g2=torch.stack([x/r['box'][2]*2-1,y/r['box'][3]*2-1],-1)[None,None]
            zi=F.grid_sample(ZM[n],g2,mode='nearest',align_corners=False)[0,0,0]; zb=F.grid_sample(Z0[n],g2,mode='bilinear',align_corners=False)[0,0,0]; zi=torch.where((zb-zi).abs()<.01,zb,zi); csi=F.grid_sample(tq(r['cs']).float()[None,None],g2,mode='bilinear',align_corners=False)[0,0,0]
            s=(zi-zz)*csi.clamp(min=.3); good=~torch.isnan(zi)&(g2[0,0].abs()<1).all(-1)&(s>-TR)&(zi>0); mmn=float(np.linalg.norm(C[n].o-CEN))/C[n].f*1000; WW.append((csi.clamp(min=.05)**2/(1+(mmn/2.0)**1.5))*good); SS.append(torch.where(good,s.clamp(-TR,TR),torch.zeros(1)))
        S=torch.stack(SS);W=torch.stack(WW); m=(S*W).sum(0)/W.sum(0).clamp(min=1e-6)
        for q in range(4): W2=W/(1+((S-m)/.003)**2); m=(S*W2).sum(0)/W2.sum(0).clamp(min=1e-6)
        k=near.numpy(); a=num[i:i+20]; a[k]=(m*W.sum(0)).numpy(); a=den[i:i+20]; a[k]=W.sum(0).numpy()
    return dict(f=old,num=num,den=den,cell=cell,lo=np.array(lo))
ZM={n:tq(np.where(keep[n].numpy(),r['z'],np.nan))[None,None] for n,r in res.items()}; Z0={n:torch.nan_to_num(z,nan=0.) for n,z in ZM.items()}
for nm,lo,hi,c in (('ground',tuple(LO),tuple(HI),CELL),) if GROUND else (('body',(-1.75,-.10,-.95),(1.50,5.55,.95),CELL),('head',(-1.12,5.0,-.85),(1.12,7.0,.80),CELL*.68)): np.savez(OUT+'-'+nm+'.npz',**fuse(lo,hi,c)); print(nm,'fused',time.time()-T0,flush=True)
