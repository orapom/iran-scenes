#!/usr/bin/env python3
"""A band round a shaft put together from several poor or partial pictures: film frames (camera and lens unknown, often a crop), small photos. For looking and drawing only: nothing this makes is shipped.
  frames.py flat set.json name ...   each picture laid flat (g-<name>.png: 1000 units between the band's two lines, a margin of 40) with a camera whose lens, and where asked its middle, is fitted too
                                     look at k-<name>.jpg: the two circles must lie on the lines all along
  frames.py lay  set.json            all of them laid patch by patch into one frame (h-<name>.png, k-<name>.npy: where it may be trusted, h-mean.png)
set.json, beside the pictures: { "H": band's height in radii of the shaft, "pics": { "name": { "file": "x.png", "top": "x,y x,y ...", "bottom": "...", "left": "x,y x,y", "right": "...", (points on the lines and on the
  shaft's own edges; rough clicks do) "c": [x, y] the photo's true middle if the picture is a crop, "free": 0.12 the middle unknown (share of the breadth), "f": [guesses of the lens, in breadths], "tol": 14, "at": [0.5, 1] which heights the two lines have, if
  the picture cuts one off } },
  "soft": 5, how much all are blurred before they are compared (12 if one of them is), "width": units of the whole frame, "off": where the first picture begins in it, "lay": [["name", shift against the first, [from, to] (units of its own, the smeared edges left out)], ...] }
Order in "lay": the calmest picture of the middle first; each next one must share 700 units or more with what lies there. Near the shaft's edge every fit is weak: where only two such edges overlap, `lay` finds nothing: set
pairs of points by hand (the uprights) and warp by them. Tried on 24 Dec 2026 at Shiraz, west minaret, sura 94: two photos and four frames of two films, 3 to 5 units off each other, a round of 8.3 m seen to nine tenths.
"""
import sys,math,json,cv2,numpy as np
import shaft as S
from scipy.optimize import least_squares
from scipy.ndimage import map_coordinates
import os
from scipy.interpolate import RBFInterpolator
if len(sys.argv)<3: sys.exit(__doc__)
L=os.path.dirname(os.path.abspath(sys.argv[2]))+'/'; SET=json.load(open(sys.argv[2])); A=SET['pics']; H=SET['H']
def P(s): return np.array([[float(v) for v in p.split(',')] for p in s.split()])
def snap(g,Q,tol):          # points along the guess polyline moved to the white line
    k=np.polyfit(Q[:,0]-Q[:,0].mean(),Q[:,1],min(4,len(Q)-1)); m=Q[:,0].mean(); xs=np.linspace(Q[0,0],Q[-1,0],24); o=[]
    for x in xs:
        y=np.polyval(k,x-m); a=max(0,int(y-tol)); q=g[a:int(y+tol),int(min(max(x,0),g.shape[1]-1))]
        if len(q)<6: continue
        r=q-cv2.GaussianBlur(q[:,None],(0,0),tol/2)[:,0]; r=r-np.abs(np.arange(len(q))+a-y)*8/tol; j=int(r.argmax()); o.append((x,a+j))
    o=np.array(o); keep=np.ones(len(o),bool)
    for _ in range(8):
        k=np.polyfit(o[keep,0]-m,o[keep,1],4); e=np.abs(np.polyval(k,o[:,0]-m)-o[:,1]); n=e<max(2,2*np.median(e[keep]))
        if (n==keep).all(): break
        keep=n
    return o[keep]
