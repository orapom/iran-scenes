import os
# the solved cameras and points -> the statue's frame: scaled ICP onto the old volumes (robust), then height and level checked
import numpy as np,json,math
from scipy.spatial import cKDTree
from scipy.spatial.transform import Rotation as R
C={n:np.array(c) for n,c in json.load(open('cams-ba4.json')).items()}; Z=np.load('pts4.npz'); X=Z['X']

from clicks import O
G=json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','photo-cams.json')))['marks']; Sz=np.load('match.npz')
def um(a,b,w): w=w/w.sum(); ca,cb=w@a,w@b; H=(a-ca).T@((b-cb)*w[:,None]); U,S,V=np.linalg.svd(H); D=np.diag([1,1,np.sign(np.linalg.det(V.T@U.T))]); M=V.T@D@U.T; s=(S*np.diag(D)).sum()/(w@((a-ca)**2).sum(1)); return s,M,cb-s*M@ca
MK={}
for k in sorted({k for o in O.values() for k in o}):
    A=[];nn=[]
    for n in ('hk1','2016','man','hk3','2015','hk7','pan44'):
        if n in O and k in O[n] and n in C:
            c=C[n]; wh=Sz['S_'+n]; u=(np.array(O[n][k],float)-wh/2-c[8:10]*max(wh))/math.exp(c[6]); v=u.copy()
            for _ in range(5): v=u/(1+c[7]*(v@v))
            Rc=R.from_rotvec(c[:3]).as_matrix(); o_=-Rc.T@c[3:6]; d=Rc.T@np.array([*v,1]); d/=np.linalg.norm(d); W=np.eye(3)-np.outer(d,d); A.append((W,W@o_)); nn.append(n)
    if len(A)<2: continue
    x=np.linalg.lstsq(sum(W for W,_ in A),sum(b for _,b in A),rcond=None)[0]; r=max(np.linalg.norm(W@x-b) for W,b in A)
    if r<.06: MK[k]=x
ks=[k for k in MK if k in G]; a=np.array([MK[k] for k in ks]); b=np.array([G[k] for k in ks]); w=np.ones(len(ks))
for _ in range(40): s,M,o=um(a,b,w); r=np.linalg.norm(s*a@M.T+o-b,axis=1); w=1/(.02+r)**1.5
print('marks',len(ks),'scale %.4f'%s,{k:round(float(v),3) for k,v in zip(ks,r)})

# last: onto the head as already swept (point to plane, with scale), so that both sweeps share one frame
from look import *
T=Two('f3'); Y=s*X@M.T+o; k=(np.abs(Y[:,0])<.95)&(Y[:,1]>5.15)&(Y[:,1]<6.35)&(Y[:,2]>-.2)&(Y[:,2]<.7)&(Z['n']>2); Y0=X[k]
for it in range(30):
    Y=s*Y0@M.T+o; P=torch.tensor(Y,dtype=torch.float32); d=T.sample(P).numpy(); g=T.grad(P,.006).numpy(); g/=np.maximum(np.linalg.norm(g,axis=1,keepdims=True),1e-6); q=np.abs(d)<.02; w=1/(1+(d/.004)**2)*q; c_=np.array([0,5.7,.2]); r=Y-c_
    A=np.concatenate([np.cross(r,g),g,(r*g).sum(1,keepdims=True)],1); W=w[:,None]; e=np.linalg.solve((A*W).T@A+np.eye(7)*1e-6,-(A*W).T@d); dR=R.from_rotvec(e[:3]).as_matrix(); ds=1+e[6]; o=ds*dR@(o-c_)+c_+e[3:6]; M=dR@M; s=s*ds
print('onto the head: points',q.sum(),'median |d| %.2f mm'%(np.median(np.abs(d[q]))*1000),'last step',np.abs(e).max(),'scale',s)
out={}
for n,c in C.items():
    Rc=R.from_rotvec(c[:3]).as_matrix(); Rn=Rc@M.T; tn=s*c[3:6]-Rn@o; out[n]=dict(R=Rn.tolist(),t=tn.tolist(),f=math.exp(c[6]),k=float(c[7]),pp=(c[8:10]*float(max(Sz['S_'+n]))).tolist()); print(n,(-Rn.T@tn).round(3),'f %.0f k %.3f'%(math.exp(c[6]),c[7]))
json.dump(out,open('cams.json','w')); X=s*X@M.T+o; np.savez('pts-s.npz',X=X,n=Z['n'])
