import cv2,numpy as np,sys,json,os
sys.path.insert(0,'src/lib/script/bake');sys.path.insert(0,'.work')
import draw
from scipy.ndimage import gaussian_filter1d,label
from skimage.morphology import skeletonize,remove_small_objects
from pauto import field
FL=dict(qadim=(227,275,160,245),sattar=(238,158,175,132),kathir=(225,275,168,250),sharif=(227,275,160,240),fattah=(240,165,175,125),uyub=(230,282,188,265),sajjad=(240,155,200,160),ghaffar=(240,275,172,255),muqallib=(235,285,178,245),riza=(230,165,175,145),hadi=(235,290,172,235),adal=(230,285,172,250),muhammad=(228,165,185,145),athar=(230,275,168,255),fatima=(238,165,180,145),ahkam=(232,265,165,255),allah=(222,165,185,150),asdaq=(228,275,163,250),ahsan=(232,290,165,235),allam=(222,278,190,258),baqir=(235,160,190,145),kashif=(225,275,187,250),munavvir=(230,285,172,235),baqir2=(238,158,190,147),hujja=(230,290,175,250),daim=(235,265,175,240),vasi=(238,262,172,255),badi=(235,290,170,245),bala=(230,170,170,130),jamil=(235,272,165,255))
SAY=dict(qadim='يا قديم السناء',sattar='يا ستار',kathir='يا كثير الوفاء',sharif='يا شريف الجزاء',fattah='يا فتاح',uyub='يا ستار العيوب',sajjad='على بن الحسين',ghaffar='يا غفار الذنوب',muqallib='يا مقلب القلوب',riza='على بن موسى',hadi='الحسن بن على على بن محمد',adal='يا اعدل العادلين',muhammad='محمد',athar='يا اطهر الطاهرين',fatima='فاطمه',ahkam='يا احكم الحاكمين',allah='الله',asdaq='يا اصدق الصادقين',ahsan='يا احسن الخالقين',allam='يا علام الغيوب',baqir='محمد بن على',kashif='يا كاشف الكروب',munavvir='يا منور القلوب',baqir2='محمد بن على',hujja='الحجة القائم المهدى',daim='يا دائم البقاء',vasi='يا واسع العطاء',badi='يا بديع السماء',bala='يا حسن البلاء',jamil='يا جميل الثناء')
K=1/.48
CAB=dict(fatima=(150,178))
def ink(n):
    i=cv2.imread(f'.work/pi/{n}.png');h,W=i.shape[:2]
    if n in CAB:
        a,b=[int(v*K) for v in CAB[n]];m=np.zeros((h,W),np.uint8);m[a:b]=255
        # the cable: upright interpolation over the gap
        t,c=i[a-6].astype(np.float32),i[b+6].astype(np.float32)
        for y in range(a,b):w=(y-a)/(b-a);i[y]=(t*(1-w)+c*w).astype(np.uint8)
    EX=dict(muhammad=[(55,60,165,190),(330,60,400,250)],allah=[(40,50,112,205)],baqir=[(55,190,160,260)],baqir2=[(60,190,170,265)])
    v=i.min(2).astype(np.float32);cx,cy,hw,hh=[q*K for q in FL[n]];low=h<800
    m=np.zeros((h,W),np.uint8);cv2.fillPoly(m,[((field(low,1,1,0,0)/1600.)*[hw*1.02,hh*1.02]+[cx,cy]).astype(np.int32)],1)
    for x0,y0,x1,y1 in EX.get(n,[]):m[int(y0*K):int(y1*K),int(x0*K):int(x1*K)]=0
    b=cv2.GaussianBlur(v,(0,0),4);b=1.9*b-.9*cv2.GaussianBlur(b,(0,0),14)
    S=8;g=cv2.resize(b,None,fx=1/S,fy=1/S,interpolation=cv2.INTER_AREA);mm=cv2.resize(m,(g.shape[1],g.shape[0]),interpolation=cv2.INTER_NEAREST)
    lo,hi=np.percentile(b[m>0],[20,95]);I=((b-lo)/(hi-lo)).clip(0,1.15);return I*cv2.GaussianBlur(m.astype(np.float32),(0,0),2),m
