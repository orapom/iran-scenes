import os,json,sys
from align import *
from cun import signs
# over.py flat rules wedges out l0 l1 [k]: photo line, and the same with our wedges drawn over it
f,r,a,o,l0,l1=sys.argv[1:7]; k=float(sys.argv[7]) if len(sys.argv)>7 else 1.; TOP,SG=map(float,sys.argv[8:10]) if len(sys.argv)>9 else (TOP,SG); im=cv2.imread(f); R=json.load(open(r)); Z=json.load(open(a)); L=signs(os.path.basename(sys.argv[3]).rsplit('-wedges',1)[0]); x0=0; x1=im.shape[1]; out=[]
for l in range(int(l0),int(l1)):
    s=np.stack([strip(im[:,:,c].astype(np.float32),R[l],R[l+1],x0,x1) for c in range(3)],-1).astype(np.uint8); u=s.copy(); t=np.full_like(s,205)
    for q,n,a0,b0,W,v in Z[l]:
        sx=(b0-a0)/L[n][0]
        for p in polys(W,sx,HH*SG,a0-x0,HH*TOP):
            p=[np.round(p*8).astype(np.int32)]; cv2.polylines(u,p,True,(0,0,255),1,cv2.LINE_AA,3); 0
        cv2.putText(u,str(Z[l].index([q,n,a0,b0,W,v])+1),(int(a0-x0),98),0,.42,(255,0,0),1,cv2.LINE_AA)
    cv2.putText(u,str(l+1),(2,50),0,.8,(0,0,0),2); out+=[u]
o_=np.vstack(out); cv2.imwrite(o,cv2.resize(o_,None,fx=k,fy=k))
