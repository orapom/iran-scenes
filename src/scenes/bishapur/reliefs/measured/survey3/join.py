import numpy as np,cv2,sys; from face import dim,shadeh
p=sys.argv[1]; r=sys.argv[2] if len(sys.argv)>2 else '2'; c=.0035; w,h=dim(c); S=np.zeros((h,w));N=np.zeros((h,w));A=np.zeros((h,w)); off=0
for t in (1,2,3):
    Z=np.load(f'{p}{t}_{r}.npz'); i=int(Z['i0']); a=Z['H']; b=Z['A']; n=a.shape[1]; q=np.minimum(np.arange(n)+1,n-np.arange(n)).astype(float); q=np.clip(q/170,0,1)**2+1e-6; 
    if t==1: q[:n//2]=1
    if t==3: q[n//2:]=1
    ov=(N[:,i:i+n]>1e-3)&(q[None]>1e-3); o=np.median((A[:,i:i+n]/np.maximum(N[:,i:i+n],1e-9)-b)[ov]) if ov.any() else 0; S[:,i:i+n]+=a*q;A[:,i:i+n]+=(b+o)*q;N[:,i:i+n]+=q
H=(S/N).astype(np.float32);A=(A/N).astype(np.float32); np.savez(p+'J.npz',H=H,A=A); s=shadeh(H,c)*255; cv2.imwrite(p+'J.png',s.astype(np.uint8)); cv2.imwrite('v.jpg',cv2.resize(s.astype(np.uint8),(1900,int(1900*h/w)),interpolation=cv2.INTER_AREA)); cv2.imwrite(p+'A.jpg',np.clip((A-np.percentile(A,1))/(np.percentile(A,99)-np.percentile(A,1))*255,0,255).astype(np.uint8))
