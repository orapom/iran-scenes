"""Lays the photos of the inscriptions flat, for reading and measuring only (nothing of them is shipped): originals at full size in refs/orig/, results in refs/flat/, both git-ignored
(NOTES.md, "Best photos of the texts"; addresses in SOURCES.md). Run from the repo's root; needs numpy and opencv-python."""
import cv2,numpy as np,os
O='places/alaeddin-hossein-shrine/refs/orig/';D='places/alaeddin-hossein-shrine/refs/flat/';os.makedirs(D,exist_ok=True)
im={}
def src(n):
    if n not in im: im[n]=cv2.imread(O+n+'.jpg')
    return im[n]
def dist(a,b): return float(np.hypot(a[0]-b[0],a[1]-b[1]))
def quad(name,n,P,w,h,ppm):      # P: tl tr br bl; w,h metres
    W,H=int(w*ppm),int(h*ppm);M=cv2.getPerspectiveTransform(np.float32(P),np.float32([[0,0],[W,0],[W,H],[0,H]]));o=cv2.warpPerspective(src(n),M,(W,H),flags=cv2.INTER_CUBIC);cv2.imwrite(D+name+'.png',o)
    print(name,n,f'photo px/m along {(dist(P[0],P[1])+dist(P[3],P[2]))/2/w:.0f}, up {(dist(P[0],P[3])+dist(P[1],P[2]))/2/h:.0f}; flat {ppm}',o.shape[1],'x',o.shape[0])
def shaft(name,n,T,B,r,h,ppm,lim=78):   # T,B: (xl,yl),(xm y of the middle),(xr,yr) of the upper and lower line
    t=np.radians(np.linspace(-lim,lim,int(2*np.radians(lim)*r*ppm)));v=np.linspace(0,1,int(h*ppm));t,v=np.meshgrid(t,v)
    def ln(L): (xl,yl),ym,(xr,yr)=L; return (xl+xr)/2+(xr-xl)/2*np.sin(t), ym+((yl+yr)/2-ym)*(1-np.cos(t))+(yr-yl)/2*np.sin(t)      # the true ellipse of a leaning shaft
    a,b=ln(T),ln(B);o=cv2.remap(src(n),(a[0]+(b[0]-a[0])*v).astype(np.float32),(a[1]+(b[1]-a[1])*v).astype(np.float32),cv2.INTER_CUBIC);cv2.imwrite(D+name+'.png',o)
    print(name,n,f'photo px/m at the middle {(T[2][0]-T[0][0])/2/r:.0f}, up {(B[1]-T[1])/h:.0f}; flat {ppm}; +-{lim} degrees',o.shape[1],'x',o.shape[0])
quad('front-nur-c2018','c2018',[(1800,2806),(4486,3023),(4515,3148),(1796,2952)],14.25,.68,500)
quad('front-nur-c2017-1','c2017-1',[(1035,1092),(3168,1112),(3168,1222),(1035,1212)],14.25,.68,500)
quad('front-fil-c2018','c2018',[(515,2671),(1721,2793),(1708,2946),(477,2829)],5.35,.70,500)
quad('front-fajr-c2018','c2018',[(4546,3037),(5229,3067),(5267,3179),(4571,3154)],5.35,.70,500)
quad('front-fajr-c2017-1','c2017-1',[(3222,1112),(3945,1100),(3960,1214),(3222,1222)],5.35,.80,500)
shaft('minaret-up-west-c2015-minaret','c2015-minaret',((556,1747),1669,(1087,1747)),((556,1929),1862,(1087,1929)),1.252,.95,600)
shaft('minaret-up-east-c2015-masjed','c2015-masjed',((4147,1135),1061.5,(4475.5,1104)),((4158.7,1244),1167.6,(4489,1203)),1.252,.95,600)
shaft('minaret-up-east-c2017-4','c2017-4',((1344,1078),1033,(1988,1194)),((1321.6,1284),1235,(1970,1373)),1.252,.95,600)
quad('east-insan-c2017-4','c2017-4',[(1964,3205),(6124,3492),(6124,3640),(1964,3362)],18.4,.74,500)

# the lower band of the east minaret on bl18: the view solved from the lozenges over it (unq.py)
def low():
    K,q,c0=3292.60,4.5,1040.44;t=np.radians(np.linspace(-75,62,int(np.radians(137)*1.332*600)));v=np.linspace(0,1,int(.73*600));t,v=np.meshgrid(t,v);X=K*np.sin(t)/(q-np.cos(t));u=(X+600)/1300;y=(400+37*u)*(1-v)+(783+14*u)*v;x=c0+X-90/390*(y-100)*.72
    cv2.imwrite(D+'minaret-low-east-bl18.png',cv2.remap(src('bl18'),(x/6+720).astype(np.float32),(y/6+1470).astype(np.float32),cv2.INTER_CUBIC));print('minaret-low-east-bl18 photo px/m at the middle',round(K/(q-1)/6/1.332),'flat 600')
low()
quad('minaret-low-east-c2017-4','c2017-4',[(599,5405),(1319,5414),(1293,5597),(572,5588)],2.6,.73,500)
k=2.6
for i,(a,b) in enumerate([(195,150),(414,381),(632,618),(975,984),(1199,1225),(1424,1466)]): quad(f'pier-{i+1}-c2017-1','c2017-1',[((a-26)*k,505*k),((a+26)*k,505*k),((b+30)*k,930*k),((b-30)*k,930*k)],.9,7.4,300)
quad('pier-1-c2018','c2018',[(842,2915),(1033,2915),(887,3990),(700,3990)],.9,5.1,400)
quad('pier-2-c2018','c2018',[(1758,2995),(2002,2995),(1968,3998),(1717,3998)],1.05,4.6,400)
quad('roof-greeting-c2015','c2015-minaret',[(2170,2790),(4900,2790),(4900,3090),(2170,3090)],14.7,1.62,300)
quad('halls-insan-c2017-4','c2017-4',[(6104,3485),(7939,2455),(7984,2715),(6104,3660)],11.3,.66,500)
quad('halls-panel-corner-c2017-4','c2017-4',[(6778,3672),(7365,3390),(7400,3660),(6800,3880)],3.0,1.0,400)
quad('zarih-south-bl17','bl17',[(0,1133),(1800,1336),(1800,1423),(0,1259)],2.55,.15,1000)
quad('zarih-north-bl12','bl12',[(186,951),(1070,915),(1070,951),(181,992)],3.5,.15,1000)
