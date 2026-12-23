import cv2,numpy as np,sys,json
sys.path.insert(0,'.work');import flat2 as F
O=F.O;a=cv2.imread(O+'c2017-1.jpg');b=cv2.imread(O+'c2018.jpg');H=np.load('.work/pi/H.npy');k=2.6
S=[(195,150),(414,381),(632,618),(975,984),(1199,1225),(1424,1466)]
C={0:dict(qadim=(133,137),sattar=(125,430),kathir=(125,725),p04=(115,1010),sharif=(115,1290),fattah=(110,1565),p07=(108,1835)),
1:dict(uyub=(131,145),sajjad=(129,447),ghaffar=(127,740),sadiq=(127,1020),muqallib=(124,1300),riza=(127,1570),hadi=(125,1845)),
2:dict(adal=(127,150),muhammad=(130,455),athar=(126,745),fatima=(125,1035),p25=(123,1310),husayn=(130,1590),p27=(121,1870)),
3:dict(ahkam=(123,165),allah=(125,458),asdaq=(123,755),ali=(125,1040),ahsan=(127,1320),hasan=(125,1600),asma=(125,1880)),
4:dict(allam=(117,180),baqir=(115,487),kashif=(119,775),kazim=(115,1065),munavvir=(120,1335),baqir2=(122,1620),hujja=(127,1885)),
5:dict(daim=(111,170),p52=(118,475),vasi=(116,785),p54=(121,1060),badi=(123,1340),bala=(126,1625),jamil=(128,1900))}
U=1600;W=960;info={}
for s,(t,u) in enumerate(S):
    P=np.float32([((t-26)*k,505*k),((t+26)*k,505*k),((u+30)*k,930*k),((u-30)*k,930*k)])          # the strip .9 x 7.4 m
    M=cv2.getPerspectiveTransform(np.float32([[0,0],[.9*U,0],[.9*U,7.4*U],[0,7.4*U]]),P)             # units -> c2017-1
    for i,(n,(cx,cy)) in enumerate(C[s].items()):
        h=1152 if i%2==0 else 672; X=cx/.9012/300*U-W/2;Y=cy/.9012/300*U-h/2;T=np.array([[1,0,X],[0,1,Y],[0,0,1.]])
        A=cv2.warpPerspective(a,M@T,(W,h),flags=cv2.INTER_LANCZOS4|cv2.WARP_INVERSE_MAP).astype(np.float32)
        m=200;T2=np.array([[1,0,X-m],[0,1,Y-m],[0,0,1.]]);B=cv2.warpPerspective(b,H@M@T2,(W+2*m,h+2*m),flags=cv2.INTER_LANCZOS4|cv2.WARP_INVERSE_MAP).astype(np.float32)
        q=lambda i:(lambda v:(v-cv2.GaussianBlur(v,(0,0),12)))(cv2.GaussianBlur(cv2.resize(i.min(2),None,fx=.125,fy=.125,interpolation=cv2.INTER_AREA),(0,0),1.2))
        best=(-1,)
        for sc in(.94,.97,1,1.03,1.06):
            Bs=cv2.resize(B,None,fx=sc,fy=sc);r=cv2.matchTemplate(q(Bs),q(A),cv2.TM_CCOEFF_NORMED);_,v,_,p=cv2.minMaxLoc(r)
            if v>best[0]:best=(v,sc,p)
        v,sc,p=best;Bs=cv2.resize(B,None,fx=sc,fy=sc,interpolation=cv2.INTER_CUBIC)
        # a finer look for the affine rest
        x,y=p[0]*8,p[1]*8;Bc=Bs[y:y+h,x:x+W]
        def no(i):
            o=np.zeros_like(i)
            for c in range(3):
                lo,hi=np.percentile(i[...,c],[12,97]);o[...,c]=((i[...,c]-lo)/(hi-lo)*200+25).clip(0,255)
            return o
        used='A'
        nA=no(A)
        if v>.45 and Bc.shape==A.shape:
            nB=no(Bc);g=lambda i:cv2.GaussianBlur(cv2.resize(i.min(2),None,fx=.25,fy=.25,interpolation=cv2.INTER_AREA),(0,0),2)
            try:
                w=np.float32([[1,0,0],[0,1,0]]);cc,w=cv2.findTransformECC(g(nA),g(nB),w,cv2.MOTION_AFFINE,(3,120,1e-5),None,5);w[:,2]*=4;nB=cv2.warpAffine(nB,w,(W,h),flags=cv2.INTER_CUBIC|cv2.WARP_INVERSE_MAP,borderMode=cv2.BORDER_REPLICATE);used=f'A+B ecc {cc:.2f}'
                R=(nA+nB*(1.0 if s<2 else .8))/(2 if s<2 else 1.8)
            except cv2.error as e: R=nA;used='A (ecc failed)'
        else: R=nA
        R=no(R);cv2.imwrite(f'.work/pi/{n}.png',R.clip(0,255).astype(np.uint8));info[n]=(s,i,round(float(v),2),used)
json.dump({n:[s,i] for s in range(6) for i,n in enumerate(C[s])},open('.work/pi/names.json','w'))
# sheets
names=[n for s in range(6) for n in C[s]]
for q in range(4):
    L=names[q*12:q*12+12];
    if not L:continue
    sh=np.zeros((3*560,4*470,3),np.uint8)
    for j,n in enumerate(L):
        i=cv2.imread(f'.work/pi/{n}.png');i=cv2.resize(i,None,fx=.48,fy=.48,interpolation=cv2.INTER_AREA);y,x=j//4*560,j%4*470;sh[y:y+i.shape[0],x:x+i.shape[1]]=i;cv2.putText(sh,n,(x+4,y+16),0,.55,(0,255,255),1)
    cv2.imwrite(f'.work/pi/sheet{q}.png',sh)
