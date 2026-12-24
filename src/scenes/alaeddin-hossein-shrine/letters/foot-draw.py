"""The written bands at the minarets' feet, sura 94 (west) and 97 (east): the strokes of <id>-notes.txt led along the ink of the sheet <id>.npy (seven pictures laid over each other, made in .work, never committed), their breadths fitted (draw.py), and
every small sign the strokes leave uncovered followed round its edge. Then the whole is evened between the band's two lines, which the sheet shows a little bent, and written to <id>.draw.
  python3 foot-draw.py sharh|qadr <work dir with <id>.npy>      from the repo's root"""
import sys,cv2,numpy as np,subprocess
sys.path.insert(0,'src/lib/script/bake');import draw
from shapely.geometry import Polygon
from shapely.ops import unary_union
from shapely.validation import make_valid
from scipy.ndimage import gaussian_filter1d,binary_dilation
ID,W=sys.argv[1:3];SH=ID=='sharh';D='src/scenes/alaeddin-hossein-shrine/letters/';py=sys.executable
subprocess.run([py,D+'trace.py',D+ID+'-notes.txt',W+'/a.draw',W+f'/{ID}.npy'],check=True);subprocess.run([py,'src/lib/script/bake/draw.py','fit',W+'/a.draw',W+f'/{ID}.npy',W+'/b.draw','--m','60'],check=True)
I=np.load(W+f'/{ID}.npy')[60:1060];S=draw.read(W+'/b.draw');X0,X1=(1545,10690) if SH else (2100,10338)
for w in S:
    for s in w['strokes']:
        if not draw.ISDOT(s['name']) and 'area' not in s['opt']:s['parts']=[[[a,b,float(np.clip(c,20 if 10*len(p)>60 else 8,41))] if len(q)==0 else [a,b,min(c,41)] for a,b,c,*q in p] for p in s['parts']]
M=np.zeros(I.shape,np.uint8)
def paint(M,g):
    for p in draw.rings(g):
        t=np.zeros_like(M);cv2.fillPoly(t,[np.round(np.array(r)).astype(np.int32) for r in p],1);M|=t
for w in S:
    for s in w['strokes']:paint(M,draw.shape(s))
near0=np.zeros_like(M)
for w in S:
    for s in w['strokes']:
        if draw.ISDOT(s['name']):paint(near0,draw.shape(s))
near0=binary_dilation(near0,iterations=26)
soft=I.copy();xs=np.arange(I.shape[1]);L=np.interp(xs,[2500,4800,10400],[980,988,984]) if not SH else np.interp(np.arange(I.shape[1]),[1500,1900,2800,3700,5000,10700],[925,938,960,972,978,984]);T=np.interp(xs,[9900,10250,10700],[14.,30,44]) if SH else np.interp(xs,[2500,3700,4800,5000,10400],[-40.,-14,16,14,18]);y=np.arange(1000)[:,None]
soft[(y>L-14)|(y<T+4)]=0;soft[:, :X0]=0;soft[:,X1:]=0
near=binary_dilation(M,iterations=9);far=binary_dilation(M,iterations=17)
B=(soft>.5)&~near;blur=np.zeros(I.shape[1],bool);blur[3560:5000]=blur[9050:10700]=SH;blur[4960:10700]|=not SH;B[:,blur]&=~far[:,blur]
if SH:
    B[540:880,:1930]&=np.fromfunction(lambda y,x:(x>1838)&(y<112),(340,1930),dtype=int)          # what stands here is the maker's signature and a leaf: left out
    B[:, :1690]=0;B[480:630,:1790]=0;B[near0]=0;B[20:345,4335:4745]=0;B[680:800,5110:5300]=0;B[820:905,5120:5310]=0;B[130:900,9640:10530]=0;B[230:,10530:]=0;B[590:,8960:9500]=0          # here people stand before the band: nothing is seen
else:
    mid=np.interp(xs,[2500,3700,4800,5000,7500,10400],[470,483,507,512,507,510]);B[abs(y-mid[None])<34]=0;B[near0]=0;B[:, :2552]=0;B[:480,:2720]=0;B[:395,8760:10060]=0;B[:430,8900:9060]=0;B[:215,:3200]=0;B[:300,2540:2690]=0;B[520:960,4985:5480]=0;B[:470,4990:5230]=0;B[770:820,2540:2700]=0