def vec(I,m):
    F=2;J=cv2.resize(I,None,fx=1/F,fy=1/F,interpolation=cv2.INTER_AREA);B=J>.49;B=remove_small_objects(B,90)
    L,n=label(B,np.ones((3,3)));dots=[];
    for k in range(1,n+1):
        y,x=np.nonzero(L==k);bw,bh=np.ptp(x)+1,np.ptp(y)+1;A=len(x)
        if max(bw,bh)<30 and A>.5*bw*bh:dots.append((x.mean()*F,y.mean()*F,np.sqrt(A)*F*.72));B[L==k]=0
        elif max(bw,bh)<52 and bw>1.35*bh and A>.62*bw*bh and bh<30:   # two dots run together
            for s in(-1,1):dots.append(((x.mean()+s*bw*.26)*F,y.mean()*F,np.sqrt(A/2)*F*.72));
            B[L==k]=0
    s=skeletonize(B);P={tuple(p) for p in np.argwhere(s)}
    nb=lambda p:[(p[0]+i,p[1]+j) for i in(-1,0,1) for j in(-1,0,1) if (i or j) and (p[0]+i,p[1]+j) in P]
    deg={p:len(nb(p)) for p in P};J2={p for p in P if deg[p]>2}
    M=np.zeros(B.shape,np.uint8)
    for p in J2:M[p]=1
    CL,cn=label(cv2.dilate(M,np.ones((3,3),np.uint8)),np.ones((3,3)));cen={k:np.argwhere(CL==k).mean(0) for k in range(1,cn+1)}
    free={p for p in P if not CL[p]};E=[];seen=set()
    fn=lambda p:[q for q in nb(p) if q in free]
    ends=[p for p in free if len(fn(p))<=1]
    for p in ends+list(free):
        if p in seen:continue
        path=[p];seen.add(p)
        while True:
            q=[r for r in fn(path[-1]) if r not in seen]
            if not q:break
            path.append(q[0]);seen.add(q[0])
        def node(e):
            c=[CL[r] for r in nb(e) if CL[r]];return c[0] if c else 0
        a,b=node(path[0]),node(path[-1])
        if len(path)==1:b=0
        E.append(dict(p=np.array(path,float),a=a,b=b))
    # short spurs are the edge's roughness
    E=[e for e in E if not((e['a']==0)!=(e['b']==0) and len(e['p'])<11) and not (e['a']==0 and e['b']==0 and len(e['p'])<9)]
    def full(e):
        q=e['p']
        if e['a']:q=np.vstack([cen[e['a']],q])
        if e['b']:q=np.vstack([q,cen[e['b']]])
        return q
    C=[[full(e),e['a'],e['b']] for e in E]
    # at a crossing the stroke goes straight on
    for k in cen:
        while True:
            X=[(i,s) for i,c in enumerate(C) for s in(1,2) if c[s]==k];best=None
            dirn=lambda i,s:(lambda q:(q[min(9,len(q)-1)]-q[0])/ (np.hypot(*(q[min(9,len(q)-1)]-q[0]))+1e-6))(C[i][0] if s==1 else C[i][0][::-1])
            for u in range(len(X)):
                for w in range(u+1,len(X)):
                    if X[u][0]==X[w][0]:continue
                    d=float(dirn(*X[u])@dirn(*X[w]))
                    if d<-.72 and (best is None or d<best[0]):best=(d,X[u],X[w])
            if not best:break
            (i,s),(j,t)=best[1],best[2];a=C[i][0] if s==2 else C[i][0][::-1];b=C[j][0] if t==1 else C[j][0][::-1];na=C[i][1] if s==2 else C[i][2];nb2=C[j][2] if t==1 else C[j][1]
            N=[np.vstack([a,b[1:]]),na,nb2];C=[c for q,c in enumerate(C) if q not in(i,j)]+[N]
    out=[]
    for q,a,b in C:
        q=q[:,::-1]*F;L2=np.hypot(*np.diff(q,axis=0).T).sum()
        if L2<26:continue
        g=min(6,len(q)/6);pad=min(len(q)-1,18);z=np.vstack([2*q[0]-q[pad:0:-1],q,2*q[-1]-q[-2:-pad-2:-1]]);q=gaussian_filter1d(z,g,axis=0)[pad:-pad] if pad>3 else q
        # a free end of a skeleton stops half a breadth short
        for e,(n0,sg) in enumerate(((a,0),(b,-1))):
            if n0:continue
            r=q[sg];t=q[min(6,len(q)-1)] if sg==0 else q[-min(7,len(q))];d=(r-t)/(np.hypot(*(r-t))+1e-6);r2=r+d*11;q=np.vstack([r2,q]) if sg==0 else np.vstack([q,r2])
        Q=np.c_[q,np.full(len(q),30.)];Q=draw.thin(draw.curve(Q,4.),2.5);out.append((L2,Q[:,:2]))
    # a spot that touches a stroke is a thickening of it, not a dot; a small one is one of the filling marks
    R=[q for _,q in out];keep=[]
    for x,y,r in dots:
        d=min([np.hypot(draw.curve(np.c_[q,np.full(len(q),30.)],6.)[:,0]-x,draw.curve(np.c_[q,np.full(len(q),30.)],6.)[:,1]-y).min() for q in R] or [99])
        if d>r+13:keep.append((x,y,r))
    return out,keep
