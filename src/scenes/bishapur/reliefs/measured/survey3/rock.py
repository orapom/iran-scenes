# the rock round the hollow as seen from one spot before it (inverse depth); the picture plane is measured in metres at 12 m
from mvs import *
EY=np.array([4.6,-.4,12.5]); X0,X1,Y0,Y1=-4.2,13.6,-3.6,10.6; D0=12.
def M(r_,c_,cell,H):
    x=(X0+(c_.float()+.5)*cell-EY[0])/D0; y=(Y1-(r_.float()+.5)*cell-EY[1])/D0; t=D0/(1+H).clamp(min=.2); return torch.stack([EY[0]+x[None,:]*t,EY[1]+y[:,None]*t,EY[2]-t],-1)
def dim(c): return int(round((X1-X0)/c)),int(round((Y1-Y0)/c))
rs=lambda a,wh:cv2.resize(a,wh,interpolation=cv2.INTER_LINEAR)
def show(H,c,f): h,w=H.shape; P=M(torch.arange(h,device=DEV),torch.arange(w,device=DEV),c,torch.from_numpy(H.astype(np.float32)).to(DEV)); cv2.imwrite(f,(shade3(P)*255).astype(np.uint8)); return P.cpu().numpy()
if __name__=='__main__':
    names=[n for n in json.load(open(os.environ.get('CAMF','cams.json'))) if n not in os.environ.get('SKIP','').split()]; t0=time.time(); C=cams(names,os.environ.get('CAMF','cams.json')); tag='k'
    c=.030; w,h=dim(c); H,cf,nn=level(M,C,c,np.full((h,w),.05,np.float32),.32,.0045,9,.010,.05); print('coarse %.0f s conf %.2f'%(time.time()-t0,np.median(cf)),flush=True); show(cv2.medianBlur(H,5),c,tag+'0.png')
    for i,(c,rng,step,win,p1,p2) in enumerate(((.018,.05,.0024,9,.014,.07),(.010,.012,.0010,11,.018,.09))):
        Ha=cv2.resize(H,dim(.03),interpolation=cv2.INTER_AREA); ag=agree(M,C,.03,Ha,9); vis={n:rs(cv2.GaussianBlur(a,(0,0),1.5),[x//2 for x in dim(.03)])**1.5+.02 for n,a in ag.items()}; H=cv2.medianBlur(H.astype(np.float32),5); H0=rs(H,dim(c)); H,cf,nn=level(M,C,c,H0,rng,step,win,p1,p2,vis=vis); print(c,'%.0f s conf %.2f'%(time.time()-t0,np.median(cf)),flush=True); P=show(cv2.medianBlur(H,5),c,f'{tag}{i+1}.png'); np.savez(f'{tag}{i+1}.npz',H=H,cf=cf,nn=nn)
    cv2.imwrite('kv.jpg',np.vstack([cv2.resize(cv2.imread('k2.png'),(1500,1197),interpolation=cv2.INTER_AREA)])); cv2.imwrite('kc.jpg',cv2.applyColorMap((np.clip(cv2.resize(cf,(1000,798)),0,1)*255).astype(np.uint8),2))
