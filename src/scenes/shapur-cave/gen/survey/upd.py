# the shell moved to what was measured: python3 upd.py <base.npz> <m.npz> <out.npz> <blur (grid cells of m)> <conf>
import sys,numpy as np,cv2
A,M,O=sys.argv[1:4]; s=float(sys.argv[4]); cf=float(sys.argv[5]); P=np.load(A)['P']; d=np.load(M); off,conf,GS=d['off'],d['conf'],int(d['GS'])
w=((conf>cf)*np.clip(conf,0,1)).astype(np.float32)
# lone patches out, and what stands off its surroundings
n,l,st,_=cv2.connectedComponentsWithStats((w>0).astype(np.uint8),connectivity=4); w[st[l,4]<int(9000/GS**2/2)]=0
g=lambda x,s: cv2.GaussianBlur(x,(0,0),s,borderType=cv2.BORDER_REPLICATE)
m=g(off*w,12/GS*2)/(g(w,12/GS*2)+1e-4); w=np.where(np.abs(off-m)>.9,0,w).astype(np.float32)
f=np.zeros_like(off); W=np.zeros_like(off)
for q in (s,s*2,s*4,s*8,s*16):      # nearest measured, then wider and wider means; dies away far from anything measured
    a=g(w,q); v=g(off*w,q)/(a+1e-6); t=np.clip(a*(4 if q>s else 3),0,1)*(1-W)*(1. if q<s*8 else .7); f+=v*t; W+=t
f=g(f,max(.8,s*.6)).astype(np.float32); H,Wd=P.shape[:2]; up=lambda x: cv2.resize(x,(Wd,H),interpolation=cv2.INTER_CUBIC); N=up(d['N']); N/=np.linalg.norm(N,axis=-1,keepdims=True); P=P+N*up(f)[...,None]
np.savez(O,P=P.astype(np.float32)); print('moved',np.abs(f[w>0]).mean().round(3),'kept',(w>0).mean().round(3)); cv2.imwrite(O[:-4]+'.png',np.hstack([np.clip((f+1.6)/3.2*255,0,255),w*255]).astype(np.uint8))
