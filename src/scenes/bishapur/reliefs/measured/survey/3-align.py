# panel frame: similarity that brings the solved points nearest to the flat panel coordinates (published breadth 12.46 m)
import numpy as np,json,pickle
from scipy.spatial.transform import Rotation as R
P=np.load('pts.npz')['X']; J=json.load(open('cams0.json')); H=pickle.load(open('../r2/topanel.pkl','rb'))
c=J['f163']; q=R.from_rotvec(c['c'][:3]).apply(P)+c['c'][3:6]; u=q[:,:2]/q[:,2:]; r2=(u**2).sum(1); w=np.array(c['wh']); p=u*(1+c['c'][7]*r2)[:,None]*np.exp(c['c'][6])+w/2+np.array(c['c'][8:10])*max(w)
t=np.c_[p,np.ones(len(p))]@H['f163'].T; t=t[:,:2]/t[:,2:]
in_=(t[:,0]>.1)&(t[:,0]<12.4)&(t[:,1]>.1)&(t[:,1]<4.4); A=P[in_]; B=np.c_[t[in_],np.zeros(in_.sum())]
w=np.ones(len(A))
for k in range(20):
    a=(A*w[:,None]).sum(0)/w.sum(); b=(B*w[:,None]).sum(0)/w.sum(); U,S,V=np.linalg.svd(((B-b)*w[:,None]).T@(A-a)); D=np.diag([1,1,np.linalg.det(U@V)]); Q=U@D@V; s=(S*np.diag(D)).sum()/((A-a)**2*w[:,None]).sum(); T=b-s*Q@a; e=np.linalg.norm((s*A@Q.T+T-B)[:,:2],axis=1); w=1/(1+(e/.03)**2)
print('scale',s,'median xy err',np.median(e)); X=s*P@Q.T+T; Y=X[in_]
G=np.c_[Y[:,:2],np.ones(len(Y))]; print('plane',np.linalg.lstsq(G,Y[:,2],rcond=None)[0])
np.savez('pts-panel.npz',X=X); out={}
for n,c in J.items():
    M=R.from_rotvec(c['c'][:3]).as_matrix(); t=np.array(c['c'][3:6]); M2=M@Q.T; t2=s*t-M2@T; out[n]=dict(R=M2.tolist(),t=t2.tolist(),f=float(np.exp(c['c'][6])),k=c['c'][7],c=[c['wh'][i]/2+c['c'][8+i]*max(c['wh']) for i in (0,1)],wh=c['wh']); print(n,(-M2.T@t2).round(2))
json.dump(out,open('cams.json','w'))
import matplotlib; matplotlib.use('Agg'); import matplotlib.pyplot as plt
fig,ax=plt.subplots(2,1,figsize=(16,12)); s_=ax[0].scatter(X[:,0],X[:,1],c=X[:,2],s=2,vmin=np.percentile(Y[:,2],2),vmax=np.percentile(Y[:,2],98),cmap='turbo'); ax[0].set_xlim(-1,13.5);ax[0].set_ylim(-1,5.5); ax[0].set_aspect('equal'); plt.colorbar(s_,ax=ax[0]); m=np.abs(X[:,1]-2.35)<.08; ax[1].plot(X[m,0],X[m,2],'.',ms=2,label='v 2.35'); m=np.abs(X[:,1]-.5)<.15; ax[1].plot(X[m,0],X[m,2],'.',ms=2,label='v .5'); m=np.abs(X[:,1]-4.2)<.15; ax[1].plot(X[m,0],X[m,2],'.',ms=2,label='v 4.2'); ax[1].legend(); ax[1].set_xlim(-1,13.5); ax[1].set_ylim(-.8,.8); plt.tight_layout(); plt.savefig('pts.png',dpi=70)
