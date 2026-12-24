"""The white bands of the great mirrored hall's south wall, drawn after photos laid flat over each other. <id>-notes.txt says which letter runs where; our pen is laid along the lines (draw.py) and takes its place and breadth
from the ink, 16 thousandths of the field's height at most. Small marks are set by name at x,y,size: sh shadda, dm damma, hz hamza, drop, v; `edge | x,y`: a mark whose kind is not sure, followed round its edge.
  python3 south-draw.py <work dir with <id>.npy (never committed)> <id>...      from the repo's root, -> <id>.draw"""
import sys,subprocess,cv2,numpy as np
sys.path.insert(0,'src/lib/script/bake');import draw
WIDE={'hadid22':1.06}         # its photos are paler and swallow the thin edge
D='src/scenes/alaeddin-hossein-shrine/letters/';W=sys.argv[1]
MARK={'sh':('shadda',[[(-40,-20,10),(-38,6,17),(-22,17,17),(-4,8,14),(-2,-14,10)],[(-2,8,14),(14,18,17),(32,8,17),(40,-24,11)]]),
'dm':('damma',[[(-6,-8,18),(2,-20,20),(16,-12,21),(15,10,18),(2,28,12),(-24,43,6)]]),
'hz':('hamza',[[(22,-24,12),(-2,-30,17),(-20,-12,18),(-4,6,20),(26,2,14)],[(8,6,17),(-10,20,16),(-34,36,7)]]),
'drop':('drop',[[(4,-26,6),(6,-10,17),(3,6,23),(-6,24,7)]])}
HEART=[(0,-15,1),(13,-30),(30,-34),(42,-22),(34,-4),(15,16),(4,44,1),(-3,44,1),(-11,16),(-33,-3),(-42,-19),(-32,-33),(-14,-30)]
def clean(S):                    # the letters' common outline without the nibs where strokes meet, cut again among the strokes that make it: no torn edge, and every letter keeps its name
    from shapely.ops import unary_union
    from shapely.geometry import Polygon
    B=[(w,s,draw.shape(s)) for w in S for s in w['strokes'] if not draw.small(s['name']) and not draw.ISDOT(s['name'])]
    U=unary_union([g for *_,g in B]).buffer(3.5,8).buffer(-3.5,8);O=U.buffer(-4,8).buffer(4,8);rest=[g for g in getattr(U.difference(O),'geoms',[]) if max(g.bounds[2]-g.bounds[0],g.bounds[3]-g.bounds[1])>16];O=unary_union([O]+[g.buffer(.5) for g in rest])
    O=unary_union([Polygon(g.exterior,[r for r in g.interiors if Polygon(r).area>90]) for g in getattr(O,'geoms',[O])]);R={id(s):O.intersection(g.buffer(7)) for _,s,g in B};rnd=lambda r:[[round(x,1),round(y,1)] for x,y in list(r.coords)[:-1]]
    for w in S:
        t=[]
        for s in w['strokes']:
            if id(s) not in R:t.append(s);continue
            G=sorted((g for g in getattr(R[id(s)],'geoms',[R[id(s)]]) if g.geom_type=='Polygon' and g.area>60),key=lambda g:-g.area)
            for j,g in enumerate(G):g=g.simplify(.4);t.append(dict(name=s['name'] if j==0 else s['name'].split('(')[0].replace('~','')+'~',parts=[rnd(g.exterior)]+[rnd(r) for r in g.interiors],opt={'cut'}))
        w['strokes']=t
        for s in t:s['word']=t
    return S
def run(id):
    ink=np.load(f'{W}/{id}.npy');I=ink[60:1060];o=[];edge=[]
    for l in open(D+id+'-notes.txt',encoding='utf-8'):
        p=[v.strip() for v in l.split('|')]
        if l[0]=='#' or len(p)<2:o.append(l.rstrip());continue
        n,q=p[0],p[1].split()
        if n=='edge':
            x,y=map(float,q[0].split(','));r=int(float(p[2])) if len(p)>2 else 60;x0,y0=int(x)-r,max(0,int(y)-r);C=cv2.GaussianBlur(I[y0:int(y)+r,x0:int(x)+r],(0,0),2);m=(C>max(.45,C.max()*.55)).astype(np.uint8);k,Z,st,_=cv2.connectedComponentsWithStats(m);c=Z[int(y)-y0,int(x)-x0]
            if not c:print(id,'no mark at',x,y);continue
            c,_=cv2.findContours((Z==c).astype(np.uint8),cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE);c=max(c,key=len)[:,0].astype(float)
            from scipy.ndimage import gaussian_filter1d as g
            c=g(c,5,axis=0,mode='wrap')[::7]+[x0,y0];o.append('fill | '+' '.join(f'{a:.1f},{b:.1f}' for a,b in c)+' | cut');continue
        if n=='v':x,y,k=map(float,(q[0].split(',')+['1'])[:3]);o.append('v | '+' '.join(f'{x+a*k:.1f},{y+b*k:.1f}'+(',1' if c else '') for a,b,*c in HEART)+' | cut');continue
        if n in MARK:
            x,y,*k=map(float,q[0].split(','));k=k[0] if k else 1;N,P=MARK[n];o.append(f'{N} | '+' / '.join(' '.join(f'{x+a*k:.1f},{y+b*k:.1f},{w*k**.6:.1f}' for a,b,w in s) for s in P)+' | whole');continue
        t=set(p[2].split()) if len(p)>2 else set()
        if 'own' in t:t=(t-{'own'})|{'fix'}
        o.append(' | '.join([n,p[1]]+([' '.join(sorted(t))] if t else [])))
    open(f'{W}/{id}.raw','w',encoding='utf-8').write('\n'.join(o)+'\n')
    S=draw.read(f'{W}/{id}.raw');R=[[[list(q) for q in p] for p in s['parts']] for w in S for s in w['strokes']];draw.LEVEL=.5;draw.fit(S,I)
    i=0
    for w in S:
        for s in w['strokes']:
            old=R[i];i+=1
            if s['opt']&{'fix','cut','whole'}:s['opt']-={'fix'};continue
            if draw.ISDOT(s['name']):s['parts']=[[[q[0],q[1],25] for q in p] for p in s['parts']];continue
            lo,hi=(12,27) if draw.small(s['name']) else (20,40)
            for p in s['parts']:
                for q in p:
                    if len(q)>2:q[2]=float(np.clip(q[2]*WIDE.get(id,1),lo,hi))
    for w in S:                 # nothing runs over the field's two lines: what the fit laid across them is drawn in, small marks as a whole
        for s in w['strokes']:
            if draw.small(s['name']) or draw.ISDOT(s['name']):
                b=draw.shape({**s,'word':[]}).bounds;d=min(0,996-b[3])+max(0,4-b[1])
                for p in s['parts']:
                    for q in p:q[1]+=d
            else:
                for p in s['parts']:
                    for q in p:h=.5*(q[2] if len(q)>2 else 30);q[1]=float(np.clip(q[1],6,994-h if abs(p[-1][0]-p[0][0])>40 else 994))
    S=clean(S)
    draw.write(S,D+id+'.draw',f'# {id}: white band of the great mirrored hall\'s south wall, Shiraz; drawn after photos laid flat over each other ({id}-notes.txt, south-draw.py). Units: thousandths of the navy field\'s height')
    V=draw.raster(S,0,I.shape[1]);np.save(f'{W}/{id}-ours.npy',V);draw.check(S,I,300,6560,f'{W}/{id}-check.png')
for name in sys.argv[2:]:run(name)
