"""The greeting in red letters on the roof, drawn after photo c2015-minaret at full size: the letters stand out by their red alone, so each joined piece is followed round its edge, the edge
smoothed and thinned to the few points a sign cutter would give it, the seams of the steel closed. Each piece bears the names of its letters (greeting.draw; check-texts.mjs spells them).
Run from the repo's root; needs numpy, opencv, scipy, shapely. x and y in the units of the scene's sheet (sheets.js, GREET: 1600 x 270)."""
import cv2,numpy as np,sys
from scipy.ndimage import gaussian_filter1d
sys.path.insert(0,'src/lib/script/bake')
a=cv2.imread('places/alaeddin-hossein-shrine/refs/orig/c2015-minaret.jpg');k=1/.5766   # photo pixels to one of the sheet's
X0,Y0=2100,2740;c=a[Y0:3270,X0:4960].astype(np.float32)
r=c[...,2]-np.maximum(c[...,1],c[...,0]*1.0);h=cv2.cvtColor(c.astype(np.uint8),cv2.COLOR_BGR2HSV);hue=h[...,0].astype(int);red=((hue<7)|(hue>168))&(h[...,1]>150)&(c[...,2]>70)&(r>55)
F=4;m=cv2.resize(cv2.GaussianBlur(red.astype(np.float32),(0,0),1.0),None,fx=F,fy=F,interpolation=cv2.INTER_CUBIC)>.5
m=cv2.morphologyEx(m.astype(np.uint8),cv2.MORPH_CLOSE,np.ones((1,29),np.uint8));n,L,st,cen=cv2.connectedComponentsWithStats(m)
P=[i for i in range(1,n) if st[i,4]>900*F*F/9*2.2];P.sort(key=lambda i:-cen[i][0])
out=[]
for i in P:
    cs,hr=cv2.findContours((L==i).astype(np.uint8),cv2.RETR_CCOMP,cv2.CHAIN_APPROX_NONE);R=[]
    for q,hh in zip(cs,hr[0]):
        q=q[:,0].astype(float);ar=abs(cv2.contourArea(q.astype(np.float32)))
        if ar<(60 if hh[3]>=0 else 500):continue
        s=gaussian_filter1d(q,7,axis=0,mode='wrap')
        # corners stay corners: where the smoothed line runs away from the edge, the edge is kept
        d=np.hypot(*(s-q).T);w=np.clip((d-3.2)/2.5,0,1);w=gaussian_filter1d(w,3,mode='wrap')[:,None];s=s*(1-w)+gaussian_filter1d(q,2.2,axis=0,mode='wrap')*w
        s=cv2.approxPolyDP(s.astype(np.float32),.9,True)[:,0]/F/k+[52-40-(2175-X0)/k,1094-940-(3036-Y0)/k];R.append((hh[3]>=0,s))
    out.append((st[i],cen[i]/F/k,R))
# the words, each with its pieces from right to left: the letters a piece bears, its number in the order found
W=[('السلام',[('ا',0),('لسلا',2),('shadda',1),('م',3)]),('عليك',[('عليك',7),('ك~(bar)',5),('dot',4),('dot',6)]),('يا',[('يا',10),('dot',8),('dot',9)]),('سيد',[('سيد',11),('shadda',14),('dot',12),('dot',13)]),
('علاء',[('علا',15),('ء',16)]),('الدين',[('ا',17),('لد',18),('shadda',19),('ين',21),('dots',20),('dot',22)]),('حسين',[('حسين',23),('dots',24),('dot',25)]),('ابن',[('ا',26),('بن',28),('dot',27),('dot',29)]),
('موسى',[('مو',30),('سى',31)]),('الكاظم',[('ا',32),('لكا',33),('ظم',35),('dot',34)])]
def pieces():
    from shapely.geometry import LineString,Polygon
    R={}
    for j,(s,ce,r) in enumerate(out):
        if j in(1,14,19):      # the shadda is a few pixels of red: its three teeth are drawn, as broad as there
            x,y=r[0][1].mean(0);g=LineString([(x-11,y-7),(x-10,y+3),(x-4,y+5),(x,y),(x,y-5)]).buffer(2.4).union(LineString([(x,y),(x+5,y+4),(x+10,y+1),(x+12,y-9)]).buffer(2.4));r=[(False,np.array(g.exterior.coords)[:-1])]
        R[j]=[q for h,q in sorted(r,key=lambda v:v[0])]
    # the kaf's bar reaches down to its stem: there it is only two pixels broad on the photo
    b=R[5][0];t=b[b[:,1].argmax()];s=R[7][0];s=s[(s[:,0]>t[0]-40)&(s[:,0]<t[0]+6)];q=s[s[:,1].argmin()];u=Polygon(b).union(LineString([t+(2,-3),q+(0,6)]).buffer(1.9)).buffer(.3);u=max(getattr(u,'geoms',[u]),key=lambda v:v.area);R[5]=[np.array(u.exterior.coords)[:-1]]
    return R
if __name__=='__main__':
    import json
    R=pieces();D='src/scenes/alaeddin-hossein-shrine/letters/';f=open(D+'greeting.draw','w',encoding='utf-8');f.write("# the greeting on the roof, after c2015-minaret (greeting-draw.py): the edge of every joined piece, x,y in the sheet's units (1600 x 270); after a / the hole in it\n");F=[];g=[]
    for w,L in W:
        f.write(f'= said {w}\n')
        for n,j in L:
            f.write(f"{n} | "+' / '.join(' '.join(f'{x:.1f},{y:.1f}' for x,y in q) for q in R[j])+' | area\n');F.append('/'.join(' '.join(f'{x:.1f} {270-y:.1f}' for x,y in q) for q in R[j]));g+=[len(F)-1,0,0]
    open(D+'greeting.js','w').write('// made by letters/greeting-draw.py: the greeting in red letters on the roof, drawn after the original; do not edit\nexport const FORMS = '+json.dumps(F).replace('", "','",\n"')+';\nexport const LINES = '+json.dumps(dict(greeting=dict(w=1600,h=270,k=[1e6,1e6],g=g)),separators=(',',':'))+';\n')
    im=np.zeros((540*2,3200,3),np.uint8)
    for r in R.values():
        for i,q in enumerate(r):cv2.fillPoly(im,[np.round(q*4*[.5,.5]*1).astype(np.int32)],(0,0,0) if i else (255,255,255),cv2.LINE_AA)
    im=im[:540];cv2.imwrite('.work/blind2/g1.png',im[:,1550:3200]);cv2.imwrite('.work/blind2/g2.png',im[:,0:1700]);cv2.imwrite('.work/pi/greet.png',np.vstack([im[:,1600:],im[:,:1600]]))
