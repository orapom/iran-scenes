# the ledges of relief III as measured: their under and upper edges, every 0.1 m along the hollow -> metres over the foot
import numpy as np,json; from scipy import ndimage as nd
z=np.load('gJ.npz')['H']; c=.0035; U0=-.35; V1=7.45; H=nd.gaussian_filter(nd.median_filter(z[::2,::2],5),(1,8)); c*=2; g=np.gradient(H,axis=0)/c   # rows run down: g>0 where the face steps out going down
V=V1-(np.arange(H.shape[0])+.5)*c; U=U0+(np.arange(H.shape[1])+.5)*c
exp={'1 under':(5.50,-1),'2 under':(4.12,-1),'3 under':(2.24,-1),'1 over':(5.74,1),'2 over':(4.38,1),'3 over':(2.50,1)}; out={}
for n,(v0,s) in exp.items():
    rows=np.where(np.abs(V-v0)<.20)[0]; S=np.clip(s*g[rows],0,1.5); S=nd.gaussian_filter1d(S,3,axis=1)[:, ::7]; u=U[::7]; cost=-S; D=cost.copy(); B=np.zeros(D.shape,int)
    for i in range(1,D.shape[1]):
        P=np.stack([np.roll(D[:,i-1],k)+abs(k)*.06+(1e9 if 0 else 0) for k in (-2,-1,0,1,2)]); b=P.argmin(0); B[:,i]=np.arange(len(rows))-(np.array([-2,-1,0,1,2])[b]); D[:,i]+=P.min(0)
    j=int(D[:,-1].argmin()); path=[j]
    for i in range(D.shape[1]-1,0,-1): j=int(np.clip(B[j,i],0,len(rows)-1)); path.append(j)
    v=V[rows][np.array(path[::-1])]; v=nd.gaussian_filter1d(nd.median_filter(v,21),8); out[n]=[round(float(np.interp(a,u,v)),3) for a in np.arange(0,10.3,.5)]; print(n,out[n])
json.dump(out,open('ledges.json','w'))
