"""The white bands of the great mirrored hall's south wall, drawn after photos laid flat over each other. <id>-notes.txt says which letter runs where; our pen is laid along the lines (draw.py) and takes its place and breadth
from the ink, 16 thousandths of the field's height at most. Small marks are set by name at x,y,size: sh shadda, dm damma, hz hamza, drop, v; `edge | x,y`: a mark whose kind is not sure, followed round its edge.
  python3 south-draw.py <work dir with <id>.npy (never committed)> <id>...      from the repo's root, -> <id>.draw"""
import sys,subprocess,cv2,numpy as np
sys.path.insert(0,'src/lib/script/bake');import draw
WIDE={'hadid22':1.06}         # its photos are paler and swallow the thin edge
D='src/scenes/alaeddin-hossein-shrine/letters/';W=sys.argv[1]
MARK={'sh':('shadda',[[(-40,-20,10),(-38,6,17),(-22,17,17),(-4,8,14),(-2,-14,10)],[(-2,8,14),(14,18,17),(32,8,17),(40,-24,11)]]),
'dm':('damma',[[(-2,2,12),(-17,-6,16),(-8,-25,17),(12,-20,19),(18,2,18),(4,24,14),(-24,42,6)]]),
'hz':('hamza',[[(22,-24,12),(-2,-30,17),(-20,-12,18),(-4,6,20),(26,2,14)],[(8,6,17),(-10,20,16),(-34,36,7)]]),
'drop':('drop',[[(4,-26,6),(6,-10,17),(3,6,23),(-6,24,7)]]),
'v':('v',[[(-32,-24,24),(-18,-14,25),(-4,10,18),(0,44,5)],[(32,-26,23),(18,-14,25),(4,10,18),(0,44,5)]])}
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
            # pen lifted: free ends run thin
            if not draw.small(s['name']):
                for p in s['parts']:
                    pass
    draw.write(S,D+id+'.draw',f'# {id}: white band of the great mirrored hall\'s south wall, Shiraz; drawn after photos laid flat over each other ({id}-notes.txt, south-draw.py). Units: thousandths of the navy field\'s height')
    V=draw.raster(S,0,I.shape[1]);np.save(f'{W}/{id}-ours.npy',V);draw.check(S,I,300,6560,f'{W}/{id}-check.png')
for id in sys.argv[2:]:run(id)