def run(name):
    q=A[name]; I=cv2.imread(L+q['file']).astype(np.float32); W=I.shape[1]; g=cv2.GaussianBlur(I.min(2),(0,0),1.2); t,b=(snap(g,P(q[k]),q.get('tol',14)) for k in('top','bottom')); c0=q.get('c',[W/2,I.shape[0]/2]); fr=q.get('free',0); Hw=q.get('hw',2000); at=q.get('at',(0.,1.))
    E=[(P(v),s) for v,s in ((q.get('left',''),-1),(q.get('right',''),1)) if v]
    def off(z):
        p,f,c=z[:6],math.exp(z[6]),(z[7],z[8]); w=S.frame(p,f,c)[4]; T=np.linspace(-w,w,500); o=[]
        for Q,h in ((t,at[0]),(b,at[1])): x,y=S.point(p,T,np.full(500,h),f,c); o.append(np.hypot(x-Q[:,None,0],y-Q[:,None,1]).min(1))
        for Q,s in E: x,y=S.point(p,np.full(2,s*w),np.array([0.,1.]),f,c); v=Q[1]-Q[0]; v=v/np.hypot(*v); o.append(((x-Q[0,0])*v[1]-(y-Q[0,1])*v[0])*2)
        o.append([(p[5]-H)*Hw,(z[7]-c0[0])/(fr*W+1e-3)*2,(z[8]-c0[1])/(fr*W+1e-3)*2,*(np.array([p[3]])*q.get('up',0))]); return np.concatenate(o)
    best=None; m=t.mean(0)
    for f in q.get('f',(.8,1.5,2.5)):
        for d in (1.5,2.5,5):
            for bb in (-.6,-.35,-.1,.2,.5):
                try: z=least_squares(off,[m[0],m[1],d,0,bb,H,math.log(f*W),*c0],x_scale=[10,10,.3,.05,.05,.03,.1,50,50],max_nfev=200)
                except Exception: continue
                if np.isfinite(z.cost) and (best is None or z.cost<best.cost): best=z
    z=best.x; p,f,c=z[:6],math.exp(z[6]),(z[7],z[8]); w=S.frame(p,f,c)[4]; r=np.abs(off(z)[:len(t)+len(b)])
    print(name,'pts',len(t),len(b),'dist %.2f lean %.3f %.3f H %.3f f %.2fW c %.0f %.0f off mean %.2f max %.2f edges'%(*p[2:6],f/W,*c,r.mean(),r.max()),np.round(off(z)[len(t)+len(b):-3 if not q.get('up') else -4]/2,1),'sees +-',round(w*1000/H))
    k=1000/H; M=40; w*=.99; th=np.arange(int(-w*k),int(w*k))/k; X,Y=np.meshgrid(th,(np.arange(1000+2*M)-M)/1000); x,y=S.point(p,X,Y,f,c); F=np.stack([map_coordinates(I[...,i],[y,x],order=3,mode='constant') for i in range(3)],-1).clip(0,255).astype(np.uint8)
    cv2.imwrite(L+'g-%s.png'%name,F); json.dump(dict(z=list(z),mid=int(w*k)),open(L+'g-%s.json'%name,'w'))
    J=I.copy()
    for h in at: cv2.polylines(J,[np.round(np.c_[S.point(p,np.linspace(-w,w,300),np.full(300,h),f,c)]).astype(int)],False,(0,255,255),1)
    for a in (*t,*b): cv2.circle(J,(int(a[0]),int(a[1])),4,(0,255,0),1)
    cv2.imwrite(L+'k-%s.jpg'%name,J.clip(0,255).astype(np.uint8))
