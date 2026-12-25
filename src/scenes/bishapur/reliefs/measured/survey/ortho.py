# photos laid on the measured surface: ortho.py <h.npz> <cell> -> o/<view>.png (gray), contact sheet
import sys,numpy as np,cv2,torch,os; from sweep import *
def ortho(H,cell,n,col=False,W=None,u0=None,v1=None):
    c=C[n]; h,w=H.shape; a=U0 if u0 is None else u0; b_=V1 if v1 is None else v1; b=torch.from_numpy(H.astype(np.float32)).to(DEV); uu=a+(torch.arange(w,device=DEV)+.5)*cell; vv=b_-(torch.arange(h,device=DEV)+.5)*cell; V_,U_=torch.meshgrid(vv,uu,indexing='ij'); g=proj(c,torch.stack([U_,V_,b],-1)); s=max(1,cell*1000/c.mm); f=f'big/{n}.jpg' if n[0]=='c' else f'../../refs/raw/{n}.jpg'; im=cv2.imread(f,1 if col else 0); im=cv2.resize(im,None,fx=1/s,fy=1/s,interpolation=cv2.INTER_AREA) if s>1.1 else im
    T=torch.from_numpy(im.astype(np.float32)).to(DEV); T=T[None,None] if not col else T.permute(2,0,1)[None]; o=F.grid_sample(T,g[None],mode='bicubic',align_corners=False)[0]; o=(o[0] if not col else o.permute(1,2,0)).clamp(0,255).cpu().numpy(); return o,((g.abs()<.995).all(-1)).cpu().numpy()
if __name__=='__main__':
    H=np.load(sys.argv[1])['H']; c=float(sys.argv[2]); w,h=int(round((U1-U0)/c)),int(round((V1-V0)/c)); H=cv2.resize(cv2.medianBlur(H,5),(w,h),interpolation=cv2.INTER_AREA); os.makedirs('o',exist_ok=True); r=[]
    for n in VIEW: o,m=ortho(H,c,n); cv2.imwrite(f'o/{n}.png',o*m); q=cv2.resize((o*m).astype(np.uint8),(633,254),interpolation=cv2.INTER_AREA); cv2.putText(q,n,(5,20),0,.7,255,2); r.append(q)
    while len(r)%3: r.append(r[0]*0)
    cv2.imwrite('ortho.jpg',np.vstack([np.hstack(r[i:i+3]) for i in range(0,len(r),3)]))
