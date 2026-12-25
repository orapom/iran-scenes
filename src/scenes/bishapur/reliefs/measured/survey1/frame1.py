import pycolmap,numpy as np,sys,json
r=pycolmap.Reconstruction(sys.argv[1]); im={i.name[:-4]:i for i in r.images.values() if i.has_pose}; A=np.load('../rel1-tools/A.npy')
ip=im['rw']; cam=r.cameras[ip.camera_id]; X=[];Q=[]
for p in ip.points2D:
    if p.has_point3D():
        q=r.points3D[p.point3D_id]
        if q.track.length()>=3 and q.error<1.5: X.append(q.xyz); Q.append(p.xy)
X=np.array(X);Q=np.array(Q); h=np.c_[Q,np.ones(len(Q))]@A.T; u=h[:,:2]/h[:,2:]/1000
print('test rw px of the king\'s foreleg',(lambda v:v[:2]/v[2])(A@np.array([1290*1.0235,900*1.0235,1])))
m=(u[:,0]>.6)&(u[:,0]<8.8)&(u[:,1]>.6)&(u[:,1]<5.3); X=X[m];u=u[m]; w=np.ones(len(X))
for _ in range(40): c=(X*w[:,None]).sum(0)/w.sum(); n=np.linalg.svd((X-c)*np.sqrt(w)[:,None],full_matrices=False)[2][2]; d=(X-c)@n; w=1/(1+(d/np.median(abs(d)))**2)
C=np.mean([i.projection_center() for i in im.values()],0); n=n if (C-c)@n>0 else -n
# x axes of cameras: level photos give the upright
ax={k:i.cam_from_world().rotation.matrix()[0] for k,i in im.items()}; V=np.array(list(ax.values())); w2=np.ones(len(V))
for _ in range(60): v=np.linalg.svd(V*w2[:,None])[2][2]; w2=1/(1+((V@v)/.012)**2)
dn=np.mean([i.cam_from_world().rotation.matrix()[1] for i in im.values()],0); v=v if v@dn<0 else -v
print('roll of each photo',{k:round(float(np.degrees(np.arcsin(a@v))),1) for k,a in ax.items()})
print('face leans back',90-np.degrees(np.arccos(n@v)))
ez=n-(n@v)*v; ez/=np.linalg.norm(ez); ex=np.cross(v,ez)
P=np.c_[(X-c)@ex,(X-c)@v]
# compare with the flat sheet of pass 1: turn and size
a=u-np.median(u,0); a[:,1]*=-1; b=P-np.median(P,0); M=np.linalg.lstsq(b,a,rcond=None)[0].T
for _ in range(20): e=np.linalg.norm(b@M.T-a,axis=1); ww=1/(1+(e/.05)**2); M=np.linalg.lstsq(b*ww[:,None],a*ww[:,None],rcond=None)[0].T
S=np.sqrt(abs(np.linalg.det(M))); print('size m per unit',S,'matrix',(M/S).round(3).tolist(),'median off mm',np.median(e)*1000)
sc=M[0,0] if len(sys.argv)<3 else float(sys.argv[2]); O=c-0*n
R=np.stack([ex,v,ez]); q=sc*(X-c)@R.T; off=np.median(u*[1,-1]+[0,5.7],0)-np.median(q[:,:2],0); T=np.array([off[0],off[1],0]); 
J={}
for k,i in im.items():
    cc=r.cameras[i.camera_id]; Mx=i.cam_from_world().matrix(); Ri=Mx[:,:3]; o=sc*R@(i.projection_center()-c)+T; Rn=Ri@R.T; J[k]=dict(wh=[cc.width,cc.height],f=cc.params[0],c=[cc.params[1],cc.params[2]],k=cc.params[3],R=Rn.tolist(),t=(-Rn@o).tolist(),o=o.tolist())
import glob
from scipy.spatial.transform import Rotation as Ro
for g in glob.glob('add_*.npy'):
    k=g[4:-4]; a=np.load(g)
    if k in ('yr1',): continue
    Ri=Ro.from_rotvec(a[:3]).as_matrix(); t=a[3:6]; o=sc*R@(-Ri.T@t-c)+T; Rn=Ri@R.T; J[k]=dict(wh=[int(a[8]),int(a[9])],f=float(np.exp(a[6])),c=[a[8]/2,a[9]/2],k=float(a[7]),R=Rn.tolist(),t=(-Rn@o).tolist(),o=o.tolist())
J.pop('yr1',None); J.pop('lp',None)
json.dump(J,open('cams.json','w')); W=np.array([sc*R@(p.xyz-c)+T for p in r.points3D.values() if p.track.length()>=3 and p.error<1.5]); np.save('pts.npy',W); print(len(J),len(W)); print({k:np.round(J[k]['o'],1).tolist()+[round(J[k]['f']/max(J[k]['wh']),2),round(J[k]['k'],3)] for k in J})
x,y,z=W.T; print('percentiles',np.percentile(W,[1,25,50,75,99],axis=0).round(2).tolist())
