# Fetches a mosaic of map tiles: tiles.py sat|dem lat lon zoom radius out.png
import math,sys,os,urllib.request,io
from PIL import Image
def tile(lat,lon,z):
  n=2**z; x=(lon+180)/360*n; y=(1-math.asinh(math.tan(math.radians(lat)))/math.pi)/2*n; return x,y
def get(r):
  import time
  for k in range(6):
    try: return Image.open(io.BytesIO(urllib.request.urlopen(r,timeout=30).read()))
    except Exception as e:
      if k==5: raise
      time.sleep(1+k)
def fetch(url):
  r=urllib.request.Request(url,headers={'User-Agent':'Mozilla/5.0'}); return get(r)
kind,lat,lon,z,R,out=sys.argv[1],float(sys.argv[2]),float(sys.argv[3]),int(sys.argv[4]),int(sys.argv[5]),sys.argv[6]
cx,cy=tile(lat,lon,z); x0=int(cx)-R; y0=int(cy)-R; N=2*R+1
im=Image.new('RGB',(256*N,256*N))
for j in range(N):
  for i in range(N):
    if kind=='sat': u=f'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y0+j}/{x0+i}'
    else: u=f'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x0+i}/{y0+j}.png'
    im.paste(fetch(u).convert('RGB'),(256*i,256*j))
im.save(out)
print(out, 'origin tile',x0,y0,'z',z,'px of centre',(cx-x0)*256,(cy-y0)*256, 'm/px', 156543.03*math.cos(math.radians(lat))/2**z)
