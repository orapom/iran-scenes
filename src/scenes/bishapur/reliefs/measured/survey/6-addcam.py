# the wide upright photo (c107) joined to the solved ones by points on the measured face
import numpy as np,json,cv2,math; from scipy.spatial.transform import Rotation as R; from scipy.optimize import least_squares
J=json.load(open('cams3.json')); Z=np.load('match.npz'); H=np.load('r0.npz')['H']; U0,V1=-.30,4.95; c=13.2/H.shape[1]; P=[];Q=[]
from scipy.ndimage import map_coordinates as mc
for k in Z.files:
    if k[:2]!='M_': continue
    a,b=k[2:].split(); g=Z[k]
    if a=='c107': a,b=b,a; g=g[:,::-1]
    if b!='c107' or a not in J: continue
    j=J[a]; p=Z['K_'+a][g[:,0]]; f=(p-j['c'])/j['f']; v=f.copy()
    for _ in range(8): r2=(v**2).sum(1); v=f/(1+j['k']*r2+j['k2']*r2*r2)[:,None]
    M=np.array(j['R']);o=-M.T@np.array(j['t']); d=np.c_[v,np.ones(len(v))]@M; z=np.zeros(len(v))
    for _ in range(12): s=(z-o[2])/d[:,2]; X=o+d*s[:,None]; z=mc(H,[(V1-X[:,1])/c-.5,(X[:,0]-U0)/c-.5],order=1,mode='nearest')
    ok=(X[:,0]>0)&(X[:,0]<12.4)&(X[:,1]>.1)&(X[:,1]<4.5); P.append(X[ok]); Q.append(Z['K_c107'][g[ok,1]])
P=np.concatenate(P);Q=np.concatenate(Q); wh=Z['S_c107']; f0=.377*max(wh); K=np.array([[f0,0,wh[0]/2],[0,f0,wh[1]/2],[0,0,1.]]); ok,r,t,i=cv2.solvePnPRansac(P,Q,K,None,reprojectionError=12,iterationsCount=3000); i=i[:,0]; print(len(P),len(i))
def F(x,P=P[i],Q=Q[i]): q=R.from_rotvec(x[:3]).apply(P)+x[3:6]; u=q[:,:2]/q[:,2:]; r2=(u**2).sum(1); return np.r_[(u*(1+x[7]*r2)[:,None]*math.exp(x[6])+wh/2-Q).ravel(),(x[6]-math.log(f0))*300,x[7]*60]
s=least_squares(F,np.r_[r.ravel(),t.ravel(),math.log(f0),0],loss='soft_l1'); x=s.x; M=R.from_rotvec(x[:3]).as_matrix(); print('px',np.median(np.abs(F(x))),'f/L',math.exp(x[6])/max(wh),'k',x[7],'eye',-M.T@x[3:6])
J['c107']=dict(R=M.tolist(),t=x[3:6].tolist(),f=math.exp(x[6]),k=x[7],k2=0,c=(wh/2).tolist(),wh=[int(v) for v in wh]); json.dump(J,open('cams4.json','w'))
