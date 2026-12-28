# compare the photos through the shell: python3 mvs.py <in.npz P> <out.npz> <grid step> <range> <step> <window> <P1> <P2>
import sys,json,numpy as np,torch,torch.nn.functional as F,cv2,time
IN,OUT=sys.argv[1:3]; GS=int(sys.argv[3]); RNG,STEP=map(float,sys.argv[4:6]); WIN=int(sys.argv[6]); P1,P2=map(float,sys.argv[7:9]); DEV='mps'
PH={'hk1':'st-hk1','hk3':'st-hk3','2015':'st-2015','pan44':'st-pan44','hadi6':'st-hadi6','hadi7':'st-hadi7','c2011':'cave-2011','panw':'cave-pan-gh','hk8':'st-hk8','hk9':'st-hk9','mli':'mouth-looking-in','s2005':'statue-2005','hadi2':'st-hadi2','pan40':'statue-pan40','s2018':'statue-2018','ofront':'old-front-1970s','man':'statue-with-man','m16':'mouth-2016-a','ohv':'old-vault-1970s','s6':'statue-2006'}
CJ=json.load(open('cams.json')); z_=np.load(IN); P=z_['P'][::GS,::GS].astype(np.float32); H,W=P.shape[:2]
def normals(P):
    a,b=np.gradient(P,axis=0),np.gradient(P,axis=1); N=np.cross(a,b); return N/np.maximum(np.linalg.norm(N,axis=-1,keepdims=True),1e-6)
s=max(1,int(round(.5/ (.05*GS)))); Ps=cv2.GaussianBlur(P,(0,0),s); N=normals(Ps); C0=np.array([1.,2.,0.]); inw=np.stack([1-P[...,0],2.-P[...,1],0*P[...,2]],-1); N=N if (N*inw).sum()>0 else -N; N=N.astype(np.float32)
Pt=torch.tensor(P,device=DEV); Nt=torch.tensor(N,device=DEV)
BOX=[(-.75,1.,0,6.9,-.5,.6),(-1.3,1.25,4.2,6.4,-.5,.5),(-6,6,0,1.2,-5.6,5),(-.9,.9,0,4,-.5,.5)]      # statue, arms and hair, ring with the pieces
def proj(c,Q):
    R=torch.tensor(c['R'],dtype=torch.float32,device=DEV); t=torch.tensor(c['t'],dtype=torch.float32,device=DEV); q=Q@R.T+t; z=q[...,2]; zc=z.clamp(min=.05); u,v=q[...,0]/zc,q[...,1]/zc; r2=u*u+v*v; r=1+c['k']*r2; ok=(z>.3)&(r2<2.5); return torch.stack([(u*r*c['f']+c['W']/2+c['pp'][0])/c['W']*2-1,(v*r*c['f']+c['H']/2+c['pp'][1])/c['H']*2-1],-1),z,ok
IM={}
for n,c in CJ.items():
    if n not in PH: continue
    g=cv2.imread(f'refs/{PH[n]}.jpg',0).astype(np.float32)/255; c['H'],c['W']=g.shape; c['o']=(-np.array(c['R']).T@np.array(c['t']))
    M=np.ones_like(g)
    for b in BOX:
        v=np.array([(x,y,z) for x in b[:2] for y in b[2:4] for z in b[4:6]],np.float32); uv,_,_=proj(c,torch.tensor(v,device=DEV)); p=((uv.cpu().numpy()+1)/2*[c['W'],c['H']]); 
        if np.abs(p).max()<2e4: cv2.fillConvexPoly(M,cv2.convexHull(p.astype(np.int32)),0)
    IM[n]=(torch.tensor(g,device=DEV)[None,None],torch.tensor(M,device=DEV)[None,None])
names=list(IM); O={n:torch.tensor(CJ[n]['o'],dtype=torch.float32,device=DEV) for n in names}
# what each photo sees: depth of the start surface splatted coarsely
VIS={}; SCL={}
for n in names:
    c=CJ[n]; uv,z,ok=proj(c,Pt); q=8; w_,h_=c['W']//24+1,c['H']//24+1; ij=((uv+1)/2*torch.tensor([w_,h_],device=DEV)).floor().long(); inn=ok&(ij[...,0]>=0)&(ij[...,0]<w_)&(ij[...,1]>=0)&(ij[...,1]<h_)
    k=(ij[...,1]*w_+ij[...,0])[inn].cpu(); Z=torch.full((w_*h_,),1e3).scatter_reduce(0,k,z[inn].cpu(),'amin'); d=torch.full(z.shape,1e3); d[inn.cpu()]=Z[k]; d=d.to(DEV)
    V=O[n]-Pt; L=V.norm(dim=-1); cs=(V*Nt).sum(-1)/L; m=F.grid_sample(IM[n][1],uv[None],align_corners=False,padding_mode='zeros')[0,0]
    vis=inn&(z<d+.9+.03*z)&(cs>.10); VIS[n]=vis.float(); SCL[n]=(c['f']/L*cs.clamp(min=0)) # pixels per metre, foreshortened
    print(n,round(float(vis.float().mean()),3),end=' ')
