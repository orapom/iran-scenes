"""The zarih's south side, gilt band on blue enamel: basmala and sura 76:1 to 76:5 «من كأس». The strokes of kas-notes.txt led along the ink of kas.npy (os1415 straightened between the band's own lines, os1574 warped onto it for the middle;
made in .work, never committed), their breadths fitted (draw.py); bars the strokes leave uncovered become straight strokes, every other small sign is followed round its edge. Behind the framed prayer (x 9200 to 14030, y over 600) nothing is seen: strokes marked `fix`.
  python3 kas-draw.py <work dir with kas.npy>      from the repo's root"""
import sys,cv2,numpy as np,subprocess
sys.path.insert(0,'src/lib/script/bake');import draw
from shapely.geometry import Polygon
from shapely.ops import unary_union
from shapely.validation import make_valid
from scipy.ndimage import gaussian_filter1d,binary_dilation
W=sys.argv[1];D='src/scenes/alaeddin-hossein-shrine/letters/';py=sys.executable
K=.7        # this pen is broader (45 to 55 units) than draw.py looks for (30): the fit is done on a sheet made smaller by that much
if '--fill' not in sys.argv:
    N=[]
    for l in open(D+'kas-notes.txt',encoding='utf-8'):
        if l.startswith('shadda-s'):       # a shadda as the sharp photo shows it (x 9945), at its place
            x,y,k=map(float,l.split('|')[1].split(','));j=lambda P:' '.join(f'{x+a*k:.1f},{y+b*k:.1f},{w*k:.1f}' for a,b,w in P)
            l='shadda | '+' / '.join(map(j,([(58,-66,20),(66,-20,26),(52,30,28),(26,40,26),(4,22,22),(0,-52,16)],[(4,18,22),(-20,50,26),(-46,42,28),(-60,10,24),(-58,-50,16)])))+' | fix\n'
        N.append(l)
    open(W+'/n.txt','w',encoding='utf-8').writelines(N)
    subprocess.run([py,D+'trace.py',W+'/n.txt',W+'/a.draw',W+'/kas.npy'],check=True);G=np.load(W+'/kas.npy')[60:1060];S=draw.read(W+'/a.draw')
    def size(S,k):
        for w in S:
            for s in w['strokes']:s['parts']=[[[v*k for v in q] for q in p] for p in s['parts']]
    size(S,K);draw.fit(S,cv2.resize(G,None,fx=K,fy=K,interpolation=cv2.INTER_AREA));size(S,1/K);draw.write(S,W+'/b.draw')
I=np.load(W+'/kas.npy')[60:1060];RAW=np.load(W+'/raw.npy')[60:1060];S=draw.read(W+'/b.draw')
for w in S:
    for s in w['strokes']:
        if not draw.ISDOT(s['name']) and 'area' not in s['opt'] and not draw.small(s['name']):
            hid='fix' in s['opt'];s['parts']=[[[a,b,44 if hid and not q else float(np.clip((q or [38])[0],26 if 10*len(p)>50 else 16,58))] for a,b,*q in p] for p in s['parts']]
for w in S:
    for s in w['strokes']:
        if draw.ISDOT(s['name']):s['parts']=[[[a,b,28.] for a,b,*_ in p] for p in s['parts']]
def barb(s):      # the heads of this hand have a long barb on the right, about 130 units under the top
    P=s['parts'][0];Q=draw.curve(P,2.);T=draw.normals(Q);d=np.r_[0,np.cumsum(np.hypot(*np.diff(Q[:,:2],axis=0).T))];k=.62 if 'leaf' in s['opt'] else 1
    if d[-1]<200*k:return None
    at=lambda a,e:(lambda i:[float(v) for v in Q[i,:2]-T[i]*(Q[i,2]/2+e)])(int(np.searchsorted(d,a*k)));return [at(30,-6),at(34,0),at(80,8*k),at(124,20*k),at(130,20*k),at(150,1),at(158,-6)]
for w in S:
    for s in list(w['strokes']):
        if s['opt']&{'head','barb','leaf'} and (b:=barb(s)):w['strokes'].insert(w['strokes'].index(s)+1,dict(name=s['name'].split('(')[0][-1]+'~(barb)',parts=[b],opt={'area'}))
M=np.zeros(I.shape,np.uint8)
def paint(M,g):
    for p in draw.rings(g):
        t=np.zeros_like(M);cv2.fillPoly(t,[np.round(np.array(r)).astype(np.int32) for r in p],1);M|=t
