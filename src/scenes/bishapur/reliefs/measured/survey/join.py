import numpy as np,cv2
c=.0035; U0,V1=-.30,4.95; T=[tuple(map(float,l.split()[1].split(','))) for l in open('tiles2.log') if ',' in l]; w,h=int(round(13.2/c)),int(round(5.3/c)); N=np.zeros((h,w));D=N.copy()
for i,(a,b,d,e) in enumerate(T):
    H=np.load(f'w{i}.npz')['H']; x=int((a-U0)/c); y=int((V1-e)/c); m,n=H.shape; m=min(m,h-y); n=min(n,w-x); X=np.minimum(np.arange(n)+1,np.arange(n)[::-1]+1)*c; Y=np.minimum(np.arange(m)+1,np.arange(m)[::-1]+1)*c
    if a<-.2: X[:n//2]=1
    if b>12.8: X[n//2:]=1
    if d<-.3: Y[m//2:]=1
    if e>4.9: Y[:m//2]=1
    k=np.clip((np.minimum(X[None],Y[:,None])-.04)/.35,1e-4,1); k=k*k*(3-2*k)*(6 if i==5 else 1); N[y:y+m,x:x+n]+=H[:m,:n]*k; D[y:y+m,x:x+n]+=k
np.savez('face2.npz',H=(N/D).astype(np.float32),cell=c)
