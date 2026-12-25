# folds and faces read out of light and shade on the measured heights: all photos in one solution, one stone colour; sun and shade parts of one photo are two pictures
import sys; from rock import *
M_=M
def M(r_,c_,cell,H): return M_(r_,c_,cell,H/D0)
U0=X0
c=float(os.environ.get('CELL','.0035')); a_,b_=map(float,os.environ.get('CROP','-.35,4').split(',')); t0=time.time(); IN=os.environ.get('IN','a'); OUT=os.environ.get('OUT','f'); W0,H0_=dim(c)
SV=os.environ.get('SV','').split() or list(json.load(open(os.environ.get('CAMF','cams.json')))); SUNS=os.environ.get('SUN','').split() or [n for n in SV if n[0]=='d' and 33<=int(n[1:])<=62]; CAP=int(os.environ.get('CAP','24')); T=lambda a:torch.from_numpy(np.ascontiguousarray(a,dtype=np.float32)).to(DEV)
Z2=dict(np.load('k2.npz')); Z2['H']=Z2['H']*D0; Z3=Z2; r=lambda a:cv2.resize(a,(W0,H0_),interpolation=cv2.INTER_LINEAR)
i0,i1=max(0,int((a_-U0)/c)),min(W0,int((b_-U0)/c)); H=(.5*r(cv2.medianBlur(Z3['H'],5))+.5*r(cv2.medianBlur(Z2['H'],5)))[:,i0:i1]; cf=r(np.clip(Z3['cf'],0,1))[:,i0:i1]; h,w=H.shape
def MM(Hx): return M(torch.arange(h,device=DEV),torch.arange(i0,i1,device=DEV),c,Hx)
def dx(a): return F.pad(a[...,1:]-a[...,:-1],(0,1))
def dy(a): return F.pad(a[...,1:,:]-a[...,:-1,:],(0,0,0,1))
def hub(x,d): return d*d*(torch.sqrt(1+(x/d)**2)-1)
Hm=T(H); W=T(np.clip((cf-.12)/.4,.02,1)**1.5)
def smooth(Hm,W,lam,it,d2=.0012,d0=.004):
    x=Hm.clone().requires_grad_(True); op=torch.optim.Adam([x],lr=.0012)
    for k in range(it):
        op.zero_grad(); L=(W*hub(x-Hm,d0)).sum()/d0+lam*(hub(dx(dx(x)),d2)+hub(dy(dy(x)),d2)+2*hub(dx(dy(x)),d2)).sum()/d2; L.backward(); op.step()
        if k==it*2//3: op.param_groups[0]['lr']=.0004
    return x.detach()
X=smooth(Hm,W,float(os.environ.get('LAM','4')),220); print('smoothed %.0f'%(time.time()-t0),flush=True); cv2.imwrite(OUT+'s.png',(shadeh(X.cpu().numpy(),c)*255).astype(np.uint8)); np.savez(OUT+'s.npz',H=X.cpu().numpy(),i0=i0)
C=cams(SV,os.environ.get('CAMF','cams.json'))
def normals(x): gx=F.pad((x[:,2:]-x[:,:-2])/(2*c),(1,1)); gy=F.pad((x[2:]-x[:-2])/(2*c),(0,0,1,1)); k=1/torch.sqrt(1+gx*gx+gy*gy); return -gx*k,gy*k,k
def cavity(x):
    o=0
    for s in (2,4,8,16): b=F.avg_pool2d(x[None,None],s,ceil_mode=True); b=F.avg_pool2d(F.pad(b,(1,)*4,mode='replicate'),3,stride=1); b=F.interpolate(b,size=(x.shape[0]+s,x.shape[1]+s),mode='bilinear',align_corners=False)[0,0,:x.shape[0],:x.shape[1]]; o=o+torch.tanh((x-b)/(s*c*.9))
    return o/4
def photo(n,X):
    P=MM(X); Pn=MM(X+.01); nr=Pn-P; nr=nr/nr.norm(dim=-1,keepdim=True); cam=C[n]; g,z=proj(cam,P); mm=z/(cam.f*cam.s); inn=(g.abs()<.995).all(-1)&~hidden(cam,P); d=cam.o-P; cs=((d*nr).sum(-1)/d.norm(dim=-1)).clamp(min=0); m0=float(mm[inn].median()) if inn.any() else .01
    a=F.grid_sample(tex(cam,c,m0),g[None],align_corners=False,padding_mode='border')[0,0]; wt=inn.float()*cs*(cs>.2)*(.0012/mm.clamp(min=.0012))**.9; return a.cpu().numpy(),wt.cpu().numpy()
