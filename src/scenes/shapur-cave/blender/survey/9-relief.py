# 9-relief.py <mesh.npz> <out.npz>: fine relief from the tones of the photos. In a cave's soft light what is dark lies deep: the photo's log tones, cleared of
# specks, are split into bands of 2 to 30 mm; each band becomes height in proportion to its width; every point takes the photo that sees it squarest and nearest.
import sys,os,time,numpy as np,cv2,scipy.sparse as sp; from vol import cams,PH
M,OUT=sys.argv[1:3]; E_=lambda k,v:float(os.environ.get(k,v)); A_,CORE,NLM=E_('AL',1.8),E_('CORE',.022),E_('NLM',6); T0=time.time(); log=lambda *a:print('%.0fs'%(time.time()-T0),*a,flush=True)
z=np.load(M); P0=z['P'].astype(np.float32); Q=z['Q'].astype(np.int64); n=len(P0)
def normals(P):
    a,b,c,d=(P[Q[:,i]] for i in range(4)); m=np.cross(c-a,d-b); N=np.zeros((n,3))
    for i in range(4):
        for j in range(3): N[:,j]+=np.bincount(Q[:,i],m[:,j],n)
    return (N/np.maximum(np.linalg.norm(N,axis=1),1e-12)[:,None]).astype(np.float32)
E=np.concatenate([Q[:,[0,1]],Q[:,[1,2]],Q[:,[2,3]],Q[:,[3,0]]]); E.sort(1); E=np.unique(E,axis=0); W=sp.csr_matrix((np.ones(2*len(E),np.float32),(np.r_[E[:,0],E[:,1]],np.r_[E[:,1],E[:,0]])),(n,n)); W=sp.diags(1/np.maximum(np.asarray(W.sum(1)).ravel(),1)).astype(np.float32)@W; cell=float(np.median(np.linalg.norm(P0[E[:,0]]-P0[E[:,1]],axis=1)))
def smooth(v,r):
    for _ in range(max(1,int(round((r/cell)**2*2)))): v=.5*v+.5*(W@v)
    return v
