# SIFT matches of all large photos of relief II, at 3000 px width
import cv2,numpy as np,itertools,os
N={'c%d'%k:f'big/c{k}.jpg' for k in (8,56,59,62,63,96,106,107,144,146,147,148,149,354,371,372,64,91)}
for n in ('b083','b091','b095','f159','f163','r12'): N[n]=f'../../refs/raw/{n}.jpg'
sift=cv2.SIFT_create(nfeatures=24000,contrastThreshold=.012); cl=cv2.createCLAHE(3,(12,12)); D={}
for n,f in N.items():
    im=cv2.imread(f,0); s=min(1,3000/max(im.shape)); im=cv2.resize(im,None,fx=s,fy=s,interpolation=cv2.INTER_AREA) if s<1 else im
    k,d=sift.detectAndCompute(cl.apply(im),None); d=d/np.maximum(d.sum(1,keepdims=True),1e-6); D[n]=(np.array([q.pt for q in k]),np.sqrt(d).astype(np.float32),im.shape[::-1]); print(n,im.shape,len(k),flush=True)
bf=cv2.BFMatcher(cv2.NORM_L2); M={}
import torch
def match(a,b):
    A=torch.from_numpy(a).to('mps');B=torch.from_numpy(b).to('mps'); i1=[];o=[]
    back=[]
    for s in range(0,len(B),4000): back.append((B[s:s+4000]@A.T).argmax(1).cpu())
    back=torch.cat(back)
    for s in range(0,len(A),4000):
        v,i=(A[s:s+4000]@B.T).topk(2,1); d=torch.sqrt((2-2*v).clamp(min=0)).cpu(); o.append(d[:,0]<.84*d[:,1]); i1.append(i[:,0].cpu())
    o=torch.cat(o);i1=torch.cat(i1); k=torch.arange(len(A)); g=o&(back[i1]==k); return torch.stack([k[g],i1[g]],1).numpy()
for a,b in itertools.combinations(N,2):
    g=match(D[a][1],D[b][1])
    if len(g)<15: continue
    p,q=D[a][0][g[:,0]],D[b][0][g[:,1]]; E,mask=cv2.findFundamentalMat(p,q,cv2.USAC_MAGSAC,2.0,.9999,20000)
    if mask is None: continue
    k=mask.ravel()>0
    if k.sum()>=16: M[a+' '+b]=g[k]; print(a,b,len(g),k.sum(),flush=True)
np.savez('match.npz',**{'M_'+k:v for k,v in M.items()},**{'K_'+n:D[n][0] for n in N},**{'S_'+n:np.array(D[n][2]) for n in N})
