import cv2,numpy as np
D="../../../../places/alaeddin-hossein-shrine/refs/";T=np.load("T.npy",allow_pickle=True).item()   # run in a scratch folder; T: photo to photo homographies (SIFT)
Q=np.float32([[45.6,504.1],[944.4,498.2],[986.1,635],[10.3,642.4]])
# aspect from the picture itself (centre of the picture, square pixels)
Hu=cv2.getPerspectiveTransform(np.float32([[0,0],[1,0],[1,1],[0,1]]),Q);h=np.array([[1,0,-512],[0,1,-341.5],[0,0,1.]])@Hu;a,b=h[:,0],h[:,1];f2=-(a[0]*b[0]+a[1]*b[1])/(a[2]*b[2]);g=lambda v,f:np.sqrt((v[0]**2+v[1]**2)/f**2+v[2]**2);print('focal',f2**.5 if f2>0 else f2)
for f in(700,850,1000,1200,1500):print(f,'w/h',round(g(a,f)/g(b,f),3))
import sys
W=int(sys.argv[1]) if len(sys.argv)>1 else 5310;m=100;S=(W+2*m,1000+2*m);A=np.array([[1/W,0,-m/W],[0,1/1000,-m/1000],[0,0,1]])
def rl(f,s,n):
    O=f.clip(1,255);E=O.copy()
    for _ in range(n):E*=cv2.GaussianBlur(O/(cv2.GaussianBlur(E,(0,0),s)+1),(0,0),s)
    return E
e=np.ones((13,13))
def norm(g):
    g=cv2.GaussianBlur(g,(0,0),2.);cap=cv2.GaussianBlur(np.percentile(g[250:950],93,axis=0).astype(np.float32)[None],(0,0),60);g=np.minimum(g,cap);g[:100]=np.where(g[:100]>.93*cap,g[104:105],g[:100]);h=cv2.resize(g,(S[0]//10,120),interpolation=3);up=lambda v:cv2.resize(cv2.GaussianBlur(v,(0,0),8),S);lo,hi=up(cv2.erode(h,e)),up(cv2.dilate(h,np.ones((11,11))));return ((g-lo)/(hi-lo+6)).clip(0,1.1)
dis=cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM);yy,xx=np.mgrid[:S[1],:S[0]].astype(np.float32);sm=(S[0]//4,S[1]//4)
raw={}
for n in T:
    M=np.linalg.inv(T[n])@Hu@A;raw[n]=cv2.warpPerspective(cv2.imread(D+n+'.jpg').astype(np.float32),M,S,flags=cv2.INTER_CUBIC|cv2.WARP_INVERSE_MAP,borderMode=cv2.BORDER_REPLICATE)
u8=lambda f:cv2.resize(cv2.GaussianBlur(f[...,2],(0,0),9),sm).clip(0,255).astype(np.uint8)
R='52451706765';WT={R:1.,'52451256711':.35,'52450738252':.2,'52451529059':.0};num=den=0;col=cd=0
for n,f in raw.items():
    if not WT[n]:continue
    if n!=R:
        fl=dis.calc(u8(raw[R]),u8(f),None);fl=np.dstack([cv2.GaussianBlur(fl[...,k].clip(-12,12),(0,0),14) for k in(0,1)]);print(n,'flow',abs(fl).mean().round(2));fl=cv2.resize(fl,S)*4;f=cv2.remap(f,xx+fl[...,0],yy+fl[...,1],cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE)
    w=np.full(S[::-1],WT[n],np.float32)
    if n==R:   # the maker's mark of the photo stands in the lower right corner
        k=np.ones(S[::-1],np.float32);q=cv2.perspectiveTransform(np.float32([[[950,615],[990,615],[990,650],[950,650]]]),np.linalg.inv(Hu@A))[0];x0=int(q[:,0].min());y0=int(q[:,1].min());k[y0-10:,x0-10:]=0;w*=cv2.GaussianBlur(k,(0,0),8)+1e-3
    num=num+norm(rl(f[...,2]*.75+f[...,1]*.25,{R:3.2,'52451256711':6,'52450738252':8}[n],12))*w;den=den+w;col=col+f*w[...,None];cd=cd+w
I=num/den;col=col/cd[...,None];np.save('flat.npy',col.clip(0,255).astype(np.uint8));np.save('d0.npy',I.astype(np.float32));k=.32
h=S[0]//2;v=[cv2.resize(col[:,a:a+h+100],None,fx=.6,fy=.6,interpolation=3) for a in(h-100,0)];cv2.imwrite('flat.jpg',np.vstack(v).clip(0,255).astype(np.uint8));cv2.imwrite('d0.jpg',np.vstack([cv2.resize(I[:,a:a+h+100],None,fx=.6,fy=.6,interpolation=3) for a in(h-100,0)])*255)
