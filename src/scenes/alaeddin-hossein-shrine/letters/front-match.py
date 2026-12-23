"""How the pictures for the drawn texts were made (working scripts as they were run from the repo root, 23 Dec 2026; they read refs/orig/ and write under .work/). In order:
front-match.py (both photos of the front matched as a whole), flat-even.py (flat, evened out, grids), fajr-fuse.py (two photos of one panel averaged), names-fuse.py (each medallion from both),
trace.py (noted points to strokes along the ink), names-draw.py (the same for the names), names-trace.py and band-trace.py (middle lines without noted points: strokes without names, not for show)."""
import cv2,numpy as np,os
O='places/alaeddin-hossein-shrine/refs/orig/';os.makedirs('.work/pi',exist_ok=True)
a=cv2.imread(O+'c2017-1.jpg');b=cv2.imread(O+'c2018.jpg')
g=lambda i:cv2.createCLAHE(4,(16,16)).apply(cv2.cvtColor(i,cv2.COLOR_BGR2GRAY))
A,B=g(a),g(b)
P0=np.float32([(256,1096),(990,1099),(984,1198),(247,1193),(3210,1109),(3978,1105),(3980,1208),(3219,1212)]);Q0=np.float32([(515,2671),(1721,2793),(1708,2946),(477,2829),(4544,3030),(5239,3064),(5272,3182),(4570,3156)])
H0,_=cv2.findHomography(P0,Q0);print('H0 err',np.abs(cv2.perspectiveTransform(P0[None],H0)[0]-Q0).max())
s=cv2.SIFT_create(60000,contrastThreshold=.01)
ma=np.zeros(A.shape,np.uint8);ma[1080:2450,150:4050]=255;mb=np.zeros(B.shape,np.uint8);mb[2600:4000,300:5500]=255
ka,da=s.detectAndCompute(A,ma);kb,db=s.detectAndCompute(B,mb);print(len(ka),len(kb))
m=cv2.BFMatcher().knnMatch(da,db,k=2);G=[x for x,y in m if x.distance<.8*y.distance]
p=np.float32([ka[x.queryIdx].pt for x in G]);q=np.float32([kb[x.trainIdx].pt for x in G]);H,k=cv2.findHomography(p,q,cv2.RANSAC,14);print(len(G),int(k.sum()),'extent',p[k[:,0]>0].min(0),p[k[:,0]>0].max(0));print(H)
np.save('.work/pi/H.npy',H);print('band corners err',np.round(cv2.perspectiveTransform(P0[None],H)[0]-Q0).tolist())
