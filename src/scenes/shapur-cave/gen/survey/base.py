# the smooth shell through both surveys, laid out by arc length: base.npz P (rows from the mouth inwards, columns from the east foot over the vault to the west foot), statue frame
import os, re, sys, numpy as np
G=os.environ['OLD_GEN']; sys.path.insert(0,G)
src=open(G+'/shell.py').read(); src=src[:src.index('NT, NZ = 305')]
src=src.replace("W = sys.argv[1]; os.makedirs(W, exist_ok=True); D = os.path.dirname(os.path.abspath(__file__))","D='"+G+"'")
src=src.replace("A = []\n","X_=np.load('rock-pts.npy'); X_=X_[(X_[:,1]>.3)&(X_[:,2]>-26)&(X_[:,2]<17)&~((np.abs(X_[:,0]-.5)<5.6)&(np.abs(X_[:,2])<5.6)&(X_[:,1]<1.8))]; X_=X_[(np.hypot(X_[:,0],X_[:,1]-3)>3.8)|(X_[:,1]>6.9)]; S=np.vstack([S,X_])\nA = []\n",1)
exec(src)
from scipy.ndimage import gaussian_filter1d
NT,NZ=700,1400
TH=np.linspace(np.radians(-32),np.radians(212),NT); zr=np.linspace(28.5,-26,NZ); T,Z=np.meshgrid(TH,zr); lo,hi=np.radians(-4),np.radians(184); Tc=np.clip(T,lo,hi)
from scipy.ndimage import zoom, map_coordinates
t1=np.linspace(lo,hi,150); z1=np.linspace(28.5,-26,260); a_,b_=np.meshgrid(t1,z1); print('eval',flush=True); g_=f(np.stack([a_.ravel()*11,b_.ravel()],1)).reshape(a_.shape); print('done',flush=True)
r=map_coordinates(g_,[(28.5-Z)/54.5*259,(Tc-lo)/(hi-lo)*149],order=1,mode='nearest'); r=np.clip(r,2,26); r=gaussian_filter1d(gaussian_filter1d(r,4,axis=0),3,axis=1)
r=np.where(T<lo,r*np.cos(lo)/np.cos(T),np.where(T>hi,r*np.cos(np.pi-hi)/np.cos(np.pi-T),r))
P=np.stack([cx(Z)+r*np.cos(T),cy(Z)+r*np.sin(T),Z],-1)
def even(P,n,ax,k):   # points at even steps of length along an axis (lengths blended with their neighbours, so that rows stay calm)
    P=np.moveaxis(P,ax,0); d=np.linalg.norm(np.diff(P,axis=0),axis=-1); d=gaussian_filter1d(d,k,axis=1); c=np.vstack([np.zeros(d.shape[1]),np.cumsum(d,0)]); c/=c[-1]; q=np.linspace(0,1,n); o=np.stack([np.stack([np.interp(q,c[:,j],P[:,j,a]) for a in range(3)],-1) for j in range(P.shape[1])],1); return np.moveaxis(o,0,ax)
P=even(P,1400,0,12); P=even(P,1000,1,12)
du=np.linalg.norm(np.diff(P,axis=1),axis=-1).sum(1); dv=np.linalg.norm(np.diff(P,axis=0),axis=-1).sum(0); print('across',du.min(),du.max(),'along',dv.min(),dv.max()); np.savez('base.npz',P=P.astype(np.float32),pts=U.shape[0]); np.save('ptsused.npy',P[::20,::20])
