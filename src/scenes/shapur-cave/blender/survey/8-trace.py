# the carved lines of the statue read off the photos: thin dark lines (the grooves beside folds, locks, hems, cracks) and thin light ones (crests),
# followed from pixel to pixel and written down as polylines in the photo's own coordinates with a width and a depth. trace.py out.json
import sys,json; from vol import *; import scipy.ndimage as nd; from look import Two
T_=Two(sys.argv[2])
C1=cams(1.0); out=[]; dbg={}
# photo, box in its 1920 px frame, metres of ground at its middle distance
JOBS=[('hk6',(190,280,1560,2600)),('hk7',(330,60,1300,1220)),('2015',(280,560,1140,2000)),('hk3',(560,260,820,1640)),('hk9',(880,440,300,620)),('pan44',(270,10,340,760)),('hk1',(500,300,820,2300))]
for n,_ in JOBS:
    c=C1[n]; B=np.array([[a,b,e] for a in (-1.45,1.05) for b in (.0,6.8) for e in (-.6,.5)]); q=(c.R@B.T).T+c.t; u=q[:,:2]/q[:,2:]; p=u*(1+c.k*(u**2).sum(1))[:,None]*c.f+[c.cx,c.cy]; x,y=[int(v) for v in np.maximum(p.min(0),0)]; w,h=int(min(p[:,0].max(),c.W)-x),int(min(p[:,1].max(),c.H)-y)
    mm=float(np.linalg.norm(c.o-np.array([0,4.4,.2])))/c.f*1000; sc=mm/2.4; W,H=int(c.W*sc),int(c.H*sc); src=cv2.imread(f'big/{PH[n]}.jpg',0); src=cv2.imread(f'refs/{PH[n]}.jpg',0) if src is None else src; im=cv2.resize(src,(W,H),interpolation=cv2.INTER_AREA).astype(np.float32); x0,y0,x1,y1=[int(v*sc) for v in (x,y,x+w,y+h)]; im=im[y0:y1,x0:x1]
    L=np.log(im+12); m=nd.gaussian_filter(L,22); sd=np.sqrt(nd.gaussian_filter((L-m)**2,40)); L=(L-m)/np.maximum(sd,.09)*.12
    # where the statue is seen, and not too slantwise
    q_=6; r_,d_=T_.cast(c,x,y,w//q_*1,h//q_*1,q_); ok_=~torch.isnan(r_); P_=torch.tensor(c.o,dtype=torch.float32)+d_*torch.nan_to_num(r_)[...,None]; N_=torch.zeros_like(P_); N_[ok_]=F.normalize(T_.grad(P_[ok_],.02),dim=-1); fc=(-(N_*F.normalize(d_,dim=-1)).sum(-1)*ok_).numpy(); fc=cv2.resize(cv2.erode(fc.astype(np.float32),np.ones((3,3))),(L.shape[1],L.shape[0]))
    best=np.zeros(L.shape,np.float32); ang=np.zeros_like(best); wid=np.zeros_like(best)
    for s in (1.7,2.8,4.5):
        g=lambda oy,ox: nd.gaussian_filter(L,s,order=(oy,ox))*s*s
        a,b,d=g(2,0),g(1,1),g(0,2); t=np.sqrt(((a-d)/2)**2+b*b); l1=(a+d)/2+t; l2=(a+d)/2-t; th=.5*np.arctan2(2*b,d-a)      # l1: strongest curvature, across a dark line
        r=np.where(l1>np.abs(l2)*1.4,l1-np.abs(l2)*.6,0); k=r>best; best[k]=r[k]; ang[k]=th[k]; wid[k]=s
        r=np.where(-l2>np.abs(l1)*1.6,-l2-np.abs(l1)*.6,0)*.8; k=r>np.abs(best); best[k]=-r[k]; ang[k]=th[k]+math.pi/2; wid[k]=s
    # only the crest of each line (compare across it), then followed
    A=np.abs(best); nx,ny=np.cos(ang),np.sin(ang); yy,xx=np.mgrid[0:A.shape[0],0:A.shape[1]]; f=lambda q: nd.map_coordinates(A,[yy+q*ny,xx+q*nx],order=1); th=(A>=f(1.2))&(A>=f(-1.2)); hi,lo=.062,.028; MINL=20
    for sign in (1,-1):
        M=th&(best*sign>lo); lab,k=nd.label(M,np.ones((3,3))); mx=nd.maximum(best*sign,lab,np.arange(1,k+1)); cnt=nd.sum(M,lab,np.arange(1,k+1)); objs=nd.find_objects(lab)
        for i in range(k):
            if mx[i]<hi or cnt[i]<MINL: continue
            sl=objs[i]; P=np.argwhere(lab[sl]==i+1)+[sl[0].start,sl[1].start]
            # longest path through the blob
            idx={tuple(p):q for q,p in enumerate(P)}; nb=[[idx[(p[0]+a,p[1]+b)] for a in (-1,0,1) for b in (-1,0,1) if (a or b) and (p[0]+a,p[1]+b) in idx] for p in P]
            def far(s0):
                d={s0:0}; pr={s0:None}; q=[s0]
                for u in q:
                    for v in nb[u]:
                        if v not in d: d[v]=d[u]+1; pr[v]=u; q.append(v)
                return q[-1],pr
            a,_=far(0); b,pr=far(a); path=[b]
            while pr[path[-1]] is not None: path.append(pr[path[-1]])
            if len(path)<MINL: continue
            if (fc[tuple(P[path].T)]>.22).mean()<.8: continue
            Q=P[path].astype(np.float32); Q=np.stack([nd.uniform_filter1d(Q[:,0],7,mode='nearest'),nd.uniform_filter1d(Q[:,1],7,mode='nearest')],1); st=float(np.median(A[tuple(P[path].T)])); wd=float(np.median(wid[tuple(P[path].T)])); R=cv2.approxPolyDP(Q[:,::-1].reshape(-1,1,2).astype(np.float32),.9,False)[:,0]
            if len(R)<2: continue
            pts=[[round(float((q[0]+x0+.5)/sc),1),round(float((q[1]+y0+.5)/sc),1)] for q in R]; out.append([n,round(wd*2.4*1.1,1),round(-sign*min(st,.22)*100,1),pts])     # width in mm, depth: relative strength
    D=np.repeat((im*1.3).clip(0,255).astype(np.uint8)[...,None],3,2)
    for q in out:
        if q[0]==n: cv2.polylines(D,[np.array([[p[0]*sc-x0,p[1]*sc-y0] for p in q[3]],np.int32)],False,(0,0,255) if q[2]<0 else (0,220,255),1)
    cv2.imwrite(f'tr-{n}.jpg',D); print(n,'mm/px %.2f'%mm,sum(q[0]==n for q in out),flush=True)
json.dump(out,open(sys.argv[1],'w'),separators=(',',':')); import os; print(len(out),os.path.getsize(sys.argv[1])//1024,'KB')
