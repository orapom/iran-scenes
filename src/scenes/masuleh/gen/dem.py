# Samples SRTM 1 arc-second (public domain) for ../dem.js: two grids round Masuleh, through a public elevation API.
# Run from a scratch folder that has osm/; the packing into dem.js is delta values in base 36.
import json,urllib.request,time,math
LA,LO=37.1551,48.99; kx=111320*math.cos(math.radians(LA)); ky=110980
def grid(x0,y0,n,m,s,out):
  pts=[(LA+(y0+j*s)/ky,LO+(x0+i*s)/kx) for j in range(m) for i in range(n)]; o=[]
  for k in range(0,len(pts),100):
    d=json.dumps({'locations':'|'.join('%.6f,%.6f'%p for p in pts[k:k+100]),'interpolation':'cubic'}).encode()
    for t in range(6):
      try:
        r=json.load(urllib.request.urlopen(urllib.request.Request('https://api.opentopodata.org/v1/srtm30m',data=d,headers={'User-Agent':'scene-dem/1.0','Content-Type':'application/json'}),timeout=60)); break
      except Exception as e: print(e); time.sleep(5)
    o+=[x['elevation'] for x in r['results']]; time.sleep(1.1)
  json.dump({'x0':x0,'y0':y0,'n':n,'m':m,'s':s,'z':o},open(out,'w')); print(out,len(o),min(o),max(o))
grid(-540,-600,37,42,30,'osm/near.json')
grid(-3000,-1400,54,50,160,'osm/wide.json')
