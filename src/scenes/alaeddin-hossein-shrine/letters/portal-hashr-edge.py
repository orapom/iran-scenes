# the ink's own edge: a level line of the map, tile joints closed along the stroke, calmed
import cv2,numpy as np,pickle
from shapely.geometry import Polygon,box
from shapely.ops import unary_union
from scipy.ndimage import gaussian_filter1d
d=np.load('d0.npy')[60:1140,60:5580];M=np.zeros(d.shape,np.float32);M[40+12:40+983,40+58:40+5332]=1
g=cv2.GaussianBlur(d,(0,0),3.4)
# joints: thin dark cuts across a stroke; closing with a short line along the stroke's own direction, only where both sides are ink
b=g.copy()
for a in np.arange(0,180,15):
    L=31;k=np.zeros((L,L),np.uint8);c=L//2;t=np.deg2rad(a);cv2.line(k,(round(c-c*np.cos(t)),round(c-c*np.sin(t))),(round(c+c*np.cos(t)),round(c+c*np.sin(t))),1,1)
    cl=cv2.morphologyEx(g,cv2.MORPH_CLOSE,k)
    # is it a stroke here? wide run along the direction is ink, across it is ground
    k2=np.zeros((91,91),np.float32);cv2.line(k2,(round(45-45*np.cos(t)),round(45-45*np.sin(t))),(round(45+45*np.cos(t)),round(45+45*np.sin(t))),1,1);k2/=k2.sum()
    run=cv2.filter2D((g>.5).astype(np.float32),-1,k2);b=np.where(run>.80,np.maximum(b,cl),b)
I=b*M;TH=.53
Z=cv2.resize(I,None,fx=2,fy=2,interpolation=cv2.INTER_CUBIC);co,h=cv2.findContours((Z>TH).astype(np.uint8),cv2.RETR_CCOMP,cv2.CHAIN_APPROX_NONE)
def sm(q,s=8.):
    p=q[:,0].astype(float)
    # the half pixel steps go, the corners stay: less where the line turns
    a=gaussian_filter1d(p,s,axis=0,mode='wrap');f=gaussian_filter1d(p,2.2,axis=0,mode='wrap');v=np.roll(a,-9,0)-a;w=a-np.roll(a,9,0);t=abs(np.arctan2(v[:,0]*w[:,1]-v[:,1]*w[:,0],(v*w).sum(1)));k=np.clip((t-.5)/.7,0,1)[:,None];k=gaussian_filter1d(k,4,axis=0,mode='wrap')
    return (a*(1-k)+f*k)/2-40+.25
P=[]
for i,q in enumerate(co):
    if h[0][i][3]>=0 or len(q)<40:continue
    H=[];j=h[0][i][2]
    while j>=0:
        if len(co[j])>30 and cv2.contourArea(co[j])/4>45:H.append(sm(co[j],3.))
        j=h[0][j][0]
    p=Polygon(sm(q)).buffer(0)
    for r in H:p=p.difference(Polygon(r).buffer(0))
    if p.area>330:P.append(p)
U=unary_union(P).buffer(-1.8,8).buffer(1.8,8);
from shapely.geometry import box as B_
lim=[(0,986),(400,988),(1500,981),(2700,979),(3900,982),(5000,978),(5440,978)];U=U.intersection(Polygon([(0,0),(5440,0)]+lim[::-1])).buffer(-1.8,8).buffer(1.8,8)   # the feet end where the cream border begins
U=unary_union([q for q in U.geoms if q.area>330]);pickle.dump(U,open('edge.pkl','wb'));print(len(P),'share',U.area/5.44e6)
