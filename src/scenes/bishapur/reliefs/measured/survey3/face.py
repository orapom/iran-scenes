from mvs import *
Z0=np.load('curve0.npz'); A,c0,lean=Z0['A'],Z0['c'],float(Z0['lean']); g=~np.isnan(c0); g&=(A>.2)&(A<9.1)
co=np.polyfit((A[g]-4.6)/4.6,c0[g],10); X=np.linspace(-1.2,10.4,4000); xe=np.clip(X,.3,8.95); d=np.polyval(np.polyder(co),(xe-4.6)/4.6)/4.6; Zc=np.polyval(co,(xe-4.6)/4.6)+d*(X-xe); print('fit rms',np.std(np.polyval(co,(A[g]-4.6)/4.6)-c0[g]))
S=np.r_[0,np.cumsum(np.hypot(np.diff(X),np.diff(Zc)))]; S-=np.interp(0,X,S)      # u = 0 at x = 0
U0,U1,V0,V1=-.35,float(np.interp(9.45,X,S)),-.55,7.45; print('u range',U0,U1,'arc 0..9.2 =',np.interp(9.2,X,S))
def M(r_,c_,cell,H):
    u=(U0+(c_.cpu().numpy()+.5)*cell); v=V1-(r_.float()+.5)*cell; x=np.interp(u,S,X); z=np.interp(u,S,Zc); e=.05; tx=np.interp(u+e,S,X)-np.interp(u-e,S,X); tz=np.interp(u+e,S,Zc)-np.interp(u-e,S,Zc); l=np.hypot(tx,tz); T=lambda a:torch.tensor(a,dtype=torch.float32,device=DEV)[None,:]
    return torch.stack([T(x)-T(tz/l)*H, v[:,None].expand_as(H), T(z)+lean*(v[:,None]-5)+T(tx/l)*H],-1)
def dim(c): return int(round((U1-U0)/c)),int(round((V1-V0)/c))
rs=lambda a,wh:cv2.resize(a,wh,interpolation=cv2.INTER_LINEAR)
if __name__=='__main__':
    import sys; names=[n for n in json.load(open(os.environ.get('CAMF','cams.json'))) if n not in os.environ.get('SKIP','').split()]; t0=time.time(); C=cams(names,os.environ.get('CAMF','cams.json')); tag=os.environ.get('TAG','a'); steps=int(os.environ.get('STEPS','3'))
    c=.016; w,h=dim(c); H,cf,nn=level(M,C,c,np.full((h,w),.1,np.float32),.7,.016,9,.012,.07); print('coarse %.0f s conf %.2f'%(time.time()-t0,np.median(cf)),flush=True); cv2.imwrite(f'{tag}0.png',shadeh(H,c)*255)
    for i,(c,rng,step,win,p1,p2) in enumerate(((.008,.11,.0055,9,.014,.09),(.005,.032,.0028,11,.016,.09),(.0035,.013,.0013,11,.018,.10))[:steps]):
        Ha=cv2.resize(H,dim(.016),interpolation=cv2.INTER_AREA); ag=agree(M,C,.016,Ha,9); vis={n:rs(cv2.GaussianBlur(a,(0,0),1.5),[x//2 for x in dim(.016)])**1.5+.02 for n,a in ag.items()}; H=cv2.medianBlur(H.astype(np.float32),5); H0=rs(H,dim(c)); H,cf,nn=level(M,C,c,H0,rng,step,win,p1,p2,vis=vis); print(c,'%.0f s conf %.2f'%(time.time()-t0,np.median(cf)),flush=True); cv2.imwrite(f'{tag}{i+1}.png',shadeh(H,c)*255); np.savez(f'{tag}{i+1}.npz',H=H,cf=cf,nn=nn)
