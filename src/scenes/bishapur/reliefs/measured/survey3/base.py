# the calm form of the hollow: one curve across, moved with the height (a smooth sheet through the points of the face); the way along it
import numpy as np
P=np.load('pts.npy'); 
from scipy.ndimage import gaussian_filter1d
x,y,z=P.T; m=(y>2.6)&(y<8.9)&(x>-.5)&(x<9.9)&(z<.6)
# median curve per column after taking out a lean
A=np.linspace(-.25,9.55,50)
def curve(m,lean):
    c=[]
    for a in A: k=m&(abs(x-a)<.12); c.append(np.median(z[k]-lean*(y[k]-5)) if k.sum()>8 else np.nan)
    return np.array(c)
lean=0
for it in range(6):
    c=curve(m,lean); g=~np.isnan(c); f=np.interp(x,A[g],c[g]); r=z-f-lean*(y-5); k=m&(abs(r)<.25)&(x>.3)&(x<9); lean+=np.polyfit(y[k]-5,r[k],1)[0]
    m=m&(abs(z-np.interp(x,A[g],c[g])-lean*(y-5))<.35)
c=curve(m,lean); print('lean',lean,'deg',np.degrees(np.arctan(lean))); print(np.c_[A,c][::3].round(2).tolist())
for a in np.arange(2,9.4,.4): k=(abs(y-a)<.1)&(x>3)&(x<7); 
print([ (round(float(v),1),round(float(np.median((z-np.interp(x,A,np.nan_to_num(c))-lean*(y-5))[(abs(y-v)<.1)&(x>1)&(x<8)&(z<.4)])),3)) for v in np.arange(1.7,9.6,.3)])
k=(y>3)&(y<9); 
for lo,hi in ((2.1,3),(4,5),(7,8.5)):
    k=(y>lo)&(y<hi); print(lo,hi,'left wall points x', np.percentile(x[k&(z>.4)&(x<3)],[5,50,90,99]).round(2),'right',np.percentile(x[k&(z>.4)&(x>6)],[1,10,50,95]).round(2),'face x range',np.percentile(x[k&(abs(z-np.interp(x,A,np.nan_to_num(c))-lean*(y-5))<.12)],[.3,99.7]).round(2))
np.savez('curve0.npz',A=A,c=c,lean=lean)
