import sys,os,numpy as np,json
L='../../../src/scenes/alaeddin-hossein-shrine/letters/';sys.path.insert(0,L);os.environ.setdefault('TEETH','4.5')
import importlib;W=importlib.import_module('west-band-shapes')
from shapely.ops import unary_union
from shapely.geometry import box,Polygon
import cv2
T={}
for l in open('../../script-fonts/quran-simple.txt',encoding='utf-8'):
    p=l.strip().split('|')
    if len(p)==3:T[p[0]+':'+p[1]]=p[2].split()
bas=T['1:1'];H={'114':"# West wing, south face, outer bay: the panel over the upper windows, the basmala and sura 114.\n# Read off 52451501054 (Sept 2022) and os2282, laid flat over each other and their blur taken back",'109':"# West wing, south face, outer bay: the panel over the lower windows, the basmala and sura 109.\n# Read off 52451501054 (Oct 2022), os0133 (left half), os0127 (upper right) and os2282, laid flat over each other and their blur taken back"}
def redraw(i,U):
    from shapely.geometry import LineString
    sys.path.insert(0,'../../../src/lib/script/bake');import draw
    if not os.path.exists(i+'-redraw.txt'):return U
    A=[]
    for l in open(i+'-redraw.txt'):
        l=l.split('#')[0].split()
        if not l:continue
        p=[tuple(map(float,v.split(','))) for v in l[1:] if ',' in v]
        if l[0]=='cut':U=U.difference(box(*p[0],*p[1]))
        elif l[0]=='line':A.append(LineString(draw.curve(np.array(p),6.) if len(p)>2 else p).buffer(float(l[-1])/2))
        elif l[0]=='dot':A.append(draw.dot(*p[0],17.))
    U=unary_union([U]+A).buffer(2).buffer(-4).buffer(2)
    for l in open(i+'-redraw.txt'):
        l=l.split('#')[0].split()
        if l and l[0] in('slit','hole'):p=[tuple(map(float,v.split(','))) for v in l[1:] if ',' in v];U=U.difference((LineString(p) if len(p)>1 else box(*p[0],*p[0]).centroid).buffer(float(l[-1])/(2 if len(p)>1 else 1)))
    return U
for i in('114','109'):
    U=redraw(i,unary_union([g.buffer(2.5) for g in W.shapes(i+'.pkl')])).intersection(box(0,4,4000,996));G=[g for g in getattr(U,'geoms',[U]) if g.area>170]
    ring=lambda r:np.array(Polygon(np.array(r.coords)[:-1]).simplify(.8).exterior.coords)[:-1]
    f=lambda q:' '.join(f'{x:.1f},{y:.1f}' for x,y in q)
    o=[H[i]+f'.\n# Unit: a thousandth of the field\'s height, x from its left tip (field 4000 x 1000). The letters are not named one by one: a machine followed the middle of the ink, our pen was laid over it\n# (west-band-trace.py, west-band-shapes.py; mends by hand in south-{i}-mends.txt), and the outlines stand under the last heading. The words above them are the text as published.']
    for w in bas:o.append('= 1:1 …'+w)
    v=1
    while f'{i}:{v}' in T:
        t=T[f'{i}:{v}'];t=t[4:] if v==1 and t[:1]==bas[:1] else t
        o+=[f'= {i}:{v} …{w}' for w in t];v+=1
    o.append('= said the letters, as outlines (right to left)')
    for q in sorted(G,key=lambda q:-q.bounds[2]):o.append('ink | '+' / '.join(f(ring(r)) for r in [q.exterior,*q.interiors])+' | cut')
    open(f'south-{i}.draw','w').write('\n'.join(o)+'\n');print(i,len(G),v-1,'share',round(sum(g.area for g in G)/4e6,3))
    d=np.zeros((1040,4040),np.uint8)
    for g in G:cv2.fillPoly(d,[np.round((np.array(r.coords)+20)*16).astype(np.int32) for r in [g.exterior,*g.interiors]],255,cv2.LINE_AA,4)
    cv2.imwrite(f'{i}-bw.png',255-d)
