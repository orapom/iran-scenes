# refine.py: heights smoothed where the match is weak, then folds and faces read out of light and shade: several photos in different light, one stone colour
import sys,time; from sweep import *; from ortho import ortho
c=float(os.environ.get('CELL','.004')); w,h=int(round((U1-U0)/c)),int(round((V1-V0)/c)); t0=time.time()
Z2=np.load('h2.npz');Z3=np.load('h3.npz'); r=lambda a:cv2.resize(a,(int(round((U1-U0)/c)),int(round((V1-V0)/c))),interpolation=cv2.INTER_AREA)
H=.5*r(cv2.medianBlur(Z3['H'],5))+.5*r(cv2.medianBlur(Z2['H'],5)); cf=r(np.clip(Z2['cf'],0,1)); T=lambda a:torch.from_numpy(np.ascontiguousarray(a,dtype=np.float32)).to(DEV)
u0,v1=U0,V1
if os.environ.get('CROP'):
    a_,b_,c_,d_=map(float,os.environ['CROP'].split(',')); S_=(slice(int((V1-d_)/c),int((V1-c_)/c)),slice(int((a_-U0)/c),int((b_-U0)/c))); u0,v1=U0+S_[1].start*c,V1-S_[0].start*c; H=H[S_]; cf=cf[S_]; full=(h,w); h,w=H.shape
Hm=T(H); W=T(np.clip((cf-.12)/.4,.02,1)**1.5)
def dx(a): return F.pad(a[...,1:]-a[...,:-1],(0,1))
def dy(a): return F.pad(a[...,1:,:]-a[...,:-1,:],(0,0,0,1))
def hub(x,d): return d*d*(torch.sqrt(1+(x/d)**2)-1)
# 1 second-order smoothing that keeps steps
def smooth(Hm,W,lam,it,d2=.0012,d0=.004):
    x=Hm.clone().requires_grad_(True); op=torch.optim.Adam([x],lr=.0012)
    for k in range(it):
        op.zero_grad(); xx=dx(dx(x));yy=dy(dy(x));xy=dx(dy(x)); L=(W*hub(x-Hm,d0)).sum()/d0+lam*(hub(xx,d2)+hub(yy,d2)+2*hub(xy,d2)).sum()/d2; L.backward(); op.step()
        if k==it*2//3: op.param_groups[0]['lr']=.0004
    return x.detach()
lam=float(os.environ.get('LAM','3')); X=smooth(Hm,W,lam,260); print('smoothed',time.time()-t0); cv2.imwrite('r0.png',(shade(X.cpu().numpy(),c)*255).astype(np.uint8)); np.savez('r0.npz',H=X.cpu().numpy(),cf=cf)
if os.environ.get('ONLY0'): sys.exit()
SV='c149 c354 c96 c147 c62 c148 c56 c59 c63 c371'.split(); SUN=os.environ.get('EXTRA','').split(); NV=len(SV); SV=SV+SUN; SW=float(os.environ.get('SW','4')); mark=cv2.imread('mark.png',0)
def normals(x): gx=F.pad((x[:,2:]-x[:,:-2])/(2*c),(1,1),mode='replicate') if False else F.pad((x[:,2:]-x[:,:-2])/(2*c),(1,1)); gy=F.pad((x[2:]-x[:-2])/(2*c),(0,0,1,1)); k=1/torch.sqrt(1+gx*gx+gy*gy); return -gx*k,gy*k,k
def cavity(x):
    o=0
    for s in (2,4,8,16):
        b=F.avg_pool2d(x[None,None],s); b=F.avg_pool2d(F.pad(b,(1,)*4,mode='replicate'),3,stride=1); b=F.interpolate(b,size=x.shape,mode='bilinear',align_corners=False)[0,0]; o=o+torch.tanh((x-b)/(s*c*.9))
    return o/4
