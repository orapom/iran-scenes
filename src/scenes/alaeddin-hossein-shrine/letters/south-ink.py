import cv2,numpy as np
def rl(f,s,n):
    O=f.clip(1,255);E=O.copy()
    for _ in range(n):E*=cv2.GaussianBlur(O/(cv2.GaussianBlur(E,(0,0),s)+1),(0,0),s)
    return E
e=np.ones((13,13));xx=np.arange(4200,dtype=np.float32)[None]
def norm(g):
    g=cv2.GaussianBlur(g,(0,0),2.5);h=cv2.resize(g,(420,120),interpolation=3);up=lambda v:cv2.resize(cv2.GaussianBlur(v,(0,0),8),(4200,1200));lo,hi=up(cv2.erode(h,e)),up(cv2.dilate(h,np.ones((9,9))));return ((g-lo)/(hi-lo+6)).clip(0,1.1),hi-lo
C={'114':[('hel',14,16,1.),('os2282',14,14,.35)],'109':[('hel',11,14,1.),('os0133',9,12,1.6),('os0127',9,12,1.6),('os2282',14,12,.25)]}
for i,L in C.items():
    num=den=0
    for n,s,k,w in L:
        f=np.load(f'{i}-{n}.npy').astype(np.float32);g=f[...,2]*.6+f[...,1]*.4;J,c=norm(rl(g,s,k));W=np.full(J.shape,w,np.float32)
        if n in('os0133','os0127'):W*=np.clip((c/np.percentile(c,90)-.2)/.3,0,1)*(np.clip((1950-xx)/150,0,1) if n=='os0133' else np.clip((xx-2100)/150,0,1))
        num=num+J*W;den=den+W
    I=(num/den)[100:1100,100:4100];I=cv2.GaussianBlur(I,(0,0),3)
    M=(np.load(f'{i}-inkm.npy')/(np.load(f'{i}-ink.npy')+1e-6)).clip(0,1);M=np.where(np.isfinite(M),M,0);np.save(f'{i}-d.npy',(I*M).astype(np.float32));v=cv2.resize(I*M,None,fx=.5,fy=.5,interpolation=3);cv2.imwrite(f'{i}-d.png',(v*255).clip(0,255).astype(np.uint8))
