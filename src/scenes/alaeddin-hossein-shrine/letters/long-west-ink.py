import cv2,numpy as np
D='../../../../dig/hunt/films/full/hel2022/';T=np.load('T.npy',allow_pickle=True).item()
Q=np.float32([[-397,27.5],[710.5,24],[730,109],[-431,117.5]]);Hr=cv2.getPerspectiveTransform(np.float32([[0,0],[1,0],[1,1],[0,1]]),Q)   # panel -> reference
# field: tips at .1088 and .8852 of the panel's breadth, .1802 to .82 of its height; unit a thousandth of the field's height
u0,u1,v0,v1=.1068,.8872,.183,.8175;W=12100;m=100;S=(W+2*m,1000+2*m)
A=np.array([[(u1-u0)/W,0,u0-m*(u1-u0)/W],[0,(v1-v0)/1000,v0-m*(v1-v0)/1000],[0,0,1]])
def rl(f,s,n):
    O=f.clip(1,255);E=O.copy()
    for _ in range(n):E*=cv2.GaussianBlur(O/(cv2.GaussianBlur(E,(0,0),s)+1),(0,0),s)
    return E
e=np.ones((13,13))
def norm(g):
    g=cv2.GaussianBlur(g,(0,0),2.5);h=cv2.resize(g,(S[0]//10,120),interpolation=3);up=lambda v:cv2.resize(cv2.GaussianBlur(v,(0,0),8),S);lo,hi=up(cv2.erode(h,e)),up(cv2.dilate(h,np.ones((9,9))));return ((g-lo)/(hi-lo+6)).clip(0,1.1)
dis=cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM);yy,xx=np.mgrid[:S[1],:S[0]].astype(np.float32);sm=(S[0]//4,S[1]//4)
raw={};msk={}
for n in('52451703025','52451528619','52451256106','52451525574'):
    M=np.linalg.inv(T[n])@Hr@A;I=cv2.imread(D+n+'.jpg').astype(np.float32);raw[n]=cv2.warpPerspective(I,M,S,flags=cv2.INTER_CUBIC|cv2.WARP_INVERSE_MAP,borderMode=cv2.BORDER_REPLICATE);k=cv2.warpPerspective(np.ones(I.shape[:2],np.float32),M,S,flags=cv2.INTER_LINEAR|cv2.WARP_INVERSE_MAP);msk[n]=cv2.GaussianBlur(cv2.erode(k,np.ones((41,41))),(0,0),25)*(k>.99)
    p=np.linalg.inv(M);q=cv2.perspectiveTransform(np.float32([[[2000,100],[2000,1100],[6000,100],[6000,1100],[11000,100],[11000,1100]]]),M)[0];print(n,'field px at x 2000, 6000, 11000:',[round(float(np.hypot(*(q[j+1]-q[j]))),1) for j in(0,2,4)])
u8=lambda f:cv2.resize(cv2.GaussianBlur(f.min(2),(0,0),10),sm).clip(0,255).astype(np.uint8)
num=den=0;ref=u8(raw['52451525574']);WT={'52451703025':1.,'52451528619':1.,'52451256106':.8,'52451525574':.12}
col=0;cd=0
for n,f in raw.items():
    if n!='52451525574':
        fl=dis.calc(ref,u8(f),None);ok=cv2.resize(msk[n]*msk['52451525574'],sm)>.5;fl=np.dstack([cv2.GaussianBlur(np.where(ok,fl[...,k].clip(-15,15),0).astype(np.float32),(0,0),14)/(cv2.GaussianBlur(ok.astype(np.float32),(0,0),14)+.05) for k in(0,1)]);print(n,'flow',abs(fl[ok]).mean().round(2));fl=cv2.resize(fl,S)*4;f=cv2.remap(f,xx+fl[...,0],yy+fl[...,1],cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE)
    w=msk[n]*WT[n]+1e-4;num=num+norm(rl(f[...,2]*.6+f[...,1]*.4,9,12))*w;den=den+w;col=col+f*(w**2)[...,None];cd=cd+w**2
I=cv2.GaussianBlur(num/den,(0,0),2.5);col=(col/cd[...,None]);np.save('flat.npy',col.clip(0,255).astype(np.uint8));np.save('d0.npy',I.astype(np.float32))
v=np.vstack([np.hstack([cv2.resize(col[:,a:a+4200],None,fx=.45,fy=.45,interpolation=3)]) for a in(0,4050,8100)]);cv2.imwrite('flat.jpg',v.clip(0,255).astype(np.uint8))
cv2.imwrite('d0.jpg',np.vstack([cv2.resize(I[:,a:a+4200],None,fx=.45,fy=.45,interpolation=3) for a in(0,4050,8100)])*255)