print(flush=True)
KW=WIN//2
def box(x): return F.avg_pool2d(x[None,None],WIN,1,KW,count_include_pad=False)[0,0]
pairs=[(a,b) for i,a in enumerate(names) for b in names[i+1:]]; PW={}
for a,b in pairs:
    va,vb=F.normalize(O[a]-Pt,dim=-1),F.normalize(O[b]-Pt,dim=-1); an=torch.rad2deg(torch.acos((va*vb).sum(-1).clamp(-1,1))); wa=((an-2)/5).clamp(0,1)*((55-an)/25).clamp(0,1); rs=torch.minimum(SCL[a],SCL[b])/70.; w=wa*rs.clamp(0,1)**.5*VIS[a]*VIS[b]
    if float((w>.1).float().mean())>.01: PW[(a,b)]=w
print('pairs',len(PW),flush=True)
offs=np.arange(-RNG,RNG+1e-6,STEP); D=len(offs); vol=torch.empty(H,W,D,dtype=torch.float32); t0=time.time(); used={n for p in PW for n in p}
SW=None
for k,o in enumerate(offs):
    Q=Pt+Nt*float(o); I={}
    for n in used:
        uv,z,ok=proj(CJ[n],Q); g=F.grid_sample(IM[n][0],uv[None],align_corners=False)[0,0]; m=F.grid_sample(IM[n][1],uv[None],align_corners=False,padding_mode='zeros')[0,0]*ok; mu=box(g); I[n]=(g,mu,(box(g*g)-mu*mu).clamp(min=3e-5),(box(m)>.97).float())
    # the best three or so pairs, weighted: a photo whose line of sight is blocked only drops out
    T=[torch.zeros(H,W,device=DEV)-9 for _ in range(4)]; TW=[torch.zeros(H,W,device=DEV) for _ in range(4)]
    for (a,b),w in PW.items():
        A,B=I[a],I[b]; ncc=(box(A[0]*B[0])-A[1]*B[1])/torch.sqrt(A[2]*B[2]); w_=w*A[3]*B[3]; s_=torch.where(w_>.08,ncc,torch.full_like(ncc,-9.)); cw=w_
        for q in range(4): g_=s_>T[q]; ns,nw=torch.where(g_,s_,T[q]),torch.where(g_,cw,TW[q]); s_,cw=torch.where(g_,T[q],s_),torch.where(g_,TW[q],cw); T[q],TW[q]=ns,nw
    v=0; cnt=0
    for q in range(4): g_=(T[q]>-5).float(); v=v+T[q].clamp(min=-1)*TW[q]*g_; cnt=cnt+TW[q]*g_
    vol[...,k]=(v/(cnt+.25)).cpu()
    if k==D//2: SW=cnt.cpu()
print('volume',D,round(time.time()-t0),flush=True)
def sgm(cost):
    H,W,D=cost.shape; S=torch.zeros_like(cost)
    for ax,rev in ((0,0),(0,1),(1,0),(1,1)):
        c=cost if ax==0 else cost.transpose(0,1); n=c.shape[0]; L=torch.empty_like(c); prev=None
        for i in (range(n) if not rev else range(n-1,-1,-1)):
            if prev is None: L[i]=c[i]
            else: m=prev.amin(1,keepdim=True); a=F.pad(prev,(1,1),value=9.); L[i]=c[i]+torch.minimum(torch.minimum(prev,torch.minimum(a[:,:-2],a[:,2:])+P1),m+P2)-m
            prev=L[i]
        S+=L if ax==0 else L.transpose(0,1)
    return S
S=sgm(1-vol); b=S.argmin(-1); bi=b.clamp(1,D-2)[...,None]; c0,c1,c2=(S.gather(-1,bi+q)[...,0] for q in (-1,0,1)); sub=((c0-c2)/(2*(c0-2*c1+c2)).clamp(min=1e-6)).clamp(-.5,.5); off=(offs[0]+(bi[...,0].numpy()+sub.numpy())*STEP).astype(np.float32); conf=vol.gather(-1,b[...,None])[...,0].numpy(); conf[(b.numpy()<=1)|(b.numpy()>=D-2)]=-1
off=cv2.medianBlur(off,5); print('confident',(conf>.45).mean(),(conf>.6).mean(),'off',np.percentile(off[conf>.5],[2,10,50,90,98]).round(2),round(time.time()-t0)); Q=P+N*off[...,None]; print('west wall x at y1-4:',np.median(Q[(conf>.6)&(Q[...,0]<-9)&(Q[...,1]>1)&(Q[...,1]<4)][:,0]) if ((conf>.6)&(Q[...,0]<-9)&(Q[...,1]>1)&(Q[...,1]<4)).any() else None); np.savez(OUT,P=P,N=N,off=off,conf=conf,cnt=SW.numpy(),GS=GS)
