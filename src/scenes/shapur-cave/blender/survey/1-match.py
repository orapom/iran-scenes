# SIFT matches between all statue photos (at 1920 px width frame of the refs), for a joint solve
import cv2,numpy as np,json,itertools,sys
N='hk1 hk2 hk3 hk4 hk6 hk7 2015 2016 man pan43 pan44 pan46 hadi6 hadi7 hadi2 c2011 s2018 panw ohf ohs ofront s2005 mli pan40 hk8 hk9'.split()
F=dict(hk1='st-hk1',hk2='st-hk2',hk3='st-hk3',hk4='st-hk4',hk6='st-hk6',hk7='st-hk7',pan43='st-pan43',pan44='st-pan44',pan46='st-pan46',hadi6='st-hadi6',hadi7='st-hadi7',hadi2='st-hadi2',c2011='cave-2011',s2018='statue-2018',panw='cave-pan-gh',man='statue-with-man',ohf='old-head-front',ohs='old-head-side-close',ofront='old-front-1970s',s2005='statue-2005',mli='mouth-looking-in',pan40='statue-pan40',hk8='st-hk8',hk9='st-hk9'); F['2015']='st-2015';F['2016']='st-2016'
sift=cv2.SIFT_create(nfeatures=16000,contrastThreshold=.015); cl=cv2.createCLAHE(3,(12,12)); D={}
for n in N:
    im=cl.apply(cv2.imread(f'refs/{F[n]}.jpg',0)); k,d=sift.detectAndCompute(im,None); d=d/np.maximum(d.sum(1,keepdims=True),1e-6); D[n]=(np.array([q.pt for q in k]),np.sqrt(d).astype(np.float32),im.shape[::-1]); print(n,im.shape,len(k),flush=True)
bf=cv2.BFMatcher(cv2.NORM_L2); M={}
for a,b in itertools.combinations(N,2):
    m1=bf.knnMatch(D[a][1],D[b][1],k=2); m2=bf.match(D[b][1],D[a][1]); back={m.queryIdx:m.trainIdx for m in m2}
    g=[(m.queryIdx,m.trainIdx) for m,n in m1 if m.distance<.82*n.distance and back.get(m.trainIdx)==m.queryIdx]
    if len(g)<15: continue
    g=np.array(g); p,q=D[a][0][g[:,0]],D[b][0][g[:,1]]; E,mask=cv2.findFundamentalMat(p,q,cv2.USAC_MAGSAC,2.0,.9999,20000)
    if mask is None: continue
    k=mask.ravel()>0
    if k.sum()>=14: M[a+' '+b]=g[k]; print(a,b,len(g),k.sum(),flush=True)
np.savez('match.npz',**{'M_'+k:v for k,v in M.items()},**{'K_'+n:D[n][0] for n in N},**{'S_'+n:np.array(D[n][2]) for n in N})
