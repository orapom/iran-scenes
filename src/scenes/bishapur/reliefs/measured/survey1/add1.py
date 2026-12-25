import pycolmap,numpy as np,sys
r=pycolmap.Reconstruction(sys.argv[1]); db=pycolmap.Database.open('db.db'); I={i.name[:-4]:i for i in db.read_all_images()}; reg={i.image_id:i for i in r.images.values() if i.has_pose}
FX=dict(aj11=3.90,aj12=3.18)
for n in sys.argv[3:]:
    a=I[n]; cam=db.read_camera(a.camera_id); kp=db.read_keypoints(a.image_id)[:,:2]; P2=[];P3=[];who={}
    for j,im in reg.items():
        try: m=db.read_matches(a.image_id,j)
        except Exception: continue
        c=0
        for u,v in m:
            p=im.points2D[int(v)]
            if p.has_point3D(): P2.append(kp[u]);P3.append((p.point3D_id));c+=1
        if c: who[im.name[:-4]]=c
    X=np.array([r.points3D[k].xyz for k in P3]); x=np.array(P2); best=None; L=max(cam.width,cam.height); print(n,len(x),who)
    if len(x)<12: continue
    for f in np.geomspace(.4,4,24):
        c=pycolmap.Camera(model='SIMPLE_RADIAL',width=cam.width,height=cam.height,params=[f*L,cam.width/2,cam.height/2,0]); o=pycolmap.AbsolutePoseEstimationOptions(); o.ransac.max_error=L/3000*10
        q=pycolmap.estimate_and_refine_absolute_pose(x,X,c,estimation_options=o)
        if q and (best is None or q['num_inliers']>best[0]): best=(q['num_inliers'],f,q)
    if not best: print('none'); continue
    N,f,q=best; print(' inliers',N,'f/L',round(f,2)); 
    if N<14: continue
    from scipy.optimize import least_squares; from scipy.spatial.transform import Rotation as R
    k=q['inlier_mask']; M=q['cam_from_world'].matrix(); 
    def res(p,x,X): y=R.from_rotvec(p[:3]).apply(X)+p[3:6]; u=y[:,:2]/y[:,2:]; r2=(u**2).sum(1,keepdims=True); return ((u*(1+p[7]*r2)*np.exp(p[6])+[cam.width/2,cam.height/2]-x)/(L/3000))
    p=np.r_[R.from_matrix(M[:,:3]).as_rotvec(),M[:,3],np.log(f*L),0]; f0=FX.get(n)
    if f0: p[5]*=f0/f if False else 1; p[6]=np.log(f0*L)
    for it in range(6): s=least_squares(lambda p:np.r_[res(p,x[k],X[k]).ravel(),p[7]*(200 if f0 else 20),(p[6]-np.log(f0*L))*2000 if f0 else 0],p,loss='soft_l1',f_scale=2); p=s.x; e=np.linalg.norm(res(p,x,X),axis=1); k=e<((40,25,15,10,8,6)[it])
    print(' final',k.sum(),'median px',np.median(e[k]).round(2),'f/L',np.exp(p[6])/L,'k',p[7])
    np.save('add_'+n+'.npy',np.r_[p,cam.width,cam.height])
