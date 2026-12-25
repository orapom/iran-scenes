# residual of the sun photos on the measured face: light direction fitted, then patches matched, pose solved again on them
import json,math,cv2,numpy as np,sys,os
from scipy.spatial.transform import Rotation as R; from scipy.optimize import least_squares
H=np.load('face_gentle.npz')['H'].astype(np.float32); c=.0035; U0,V1=-.30,4.95; J=json.load(open('cams5.json')); G=cv2.GaussianBlur(H,(0,0),1.0); gy,gx=np.gradient(G,c); k=1/np.sqrt(1+gx*gx+gy*gy); N=np.dstack([-gx*k,gy*k,k]); h,w=H.shape
vv,uu=np.mgrid[0:h,0:w].astype(np.float32); PX=np.dstack([U0+(uu+.5)*c,V1-(vv+.5)*c,H])
def pj(j,X): q=X@np.array(j['R']).T+np.array(j['t']); u=q[...,:2]/q[...,2:]; r2=(u**2).sum(-1,keepdims=True); return u*(1+j['k']*r2)*j['f']+np.array(j['c'])
for n in ('b091','b083'):
    im=cv2.imread(f'../../refs/raw/{n}.jpg',0).astype(np.float32); lim=J[n]['wh'][1]
    for it in range(5):
        p=pj(J[n],PX).astype(np.float32); o=cv2.remap(im,p[...,0]-.5,p[...,1]-.5,cv2.INTER_LINEAR); m=(p[...,0]>5)&(p[...,0]<1294)&(p[...,1]>5)&(p[...,1]<lim-5)
        lit=m&(cv2.GaussianBlur(o,(0,0),25)>70); lg=np.log(o+12); A=N[lit]; y=lg[lit]; q=np.linalg.lstsq(np.c_[A,np.ones(len(A))][::17],y[::17],rcond=None)[0]; pr=N@q[:3]
        hp=lambda a:a-cv2.GaussianBlur(a,(0,0),18); a,b=hp(pr.astype(np.float32)),hp(lg); X=[];P=[];S=[]
        s,r=30,(24 if it==0 else 14 if it<3 else 8)
        for y0 in range(60,h-60,16):
            for x0 in range(60,w-60,16):
                if not lit[y0-45:y0+45:9,x0-45:x0+45:9].all(): continue
                C=cv2.matchTemplate(b[y0-s-r:y0+s+r+1,x0-s-r:x0+s+r+1],a[y0-s:y0+s+1,x0-s:x0+s+1],cv2.TM_CCOEFF_NORMED) if y0-s-r>=0 and x0-s-r>=0 and y0+s+r<h and x0+s+r<w else None
                if C is None: continue
                _,v,_,(i,k_)=cv2.minMaxLoc(C)
                if v<.5 or i in (0,2*r) or k_ in (0,2*r): continue
                Y=(y0+k_-r,x0+i-r); X.append(PX[y0,x0]); P.append(p[Y]); S.append((i-r,k_-r,v))
        X=np.array(X);P=np.array(P);S=np.array(S); print(n,it,len(X),'light',q[:3].round(2),'shift cells med',np.median(np.abs(S[:,:2]),0),'ncc',np.median(S[:,2]).round(2))
        j=J[n]; x0_=np.r_[R.from_matrix(np.array(j['R'])).as_rotvec(),j['t'],math.log(j['f']),j['k'],0,0]
        def F(x): a_=R.from_rotvec(x[:3]).apply(X)+x[3:6]; u=a_[:,:2]/a_[:,2:]; r2=(u**2).sum(1,keepdims=True); return np.r_[(u*(1+x[7]*r2)*math.exp(x[6])+np.array(j['wh'])/2+x[8:10]-P).ravel(),x[7]*40,x[8:10]*.05]
        x=least_squares(F,x0_,loss='soft_l1',f_scale=1.).x; e=np.linalg.norm(F(x)[:-3].reshape(-1,2),axis=1); j.update(R=R.from_rotvec(x[:3]).as_matrix().tolist(),t=x[3:6].tolist(),f=math.exp(x[6]),k=float(x[7]),c=(np.array(j['wh'])/2+x[8:10]).tolist()); print('  px',np.median(e).round(2),np.percentile(e,90).round(2),'eye',(-np.array(j['R']).T@x[3:6]).round(2),'k',round(x[7],3))
    s_=(slice(int((V1-3.7)/c),int((V1-.5)/c)),slice(int(3.3/c),int(7.8/c))); f=lambda a:np.clip((a-np.percentile(a[s_],2))/(np.percentile(a[s_],98)-np.percentile(a[s_],2))*255,0,255).astype(np.uint8)[s_]
    p=pj(J[n],PX).astype(np.float32); o=cv2.remap(im,p[...,0]-.5,p[...,1]-.5,cv2.INTER_LINEAR); cv2.imwrite(f'sun_{n}.jpg',np.vstack([f(o),f(pr)]))
json.dump(J,open('cams5.json','w'))