B=cv2.morphologyEx(B.astype(np.uint8),cv2.MORPH_OPEN,np.ones((5,5)));n,C,st,_=cv2.connectedComponentsWithStats(B,connectivity=4);fill=[]
core=(soft>.5)&~M.astype(bool)
for i in range(1,n):
    x,yy,w,h,a=st[i]
    if a<260 or min(w,h)<9:continue
    a0,b0=max(0,x-14),max(0,yy-14);m=C[b0:yy+h+14,a0:x+w+14]==i;m=binary_dilation(m,iterations=17 if blur[min(x+w//2,len(blur)-1)] else 9)&core[b0:yy+h+14,a0:x+w+14]
    up=cv2.GaussianBlur(cv2.resize(m.astype(np.float32),None,fx=3,fy=3,interpolation=cv2.INTER_LINEAR),(0,0),5);cs,hr=cv2.findContours((up>.5).astype(np.uint8),cv2.RETR_CCOMP,cv2.CHAIN_APPROX_NONE);R=[]
    for c,q in zip(cs,hr[0]):
        c=c[:,0].astype(float)/3+[a0-.3,b0-.3]
        if len(c)<(40 if q[3]>=0 else 60):continue
        R.append((q[3]>=0,make_valid(Polygon(gaussian_filter1d(c,5,axis=0,mode='wrap'))).simplify(.8)))
    g=unary_union([p for h,p in R if not h]);H=[p for h,p in R if h];g=g.difference(unary_union(H)) if H else g
    for p in getattr(g,'geoms',[g]):
        if p.geom_type=='Polygon' and p.area>(800 if blur[x] else 300) and not p.buffer(-5.5).is_empty:fill.append([list(q) for q in p.exterior.coords[:-1]] if not p.interiors else [[list(q) for q in r.coords[:-1]] for r in (p.exterior,*p.interiors)])
print('small signs',len(fill))
S.append(dict(ref='said',word='…',strokes=[dict(name='fill',parts=f if isinstance(f[0][0],list) else [f],opt={'cut'} if isinstance(f[0][0],list) else {'area'}) for f in fill]))
g3=lambda x,y:(lambda t,m,l:(y-t)/(m-t)*500 if y<m else 500+(y-m)/(l-m)*500)(*(np.interp(x,[2500,3700,4800,5000,7500,10400],v) for v in ([-38,-28,-4,8,8,8],[470,483,507,512,507,510],[985,987,990,990,988,986])))
top=lambda x:np.interp(x,[1500,2800,3500,11000],[-24,-12,6,8])
f=lambda q:[q[0],(q[1]-top(q[0]))/(np.interp(q[0],xs,L)-top(q[0]))*1000 if SH else g3(*q[:2]),*q[2:]]
for w in S:
    for s in w['strokes']:
        s['parts']=[[f(q) for q in p] for p in s['parts']]
        if SH:      # os1572 looks along the band's beginning: by the lozenges over it (29 degrees apart) that stretch is about an eighth longer than the camera's sum makes it
            for p in s['parts']:
                m=sum(q[0] for q in p)/len(p);rigid=draw.ISDOT(s['name']) or 'area' in s['opt'] or 'cut' in s['opt']
                for q in p:u=m if rigid else q[0];q[0]+=.12*max(0,u-9207)
draw.write(S,D+ID+'.draw',f'# Sura {94 if SH else 97} round the foot of the {"west" if SH else "east"} minaret, Shiraz, late 1980s (the west one is dated 1367); drawn after pictures laid over each other ({ID}-notes.txt, foot-draw.py; NOTES.md). Units: thousandths of the height between its lines')
R=np.zeros((1000,I.shape[1]+400),np.uint8)
for w in S:
    for s in w['strokes']:paint(R,draw.shape(s))
np.save(W+f'/{ID}-ours.npy',R)
def row(x):
    a=cv2.cvtColor((np.pad(I,((0,0),(0,400)))[:,x:x+2000]*220).clip(0,255).astype(np.uint8),cv2.COLOR_GRAY2BGR);b=cv2.cvtColor(R[:,x:x+2000]*235,cv2.COLOR_GRAY2BGR);return np.vstack([a,b])
for k in range(5):cv2.imwrite(f'{W}/{ID}{k}.png',cv2.resize(row((1500 if SH else 2100)+k*(1850 if SH else 1650)),None,fx=.9,fy=.9,interpolation=cv2.INTER_AREA))
