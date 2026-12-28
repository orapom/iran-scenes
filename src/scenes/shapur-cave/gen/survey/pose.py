# camera of one more photo from points it shares with solved ones, through the measured shell: pose.py <npz> <key> <file>
import sys,json,numpy as np,cv2
from scipy.spatial import cKDTree
P=np.load(sys.argv[1])['P'].astype(np.float64).reshape(-1,3); C=json.load(open('cams.json')); key,fn=sys.argv[2:4]; PH=dict(hk8='st-hk8',hk9='st-hk9',mli='mouth-looking-in',s2005='statue-2005',pan40='statue-pan40',hadi7='st-hadi7',hadi2='st-hadi2',hk3='st-hk3',s2018='statue-2018',panw='cave-pan-gh',hadi6='st-hadi6',hk1='st-hk1')
sift=cv2.SIFT_create(12000,contrastThreshold=.01); cl=cv2.createCLAHE(3,(8,8)); rd=lambda f: cl.apply(cv2.imread(f'refs/{f}.jpg',0)); im=rd(fn); k0,d0=sift.detectAndCompute(im,None); X=[];x=[];src=[]
for n,f in PH.items():
    g=rd(f); h,w=g.shape; k,d=sift.detectAndCompute(g,None); m=cv2.BFMatcher().knnMatch(d0,d,2); m=[a for a,b in m if a.distance<.8*b.distance]
    if len(m)<12: print(n,len(m)); continue
    A=np.float32([k0[a.queryIdx].pt for a in m]); B=np.float32([k[a.trainIdx].pt for a in m]); F,I=cv2.findFundamentalMat(A,B,cv2.USAC_MAGSAC,1.5,.9999,20000); I=I.ravel()>0; print(n,len(m),I.sum())
    if I.sum()<15: continue
    c=C[n]; q=P@np.array(c['R']).T+c['t']; z=q[:,2]; zc=np.maximum(z,.05); u,v=q[:,0]/zc,q[:,1]/zc; r2=u*u+v*v; r=1+c['k']*r2; uv=np.stack([u*r*c['f']+w/2+c['pp'][0],v*r*c['f']+h/2+c['pp'][1]],1); ok=np.nonzero((z>.3)&(r2<2.5)&(uv[:,0]>0)&(uv[:,0]<w)&(uv[:,1]>0)&(uv[:,1]<h))[0]; t=cKDTree(uv[ok]); 
    for a,b in zip(A[I],B[I]):
        j=t.query_ball_point(b,7)
        if len(j)<1: continue
        j=ok[j]; j=j[z[j]<z[j].min()+.35]; X.append(P[j].mean(0)); x.append(a); src.append(n)
X=np.float64(X);x=np.float64(x);h,w=im.shape; best=None
for f in np.arange(700,4200,150):
    K=np.array([[f,0,w/2],[0,f,h/2],[0,0,1.]]); ok,rv,tv,I=cv2.solvePnPRansac(X,x,K,None,iterationsCount=3000,reprojectionError=8,flags=cv2.SOLVEPNP_EPNP)
    if ok and I is not None and (best is None or len(I)>best[0]): best=(len(I),f,rv,tv,I.ravel())
print('best',best[0],'of',len(X),'f',best[1]); n_,f,rv,tv,I=best
for it in range(6):
    K=np.array([[f,0,w/2],[0,f,h/2],[0,0,1.]]); fl=cv2.CALIB_USE_INTRINSIC_GUESS|cv2.CALIB_FIX_ASPECT_RATIO|cv2.CALIB_FIX_PRINCIPAL_POINT|cv2.CALIB_ZERO_TANGENT_DIST|cv2.CALIB_FIX_K2|cv2.CALIB_FIX_K3
    e,K,D,R,T=cv2.calibrateCamera([X[I].astype(np.float32)],[x[I].astype(np.float32)],(w,h),K,np.zeros(5),flags=fl); f=K[0,0]; p,_=cv2.projectPoints(X,R[0],T[0],K,D); er=np.linalg.norm(p[:,0]-x,axis=1); I=np.nonzero(er<max(3,10-it*1.5))[0]
R_,_=cv2.Rodrigues(R[0]); print('f',f,'k',D.ravel()[0],'kept',len(I),'median px',np.median(er[I]),'pos',(-R_.T@T[0]).ravel().round(2)); C[key]=dict(R=R_.tolist(),t=T[0].ravel().tolist(),f=f,k=float(D.ravel()[0]),pp=[0,0]); json.dump(C,open('cams.json','w'))