def even(P): q=cv2.GaussianBlur(np.log(P.min(2)+12),(0,0),SET.get('soft',5)); m=cv2.GaussianBlur(q,(0,0),70); return (q-m)/(np.sqrt(cv2.GaussianBlur((q-m)**2,(0,0),70))+.05)
def lay():
    OFF,WW,HH=SET['off'],SET['width'],1080
    acc=np.zeros((HH,WW),np.float32); wt=np.zeros((HH,WW),np.float32); out={}
    for n_,(name,sh,(u0,u1)) in enumerate(SET['lay']):
        I=cv2.imread(L+f'g-{name}.png').astype(np.float32); ok=(I.max(2)>3).astype(np.uint8); ok=cv2.erode(cv2.morphologyEx(ok,cv2.MORPH_CLOSE,np.ones((41,41))),np.ones((25,25))); ok[:,:u0]=0; ok[:,u1:]=0; e=even(I)
        if n_==0: fx=lambda x,y:np.zeros_like(x)+OFF; fy=lambda x,y:np.zeros_like(x)
        else:
            ref=np.where(wt>0,acc/np.maximum(wt,1e-3),0); s0=OFF+sh; co=(np.array([s0,0.]),); model=None; r4=cv2.resize(ref,None,fx=.25,fy=.25,interpolation=cv2.INTER_AREA); m4=cv2.resize((wt>0).astype(np.float32),None,fx=.25,fy=.25); e4=cv2.resize(e*ok,None,fx=.25,fy=.25,interpolation=cv2.INTER_AREA); k4=cv2.resize(ok.astype(np.float32),None,fx=.25,fy=.25)
            # coarse: the whole
            best=(-9,)
            for dx in range(-110,111):
                a=s0//4+dx; x0,x1=max(0,a),min(WW//4,a+e4.shape[1]); w=m4[:,x0:x1]*k4[:,x0-a:x1-a]
                if w.sum()<3000: continue
                A,B=r4[:,x0:x1],e4[:,x0-a:x1-a]; c=(A*B*w).sum()/np.sqrt((A*A*w).sum()*(B*B*w).sum())
                if c>best[0]: best=(c,a*4)
            print(name,'coarse',best,end=' '); s0=best[1]; f=lambda x,y:np.stack([np.full(np.shape(x),float(s0)),np.zeros(np.shape(x))],-1)
            for rad,half,sm in ((40,45,1e2),(18,32,3.),(10,24,.3),(6,20,.05)):
                pts=[]
                for y in range(100,1000,75):
                    for x in range(u0+60,u1-60,75):
                        u,v=x//4,y//4; 
                        if v-half//2<0: t=0
                        else: t=v-half//2
                        b=min(e4.shape[0],v+half//2); l,r=u-half,u+half
                        if l<0 or r>e4.shape[1] or k4[t:b,l:r].mean()<.95: continue
                        d=f(np.array([float(x)]),np.array([float(y)]))[0]; X,Y=int(round((l*4+d[0])/4)),int(round((t*4+d[1])/4)); ry=min(rad,16); T=e4[t:b,l:r]
                        a0,a1,b0,b1=Y-ry,Y+(b-t)+ry,X-rad,X+(r-l)+rad
                        if b0<0 or b1>WW//4 or a1<8 or a0>HH//4-8: continue
                        Z=np.zeros((a1-a0,b1-b0),np.float32); K=Z.copy(); p,q=max(a0,0),min(a1,HH//4); Z[p-a0:q-a0]=r4[p:q,b0:b1]; K[p-a0:q-a0]=m4[p:q,b0:b1]
                        if K.mean()<.7: continue
                        _,s,_,j=cv2.minMaxLoc(cv2.matchTemplate(Z,T,cv2.TM_CCOEFF_NORMED))
                        if s>(.38 if rad==40 else .5): pts.append((x,y,(b0+j[0])*4-l*4,(a0+j[1])*4-t*4,s))
                Q=np.array(pts)
                for _ in range(10):
                    G=lambda x,y:np.c_[np.ones_like(x),x/1000,y/1000,(x/1000)**2,(x*y)/1e6,(y/1000)**2,(x/1000)**3,(x/1000)**2*y/1000]; c=np.linalg.lstsq(G(Q[:,0],Q[:,1])*Q[:,4:5],Q[:,2:4]*Q[:,4:5],rcond=None)[0]; r=np.hypot(*(G(Q[:,0],Q[:,1])@c-Q[:,2:4]).T); lim=max(20,2.5*np.median(r))
                    if (r<lim).all(): break
                    Q=Q[r<lim]
                if len(Q)<12: sys.exit(f'{name}: only {len(Q)} places agree: another shift, another order, or a larger "soft"')
                lo_,hi_=Q[:,0].min()-100,Q[:,0].max()+100; f0=lambda x,y,c=c,l=lo_,h=hi_:G(np.clip(np.ravel(x),l,h),np.ravel(y))@c
                R=RBFInterpolator(Q[:,:2]/1000,Q[:,2:4]-f0(Q[:,0],Q[:,1]),smoothing=sm,kernel='thin_plate_spline',neighbors=60); f=lambda x,y,R=R,f0=f0,l=lo_,h=hi_:(f0(x,y)+R(np.c_[np.clip(np.ravel(x),l,h),np.ravel(y)]/1000)).reshape(np.shape(x)+(2,))
            print(len(pts),len(Q),'cubic off',round(float(r.mean()),1),'left',round(float(np.hypot(*(f(Q[:,0],Q[:,1])-Q[:,2:4]).T).mean()),1),'alike',round(float(Q[:,4].mean()),2))
            lo,hi=Q[:,0].min()-150,Q[:,0].max()+150; print('   x of patches in frame',int((Q[:,0]+Q[:,2]).min()),int((Q[:,0]+Q[:,2]).max()))
            fx=lambda x,y:f(np.clip(x,lo,hi),y)[...,0]; fy=lambda x,y:f(np.clip(x,lo,hi),y)[...,1]
        gx=np.arange(0,I.shape[1]+40,40.); gy=np.arange(0,HH+40,40.); GX,GY=np.meshgrid(gx,gy); DX,DY=fx(GX,GY),fy(GX,GY)
        X,Y=np.meshgrid(np.arange(WW,dtype=np.float32),np.arange(HH,dtype=np.float32)); u,v=X-float(np.median(DX)),Y.copy()
        for _ in range(12): c=[v/40,u/40]; u,v=X-map_coordinates(DX,c,order=1,mode='nearest'),Y-map_coordinates(DY,c,order=1,mode='nearest')
        u,v=u.astype(np.float32),v.astype(np.float32); J=cv2.remap(I,u,v,cv2.INTER_CUBIC,borderValue=0).clip(0,255); K=cv2.remap(ok.astype(np.float32),u,v,cv2.INTER_LINEAR,borderValue=0); E=cv2.remap(e,u,v,cv2.INTER_LINEAR,borderValue=0)
        K=np.minimum(cv2.GaussianBlur(K,(0,0),30)*2-1,1).clip(0,1)*(K>.5); cv2.imwrite(L+f'h-{name}.png',J.astype(np.uint8)); np.save(L+f'k-{name}.npy',K.astype(np.float16)); acc+=E*K; wt+=K
    m=np.where(wt>0,acc/np.maximum(wt,1e-3),0); cv2.imwrite(L+'h-mean.png',(95+62*m).clip(0,255).astype(np.uint8)*(wt>0))
if sys.argv[1]=='flat':
    for n in sys.argv[3:]: run(n)
elif sys.argv[1]=='lay': lay()
else: sys.exit(__doc__)
