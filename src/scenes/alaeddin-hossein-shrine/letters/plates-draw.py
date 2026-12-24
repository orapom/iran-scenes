"""The lower bands of the great hall's south wall read in pass 18 (tawba129 ...), drawn like their sisters (south-draw.py, whose pen and cleaning are used): <id>-notes.txt says which letter runs where.
New here: `edge=<sign> | x,y | r | level`: a mark followed round its edge within r of x,y (level: where the edge is taken, else .55 of its full white), under its own name; an alif's head as this hand makes it, its barb 120 thousandths down.
  python3 plates-draw.py <work dir with <id>.npy (never committed)> <id>...      from the repo's root, -> <id>.draw"""
import sys,importlib.util,cv2,numpy as np
from scipy.ndimage import gaussian_filter1d as g1
from shapely.geometry import Polygon
D='src/scenes/alaeddin-hossein-shrine/letters/';W=sys.argv[1];ids=sys.argv[2:];sys.argv=['south',W]
sp=importlib.util.spec_from_file_location('south',D+'south-draw.py');S=importlib.util.module_from_spec(sp);sp.loader.exec_module(S);draw=S.draw
_head=draw.head
def head(P,kind):
    if kind!='head':return _head(P,kind)
    (x,y,b),Q=P[0],draw.curve(P,4.0);X=lambda yy:np.interp(yy,Q[:,1],Q[:,0]);h=Q[min(34,len(Q)-1),2]/2;r=(x*.618)%1;d,e=7+3*r,8*r
    return Polygon([(X(y+34)-h-1,y+34),(X(y+10)-.8*h,y+10),(X(y)+.05*h,y-1),(X(y)+.6*h,y-1),(X(y+40)+h+1,y+38),(X(y+112)+h+d,y+108+e),(X(y+120)+h+d-1,y+116+e),(X(y+130)+h-1,y+124+e),(X(y+150)+h-2,y+150),(X(y+150)-h+2,y+150)]).buffer(0).buffer(1.2,4)
draw.head=head
def ring(I,x,y,r,L=.55):               # the outline of the mark at x,y
    x0,y0=int(x)-r,max(0,int(y)-r);C=cv2.GaussianBlur(I[y0:int(y)+r,x0:int(x)+r],(0,0),2);m=(C>max(.32,C[max(0,int(y)-y0-18):int(y)-y0+18,max(0,int(x)-x0-18):int(x)-x0+18].max()*L)).astype(np.uint8);k,Z=cv2.connectedComponents(m)
    yy,xx=np.nonzero(Z);
    if not len(yy):return None
    j=np.hypot(yy-(y-y0),xx-(x-x0)).argmin();c=Z[yy[j],xx[j]];M=np.pad((Z==c).astype(np.uint8),2);c,_=cv2.findContours(M,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE);c=max(c,key=len)[:,0].astype(float)-2
    return g1(c,4,axis=0,mode='wrap')[::6]+[x0,y0] if len(c)>40 else None
def run(id):
    I=np.load(f'{W}/{id}.npy')[60:1060];o=[]
    for l in open(D+id+'-notes.txt',encoding='utf-8'):
        p=[v.strip() for v in l.split('|')]
        if l[0] in '#=' or len(p)<2:o.append(l.rstrip());continue
        if p[0].startswith('edge='):
            x,y=map(float,p[1].split(','));c=ring(I,x,y,int(p[2]),*map(float,p[3:4]))
            if c is None:print(id,'no mark at',p);continue
            o.append(p[0][5:]+' | '+' '.join(f'{a:.1f},{b:.1f}' for a,b in c)+' | cut');continue
        t=set(p[2].split()) if len(p)>2 else set();t=(t-{'own'})|({'fix'} if 'own' in t else set());o.append(' | '.join([p[0],p[1]]+([' '.join(sorted(t))] if t else [])))
    open(f'{W}/{id}.raw','w',encoding='utf-8').write('\n'.join(o)+'\n');A=draw.read(f'{W}/{id}.raw');draw.LEVEL=.5;draw.fit(A,I)
    for w in A:
        for s in w['strokes']:
            if s['opt']&{'fix','cut'}:s['opt']-={'fix'};continue
            if draw.ISDOT(s['name']):s['parts']=[[[q[0],q[1],25] for q in p] for p in s['parts']];continue
            if s['name'] in('fatha','kasra'):      # one straight pull of the pen
                for p in s['parts']:
                    k=np.polyfit([q[0] for q in p],[q[1] for q in p],1);p[:]=[[p[0][0],float(np.polyval(k,p[0][0])),27],[p[-1][0],float(np.polyval(k,p[-1][0])),24]]
            for p in s['parts']:
                for q in p:
                    if len(q)>2:q[2]=float(np.clip(q[2],10,30 if draw.small(s['name']) else 48))
    for w in A:                  # nothing runs over the field's two lines
        for s in w['strokes']:
            if 'cut' in s['opt'] or draw.ISDOT(s['name']):
                b=draw.shape({**s,'word':[]}).bounds;d=min(0,997-b[3])+max(0,3-b[1])
                for p in s['parts']:
                    for q in p:q[1]+=d
            else:
                for p in s['parts']:
                    for q in p:h=.5*(q[2] if len(q)>2 else 30);q[1]=float(np.clip(q[1],6,996-h if abs(p[-1][0]-p[0][0])>40 else 994))
    A=S.clean(A);draw.write(A,D+id+'.draw',f'# {id}: white band of the great mirrored hall\'s south wall, Shiraz; drawn after photos and a film laid flat over each other ({id}-notes.txt, plates-draw.py). Units: thousandths of the navy field\'s height')
    V=draw.raster(A,0,I.shape[1]);np.save(f'{W}/{id}-ours.npy',V);return A,I,V
if __name__=='__main__':
    for i in ids:run(i)