Ps=smooth(P0,E_('PSM',.007)); Ns=normals(smooth(P0,.013)); log('verts',n)
SEL=os.environ.get('SEL','hk7 hk6 2016 2015 hk3 hk1').split(); C=cams(1.0); S=[]; D=[]; TN=[]
for c in SEL:
    im=cv2.imread(f'big/{PH[c]}.jpg').astype(np.float32); k=C[c]; q=P0@k.R.T.astype(np.float32)+k.t.astype(np.float32); u=q[:,:2]/q[:,2:]; d=np.linalg.norm(P0-k.o,axis=1); med=np.median(d[(q[:,2]>0)]); mm=med/k.f*1000*k.W/im.shape[1]; pxm=max(mm,1.0); r=mm/pxm      # one pixel = pxm mm at the statue
    im=cv2.resize(im,None,fx=r,fy=r,interpolation=cv2.INTER_AREA); H_,W_=im.shape[:2]; s=W_/k.W; p=(u*(1+k.k*(u**2).sum(1))[:,None]*k.f+[k.cx,k.cy])*s; face=((k.o-P0)*Ns).sum(1)/d
    ins=(p[:,0]>2)&(p[:,0]<W_-2)&(p[:,1]>2)&(p[:,1]<H_-2)&(q[:,2]>.3); g=3*max(cell*1000/pxm,1); ij=np.floor(p/g).astype(np.int64); wd=int(W_/g)+2; key=np.where(ins,ij[:,1]*wd+ij[:,0],0); zb=np.full(int(key.max())+1,1e9); np.minimum.at(zb,key,np.where(ins,d,1e9)); vis=ins&(d<zb[key]+.03)&(face>.10)
    Y=cv2.cvtColor(im,cv2.COLOR_BGR2GRAY); L=np.log((Y/255)**2.2+.006)
    # the statue's own area; what is behind it does not take part in the bands
    m=np.zeros((H_,W_),np.uint8); i=np.floor(p[vis]).astype(int); m[i[:,1],i[:,0]]=1; m=cv2.morphologyEx(m,cv2.MORPH_CLOSE,np.ones((int(g*2)|1,)*2,np.uint8)); m=cv2.erode(m,np.ones((3,3),np.uint8)).astype(np.float32)
    # brown insects' nests and rust are colour, not depth: painted over in the tones
    b_,g__,r_=[cv2.GaussianBlur(im[...,i],(0,0),1.2) for i in range(3)]; br=((r_-b_)/(r_+b_+8)>.30)&(r_<120); br=cv2.dilate(br.astype(np.uint8),np.ones((3,3),np.uint8)); n_,lb,stt,_=cv2.connectedComponentsWithStats(br); small=np.r_[False,(stt[1:,4]<900/pxm**2)]; br=(small[lb]).astype(np.uint8)
    l0=np.clip((L+5.2)/5.2*255,0,255).astype(np.uint8); l0=cv2.inpaint(l0,br,4,cv2.INPAINT_TELEA); L=np.where(br>0,l0.astype(np.float32)/255*5.2-5.2,L)
    l8=np.clip((L+5.2)/5.2*255,0,255).astype(np.uint8); LN=cv2.fastNlMeansDenoising(l8,None,NLM,5,19).astype(np.float32)/255*5.2-5.2 if NLM else L
    B=lambda sg,X:cv2.GaussianBlur(X*m,(0,0),sg/pxm)/np.maximum(cv2.GaussianBlur(m,(0,0),sg/pxm),1e-3)
    sig=[1.5,3,6,12,24,40]; G=[B(q_,LN) for q_ in sig]; h=np.zeros_like(L)
    for j in range(5):
        b=G[j]-G[j+1]; b=np.sign(b)*np.maximum(np.abs(b)-CORE*[1.,1.,1.,1.1,1.6][j],0); b=.55*np.tanh(b/.55); h+=A_*b*sig[j]*[1.1,1.1,1.1,1.0,.6][j]*1e-3*1.25
    sam=lambda X:np.concatenate([cv2.remap(X.astype(np.float32),a[:,0].astype(np.float32).reshape(-1,1)-.5,a[:,1].astype(np.float32).reshape(-1,1)-.5,cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE).ravel() for a in np.array_split(p,n//30000+1)])
    v=vis*np.clip((face-.10)/.3,0,1)*np.maximum(face,0)**1.0*(1/max(mm,.9))**.7*sam(m); S.append(v.astype(np.float32)); D.append(sam(h)); TN.append(sam(B(1.5,L)-G[5])); log(c,'%.2f mm/px'%mm)
S=np.array(S); S=np.array([smooth(s,.012) for s in S])*(S>0); top=np.maximum(S.max(0),1e-6); w=np.clip((S/top-.80)/.18,0,1)**2; w/=np.maximum(w.sum(0),1e-6); sure=np.clip(top/.12,0,1); sure=np.minimum(sure,smooth(sure.astype(np.float32),.012))
d=(w*np.array(D)).sum(0)*sure; tn=(w*np.array(TN)).sum(0)*sure
np.savez(OUT,P=(Ps+Ns*d[:,None]).astype(np.float32),B=Ps,Q=Q.astype(np.int32),d=d.astype(np.float32),t=tn.astype(np.float32),sure=sure.astype(np.float32)); log('d mm rms %.2f max %.1f'%(1000*np.sqrt((d[sure>.5]**2).mean()),1000*np.abs(d).max()))
d8=np.clip(np.rint(d/.0003),-127,127).astype(np.int8); d8[sure<.02]=0; np.savez_compressed(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','relief.npz'),d=d8,sure=np.clip(np.rint(sure*255/8)*8,0,255).astype(np.uint8))      # what ../relief.py reads
