import cv2,numpy as np,sys
# the ruled lines of a flat picture: y for each rule at several x
def rules(img,x0,x1,y0,y1,pitch,seg=6):
    g=cv2.cvtColor(img,cv2.COLOR_BGR2GRAY).astype(float); g=g-cv2.GaussianBlur(g,(0,0),25)
    out=[]
    xs=np.linspace(x0,x1,seg+1).astype(int); P=[]
    for a,b in zip(xs[:-1],xs[1:]):
        # a rule is dark or bright all along: median over x of the row
        r=np.median(g[:,a:b],axis=1); r2=np.abs(r-cv2.GaussianBlur(r[:,None],(1,0) if 0 else (0,0),12)[:,0]); P.append(cv2.GaussianBlur(r2[:,None],(0,0),2.5)[:,0])
    return xs,P
if __name__=='__main__':
    im=cv2.imread('w/t537.png'); xs,P=rules(im,200,1640,60,3600,103)
    tot=np.mean(P,axis=0)
    from scipy.signal import find_peaks
    p,_=find_peaks(tot,distance=60,prominence=1.5); print(len(p),list(zip(p,np.diff(np.r_[p,0]),tot[p].round(1))))
