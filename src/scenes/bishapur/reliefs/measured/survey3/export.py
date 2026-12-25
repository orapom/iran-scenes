# solution -> panel's own axes: x right along the chord, y up, z out towards the visitor; metres
import pycolmap,numpy as np,sys,json,subprocess
sp=sys.argv[1]; subprocess.run([sys.executable,'frame.py',sp],check=True); r=pycolmap.Reconstruction(sp); F=np.load('frame.npz')
im={i.name[:-4]:i for i in r.images.values() if i.has_pose}
X=np.array([i.cam_from_world().rotation.matrix()[0] for i in im.values()]); w=np.ones(len(X)); up=F['up']
for _ in range(30): v=np.linalg.svd(X*w[:,None])[2][2]; w=1/np.sqrt(1+((X@v)/.02)**2)
v=v if v@up>0 else -v; N=[]
for k in ('X0','X1','X2'): a=F[k]; n=np.linalg.svd(a-a.mean(0))[2][2]; N.append(n if n@up>0 else -n)
print('off mean',[round(float(np.degrees(np.arccos(np.clip(n@v,-1,1)))),2) for n in N]); U=(np.mean(N,0)*3+v)/4; U/=np.linalg.norm(U)
a=F['X0']; ex=a[-1]-a[0]; ex-=ex@U*U; ex/=np.linalg.norm(ex); ez=np.cross(ex,U); C=np.mean([i.projection_center() for i in im.values()],0)
if (C-a.mean(0))@ez<0: print('FLIP'); ex=-ex; ez=np.cross(ex,U)
R=np.stack([ex,U,ez]); S=float(sys.argv[2])/abs((F['X2'].mean(0)-F['X0'].mean(0))@U); print('scale',S); O=a[0].copy()
off=np.array([float(q) for q in sys.argv[3].split(',')]) if len(sys.argv)>3 else np.zeros(3)   # panel position of the ledge's left end
J={}
for n,i in im.items():
    c=r.cameras[i.camera_id]; M=i.cam_from_world().matrix(); Ri=M[:,:3]; o=S*R@(i.projection_center()-O)+off; Rn=Ri@R.T; J[n]=dict(wh=[c.width,c.height],f=c.params[0],c=[c.params[1],c.params[2]],k=c.params[3],R=Rn.tolist(),t=(-Rn@o).tolist(),o=o.tolist())
json.dump(J,open('cams.json','w')); P=np.array([S*R@(p.xyz-O)+off for p in r.points3D.values() if p.track.length()>=3 and p.error<1.5]); np.save('pts.npy',P); print(len(J),len(P)); 
for n in J: print(n,np.round(J[n]['o'],1),'f/L %.2f'%(J[n]['f']/max(J[n]['wh'])),end='; ')
print()
