"""East face, shields over the arches: «يا» and a name of God, traced off photo c2017-4 (8320 px, each shield about 110 px), cut out and turned upright (dig/hunt/p-side-porticos/full/east-shields-c2017-4.jpg, twelve
tiles of 400 px). Only those that readers who were not told the word agree on; the rest stays plain (NOTES.md, P29-125).   python3 east-shields-trace.py <cut picture> <work folder>   from the repo's root -> letters/east-shields.draw"""
import sys,cv2,numpy as np
from shapely.geometry import Polygon
SRC,W=sys.argv[1:3];A=cv2.imread(SRC);D='src/scenes/alaeddin-hossein-shrine/letters/'
# id: column, row, left or right corner, the word, the field's outline in its tile
T={'min-up-r':(1,0,'r','حنان','205,72 235,110 255,130 290,150 325,185 330,215 305,250 285,300 240,350 185,375 140,360 105,320 80,260 45,215 60,185 110,150 150,120 165,85'),
'mid-up-l':(2,0,'l','عزيز','195,105 225,135 240,160 290,180 330,215 325,245 300,290 270,340 215,375 170,370 125,330 95,280 60,240 50,215 80,185 130,165 160,130'),
'mid-up-r':(3,0,'r','رحيم','240,88 270,115 290,140 330,165 370,200 365,230 330,280 300,330 255,360 205,345 165,300 130,255 92,215 110,185 160,155 205,115'),
'halls-up-l':(0,1,'l','رحمن','195,68 225,100 250,125 290,150 310,185 290,230 260,285 215,320 170,310 130,270 90,230 80,185 100,150 140,125 165,95'),
'mid-lo-r':(1,2,'r','خبير','198,55 235,85 260,110 310,140 345,180 345,205 310,250 285,300 245,340 200,345 150,320 110,285 75,230 52,180 70,150 120,130 160,100')}
PASS=['min-up-r','mid-lo-r']   # read rightly from the drawing alone, by a reader who was not told; the other three were read otherwise («حبیب», «غیاث», «حنان») and stay out
T={k:v for k,v in T.items() if k in PASS or 'all' in sys.argv}
S=6;L=['# East face, shields in the corners over the arches: «يا» and a name of God each, traced off photo c2017-4 by east-shields-trace.py (read its head). Each stands in its own square of 1000 units, the next one 1200 further on; order: '+' '.join(T)];tiles=[]
def smooth(P):
    n=len(P);O=[]
    for i in range(n):
        p=[P[(i+d)%n] for d in(-1,0,1,2)]
        for t in np.arange(0,1,.125):O.append(.5*(2*p[1]+(p[2]-p[0])*t+(2*p[0]-5*p[1]+4*p[2]-p[3])*t*t+(3*p[1]-p[0]-3*p[2]+p[3])*t**3))
    return np.array(O)
for i,(n,(c,r,side,word,pol)) in enumerate(T.items()):
    a=A[4+408*r:404+408*r,4+408*c:404+408*c];ang=45 if side=='l' else -45;M=cv2.getRotationMatrix2D((200,200),ang,1);M[:,2]+=60
    M2=M.copy()*S;b=cv2.warpAffine(a.astype(np.float32),M2,(520*S,520*S),flags=cv2.INTER_CUBIC,borderValue=(60,60,60));P=np.array([[float(v) for v in q.split(',')] for q in pol.split()]);P=smooth(P);P=(M2[:,:2]@P.T).T+M2[:,2]
    F=np.zeros(b.shape[:2],np.uint8);cv2.fillPoly(F,[P.round().astype(np.int32)],1);x0,y0,w,h=cv2.boundingRect(P.round().astype(np.int32))
    q=cv2.GaussianBlur(np.minimum(b[...,2],b[...,1]*1.05),(0,0),S*.9);lo,hi=np.percentile(q[F>0],[15,97]);ink=(q-lo)/(hi-lo);G=cv2.erode(F,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(S*15,S*15)));E=cv2.erode(G,np.ones((S*5,)*2,np.uint8));I=((ink>.56)&(G>0)).astype(np.uint8);cs,H=cv2.findContours(I,cv2.RETR_CCOMP,cv2.CHAIN_APPROX_NONE)
    f=lambda p:np.stack([(p[:,0]-x0)/w*1000,(p[:,1]-y0)/h*1000],1)
    def calm(c):
        p=f(c[:,0].astype(float));k=min(34,len(p)//3);t=np.arange(-k,k+1);g=np.exp(-t**2/(2*(k/2.6)**2));g/=g.sum();p=np.stack([np.convolve(np.r_[p[-k:,j],p[:,j],p[:k,j]],g,'valid') for j in(0,1)],1);return np.array(Polygon(p).simplify(1).exterior.coords)[:-1]
    L+=[f'# {n}: يا {word}','= said the letters, as outlines'];img=np.full((420,420,3),(120,40,20),np.uint8);m=np.zeros((420,420),np.uint8)
    for j,cc in enumerate(cs):
        if H[0][j][3]>=0 or cv2.contourArea(cc)<(S*6)**2 or (E[cc[:,0,1],cc[:,0,0]]==0).mean()>.8:continue
        X=cv2.distanceTransform(G,cv2.DIST_L2,3);(_,_),(ra,rb),_=cv2.minAreaRect(cc);me=X[cc[:,0,1],cc[:,0,0]].mean()/S
        if me<4.2 and max(ra,rb)>2.3*min(ra,rb):print('  sliver at the rim left out',n,f(cc[:,0].astype(float)).mean(0).round());continue
        R=[calm(cc)];k=H[0][j][2]
        while k>=0:
            if cv2.contourArea(cs[k])>(S*4)**2:R.append(calm(cs[k]))
            k=H[0][k][0]
        L.append('ink | '+' / '.join(' '.join(f'{x+1200*i:.0f},{y:.0f}' for x,y in r_) for r_ in R)+' | cut');t=np.zeros_like(m);cv2.fillPoly(t,[(r_*.4+10).astype(np.int32) for r_ in R],255,cv2.LINE_AA);m=np.maximum(m,t)
    img=(img*(1-m[...,None]/255.)+m[...,None]).astype(np.uint8);cv2.polylines(img,[(f(P)*.4+10).astype(np.int32)],True,(230,200,90),2,cv2.LINE_AA);up=cv2.warpAffine(img,cv2.getRotationMatrix2D((210,210),-ang,.8),(420,420),borderValue=(60,60,60));tiles.append(np.vstack([cv2.resize(a,(420,420)),up]));cv2.imwrite(f'{W}/{i+1}.png',cv2.resize(up,(800,800),interpolation=cv2.INTER_CUBIC));print(n,word,'breadth to height %.2f'%(w/h))
open(D+'east-shields.draw','w').write('\n'.join(L)+'\n');cv2.imwrite(W+'/check.png',np.hstack(tiles))
