# the two photos in slanting sun joined to the solved cameras: matched against the measured face lit from many sides, then pose from points on it
import cv2,json,math,sys,numpy as np
from scipy.spatial.transform import Rotation as R; from scipy.optimize import least_squares
from scipy.ndimage import map_coordinates as mc
H=np.load('face_gentle.npz')['H'].astype(np.float32); c=.0035; U0,V1=-.30,4.95
def sh(l): 
    G=cv2.GaussianBlur(H,(0,0),1.2); gy,gx=np.gradient(G,c); k=1/np.sqrt(1+gx*gx+gy*gy); l=np.array(l)/np.linalg.norm(l); return (np.clip((-gx*l[0]+gy*l[1]+l[2])*k,0,1)*255).astype(np.uint8)
J=json.load(open('cams4.json')); S=cv2.SIFT_create(12000,contrastThreshold=.015); cl=cv2.createCLAHE(3,(8,8))
refs=[sh(l) for l in ((-.7,.5,.6),(-.5,.8,.5),(-.9,.2,.5),(.5,.7,.5),(0,.9,.5))]
import glob
from ortho import ortho
for n in ('c149','c354','c96','c62','c59','c371'): o,m=ortho(H,c,n); refs.append(np.clip(o*m,0,255).astype(np.uint8))
fr=[S.detectAndCompute(cl.apply(r),None) for r in refs]
for name in sys.argv[1:]:
    im=cv2.imread(f'../../refs/raw/{name}.jpg',0)[:852 if name=='b091' else 860]; h,w=im.shape
    k,d=S.detectAndCompute(cl.apply(im),None); P=[];Q=[]
    for (kr,dr) in fr:
        m=cv2.BFMatcher().knnMatch(d,dr,k=2); g=[a for a,b in m if a.distance<.82*b.distance]; p=np.float32([k[a.queryIdx].pt for a in g]); q=np.float32([kr[a.trainIdx].pt for a in g])
        if len(g)<8: continue
        M,i=cv2.findHomography(q,p,cv2.RANSAC,12); i=i[:,0]>0; print(name,len(g),i.sum()); 
        if i.sum()>=12: P.append(q[i]);Q.append(p[i])
    if not P: print('none'); continue
    q=np.concatenate(P);p=np.concatenate(Q); M,i=cv2.findHomography(q,p,cv2.RANSAC,10); i=i[:,0]>0; q=q[i];p=p[i]
    X=np.c_[U0+(q[:,0]+.5)*c,V1-(q[:,1]+.5)*c,mc(H,[q[:,1],q[:,0]],order=1)]; wh=np.array([w,h]); print('points',len(X),X.min(0),X.max(0))
    best=None
    for fl in (.8,1.2,1.8,2.6):
        f0=fl*w; K=np.array([[f0,0,w/2],[0,f0,h/2],[0,0,1.]]); ok,r,t,_=cv2.solvePnPRansac(X,p.astype(float),K,None,reprojectionError=12,iterationsCount=3000)
        def F(x): a=R.from_rotvec(x[:3]).apply(X)+x[3:6]; u=a[:,:2]/a[:,2:]; return np.r_[(u*math.exp(x[6])+wh/2-p).ravel(),(x[6]-math.log(1.3*w))*4]
        s=least_squares(F,np.r_[r.ravel(),t.ravel(),math.log(f0)],loss='soft_l1',f_scale=2)
        if best is None or s.cost<best.cost: best=s
    x=best.x; M=R.from_rotvec(x[:3]).as_matrix(); e=np.linalg.norm(F(x)[:-1].reshape(-1,2),axis=1); print(name,'px',np.median(e),'f/w',math.exp(x[6])/w,'eye',-M.T@x[3:6])
    J[name]=dict(R=M.tolist(),t=x[3:6].tolist(),f=math.exp(x[6]),k=0,k2=0,c=(wh/2).tolist(),wh=[w,h]); np.savez(f'sun_{name}.npz',X=X,p=p)
json.dump(J,open('cams5.json','w'))
