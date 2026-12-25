import numpy as np,cv2; from scipy.ndimage import map_coordinates as mc, gaussian_filter as gf
Z=np.load('face2.npz'); H=Z['H'].astype(float); c=float(Z['cell']); r0=np.load('r0full.npz')['H']; 
K=.981; mm=4.0; w,h=int(12.46/mm*1000),int(4.52/mm*1000); u=(np.arange(w)+.5)*mm/1000/K; v=(4.52-(np.arange(h)+.5)*mm/1000)/K; V,U=np.meshgrid(v,u,indexing='ij')
s=lambda A,c:mc(A,[(4.95-V)/c-.5,(U+.30)/c-.5],order=1,mode='nearest')
A=s(H,c); 
f=np.load('r0full.npz'); B=s(f['H'].astype(float),13.2/f['H'].shape[1]); u_,v_=U*K,V*K
np.savez('flat0.npz',A=A*K*1000,B=B*K*1000,u=u_[0],v=v_[:,0]); print(A.shape)