A=torch.zeros(h,w,device=DEV); lights=torch.zeros(len(SV),6,*map(int,os.environ.get('LG','4,10').split(',')),device=DEV); lights[:,3]=1.
IT=int(os.environ.get('IT','70')); BL=float(os.environ.get('BL','.9'))
for rnd in range(2):
    I=[];M=[]; Hn=X.cpu().numpy()
    for n in SV:
        o,m=ortho(Hn,c,n,u0=u0,v1=v1); m=m.astype(np.float32)
        if n in SUN:
            uu=T(u0+(np.arange(w)+.5)*c);vv=T(v1-(np.arange(h)+.5)*c); V_,U_=torch.meshgrid(vv,uu,indexing='ij'); g=proj(C[n],torch.stack([U_,V_,T(Hn)],-1)); mk=np.zeros((C[n].H,C[n].W),np.float32); mk[:850]=mark[:850]/255.; mk[850:]=1; m*=(F.grid_sample(T(mk)[None,None],g[None],align_corners=False)[0,0].cpu().numpy()<.05)
            l_=(cv2.bilateralFilter(o.astype(np.float32),7,28,2.2)/255)**2.2; lo_=cv2.GaussianBlur(l_,(0,0),60); md=np.median(lo_[m>0]) if (m>0).any() else 1; sh=(l_<np.minimum(.42*lo_,.5*md))|(lo_<.5*md); m*=1-cv2.GaussianBlur(cv2.dilate(sh.astype(np.uint8),np.ones((5,5),np.uint8)).astype(np.float32),(0,0),1.5); cv2.imwrite('sm_'+n+'.jpg',np.vstack([o,m*255]))
        o=np.log((o/255)**2.2+.01); I.append(cv2.GaussianBlur(cv2.bilateralFilter(o.astype(np.float32),7,.25,2.0),(0,0),BL)); M.append(m)
    vis=np.stack([(r(v) if not os.environ.get('CROP') else cv2.resize(v,(full[1],full[0]))[S_]) for v in Z3['vis'][[VIEW.index(n) for n in SV[:NV]]]]+[np.ones((h,w),np.float32)]*len(SUN)); I=T(np.stack(I)); MW=T(np.stack(M)*np.clip(vis,0,1))*T(np.array([min(1,(1.6/C[n].mm))**.7 if n not in SUN else SW for n in SV]))[:,None,None]; MW=MW/MW.sum(0,keepdim=True).clamp(min=.5)
    if rnd==0:
        s0=(I*MW).sum((1,2))/MW.sum((1,2)).clamp(min=1.); A=((I-s0[:,None,None])*MW).sum(0); lights[:,3]=0; lights[:,5]=s0[:,None,None]
    lv=[torch.zeros(1,1,-(-h//q)+1,-(-w//q)+1,device=DEV,requires_grad=True) for q in (1,2,4,8,16)]; up=lambda:X+sum((F.interpolate(z,scale_factor=q,mode='bicubic',align_corners=False) if q>1 else z)[0,0,:h,:w] for z,q in zip(lv,(1,2,4,8,16))); a=A.clone().requires_grad_(True); l=lights.clone().requires_grad_(True); op=torch.optim.Adam([*[dict(params=[z],lr=l_) for z,l_ in zip(lv,[float(os.environ.get('LR','1'))*q for q in (3e-5,6e-5,1.2e-4,2e-4,3e-4)])],dict(params=[a],lr=.02),dict(params=[l],lr=.03)])
    for k in range(IT):
        op.zero_grad(); x=up()
        for g_ in op.param_groups: g_.setdefault('l0',g_['lr']); g_['lr']=g_['l0']*min(1,(k+3)/12)*(.5+.5*np.cos(np.pi*k/IT)+.02)
        nx,ny,nz=normals(x); cv=cavity(x); lg=F.interpolate(l,size=(h,w),mode='bilinear',align_corners=True); pr=a+lg[:,0]*nx+lg[:,1]*ny+lg[:,2]*(nz-1)+lg[:,3]*cv+lg[:,4]*(nx*ny)+lg[:,5]
        e=I-pr; D=(MW*hub(e,.08)).sum()/.08; al=(hub(dx(a),.02)+hub(dy(a),.02)).sum()/.02; sm_=(hub(dx(dx(x)),.0008)+hub(dy(dy(x)),.0008)+2*hub(dx(dy(x)),.0008)).sum()/.0008; hd=((.25+W)*hub(x-X0,.003)).sum()/.003 if (X0:=X) is not None else 0
        L=D+float(os.environ.get('AL','1.0'))*al+float(os.environ.get("SM",".12"))*sm_+.10*hd+ .02*(l[:,:3]**2).sum(); L.backward(); op.step()
        if k in (0,IT-1): print(rnd,k,'data %.4f albedo %.4f smooth %.4f height %.4f'%tuple(float(q)/h/w for q in (D,al,sm_,hd)),flush=True)
    X=up().detach();A=a.detach();lights=l.detach(); print(time.time()-t0); cv2.imwrite(f'r{rnd+1}.png',(shade(X.cpu().numpy(),c)*255).astype(np.uint8)); np.savez(f'r{rnd+1}.npz',H=X.cpu().numpy(),A=A.cpu().numpy(),cf=cf)
    print({n:lights[i,:4].mean((1,2)).cpu().numpy().round(2).tolist() for i,n in enumerate(SV)})
a_=A.cpu().numpy(); cv2.imwrite('albedo.png',np.clip((a_-np.percentile(a_,1))/(np.percentile(a_,99)-np.percentile(a_,1))*255,0,255).astype(np.uint8))
