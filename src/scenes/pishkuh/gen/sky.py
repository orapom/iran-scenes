# Heights from the elevation mosaics in the scene's frame, and the skyline seen from a point (used to solve the viewpoint).
import sys,math,numpy as np
sys.path.insert(0,'../geo')
from PIL import Image
KX=math.cos(math.radians(35.26983))*111320.0;KZ=110574.0
def tp(z,x0,y0,la,lo):
    n=2**z;return ((lo+180)/360*n-x0)*256,((1-np.arcsinh(np.tan(np.radians(la)))/np.pi)/2*n-y0)*256
class D:
    def __init__(s,fn,z,x0,y0):
        a=np.asarray(Image.open('../geo/'+fn).convert('RGB')).astype(float);s.H=a[...,0]*256+a[...,1]+a[...,2]/256-32768;s.t=(z,x0,y0)
    def __call__(s,x,z):
        la=35.26983-z/KZ;lo=59.18516+x/KX;px,py=tp(*s.t,la,lo);H=s.H
        i=np.clip(np.floor(px).astype(int),0,H.shape[1]-2);j=np.clip(np.floor(py).astype(int),0,H.shape[0]-2);fx=np.clip(px-i,0,1);fy=np.clip(py-j,0,1)
        return H[j,i]*(1-fx)*(1-fy)+H[j,i+1]*fx*(1-fy)+H[j+1,i]*(1-fx)*fy+H[j+1,i+1]*fx*fy
import re
def org(lat,lon,z,R):
    n=2**z;return int((lon+180)/360*n)-R,int((1-math.asinh(math.tan(math.radians(lat)))/math.pi)/2*n)-R
D11=D('dem11.png',11,*org(35.32,59.35,11,4));D15=D('dem15.png',15,21768,12946);D13=D('dem13.png',13,5440,3234)
def skyline(cx,cz,cy,b0,b1,db=0.05,r0=3000,r1=58000):
    r=np.geomspace(r0,r1,900);out=[]
    for b in np.arange(b0,b1,db):
        x=cx+np.sin(np.radians(b))*r;z=cz-np.cos(np.radians(b))*r
        h=np.where(r<9000,D13(x,z),D11(x,z))-r*r/(2*6371000/.87)-cy
        e=np.degrees(np.arctan2(h,r));k=e.argmax();out.append((b,e[k],r[k]))
    return np.array(out)
if __name__=='__main__':
    for p in [(0,0),(80,140),(60,60),(100,180),(110,50),(140,60),(200,150)]:print(p,float(D15(np.array(p[0]),np.array(p[1]))))
    S=skyline(0,0,1486,10,120)
    import matplotlib;matplotlib.use('Agg');import matplotlib.pyplot as plt
    f=plt.figure(figsize=(22,6));plt.plot(S[:,0],S[:,1],'k');
    for r0,r1,c in((3000,12000,'r'),(12000,22000,'g'),(22000,35000,'b')):
        s=skyline(0,0,1486,10,120,.05,r0,r1);plt.plot(s[:,0],s[:,1],c,lw=.8)
    plt.xticks(range(10,121,5));plt.grid();plt.savefig('sky.png',dpi=80,bbox_inches='tight')
