"""The upper plates of the great mirrored hall's south wall (24:55, 39:9, 47:33 and the Persian line under each), drawn after film frames and photos laid flat over each other. <id>-notes.txt says which letter runs where; our pen is
laid along the lines (draw.py) and takes its place and breadth from the ink, 16 thousandths of the field's height at most; `own`: as noted. Small marks are followed round their edge: `edge:kind | x,y | how far round, level`; `eye | x,y,a,b,turn`: the eye of a closed head; `joint | x,y x,y`: a joint between tiles, which is no ink; `pen | x0,x1` (small line): there our own pen as noted and not the ink's edge; `part | x,y x,y` (small line): letters kept apart along this line.
  python3 plate-draw.py <work folder with <id>.npy (never committed)> <id>...      from the repo's root, -> <id>.draw   (<id>-fa: the small nastaliq line, a finer pen)"""
import sys,cv2,numpy as np
sys.path.insert(0,'src/lib/script/bake');import draw
from scipy.ndimage import gaussian_filter1d
D='src/scenes/alaeddin-hossein-shrine/letters/';W=sys.argv[1]
BIG,SML=(36,18),(20,16);PEN=BIG
draw.base_of=lambda s:(PEN[1] if draw.small(s['name']) else PEN[0])
LIM={36:((13,30),(21,44)),20:((8,24),(8,34))};DOT={36:23,20:19};EYE=[];JOINT=[];PENS=[];PART=[]
sys.path.insert(0,D)
def clean(S,k,ink=None):                  # the letters' common outline without the nibs where strokes meet, cut again among the strokes that make it (south-draw.py)
    from shapely.ops import unary_union
    from shapely.geometry import Polygon,Point,LineString,box
    from shapely import affinity
    B=[(w,s,draw.shape(s)) for w in S for s in w['strokes'] if not draw.small(s['name']) and not draw.ISDOT(s['name'])]
    U=unary_union([g for *_,g in B]).buffer(3.5*k,8).buffer(-3.5*k,8);O=U.buffer(-4*k,8).buffer(4*k,8);rest=[g for g in getattr(U.difference(O),'geoms',[]) if max(g.bounds[2]-g.bounds[0],g.bounds[3]-g.bounds[1])>16*k];O=unary_union([O]+[g.buffer(.5) for g in rest])
    if ink is not None:
        own=[g for _,s,g in B if 'pen' in s['opt']];O=unary_union([ink.difference(unary_union([box(a,680,b,1000) for a,b in PENS]))]+own) if PENS else ink
        O=O.difference(unary_union([draw.shape(s).buffer(4) for w in S for s in w['strokes'] if draw.ISDOT(s['name'])]+[LineString([(a,b),(c,d)]).buffer(3.5) for a,b,c,d in PART]))      # a dot stands clear of the letters; `part`: a gap the picture shows
    O=unary_union([Polygon(g.exterior,[r for r in g.interiors if Polygon(r).area>90*k*k]) for g in getattr(O,'geoms',[O])]);O=O.difference(unary_union([affinity.rotate(affinity.scale(Point(x,y).buffer(1,16),a,b),r) for x,y,a,b,r in EYE])) if EYE else O;R={id(s):O.intersection(g.buffer(7*k if ink is None else 11)) for _,s,g in B};rnd=lambda r:[[round(x,1),round(y,1)] for x,y in list(r.coords)[:-1]]
    for w in S:
        t=[]
        for s in w['strokes']:
            if id(s) not in R:t.append(s);continue
            G=sorted((g for g in getattr(R[id(s)],'geoms',[R[id(s)]]) if g.geom_type=='Polygon' and g.area>60*k*k),key=lambda g:-g.area)
            for j,g in enumerate(G):g=g.simplify(.4*k);t.append(dict(name=s['name'] if j==0 else s['name'].split('(')[0].replace('~','')+'~',parts=[rnd(g.exterior)]+[rnd(r) for r in g.interiors],opt={'cut'}))
        w['strokes']=t
        for s in t:s['word']=t
    return S
def outline(J):                  # the small line: the ink's own edge at half height, calmed
    from shapely.geometry import Polygon
    from shapely.ops import unary_union
    G=lambda m:cv2.GaussianBlur(m,(0,0),6.5);B=np.clip(J,0,1.1)+.03;X=B.copy()
    for _ in range(12):X=X*G(B/np.maximum(G(X),1e-3))      # the film's blur taken out: letters that only seem to touch part again
    J=np.clip(X-.03,0,1.3).astype(np.float32)
    for x0,y0,x1,y1 in JOINT:     # the tiles' pale joints are no ink: across a joint stands what stands on both sides of it
        if abs(x1-x0)>abs(y1-y0):
            x=np.arange(int(x0),min(int(x1),J.shape[1]));c=y0+(y1-y0)*(x-x0)/(x1-x0);r=lambda d:J[np.clip(np.round(c+d).astype(int),0,999),x];m=np.maximum(np.minimum(r(-15),r(15)),np.minimum(r(-13),r(17)));m=np.maximum(m,np.minimum(r(-17),r(13)))
            for d in range(-11,12):q=np.clip(np.round(c+d).astype(int),0,999);J[q,x]=np.minimum(J[q,x],np.maximum(m,np.where(np.maximum(r(-15),r(15))>.75,J[q,x]-.2,0)))
        else:
            for y in range(680,1000):
                c=int(round(x0+(x1-x0)*(y-y0)/(y1-y0)));m=min(J[y,c-16],J[y,c+16]);J[y,c-11:c+12]=np.minimum(J[y,c-11:c+12],max(m,0) if max(J[y,c-16],J[y,c+16])<.6 else J[y,c-11:c+12])
    m=(cv2.resize(cv2.GaussianBlur(J,(0,0),1.5),None,fx=2,fy=2,interpolation=cv2.INTER_CUBIC)>.55).astype(np.uint8);C,H=cv2.findContours(m,cv2.RETR_CCOMP,cv2.CHAIN_APPROX_NONE);R=[Polygon(gaussian_filter1d(c[:,0].astype(float),5,axis=0,mode='wrap')[::5]/2).buffer(0) if len(c)>30 else None for c in C];o=[]
    for i,(g,h) in enumerate(zip(R,H[0])):
        if g is None or h[3]>=0:continue
        for j,q in enumerate(R):
            if q is not None and H[0][j][3]==i:g=g.difference(q)
        o.append(g)
    return unary_union(o)