if __name__=='__main__':
    names=json.load(open('.work/pi/names.json'));cells=[];open_=open('.work/pi/all.draw','w',encoding='utf-8');OFF={};x0=0
    for n in SAY:
        I,m=ink(n);S,D=vec(I,m);h=I.shape[0]
        l=[f'= said …{SAY[n].replace(" ","")}']+[f'stroke | '+' '.join(f'{x:.1f},{y:.1f}' for x,y in q) for _,q in sorted(S,key=lambda v:-v[0])]+[(f'dot | {x:.1f},{y:.1f},{max(17,min(24,r)):.1f}' if r>=17.5 else f'drop | {x+9:.1f},{y-12:.1f},4 {x+3:.1f},{y-5:.1f},11 {x-2:.1f},{y+3:.1f},19 {x-3:.1f},{y+7:.1f},17 | whole') for x,y,r in D]
        f=f'.work/pi/{n}.draw';open(f,'w',encoding='utf-8').write('\n'.join(l)+'\n');W=draw.read(f)
        for w in W:
            for s in w['strokes']:s['parts']=[[q[:2] if s['name']=='stroke' else q for q in p] for p in s['parts']]
        W=draw.fit([{**w,'strokes':[q for q in w['strokes'] if q['name']=='stroke']} for w in W],I)[:1] and W;draw.write(W,f)
        # raster
        from PIL import Image,ImageDraw
        im=Image.new('L',(960*2,h*2));d=ImageDraw.Draw(im)
        for w in W:
            for s in w['strokes']:
                for p in draw.rings(draw.shape(s)):
                    t=Image.new('L',im.size);e=ImageDraw.Draw(t);e.polygon([(x*2,y*2) for x,y in p[0]],fill=255);[e.polygon([(x*2,y*2) for x,y in r],fill=0) for r in p[1:]];im.paste(255,(0,0),t)
        r=np.asarray(im.resize((960,h),Image.LANCZOS));np.save(f'.work/pi/{n}-r.npy',r)
        a=cv2.resize(cv2.imread(f'.work/pi/{n}.png'),None,fx=.36,fy=.36,interpolation=cv2.INTER_AREA);b=cv2.cvtColor(cv2.resize(r,None,fx=.36,fy=.36,interpolation=cv2.INTER_AREA),cv2.COLOR_GRAY2BGR);c=np.zeros((416,692,3),np.uint8);c[:a.shape[0],:345]=a[:,:345];c[:b.shape[0],346:691]=b[:,:345];cv2.putText(c,n,(4,14),0,.5,(0,255,255),1);cells.append(c)
    for q in range(0,len(cells),9):
        L=cells[q:q+9]
        while len(L)%3:L.append(np.zeros_like(cells[0]))
        cv2.imwrite(f'.work/pi/v{q//9}.png',np.vstack([np.hstack(L[k:k+3]) for k in range(0,len(L),3)]))
