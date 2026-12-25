# the rock round the panel as seen from one spot before it: depth along every line of sight by comparing the wide photos
import os; os.environ['CAMF']='cams4.json'
import sweep; from sweep import *
VW='c146 c63 c106 c371 c372 c144 c148 c107 f163 f159'.split()
if 'c107' not in C:
    j=J['c107']; im=cv2.imread('big/c107.jpg',0).astype(np.float32)/255; c=Cam(); c.s=im.shape[1]/j['wh'][0]; c.R=torch.tensor(j['R'],dtype=torch.float32,device=DEV); c.t=torch.tensor(j['t'],dtype=torch.float32,device=DEV); c.f=j['f'];c.k=j['k'];c.k2=0;c.c=j['c'];c.W,c.H=j['wh']; c.o=-(np.array(j['R']).T@np.array(j['t'])); c.mm=np.linalg.norm(c.o-[c.o[0],2.2,0])/(j['f']*c.s)*1000; c.im=im; C['c107']=c; print('c107',im.shape,c.mm)
E0=np.array([6.2,1.35,10.7]); X0,X1,Y0,Y1=-1.05,1.08,-.42,.80; ZR=(3.2,11.6)
def go(cell,q0,rng,step,win,P1,P2,vis=None,big=.4):
    """cell: metres at the panel; q = 1/distance along the axis"""
    w,h=int((X1-X0)*E0[2]/cell),int((Y1-Y0)*E0[2]/cell); pyr(cell); gx=torch.linspace(X0,X1,w,device=DEV);gy=torch.linspace(Y1,Y0,h,device=DEV); Yg,Xg=torch.meshgrid(gy,gx,indexing='ij'); ray=torch.stack([Xg,Yg,-torch.ones_like(Xg)],-1); e=torch.tensor(E0,dtype=torch.float32,device=DEV)
    offs=torch.arange(-rng,rng+1e-9,step); D=len(offs); b=torch.from_numpy(cv2.resize(q0,(w,h),interpolation=cv2.INTER_LINEAR)).to(DEV); wv=torch.stack([torch.full((h,w),1/max(C[n].mm,cell*700),device=DEV)*(1 if vis is None else F.interpolate(torch.from_numpy(vis[i])[None,None].to(DEV),size=(h,w),mode='bilinear')[0,0]) for i,n in enumerate(VW)]); vol=torch.empty((h,w,D),device=DEV); wv=wv/wv.max()
    for k,o in enumerate(offs):
        P=e+ray/(b+float(o)).clamp(min=.05)[...,None]; Zs=[];M=[]
        for n in VW: g=proj(C[n],P); M.append((g.abs()<.995).all(-1).float()); Zs.append(F.grid_sample(C[n].T,g[None],align_corners=False,padding_mode='border')[0,0])
        Z=torch.stack(Zs);M=torch.stack(M); m=box(Z,win); s=torch.sqrt((box(Z*Z,win)-m*m).clamp(min=1e-6)); z=(Z-m)/s; ww=M*wv; A=(z*ww).sum(0); raw=(A*A-(z*z*ww*ww).sum(0))[None]; den=(ww.sum(0)**2-(ww*ww).sum(0)).clamp(min=2e-2); vol[...,k]=(box(raw,win)[0]*(1-big)+box(raw,win*2+3)[0]*big)/den
    cost=(1-vol)*.5; S=sgm(cost,P1,P2); i=S.argmin(-1); bi=i.clamp(1,D-2)[...,None]; c0,c1,c2=(S.gather(-1,bi+q)[...,0] for q in (-1,0,1)); sub=((c0-c2)/(2*(c0-2*c1+c2)).clamp(min=1e-6)).clamp(-.6,.6); q=b-rng+(bi[...,0]+sub)*step; cf=vol.gather(-1,i[...,None])[...,0]
    # agreement of each photo with the others there
    P=e+ray/q.clamp(min=.05)[...,None]; Z=[];M=[]
    for n in VW: g=proj(C[n],P); M.append((g.abs()<.995).all(-1).float()); Z.append(F.grid_sample(C[n].T,g[None],align_corners=False,padding_mode='border')[0,0])
    Z=torch.stack(Z);M=torch.stack(M); m=box(Z,win); s=torch.sqrt((box(Z*Z,win)-m*m).clamp(min=1e-6)); z=(Z-m)/s*M; r=[]
    for n in range(len(VW)): o=(z*wv).sum(0)-z[n]*wv[n]; mo=box(o[None],win)[0]; so=torch.sqrt((box((o*o)[None],win)[0]-mo**2).clamp(min=1e-6)); r.append((box((o*z[n])[None],win)[0]/so).clamp(0,1)*M[n])
    vis=torch.stack(r)**1.5+.03; return q.cpu().numpy(),cf.cpu().numpy(),vis.cpu().numpy(),P.cpu().numpy(),(Z*wv*M).sum(0).cpu().numpy()/((wv*M).sum(0).cpu().numpy()+1e-3)
q1,q2=1/ZR[1],1/ZR[0]; q,cf,vis,P,I=go(.04,np.full((10,10),(q1+q2)/2,np.float32),(q2-q1)/2,.0009,9,.012,.06)
for cell,rng,st,win in ((.04,.03,.0006,9),(.025,.010,.0003,11),(.02,.004,.00015,11)): q,cf,vis,P,I=go(cell,cv2.medianBlur(q.astype(np.float32),5),rng,st,win,.015,.08,vis=vis); print(cell,q.shape,'conf',np.median(cf),flush=True)
np.savez('surround.npz',q=q,cf=cf,P=P,I=I)
gy=np.gradient(P,axis=0);gx=np.gradient(P,axis=1); N=np.cross(gx,-gy); N/=np.linalg.norm(N,axis=-1,keepdims=True)+1e-9; L=np.array([-.4,.6,.7]); L/=np.linalg.norm(L); a=np.clip(np.abs(N@L),0,1)*255; b=np.clip((P[...,2]+1)/6,0,1)*255; cv2.imwrite('sur.jpg',np.vstack([np.hstack([a,b]),np.hstack([np.clip(I,0,1)*400,np.clip(cf,0,1)*255])]).clip(0,255).astype(np.uint8))