def run(id):
    global PEN
    EYE.clear();JOINT.clear();PENS.clear();PART.clear()
    fa=id.endswith('-fa');PEN=SML if fa else BIG;kk=.5 if fa else 1;ink=np.load(f'{W}/{id.replace("-fa","")}.npy');I=ink[60:1060,60:];o=[]
    for l in open(D+id+'-notes.txt',encoding='utf-8'):
        p=[v.strip() for v in l.split('|')]
        if l[0]=='#' or len(p)<2:o.append(l.rstrip());continue
        n,q=p[0],p[1].split()
        if n.startswith('edge'):
            x,y=map(float,q[0].split(','));r,lv=(list(map(float,p[2].split()))+[.47])[:2] if len(p)>2 else (88,.47);r=int(r);x0,y0=max(0,int(x)-r),max(0,int(y)-r);C=cv2.GaussianBlur(I[y0:int(y)+r,x0:int(x)+r],(0,0),2);m=(C>max(lv,C.max()*.5)).astype(np.uint8);_,Z=cv2.connectedComponents(m);yy,xx=np.nonzero(Z)
            if not len(xx):print(id,n,'no mark at',x,y);continue
            j=np.hypot(xx+x0-x,yy+y0-y);c=Z[yy[j.argmin()],xx[j.argmin()]]
            if j.min()>14:print(id,n,'mark',round(j.min()),'away from',x,y)
            M=Z==c;b=[M[0].any() and y0>0,M[-1].any(),M[:,0].any(),M[:,-1].any()]
            if any(b):print(id,n,'runs out of its window',x,y,b)
            c,_=cv2.findContours(M.astype(np.uint8),cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE);c=max(c,key=len)[:,0].astype(float)
            c=gaussian_filter1d(c,3.5 if not fa else 2,axis=0,mode='wrap')[::6]+[x0,y0];o.append(f'{n.partition(":")[2] or "fill"} | '+' '.join(f'{a:.1f},{b:.1f}' for a,b in c)+' | cut');continue
        if n=='eye':EYE.append(list(map(float,q[0].split(','))));continue
        if n=='pen':PENS.append(list(map(float,q[0].split(','))));continue
        if n=='part':PART.append([float(v) for a in q for v in a.split(',')]);continue
        if n=='joint':JOINT.append([float(v) for a in q for v in a.split(',')]);continue
        t=set(p[2].split()) if len(p)>2 else set()
        if 'own' in t:t=(t-{'own'})|{'fix'}|({'pen'} if fa else set())
        o.append(' | '.join([n,p[1]]+([' '.join(sorted(t))] if t else [])))
    open(f'{W}/{id}.raw','w',encoding='utf-8').write('\n'.join(o)+'\n')
    S=draw.read(f'{W}/{id}.raw');draw.LEVEL=.5;draw.fit(S,I)
    for w in S:
        for s in w['strokes']:
            if s['opt']&{'fix','cut','whole'}:s['opt']-={'fix'};continue
            if draw.ISDOT(s['name']):s['parts']=[[[q[0],q[1],DOT[PEN[0]]] for q in p] for p in s['parts']];continue
            lo,hi=LIM[PEN[0]][0 if draw.small(s['name']) else 1]
            for p in s['parts']:
                for q in p:
                    if len(q)>2:q[2]=float(np.clip(q[2],lo,hi))
                    q[1]=float(np.clip(q[1],6,994))
    J=I.copy();Y=np.load(f'{W}/{id.replace("-fa","")}-mask.npy')[:,60:];J[Y!=(2 if fa else 1)]=0
    S=clean(S,kk,outline(J.astype(np.float32)) if fa else None)
    draw.write(S,D+id+'.draw',f'# {id}: upper plate, great mirrored hall\'s south wall, Shiraz; drawn after film frames and photos laid flat over each other ({id}-notes.txt, plate-draw.py). Units: thousandths of the navy field\'s height')
    a,b=(200,6300) if fa else (60,6600);draw.check(S,J,a,b,f'{W}/{id}-check.png')
if __name__=='__main__':
    for name in sys.argv[2:]:run(name)
