# Where does a traced plan lie on the satellite image? Slides, turns and scales the plan of the Burnt Building over it; the best places are printed.
# python3 fit-plan.py <folder with sat18.png>  (result of 23 Dec 2026: 0.5 m, turn 0, scale 0.94-1: the plan lies right)
import json, os, sys, numpy as np
from PIL import Image,ImageDraw,ImageFilter
Image.MAX_IMAGE_PIXELS=None
R = sys.argv[1]   # folder with sat18.png (the z18 mosaic, not in the repo)
s=open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "../plan/burnt-building.js")).read(); P=json.loads(s[s.index('{"id"'):s.rindex('}')+1])
print(P.keys(),P['box'],[[min(p[0] for p in d),max(p[0] for p in d),min(p[1] for p in d),max(p[1] for p in d)] for d in P['dig']])
im=Image.open(R+"/"+'sat18.png').convert('RGB'); K=4; X0,Z0,X1,Z1=535,28,610,100
c=im.crop((int(X0/.514+2181.55),int(Z0/.514+1806.2),int(X1/.514+2181.55),int(Z1/.514+1806.2))).resize((int((X1-X0)*K),int((Z1-Z0)*K)),Image.BICUBIC)
a=np.asarray(c).astype(float); L=a.mean(2); 
# mask the wooden walkway (red)
red=(a[...,0]-a[...,2])>45
bl=np.asarray(Image.fromarray(L.astype('uint8')).filter(ImageFilter.GaussianBlur(9*K/4))).astype(float); H=L-bl; H[red]=0
def ras(dx,dz,t,k,what):
    cx,cz=574.5,69; m=Image.new('L',(c.width,c.height),0); d=ImageDraw.Draw(m); co,si=np.cos(t),np.sin(t)
    f=lambda p:(((p[0]-cx)*co*k-(p[1]-cz)*si*k+cx+dx-X0)*K,((p[0]-cx)*si*k+(p[1]-cz)*co*k+cz+dz-Z0)*K)
    if what=='dig':
        for r in P['dig']: d.polygon([f(p) for p in r],fill=255)
    else:
        for w in P['walls']:
            d.polygon([f(p) for p in w[0]],fill=255)
            for h in w[1:]: d.polygon([f(p) for p in h],fill=0)
    return np.asarray(m)/255.
best=[]
pale=np.asarray(Image.fromarray(L.astype('uint8')).filter(ImageFilter.GaussianBlur(3))).astype(float)
for t in np.radians([-6,-3,0,3,6]):
  for k in (0.94,1.0,1.06):
    for dx in np.arange(-14,8,1.0):
      for dz in np.arange(-16,8,1.0):
        w=ras(dx,dz,t,k,'w'); g=ras(dx,dz,t,k,'dig'); n=(g>0)&(w==0)
        if red[g>0].mean()>0.02: continue
        s1=H[w>0].mean()-H[n].mean(); s2=pale[g>0].mean()-pale[(g==0)].mean()
        best.append((s1+0.6*s2,s1,s2,np.degrees(t),k,dx,dz))
best.sort(reverse=True)
for b in best[:12]: print([round(float(v),2) for v in b])
