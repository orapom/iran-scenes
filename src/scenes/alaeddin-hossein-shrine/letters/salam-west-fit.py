"""The greeting over the west side iwan's door, «السلام علیک یا سید علاء الدین حسین بن موسی کاظم علیه السلام», after photo hel-52450721102 (Sept 2022, the field 36 px high) with 2777348 beside it.
The hand is the east panel's (salam-door.draw, drawn after a sharp photo): each of its words is laid on the west one's ink and shifted, stretched and set until it covers it best; «ابن» loses its alef,
as the photo has «بن». Edges are therefore the east panel's, places and breadths the west one's.   python3 salam-west-fit.py <photo> <work folder>   from the repo's root -> letters/salam-west.draw"""
import sys,cv2,numpy as np
from scipy.optimize import minimize
D='src/scenes/alaeddin-hossein-shrine/letters/';ph,W=sys.argv[1:3];K=.2   # px per unit
im=cv2.imread(ph);q=np.float32([[395+45/6,600+70/6],[395+1450/6,600+52/6],[395+1440/6,600+272/6],[395+38/6,600+290/6]]);w,h=int(6400*K),int(1000*K)
F=cv2.warpPerspective(im,cv2.getPerspectiveTransform(q,np.float32([[0,0],[w,0],[w,h],[0,h]])),(w,h),flags=cv2.INTER_CUBIC).astype(np.float32);cv2.imwrite(W+'/flat.png',F)
ink=F[...,2]-0.55*F[...,0]-0.25*F[...,1];ink-=cv2.GaussianBlur(ink,(0,0),30);ink=np.clip(ink,-5,60)
# words of the east drawing
words=[];head=None
for l in open(D+'salam-door.draw'):
    if l.startswith('= said'):words.append([l.strip(),[]])
    elif '|' in l and words:
        n,p=l.rstrip('\n').split(' | ',1);words[-1][1].append((n,p))
def polys(p):   # each part: rings divided by '/'
    return [np.array([[float(v) for v in t.split(',')[:2]] for t in r.split() if ',' in t]) for r in p.split('/')]
W2=[]
for s,L in words:
    if 'ابن' in s:s=s.replace('ابن','بن');L=[(n,p) for n,p in L if not n.startswith('ا')]
    W2.append((s,[(n,polys(p)) for n,p in L]))
def raster(L,a,blur=5.5):
    m=np.zeros((h,w),np.uint8)
    for n,R in L:cv2.fillPoly(m,[np.round(((r-c0)*[a[2],a[3]]+[a[0],a[1]])*K*16).astype(np.int32) for r in R if len(r)>2],255,cv2.LINE_AA,4)
    return cv2.GaussianBlur(m.astype(np.float32),(0,0),blur)
# first places: the words' middles read off the photo (x in 1500-px picture of the panel, right to left)
at=dict(zip(range(len(W2)),[1225,1085,1035,960,890,800,715,590,505,405,290,215]));print(len(W2),[s for s,_ in W2])
out=[];tot=np.zeros((h,w),np.float32)
for i,(s,L) in enumerate(W2):
    P=np.concatenate([r for _,R in L for r in R]);c0=(P.min(0)+P.max(0))/2;x=(at[i]-45)/1405*6400;best=None
    def cost(a,blur=5.5):
        if not(.72<a[2]<.86 and .78<a[3]<.92):return 9
        m=raster(L,a,blur);ys,xs=np.where(m>12)
        if len(xs)<50:return 9
        y0,y1,x0,x1=ys.min(),ys.max()+1,max(0,xs.min()-14),xs.max()+15;u,v=m[y0:y1,x0:x1],ink[y0:y1,x0:x1];u=u-u.mean();v=v-v.mean();return -(u*v).sum()/np.sqrt((u*u).sum()*(v*v).sum()+1e-6)
    for dx in range(-220,221,40):
        for dy in(-60,0,60):
            for k in(.74,.78,.82):
                a=[x+dx,500+dy+(c0[1]-500)*k,k,k+.04];c=cost(a,8)
                if best is None or c<best[0]:best=(c,a)
    r=minimize(cost,best[1],method='Nelder-Mead',options=dict(initial_simplex=np.array(best[1])+np.array([[0,0,0,0],[40,0,0,0],[0,40,0,0],[0,0,.05,0],[0,0,0,.05]]),maxiter=400));a=r.x
    if i==2:a=np.array([4545,520,.78,.85])      # by eye: too few pixels to hold on to; its dots lie under the bowl of the kaf
    if i==11:a=np.array([868,556,.76,.8])       # by eye: its beginning stands clear of «علیه»
    print(s,'match %.2f'%-r.fun,np.round(a,2),flush=True);tot=np.maximum(tot,raster(L,a,.6))
    out.append(s);out+=[f"{n} | "+' / '.join(' '.join(f'{p[0]:.1f},{p[1]:.1f}' for p in (q-c0)*[a[2],a[3]]+[a[0],a[1]]) for q in R) for n,R in L]
open(D+'salam-west.draw','w').write('# salam-west: the panel over the west side iwan\'s door, shrine of Sayyid Ala al-Din Husayn, Shiraz; made by salam-west-fit.py (read its head). Units: thousandths of the field\'s height; x from the panel\'s left end, 6400 in all\n'+'\n'.join(out)+'\n');v=np.vstack([F,cv2.cvtColor(tot,cv2.COLOR_GRAY2BGR),np.where(tot[...,None]>120,np.float32([60,60,255]),F)]);cv2.imwrite(W+'/check.png',v)
