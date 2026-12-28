# the photos laid on the measured shell, for reading only: ortho.png (colour, to trace on), tones.npz (light and dark finer than half a metre, one best photo a place, blended)
import json,numpy as np,torch,torch.nn.functional as F,cv2,sys
DEV='mps'; SRC=sys.argv[1]; NR,NC=2048,2048
src=open('mvs.py').read(); PH=eval(src[src.index("PH={")+3:src.index("}",src.index("PH={"))+1]); C=json.load(open('cams.json'))
P0=np.load(SRC)['P']; P=np.stack([cv2.resize(P0[...,i],(NC,NR),interpolation=cv2.INTER_CUBIC) for i in range(3)],-1).astype(np.float32); a,b=np.gradient(cv2.GaussianBlur(P,(0,0),6),axis=(0,1)); N=np.cross(a,b); N/=np.linalg.norm(N,axis=-1,keepdims=True)+1e-9
if (N[...,0]*(1-P[...,0])+N[...,1]*(2-P[...,1])).sum()<0: N=-N
Pt,Nt=torch.tensor(P,device=DEV),torch.tensor(N.astype(np.float32),device=DEV); BOX=[(-.7,.95,0,6.95,-.45,.55),(-1.25,1.2,4.2,6.4,-.45,.4),(-6,6,0,1.15,-5.6,5)]
def proj(c,Q):
    R=torch.tensor(c['R'],dtype=torch.float32,device=DEV); t=torch.tensor(c['t'],dtype=torch.float32,device=DEV); q=Q@R.T+t; z=q[...,2]; zc=z.clamp(min=.05); u,v=q[...,0]/zc,q[...,1]/zc; r2=u*u+v*v; r=1+c['k']*r2; return torch.stack([(u*r*c['f']+c['W']/2+c['pp'][0])/c['W']*2-1,(v*r*c['f']+c['H']/2+c['pp'][1])/c['H']*2-1],-1),z,(z>.3)&(r2<2.5)
num=0;den=0;hn=0;hd=0; best=torch.zeros(NR,NC,device=DEV)
for n,f in PH.items():
    if n not in C: continue
    c=C[n]; im=cv2.imread(f'refs/{f}.jpg').astype(np.float32)/255; c['H'],c['W']=im.shape[:2]; o=torch.tensor(-np.array(c['R']).T@np.array(c['t']),dtype=torch.float32,device=DEV); M=np.ones(im.shape[:2],np.float32)
    for bx in BOX:
        v=np.array([(x,y,z) for x in bx[:2] for y in bx[2:4] for z in bx[4:6]],np.float32); uv,_,_=proj(c,torch.tensor(v,device=DEV)); p=(uv.cpu().numpy()+1)/2*[c['W'],c['H']]
        if np.abs(p).max()<2e4: cv2.fillConvexPoly(M,cv2.convexHull(p.astype(np.int32)),0)
    r_=int(.022*im.shape[1]); M=cv2.erode(M,np.ones((r_,r_),np.uint8)) if n not in ('mli','s2005','hadi2','pan40') else cv2.erode(M,np.ones((9,9),np.uint8))
    lum=cv2.cvtColor(im,cv2.COLOR_BGR2GRAY); lg=np.log(lum+.03); 
    uv,z,ok=proj(c,Pt); w_,h_=c['W']//6+1,c['H']//6+1; ij=((uv+1)/2*torch.tensor([w_,h_],device=DEV)).floor().long(); inn=ok&(ij[...,0]>=0)&(ij[...,0]<w_)&(ij[...,1]>=0)&(ij[...,1]<h_); k=(ij[...,1]*w_+ij[...,0]); Z=torch.full((w_*h_,),1e3).scatter_reduce(0,k[inn].cpu(),z[inn].cpu(),'amin').reshape(h_,w_); Z=-F.max_pool2d(-Z[None,None],3,1,1)[0,0]; Z=Z.to(DEV); d=torch.full(z.shape,1e3,device=DEV); d[inn]=Z[ij[...,1][inn],ij[...,0][inn]]
    V=o-Pt; L=V.norm(dim=-1); cs=(V*Nt).sum(-1)/L; T=torch.tensor(np.concatenate([im,M[...,None],lg[...,None]],-1),device=DEV).permute(2,0,1)[None]; g=F.grid_sample(T,uv[None],align_corners=False,padding_mode='zeros')[0]; e=((1-uv.abs().amax(-1))*12).clamp(0,1); w=(inn&(z<d+.12+.02*z)&(cs>.12)&(g[3]>.98)).float()*e*(c['f']/L*cs.clamp(min=0)/100)**4*(0.3 if n in('ofront','ohv','s6','pan40') else 1)
    x=g[4]*(w>0); m=(w>0).float(); bl=lambda x,s: F.interpolate(torch.tensor(cv2.GaussianBlur(F.avg_pool2d(x[None,None],4)[0,0].cpu().numpy(),(0,0),s/4),device=DEV)[None,None],(NR,NC),mode='bilinear')[0,0]
    lo=bl(x,18)/(bl(m,18)+1e-3); hp=(x-lo)*m; sd=torch.sqrt(bl(hp*hp,60)/(bl(m,60)+1e-3)+.01); 
    hn=hn+w*hp/sd*.35; hd=hd+w; gain=1/(bl(torch.exp(x)*m,200)/(bl(m,200)+1e-3)+.05); num=num+w[None]*g[:3]*gain[None]; den=den+w; print(n,round(float(m.mean()),3),end=' ',flush=True)
hp=(hn/(hd+1e-6)).cpu().numpy()*(hd.cpu().numpy()>1e-3); o=(num/(den[None]+1e-6)).permute(1,2,0).cpu().numpy(); cv2.imwrite('ortho.png',np.clip(o*110,0,255).astype(np.uint8)); np.savez('tones.npz',hp=hp.astype(np.float32),w=hd.cpu().numpy()); 
