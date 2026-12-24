"""The plates of the great hall's south wall that a sharp photo shows (saff8, mujadila11 ...): the pen of plate-draw.py, but the outline takes the ink's own edge wherever pen and ink differ by a few thousandths; an upright's cut head stays the pen's.
New word of command in the notes: none; `own` strokes keep our pen altogether.
  python3 saff8-draw.py <work folder with <id>.npy and <id>-mask.npy (never committed)> <id>...      from the repo's root, -> <id>.draw"""
import sys,importlib.util,cv2,numpy as np
from scipy.ndimage import gaussian_filter1d
from shapely.ops import unary_union
from shapely.geometry import Polygon,Point,LineString,box
from shapely import affinity
D='src/scenes/alaeddin-hossein-shrine/letters/'
sp=importlib.util.spec_from_file_location('plate',D+'plate-draw.py');P=importlib.util.module_from_spec(sp);sp.loader.exec_module(P);draw=P.draw
LEVEL=.62
def outline(J):                  # the ink's edge at half height, calmed
    m=(cv2.resize(cv2.GaussianBlur(J,(0,0),2),None,fx=2,fy=2,interpolation=cv2.INTER_CUBIC)>LEVEL).astype(np.uint8);C,H=cv2.findContours(m,cv2.RETR_CCOMP,cv2.CHAIN_APPROX_NONE);R=[Polygon(gaussian_filter1d(c[:,0].astype(float),14 if len(c)>400 else 9,axis=0,mode='wrap')[::6]/2).buffer(0) if len(c)>60 else None for c in C];o=[]
    for i,(g,h) in enumerate(zip(R,H[0])):
        if g is None or h[3]>=0:continue
        for j,q in enumerate(R):
            if q is not None and H[0][j][3]==i:g=g.difference(q)
        o.append(g)
    return unary_union(o)
def clean(S,k,ink=None):
    fa=k<1;B=[(w,s,draw.shape(s)) for w in S for s in w['strokes'] if not draw.small(s['name']) and not draw.ISDOT(s['name'])]
    K=ink if ink is not None else outline(INK);own=unary_union([g for _,s,g in B if s.get('own')]);U=unary_union([g for *_,g in B])
    if fa:O=K.intersection(unary_union([g for _,s,g in B if not s.get('own')]).buffer(18)).difference(own.buffer(9)).union(own)      # where the picture runs together, `own`: our pen, clear of its neighbours
    else:
        def zone(P):                  # an upright: its head and its straight shaft are the pen's
            x,y=P[0][:2];Q=draw.curve(P,4.0);e=y+95
            for q in Q:
                if abs(q[0]-x)>30:break
                e=max(e,q[1]-70)
            L=[q[:2] for q in Q if q[1]<=e];return unary_union([box(x-34,y-30,x+44,y+100),LineString(L).buffer(23,cap_style=2)]) if len(L)>2 else box(x-34,y-30,x+44,y+95)
        heads=unary_union([zone(s['parts'][0]) for _,s,g in B if 'head' in s['opt']])
        O=unary_union([U.intersection(K.buffer(1)),K.intersection(U.buffer(8))]);O=O.difference(heads).union(U.intersection(heads)).union(own);O=O.buffer(3,8).buffer(-6,8).buffer(3,8)
    O=O.difference(unary_union([draw.shape(s).buffer(4) for w in S for s in w['strokes'] if draw.ISDOT(s['name'])]+[LineString([(a,b),(c,d)]).buffer(3.5) for a,b,c,d in P.PART]))
    O=unary_union([Polygon(g.exterior,[r for r in g.interiors if Polygon(r).area>110*k*k]) for g in getattr(O,'geoms',[O]) if g.area>250*k*k])
    if P.EYE:O=O.difference(unary_union([affinity.rotate(affinity.scale(Point(x,y).buffer(1,16),a,b),r) for x,y,a,b,r in P.EYE]))
    rnd=lambda r:[[round(x,1),round(y,1)] for x,y in list(r.coords)[:-1]]
    for w in S:
        t=[]
        for s in w['strokes']:
            if draw.small(s['name']) or draw.ISDOT(s['name']):t.append(s);continue
            G=sorted((g for q in [O.intersection(draw.shape(s).buffer(18 if fa else 9))] for g in getattr(q,'geoms',[q]) if g.geom_type=='Polygon' and g.area>200*k*k),key=lambda g:-g.area)
            for j,g in enumerate(G):g=g.simplify(.4*k);t.append(dict(name=s['name'] if j==0 else s['name'].split('(')[0].replace('~','')+'~',parts=[rnd(g.exterior)]+[rnd(r) for r in g.interiors],opt={'cut'}))
        w['strokes']=t
        for s in t:s['word']=t
    return S
P.clean=clean;P.outline=outline
_fit=draw.fit
def fit(S,I):
    global INK
    INK=np.clip(I,0,1.2).astype(np.float32).copy();Y=np.load(f'{P.W}/{NAME.replace("-fa","")}-mask.npy')[:,60:];INK[Y!=1]=0
    for w in S:
        for s in w['strokes']:s['own']=bool(s['opt']&{'fix'}) and not draw.small(s['name']) and 'cut' not in s['opt']
    return _fit(S,I)
draw.fit=fit
if __name__=='__main__':
    for NAME in sys.argv[2:]:P.run(NAME)
