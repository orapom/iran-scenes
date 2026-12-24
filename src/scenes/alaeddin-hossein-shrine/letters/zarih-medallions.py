"""The names of God in the enamels of the zarih's gilt flowers: the edge of the white letters followed on the sharp photo os1574 (each oval about 150 x 230 px) and os1575, calmed, as closed curves. -> zarih-ovals.js
   python3 zarih-medallions.py <os1574.jpg> <check picture> <os1575.jpg>       from the repo's root; the photo stays outside the repo."""
import sys,cv2,json,numpy as np
from scipy.ndimage import gaussian_filter1d,gaussian_filter
A1=cv2.imread(sys.argv[1]).astype(np.float32);A2=cv2.imread(sys.argv[3]).astype(np.float32)
# name, middle x,y, half axes, tilt (degrees), parts of the oval (u,v in -1..1: x0,y0,x1,y1) that a leaf or a glare covers: left out
# (boxes left out: glare and leaves), {strokes completed by eye where the glare hides them: breadth, points in 400 x 560}
S=[('hazim',707,720,86,113,5,[(.42,.25,1,.8),(.3,-.95,1,-.3),(.05,-1,.35,-.86),(.45,-.3,1,-.1)]),('azim',1752,662,86,113,3,[(-.02,-.8,.24,-.55),(.3,-.42,.8,-.2),(.24,-.55,.35,-.4)]),('daim',2289,640,82,114,3,[(-.36,-.86,-.22,-.72)]),('six',2796,622,83,114,3,[(.1,-.86,.3,-.66)]),('kabir',3328,588,83,113,3,[(-.8,-1,-.12,-.42)])]
ADD={'daim':[(20,[(104,54),(112,130),(122,220),(131,300)]),(20,[(227,40),(238,130),(247,220),(252,280)])],'ali':[(21,[(112,52),(124,130),(140,230),(150,320)])],'hazim':[(22,[(268,430),(282,452),(302,458),(322,448),(332,420),(330,392),(318,368)]),(9,[(292,205),(312,235),(325,280),(330,325)])],'azim':[(16,[(258,62),(236,82),(206,104),(188,132),(184,160),(192,190),(212,222),(236,240)]),(9,[(232,215),(280,198),(330,188)])],'kabir':[(20,[(134,48),(140,110),(146,190)])]}
S+=[('ali',4202,1655,59,82,2,[(-.85,-1,-.36,-.2)]),('radi',4559,1652,59,82,2,[(-.8,-1,-.4,-.4),(.7,-.4,1,.8)])]
B={'ali','radi'}      # these off os1575
out={};show=[]
for n,cx,cy,a,b,t,cut in S:
    A=A2 if n in B else A1;k=8 if n in B else 6;H=int(2*b*k*1.0);W=int(2*a*k);M=cv2.getRotationMatrix2D((cx,cy),t,1)
    q=cv2.getRectSubPix(cv2.warpAffine(A,M,(A.shape[1],A.shape[0]),flags=cv2.INTER_CUBIC),(2*a+1,2*b+1),(cx,cy));q=cv2.resize(q,(W,H),interpolation=cv2.INTER_CUBIC)
    I=np.minimum(q[...,2],q[...,1]*1.02);bg=cv2.GaussianBlur(cv2.erode(cv2.GaussianBlur(I,(0,0),k*1.2),np.ones((k*20,k*20))),(0,0),k*9);I=I-bg;hi=np.percentile(I,97);I=gaussian_filter(I/hi,k*.55)
    y,x=np.mgrid[0:H,0:W];u=(x-W/2)/(W/2);v=(y-H/2)/(H/2);I[(u*u+v*v)>.86]=0
    for x0,y0,x1,y1 in cut:I[(u>x0)&(u<x1)&(v>y0)&(v<y1)]=0
    m=(I>.56).astype(np.uint8)
    for w,p in ADD.get(n,[]):
        from scipy.interpolate import splprep,splev
        p=np.array(p,float)*[W/400,H/560];tk,_=splprep(p.T,s=0,k=min(3,len(p)-1));e=np.array(splev(np.linspace(0,1,60),tk)).T;cv2.polylines(m,[np.round(e).astype(np.int32)],False,1,int(w*W/400),cv2.LINE_8)
    cs,_=cv2.findContours(m,cv2.RETR_CCOMP,cv2.CHAIN_APPROX_NONE);d=''
    for c in cs:
        if cv2.contourArea(c)<k*k*14:continue
        c=c[:,0].astype(float);c=gaussian_filter1d(c,k*.9,axis=0,mode='wrap');c=cv2.approxPolyDP(c.astype(np.float32)[:,None],k*.16,True)[:,0]*1000/H
        d+='M'+'L'.join('%d %d'%tuple(np.round(p)) for p in c)+'Z'
    out[n]=[round(1000*W/H),d];g=np.zeros((H,W),np.uint8)
    for s in d.split('Z')[:-1]:
        P=np.array([[float(z) for z in p.split()] for p in s[1:].split('L')])*H/1000;t_=np.zeros_like(g);cv2.fillPoly(t_,[P.astype(np.int32)],1);g^=t_
    show.append(np.vstack([cv2.resize(q,(400,560)),cv2.cvtColor(cv2.resize(g*255,(400,560)),cv2.COLOR_GRAY2BGR)]))
cv2.imwrite(sys.argv[2],np.hstack(show).clip(0,255).astype(np.uint8))
open('src/scenes/alaeddin-hossein-shrine/letters/zarih-ovals.js','w').write('// Made by zarih-medallions.py: the names in the zarih\'s enamels, drawn after the original (os1574): [breadth, curves] in thousandths of the oval\'s height; filled by the even-odd rule.\nexport const OVALS = '+json.dumps(out)+';\n')
print({k:len(v[1]) for k,v in out.items()})