IT=int(os.environ.get('IT','80')); BL=float(os.environ.get('BL','.7')); G=tuple(map(int,os.environ.get('LG','8,5').split(','))); lights=None; A=torch.zeros(h,w,device=DEV)
E=lambda k,d:float(os.environ.get(k,d))
for rnd in range(2):
    I=[];MW=[];nm=[]
    if rnd==0:
        q=[]
        for n in SV: a,m=photo(n,X); q.append((float((m*(m>.05)).mean()),n))
        q=sorted(q,reverse=True); SV=[n for s_,n in q if s_>.02][:CAP]; print(len(SV),'photos:',*SV,flush=True); C={n:C[n] for n in SV}
    for n in SV:
        a,m=photo(n,X)
        o=np.log(np.clip(a,0,1)**2.2+.01).astype(np.float32); o=cv2.GaussianBlur(cv2.bilateralFilter(o,7,.25,2.0),(0,0),BL); I.append(o); MW.append(m); nm.append(n)
    if rnd==0:
        # sun or shade: against the mean of the evenly lit photos
        ev=[k for k,n in enumerate(nm) if n not in SUNS]; w_=np.stack([MW[k] for k in ev]); lum=np.stack([I[k] for k in ev]); md=np.array([np.average(l,weights=q) for l,q in zip(lum,w_)]); ref=((lum-md[:,None,None])*w_).sum(0)/np.maximum(w_.sum(0),.05); refok=w_.sum(0)>.1; masks={}
        for k,n in enumerate(nm):
            if n in SUNS:
                g_=lambda q:cv2.GaussianBlur(q,(0,0),9); ok=(MW[k]>.02)&refok; d=g_((I[k]-ref)*ok)/np.maximum(g_(ok.astype(np.float32)),.05); v=d[ok]; s_=cv2.kmeans(v[::97].astype(np.float32).reshape(-1,1),2,None,(3,30,.01),3,0)[2].ravel(); lo,hi=min(s_),max(s_); print(n,'sun step %.2f'%(hi-lo),flush=True)
                if hi-lo>.55: th=(lo+hi)/2; sun=(d>th).astype(np.uint8); ed=cv2.dilate(sun,np.ones((25,25),np.uint8))-cv2.erode(sun,np.ones((25,25),np.uint8)); masks[n]=(sun,ed)
    I2=[];M2=[];n2=[]
    for k,n in enumerate(nm):
        if n in masks: sun,ed=masks[n]; keep=1-cv2.GaussianBlur(ed.astype(np.float32),(0,0),3); I2+=[I[k],I[k]]; M2+=[MW[k]*sun*keep*E('SW','1.6'),MW[k]*(1-sun)*keep]; n2+=[n+'+',n+'-']
        else: I2.append(I[k]);M2.append(MW[k]);n2.append(n)
    Ii=T(np.stack(I2)); Mw=T(np.stack(M2)); Mw=Mw/Mw.sum(0,keepdim=True).clamp(min=.35)
    if rnd==0: s0=(Ii*Mw).sum((1,2))/Mw.sum((1,2)).clamp(min=1.); A=((Ii-s0[:,None,None])*Mw).sum(0); lights=torch.zeros(len(n2),6,*G,device=DEV); lights[:,5]=s0[:,None,None]
    lv=[torch.zeros(1,1,-(-h//q)+1,-(-w//q)+1,device=DEV,requires_grad=True) for q in (1,2,4,8,16)]; X0=X; up=lambda:X0+sum((F.interpolate(z,scale_factor=q,mode='bilinear',align_corners=False) if q>1 else z)[0,0,:h,:w] for z,q in zip(lv,(1,2,4,8,16))); a=A.clone().requires_grad_(True); l=lights.clone().requires_grad_(True); op=torch.optim.Adam([*[dict(params=[z],lr=q*E('LR','2')) for z,q in zip(lv,(3e-5,6e-5,1.2e-4,2e-4,3e-4))],dict(params=[a],lr=.02),dict(params=[l],lr=.03)])
    for k in range(IT):
        op.zero_grad(); x=up()
        for g_ in op.param_groups: g_.setdefault('l0',g_['lr']); g_['lr']=g_['l0']*min(1,(k+3)/12)*(.5+.5*np.cos(np.pi*k/IT)+.02)
        nx,ny,nz=normals(x); cv_=cavity(x); D=0
        lg=F.interpolate(l,size=(h,w),mode='bilinear',align_corners=True); pr=a+lg[:,0]*nx+lg[:,1]*ny+lg[:,2]*(nz-1)+lg[:,3]*cv_+lg[:,4]*(nx*ny)+lg[:,5]; D=(Mw*hub(Ii-pr,.08)).sum()/.08
        al=(hub(dx(a),.02)+hub(dy(a),.02)).sum()/.02; sm_=(hub(dx(dx(x)),.0008)+hub(dy(dy(x)),.0008)+2*hub(dx(dy(x)),.0008)).sum()/.0008; hd=((.25+W)*hub(x-X0,.003)).sum()/.003; L=D+E('AL','2.2')*al+E('SM','.6')*sm_+E('HD','.25')*hd+.02*(l[:,:3]**2).sum(); L.backward(); op.step()
        if k in (0,IT-1): print(rnd,k,'data %.4f stain %.4f smooth %.4f height %.4f  %.0f s'%(*[float(q)/h/w for q in (D,al,sm_,hd)],time.time()-t0),flush=True)
    X=up().detach();A=a.detach();lights=l.detach(); torch.mps.empty_cache(); cv2.imwrite(f'{OUT}{rnd+1}.png',(shadeh(X.cpu().numpy(),c)*255).astype(np.uint8)); np.savez(f'{OUT}{rnd+1}.npz',H=X.cpu().numpy(),A=A.cpu().numpy(),cf=cf,i0=i0)
