# upright, size and the panel's own frame from three ledges read off d35 and the points of the joint solution
import pycolmap,numpy as np,sys
from scipy.spatial import cKDTree
r=pycolmap.Reconstruction(sys.argv[1])
im=[i for i in r.images.values() if i.name=='d35.jpg'][0]; cam=r.cameras[im.camera_id]; W,H=cam.width,cam.height
P=np.array([p.xyz for p in r.points3D.values() if p.track.length()>=3 and p.error<1.5]); M=im.cam_from_world().matrix(); q=P@M[:,:3].T+M[:,3]; ok=q[:,2]>0; P=P[ok];q=q[ok]; uv=np.array(cam.img_from_cam(q)); T=cKDTree(uv); print('focal/width',cam.focal_length/W,'k',cam.params[-1],'cam centre',im.projection_center())
L=[[(200,742),(390,762),(570,790),(700,800),(850,803),(985,808),(1080,800),(1280,765),(1460,725),(1610,690),(1740,650)],[(250,465),(420,500),(560,525),(690,540),(850,548),(1000,545),(1150,532),(1290,505),(1420,470),(1620,395)],[(270,290),(420,315),(610,345),(760,358),(900,368),(1060,362),(1270,295),(1390,268),(1500,245),(1640,205)]]
C=im.projection_center(); D=[];
for l in L:
    a=np.array(l,float); a=np.c_[(.16+.76*a[:,0]/1900)*W,(.10+.74*a[:,1]/1225)*H]; X=[]
    for p in a:
        d,i=T.query(p,24); w=1/(d+15); A=np.c_[uv[i]-p,np.ones(len(i))]; z=1/q[i,2]
        for _ in range(5): s=np.linalg.lstsq(A*w[:,None],z*w,rcond=None)[0]; e=np.abs(A@s-z); w=1/(d+15)/(1+(e/np.median(e+1e-9))**2)
        n=np.array(cam.cam_from_img(p[None]))[0]; c=np.array([n[0],n[1],1])/s[2]; X.append(M[:,:3].T@(c-M[:,3]))
    X=np.array(X); m=X.mean(0); u,s,v=np.linalg.svd(X-m); D.append((m,v[2],s,X)); print('normal',v[2].round(4),'off plane',np.abs((X-m)@v[2]).max()/s[0])
U=D[0][1]; 
def f(x): return x
# one upright for all three
from scipy.optimize import least_squares
def res(n): n=n/np.linalg.norm(n); return np.concatenate([((x[3]-x[0])@n) for x in D])
up=least_squares(res,U,loss='soft_l1',f_scale=.01).x; up/=np.linalg.norm(up); 
if up@(D[1][0]-D[0][0])<0: up=-up
print('up',up,[ (np.degrees(np.arccos(min(1,abs(x[1]@up))))).round(2) for x in D])
imgs=[(i.name,np.degrees(np.arccos(np.clip(-(i.cam_from_world().rotation.matrix()[1])@up,-1,1)))) for i in r.images.values() if i.has_pose]
cu=np.mean([-i.cam_from_world().rotation.matrix()[1] for i in r.images.values() if i.has_pose],0); 
X=D[0][3]; a,b=X[0],X[-1]; ch=(b-a)-((b-a)@up)*up; print('chord ledge3',np.linalg.norm(ch),'ledge heights',[(x[0]-D[0][0])@up for x in D])
np.savez('frame.npz',up=up,X0=D[0][3],X1=D[1][3],X2=D[2][3])
