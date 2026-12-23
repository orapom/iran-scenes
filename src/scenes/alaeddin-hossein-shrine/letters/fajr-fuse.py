import sys; sys.path.insert(0,'.work'); import flat2 as F,cv2,numpy as np
F.make('fajr','c2018',[(4544,3030),(5239,3064),(5272,3182),(4570,3156)],7643)
F.make('fajr2','c2017-1',[(3210,1109),(3978,1105),(3980,1208),(3219,1212)],7643)
a=cv2.imread('.work/fajr/flat.png').astype(np.float32);b=cv2.imread('.work/fajr2/flat.png').astype(np.float32)
g=lambda i:cv2.GaussianBlur(cv2.resize(i.min(2),(1911,280),interpolation=cv2.INTER_AREA),(0,0),2.2)/255
A,B=g(a),g(b)
# piecewise shift: tiles of the picture matched by correlation, then a smooth field
xs=np.arange(150,1800,75);ys=(70,210);D=[]
for y in ys:
    for x in xs:
        t=B[max(0,y-60):y+60,x-60:x+60];s=A[max(0,y-60-20):min(280,y+60+20),x-60-45:x+60+45]
        if t.shape[1]<120 or s.shape[1]<200:continue
        r=cv2.matchTemplate(s,t,cv2.TM_CCOEFF_NORMED);_,v,_,p=cv2.minMaxLoc(r);D.append((x,y,p[0]-45,p[1]-(max(0,y-60)-max(0,y-80)),v))
D=np.array(D);print(np.round(D[:,2:],2).tolist())
ok=D[:,4]>.45;Q=D[ok]
M=lambda x,y:np.c_[np.ones_like(x),x/1000,y/100,(x/1000)**2,(x/1000)*(y/100),(x/1000)**3]
for _ in range(4):
    cx=np.linalg.lstsq(M(Q[:,0],Q[:,1]),Q[:,2],rcond=None)[0];cy=np.linalg.lstsq(M(Q[:,0],Q[:,1]),Q[:,3],rcond=None)[0]
    e=np.hypot(M(Q[:,0],Q[:,1])@cx-Q[:,2],M(Q[:,0],Q[:,1])@cy-Q[:,3]);print(len(Q),e.mean());Q=Q[e<max(3,e.mean()*2)]
X,Y=np.meshgrid(np.arange(7643)/4,np.arange(1120)/4);N=M(X.ravel(),Y.ravel())
dx=(N@cx).reshape(X.shape);dy=(N@cy).reshape(X.shape)
b0=cv2.imread('.work/fajr2/flat0.png');w=cv2.remap(b.astype(np.float32),((X-dx)*4).astype(np.float32),((Y-dy)*4).astype(np.float32),cv2.INTER_CUBIC)
import os;os.makedirs('.work/fj',exist_ok=True)
f=(a*.5+w*.5).clip(0,255).astype(np.uint8);F.norm('.work/fj/',f)
s=cv2.resize(cv2.imread('.work/fj/flat.png'),(1911,280),interpolation=cv2.INTER_AREA);cv2.imwrite('.work/fj/s.png',np.vstack([cv2.resize(i.clip(0,255).astype(np.uint8),(1911,280),interpolation=cv2.INTER_AREA) for i in(a,w)]+[s]))
