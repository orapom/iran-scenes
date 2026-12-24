# survey_field.py <prefix> <out.npz>: the measured pair of fields -> what the repo keeps (body 1 cm, head 6 mm; steps of 0.5 mm, +-2.5 cm)
import sys,os,numpy as np,torch; from look import Two; import scipy.ndimage as nd
from vol import base
T=Two(sys.argv[1]); BV=base(.010); out={'step':.0005}
for nm,lo,hi,c in (('body',(-1.66,-.06,-.84),(1.36,5.42,.80),.010),('head',(-1.10,5.10,-.80),(1.10,6.98,.72),.006)):
    n=[int(round((b-a)/c))+1 for a,b in zip(lo,hi)]; ax=[torch.tensor(a+c*np.arange(k),dtype=torch.float32) for a,k in zip(lo,n)]; f=np.zeros(n,np.float32)
    for i in range(0,n[0],16): f[i:i+16]=T.sample(torch.stack(torch.meshgrid(ax[0][i:i+16],ax[1],ax[2],indexing='ij'),-1)).numpy()
    x=ax[0].numpy()[:,None,None]; y=ax[1].numpy()[None,:,None]; zz=ax[2].numpy()[None,None,:]
    cutoff=lambda f,d: np.maximum(f,np.clip(d,-.028,.028))        # stray stone that no photo shows: d > 0 inside the part to clear
    f=np.where((y>5.42)&(y<6.32),cutoff(f,-.865-x),f); f=np.where((y>5.40)&(y<6.32),cutoff(f,np.minimum(-.765-x,zz+.13)),f); f=np.where((y>5.0)&(y<6.34),cutoff(f,np.minimum(np.minimum(-.70-x,y-5.985),zz+.15)),f)
    f=np.where(y>6.3,cutoff(f,np.minimum(np.minimum(zz-.165,x-.315),y-6.43)),f); f=np.where(y>6.5,cutoff(f,np.minimum(np.minimum(np.minimum(zz-.035,x-.30),.49-x),y-6.575)),f)
    if nm=='body':          # the ragged breaks at both arms and his left hip are seen too slantwise to be sure of every bubble: calmed, broken afresh by rule (sculpt.finish)
        S=nd.gaussian_filter(f,2.2); q=lambda a,b,v: (lambda t:t*t*(3-2*t))(np.clip((v-a)/(b-a),0,1)); m=np.maximum(q(.78,.86,np.abs(x+.02))*q(4.15,4.3,y)*(1-q(4.86,5.0,y)),q(.56,.66,x)*(1-q(3.75,3.9,y))*.8); f=f*(1-m)+S*m
    if nm=='body':          # the concrete legs: smooth casts whose few sure points only place them: the volumes, moved onto what was measured on a broad average
        b=np.zeros_like(f)
        for i in range(0,n[0],16): b[i:i+16]=BV.sample(torch.stack(torch.meshgrid(ax[0][i:i+16],ax[1],ax[2],indexing='ij'),-1)).numpy()
        w=((np.abs(f)<.024)&(np.abs(b)<.07)).astype(np.float32); G=lambda q:nd.gaussian_filter(q,[7,16,7]); e=G((f-b)*w)/np.maximum(G(w),1e-4); e*=np.clip(G(w)*60,0,1); L_=np.clip(b+e+.0025*nd.gaussian_filter(np.random.default_rng(3).standard_normal(f.shape).astype(np.float32),1.5)*4,-.028,.028)
        top=np.where(x<-.03,2.52,2.14); t=np.clip((top-y)/.10,0,1); t=t*t*(3-2*t); f=f*(1-t)+L_*t
    f=nd.gaussian_filter(f,.6) if nm=='body' else f
    q=np.clip(np.rint(f/.0005),-50,50).astype(np.int8)
    # crumbs that hang in the air and closed hollows go
    L,k=nd.label(q<0); s=np.bincount(L.ravel()); s[0]=0; q[(L>0)&(L!=s.argmax())]=50
    out[nm]=q; out[nm+'_lo']=np.array(lo); out[nm+'_cell']=c
np.savez_compressed(sys.argv[2],**out); print(os.path.getsize(sys.argv[2])//1024,'KB')
