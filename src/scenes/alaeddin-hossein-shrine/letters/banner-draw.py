"""The two lines of verse on the turquoise banner by the way into the Fatimiyya tent, drawn after dh-tent-3 laid flat (1300 x 1260 px for the part one sees; .work/bn.py finds the pale ink): the edge of every piece,
smoothed. The first line's beginning is cut by the photo's edge («...وید»): it is left out. The last heh of the first line, unclear there, is the second line's. Writes banner.js."""
import cv2,json,numpy as np
from scipy.ndimage import gaussian_filter1d
I=np.load('.work/sh/bn.npy');k,L,st,c=cv2.connectedComponentsWithStats((I>.5).astype(np.uint8));P=[]
def edge(i,dx=0,dy=0):
    cs,_=cv2.findContours(cv2.resize((L==i).astype(np.uint8)*255,None,fx=3,fy=3,interpolation=cv2.INTER_CUBIC)//128,cv2.RETR_LIST,cv2.CHAIN_APPROX_NONE)
    for q in cs:
        if len(q)>30:s=gaussian_filter1d(q[:,0].astype(float),6,axis=0,mode='wrap')/3+(dx,dy);P.append(cv2.approxPolyDP(s.astype(np.float32),.35,True)[:,0])
for i in range(1,k):
    x,y=c[i]
    if st[i,4]<=60 or y>745 or (y<560 and (x>1060 and y>460 or x<350 and st[i,0]<345 and x<340)):continue
    edge(i)
    if y>560 and x<415:edge(i,-92,-203)
out='/'.join(' '.join(f'{a:.0f} {b:.0f}' for a,b in q) for q in P);open('src/scenes/alaeddin-hossein-shrine/letters/banner.js','w').write("// made by letters/banner-draw.py: «... قتل با جسمی گران بوده / زنی که ظاهرا خیلی جوان بوده»; x y in a field of 1300 x 1260\nexport const VERSE = '"+out+"';\n")
im=np.zeros((430,1300),np.uint8);cv2.fillPoly(im,[np.int32(q-(0,340)) for q in P],255);cv2.imwrite('.work/sh/bn2.png',im)
