import os
# the back photo's camera from the statue's outline against the sky: rays through outline pixels must graze the measured field
from vol import *; from scipy.optimize import least_squares
im=cv2.imread('refs/night-startrail.jpg').astype(np.float32); b,g_,r=im[...,0],im[...,1],im[...,2]; sky=((b>r*1.05)&(b>95)).astype(np.uint8); sky=cv2.morphologyEx(sky,cv2.MORPH_CLOSE,np.ones((5,5))); sky=cv2.morphologyEx(sky,cv2.MORPH_OPEN,np.ones((3,3)))
x0,x1,y0,y1=840,1070,565,812; M=np.zeros_like(sky); M[y0:y1,x0:x1]=1; ed=cv2.dilate(sky,np.ones((3,3)))-sky; ys,xs=np.nonzero(ed*M); k=xs>0
# pixels just outside the sky = the statue's edge; drop the horizon and the vault
p=np.stack([xs,ys],1); keep=(p[:,1]>578)&(p[:,1]<806)&~((p[:,1]<590)&((p[:,0]<858)|(p[:,0]>1050))); p=p[keep]; dbg=cv2.imread('refs/night-startrail.jpg'); 
for a in p: cv2.circle(dbg,tuple(int(v) for v in a),1,(0,0,255),-1)
cv2.imwrite('trail-edge.jpg',cv2.resize(dbg[430:830,820:1090],None,fx=3,fy=3))
z=np.load('f2.npz'); g=Grid(float(z['cell'])); f=torch.from_numpy(z['f'].astype(np.float32)); st=3; g.f=f[::st,::st,::st]; g.cell*=st; g.n=np.array(g.f.shape)
import scipy.ndimage as nd
f_=g.f.numpy(); far=nd.distance_transform_edt(f_>0)*g.cell-nd.distance_transform_edt(f_<=0)*g.cell; far=np.where(np.abs(f_)<.02,f_,far).astype(np.float32); g.f=torch.from_numpy(far)
B=base(.02) if False else None
c0=json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','photo-cams.json')))['cams']['trail']
def axes(y,q,ro):
    f=np.array([-math.sin(y)*math.cos(q),math.sin(q),-math.cos(y)*math.cos(q)]); r=np.array([math.cos(y),0,-math.sin(y)]); u=np.cross(r,f); cr,sr=math.cos(ro),math.sin(ro); return r*cr+u*sr,u*cr-r*sr,f
p=p[::2]
def res(v):
    r,u,f_=axes(*v[3:6]); F_=math.exp(v[6]); d=f_+r*((p[:,:1]-960)/F_)-u*((p[:,1:]-640.5)/F_); o=v[:3]; t=np.linspace(-1.0,1.0,140); base_=(-o[2])/d[:,2]; P=o+d[:,None]*(base_[:,None]+t[None]*1.0)[...,None]; s=g.sample(torch.tensor(P,dtype=torch.float32)).numpy().min(1); return np.concatenate([np.clip(s,-.4,.4)*100,[(v[6]-math.log(c0['f']))*30,(v[5])*8]])
best=None
for dx in (0,-.25,.12):
    x=np.array([c0['o'][0]+dx,*c0['o'][1:],c0['yaw']+dx/9.2,c0['pitch'],c0['roll'],math.log(c0['f'])]); S=least_squares(res,x,loss='soft_l1',f_scale=3.0,diff_step=1e-5,max_nfev=80); q=np.abs(S.fun[:-2]); print(dx,(q<1).mean(),S.cost,np.median(np.abs(S.fun[:-2])),S.x.round(4)); best=S if best is None or S.cost<best.cost else best
v=best.x; json.dump(dict(W=1920,H=1281,o=[float(q) for q in v[:3]],yaw=float(v[3]),pitch=float(v[4]),roll=float(v[5]),f=math.exp(v[6])),open('trail.json','w')); print(open('trail.json').read())
