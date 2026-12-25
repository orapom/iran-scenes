from mvs import *
# relief I: an upright plane leaning a little; u along it from the left edge, v up from the foot
C0,CX,CY=json.load(open('plane.json')); U0,U1,V0,V1=-.6,10.0,-.6,6.6; _l=np.hypot(1,CX)
def M(r_,c_,cell,H):
    u=(U0+(c_.float()+.5)*cell); v=V1-(r_.float()+.5)*cell; x=4.6+(u-4.6)/_l; z=C0+CX*(x-4.6)
    return torch.stack([x[None,:]-CX/_l*H, v[:,None].expand_as(H), z[None,:]+CY*(v[:,None]-2.85)+H/_l],-1)
def dim(c): return int(round((U1-U0)/c)),int(round((V1-V0)/c))
rs=lambda a,wh:cv2.resize(a,wh,interpolation=cv2.INTER_LINEAR)
if __name__=='__main__':
    import sys; names=[n for n in json.load(open(os.environ.get('CAMF','cams.json'))) if n not in os.environ.get('SKIP','').split()]; t0=time.time(); C=cams(names,os.environ.get('CAMF','cams.json')); tag=os.environ.get('TAG','a'); steps=int(os.environ.get('STEPS','3'))
    c=.016; w,h=dim(c); H,cf,nn=level(M,C,c,np.full((h,w),.2,np.float32),.85,.016,9,.012,.07); print('coarse %.0f s conf %.2f'%(time.time()-t0,np.median(cf)),flush=True); cv2.imwrite(f'{tag}0.png',shadeh(H,c)*255)
    for i,(c,rng,step,win,p1,p2) in enumerate(((.008,.11,.0055,9,.014,.09),(.005,.032,.0028,11,.016,.09),(.0035,.013,.0013,11,.018,.10))[:steps]):
        Ha=cv2.resize(H,dim(.016),interpolation=cv2.INTER_AREA); ag=agree(M,C,.016,Ha,9); vis={n:rs(cv2.GaussianBlur(a,(0,0),1.5),[x//2 for x in dim(.016)])**1.5+.02 for n,a in ag.items()}; H=cv2.medianBlur(H.astype(np.float32),5); H0=rs(H,dim(c)); H,cf,nn=level(M,C,c,H0,rng,step,win,p1,p2,vis=vis); print(c,'%.0f s conf %.2f'%(time.time()-t0,np.median(cf)),flush=True); cv2.imwrite(f'{tag}{i+1}.png',shadeh(H,c)*255); np.savez(f'{tag}{i+1}.npz',H=H,cf=cf,nn=nn)
