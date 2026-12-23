# flat pictures at 1 px = 1 unit (1000 between the field's edges, 60 above and below), evened out; ink; grids
import cv2,numpy as np,subprocess,sys,os
from scipy.ndimage import percentile_filter,gaussian_filter
sys.path.insert(0,'src/lib/script/bake')
O='places/alaeddin-hossein-shrine/refs/orig/'
def make(d,photo,P,W,H=1000,m=60,size=50):
    os.makedirs('.work/'+d,exist_ok=True); D='.work/'+d+'/'
    a=cv2.imread(O+photo+'.jpg');M=cv2.getPerspectiveTransform(np.float32(P),np.float32([[0,m],[W,m],[W,m+H],[0,m+H]]));o=cv2.warpPerspective(a,M,(W,H+2*m),flags=cv2.INTER_LANCZOS4);cv2.imwrite(D+'flat0.png',o)
    norm(D,o,size)
def norm(D,o,size=50):
    o=o.astype(np.float32);out=np.zeros_like(o);f=cv2.resize(o,None,fx=.15,fy=.15,interpolation=cv2.INTER_AREA)
    for c in range(3):
        hi=gaussian_filter(percentile_filter(f[...,c],92,size=(size,size)),14);lo=gaussian_filter(percentile_filter(f[...,c],15,size=(size,size)),14);z=(o.shape[1],o.shape[0])
        A=cv2.resize(hi,z,interpolation=cv2.INTER_CUBIC);B=cv2.resize(lo,z,interpolation=cv2.INTER_CUBIC);out[...,c]=((o[...,c]-B)/np.maximum(A-B,12)*200+25).clip(0,255)
    cv2.imwrite(D+'flat.png',out.astype(np.uint8))
def grids(d,xs,w=850):
    V='.work/venv/bin/python3';T='src/lib/script/bake/trace.py';D='.work/'+d+'/'
    print(subprocess.run([V,T,'ink',D+'flat.png',D+'ink.npy'],capture_output=True,text=True).stdout)
    for x in xs: subprocess.run([V,T,'grid',D+'flat.png',D+f'g{x}.png','--box',str(x),str(w)])
