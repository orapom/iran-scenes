# face3.npz: everything build3.py needs, from the final measurement
import numpy as np,cv2
from face import X,Zc,lean,U0,V1
p=__import__('sys').argv[1]; J=np.load(p+'J.npz'); B=np.load('b3.npz'); H=J['H']; S=cv2.medianBlur(B['H'],5); assert H.shape==S.shape,(H.shape,S.shape)
H=np.where(np.isfinite(H),H,cv2.GaussianBlur(S,(0,0),2)); print("nan",np.isnan(J["H"]).mean())
x0,x1=-.3,9.5; n=99; c=np.interp(np.linspace(x0,x1,n),X,Zc); np.savez('face3.npz',H=H.astype(np.float32),S=S.astype(np.float32),cell=.0035,u0=U0,v1=V1,curve=c,x0=x0,x1=x1,lean=lean); print(H.shape,np.percentile(H-S,[1,50,99]),c.min(),lean)
