"""The red embroidered line on the green silk over the zarih's vault: the edge of the letters followed by their colour on the photo os1575 (3150 px for the field), calmed, as closed curves -> zarih-cloth.js
   python3 zarih-cloth.py <os1575.jpg> <check picture>     from the repo's root; the photo stays outside the repo.   Words: للشهيد الصديق المظلوم سيدنا ومولانا السيد علاء الدين حسين عليه السلام"""
import sys,cv2,json,numpy as np
from scipy.ndimage import gaussian_filter1d,gaussian_filter
A=cv2.imread(sys.argv[1]).astype(np.float32)
# the field's upper and lower edge as the gold braid shows them (the cloth hangs a little round): laid flat, 3200 x 330
X=np.array([1080,1500,2100,2700,3300,3900,4100.]);Y0=np.array([1262,1250,1243,1240,1238,1238,1240.]);Y1=np.array([1545,1548,1543,1538,1535,1530,1528.]);W,H=3200,300
x=np.linspace(1080,4095,W);y0,y1=np.interp(x,X,Y0),np.interp(x,X,Y1);k=3
u=np.linspace(0,W-1,W*k);v=np.linspace(0,1,H*k)[:,None];mx=np.interp(u,np.arange(W),x)[None].repeat(H*k,0).astype(np.float32);my=(np.interp(u,np.arange(W),y0)[None]*(1-v)+np.interp(u,np.arange(W),y1)[None]*v).astype(np.float32)
q=cv2.remap(A,mx,my,cv2.INTER_CUBIC);b,g,r=q[...,0],q[...,1],q[...,2];I=gaussian_filter((r-1.45*g).clip(-40,None)/np.maximum(60,gaussian_filter(r.clip(0,215),6)*.9+20),1.1*k)      # red, not the flowers' gold
m=(I>.20).astype(np.uint8)
# what a flower's stem and one gilt flower cover of «علاء» and «السيد»: completed along the strokes' run
from scipy.interpolate import splprep,splev
for w,P in [(31,[(258,300),(262,262),(285,230),(325,210),(380,208),(430,218)]),(34,[(258,295),(268,325),(300,350),(345,368),(390,365)]),(40,[(285,410),(330,402),(380,384)]),(30,[(395,536),(425,550),(462,546),(492,526)])]:
    P=np.array(P,float)*1.25+[3700,0];tk,_=splprep(P.T,s=0,k=min(3,len(P)-1));e=np.array(splev(np.linspace(0,1,60),tk)).T;cv2.polylines(m,[np.round(e).astype(np.int32)],False,1,w)
# two joins hidden behind gilt flowers: the tail of the waw of «المظلوم», the shin's last tooth to the heh of «الشهيد»
for w,P in [(30,[(212,284),(150,311),(95,315)]),(26,[(1158,266),(1140,276),(1122,282)])]:cv2.polylines(m,[np.round((np.array(P,float)*2.503+[6912,0])*H*k/1000).astype(np.int32)],False,1,w)
cs,hi=cv2.findContours(m,cv2.RETR_CCOMP,cv2.CHAIN_APPROX_NONE);d='';M=np.zeros(m.shape,np.uint8)
for c in cs:
    if cv2.contourArea(c)<k*k*20:continue
    c=c[:,0].astype(float);c=gaussian_filter1d(c,k*1.3,axis=0,mode='wrap');c=cv2.approxPolyDP(c.astype(np.float32)[:,None],k*.22,True)[:,0]*1000/(H*k);t=np.zeros_like(M);cv2.fillPoly(t,[(c*H*k/1000).astype(np.int32)],1);M^=t
    d+='M'+'L'.join('%d %d'%tuple(np.round(p)) for p in c)+'Z'
cv2.imwrite(sys.argv[2],cv2.resize(np.vstack([q.clip(0,255).astype(np.uint8),cv2.cvtColor(M*255,cv2.COLOR_GRAY2BGR)]),(2000,int(2000*2*H/W)),interpolation=cv2.INTER_AREA))
open('src/scenes/alaeddin-hossein-shrine/letters/zarih-cloth.js','w').write('// Made by zarih-cloth.py: the line on the cloth over the zarih, drawn after the original (os1575): breadth and curves in thousandths of the field\'s height; filled by the even-odd rule.\nexport const CLOTH = '+json.dumps([round(1000*W/H),d])+';\n');print(len(d))
