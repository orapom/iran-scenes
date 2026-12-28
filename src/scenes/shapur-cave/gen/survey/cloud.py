import sys,numpy as np
from sklearn.neighbors import NearestNeighbors
L=[]
for f in sys.argv[2:]:
    d=np.load(f); g=int(d['GS']); q=d['P']+d['N']*d['off'][...,None]; k=(d['conf']>.6)&(d['cnt']>.5); q=q[k]; L.append(q[::max(1,len(q)//60000)])
X=np.vstack(L); c=float(sys.argv[1]); key=np.round(X/c).astype(int); _,i,n=np.unique(key,axis=0,return_inverse=True,return_counts=True); i=i.ravel(); m=np.stack([np.bincount(i,X[:,a])/n for a in range(3)],1)[n>=2]
nn=NearestNeighbors(radius=c*3).fit(m); cnt=np.array([len(j) for j in nn.radius_neighbors(m,return_distance=False)]); m=m[cnt>=8]; np.save('cloud.npy',m); print('cloud',len(m))