for w in S:
    for s in w['strokes']:paint(M,draw.shape(s))
soft=I.copy();soft[:26]=0;soft[974:]=0
B=(soft>.5)&~binary_dilation(M,iterations=9)
near=cv2.dilate(M,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(35,35)))
OUT=[tuple(map(int,l.split()[:4])) for l in open(D+'kas-notes.txt',encoding='utf-8') if l.startswith('#- ') for l in [l[3:]]]          # flowers of the ground, not signs: x0 y0 x1 y1
for a,b,c,d in OUT:B[b:d,a:c]=0
B=cv2.morphologyEx(B.astype(np.uint8),cv2.MORPH_OPEN,np.ones((7,7)));n,C,st,_=cv2.connectedComponentsWithStats(B,connectivity=4);fill=[];bars=[];core=(soft>.5)&~binary_dilation(M,iterations=2)
for i in range(1,n):
    x,yy,w,h,a=st[i]
    if a<520 or min(w,h)<12:continue
    if 9200<x+w/2<14030 and 585<yy+h<640:continue          # a sign the frame before the band cuts through
    a0,b0=max(0,x-14),max(0,yy-14);m=C[b0:yy+h+14,a0:x+w+14]==i;e=m&~cv2.erode(m.astype(np.uint8),np.ones((3,3))).astype(bool);nr=near[b0:yy+h+14,a0:x+w+14]>0;tone=np.percentile(RAW[b0:yy+h+14,a0:x+w+14][m],80)
    if tone<.62 or (e&nr).sum()>.45*e.sum() and (a<9000 or (e&nr).sum()>.7*e.sum()):continue
    m=binary_dilation(m,iterations=9)&core[b0:yy+h+14,a0:x+w+14];m=cv2.morphologyEx(m.astype(np.uint8),cv2.MORPH_CLOSE,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(15,15))).astype(bool) if 9300<x<12950 else m;Y,X=np.nonzero(m);P=np.c_[X+a0,Y+b0].astype(float);c=P.mean(0);e,V=np.linalg.eigh(np.cov((P-c).T));L=np.sqrt(12*e)
    u=V[:,1]*(1 if V[0,1]>0 else -1)
    if L[1]>105 and L[0]<46 and u[1]<0 and L[1]/L[0]>2.6:                # a fatha or kasra: straight, rising to the right
        t=(P-c)@u;r=np.percentile(t,[.5,99.5]);b=len(P)/(r[1]-r[0]);bars.append([[*(c+u*r[0]),b*.94],[*c,b],[*(c+u*r[1]),b*.96]]);continue
    up=cv2.GaussianBlur(cv2.resize(m.astype(np.float32),None,fx=3,fy=3,interpolation=cv2.INTER_LINEAR),(0,0),5);cs,hr=cv2.findContours((up>.5).astype(np.uint8),cv2.RETR_CCOMP,cv2.CHAIN_APPROX_NONE);R=[]
    for c,q in zip(cs,hr[0]):
        c=c[:,0].astype(float)/3+[a0-.3,b0-.3]
        if len(c)<(40 if q[3]>=0 else 60):continue
        R.append((q[3]>=0,make_valid(Polygon(gaussian_filter1d(c,7,axis=0,mode='wrap'))).simplify(.8)))
    g=unary_union([p for h,p in R if not h]);H=[p for h,p in R if h];g=g.difference(unary_union(H)) if H else g
    for p in getattr(g,'geoms',[g]):
        if p.geom_type=='Polygon' and p.area>700 and not p.buffer(-6.5).is_empty:fill.append([[list(q) for q in r.coords[:-1]] for r in (p.exterior,*p.interiors)])
print('bars',len(bars),'other small signs',len(fill))
S.append(dict(ref='said',word='…',strokes=[dict(name='fatha',parts=[b],opt=set()) for b in bars]+[dict(name='fill',parts=f,opt={'cut'} if len(f)>1 else {'area'}) for f in fill]))
draw.write(S,D+'kas.draw','# The zarih of Sayyid Ala al-Din Husayn, Shiraz, south side: basmala, sura 76:1 to 76:5 «من كأس»; drawn after three photos (kas-notes.txt, kas-draw.py; NOTES.md). Units: thousandths of the height between its lines')
R=np.zeros(I.shape,np.uint8)
for w in S:
    for s in w['strokes']:paint(R,draw.shape(s))
np.save(W+'/ours.npy',R)
