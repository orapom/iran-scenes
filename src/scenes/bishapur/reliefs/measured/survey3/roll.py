import pycolmap,numpy as np,sys
r=pycolmap.Reconstruction(sys.argv[1]); up=np.load('frame.npz')['up']; X=[];N=[]
for i in r.images.values():
    if not i.has_pose: continue
    R=i.cam_from_world().rotation.matrix(); w,h=r.cameras[i.camera_id].width,r.cameras[i.camera_id].height
    X.append(R[0]);N.append(i.name)
X=np.array(X); w=np.ones(len(X))
for _ in range(30):
    u,s,v=np.linalg.svd(X*w[:,None]); n=v[2]; e=np.abs(X@n); w=1/np.sqrt(1+(e/.02)**2)
if n@up<0:n=-n
print('from level photos',n,'angle to ledges %.2f'%np.degrees(np.arccos(n@up))); print({a[:-4]:round(float(np.degrees(np.arcsin(b))),1) for a,b in zip(N,X@n)}); print({a[:-4]:round(float(np.degrees(np.arcsin(b))),1) for a,b in zip(N,X@up)})
