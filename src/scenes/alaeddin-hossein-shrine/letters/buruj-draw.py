"""Sura 85 round the opening of the side iwan: the strokes of buruj-notes.txt laid with our pen (draw.py) along the lines noted, their places and breadths taken from the ink of two films laid flat over each other, 16 thousandths of the
field's height at most; then the letters' common outline calmed and cut again among the strokes that make it, as in south-draw.py. x from the arch's tip.
  python3 buruj-draw.py <work dir with buruj-ink.png: 1120 rows, column 0 = x -12000, 200 = full ink; never committed>      from the repo's root, -> buruj.draw"""
import sys,cv2,numpy as np
sys.path.insert(0,'src/lib/script/bake');import draw
from scipy.ndimage import gaussian_filter1d
D='src/scenes/alaeddin-hossein-shrine/letters/';W=sys.argv[1];X0=-12000;LIM=(15,33)
def clean(S):
    from shapely.ops import unary_union
    from shapely.geometry import Polygon
    from shapely.strtree import STRtree
    B=[(w,s,draw.shape(s)) for w in S for s in w['strokes'] if not draw.ISDOT(s['name']) and not s['opt']&{'cut','area'}]
    U=unary_union([g for *_,g in B]).buffer(3.5,8).buffer(-3.5,8);O=U.buffer(-4,8).buffer(4,8);rest=[g for g in getattr(U.difference(O),'geoms',[]) if max(g.bounds[2]-g.bounds[0],g.bounds[3]-g.bounds[1])>16];O=unary_union([O]+[g.buffer(.5) for g in rest])
    O=[Polygon(g.exterior,[r for r in g.interiors if Polygon(r).area>90]) for g in getattr(O,'geoms',[O])];T=STRtree(O);R={}
    for _,s,g in B:b=g.buffer(7);R[id(s)]=unary_union([O[i].intersection(b) for i in T.query(b)])
    rnd=lambda r:[[round(x,1),round(y,1)] for x,y in list(r.coords)[:-1]]
    for w in S:
        t=[]
        for s in w['strokes']:
            if id(s) not in R:t.append(s);continue
            G=sorted((g for g in getattr(R[id(s)],'geoms',[R[id(s)]]) if g.geom_type=='Polygon' and g.area>60),key=lambda g:-g.area)
            for j,g in enumerate(G):g=g.simplify(.4);t.append(dict(name=s['name'] if j==0 else s['name'].split('(')[0].replace('~','')+'~',parts=[rnd(g.exterior)]+[rnd(r) for r in g.interiors],opt={'cut'}))
        w['strokes']=t
        for s in t:s['word']=t
    return S
def notes(I):
    o=[]
    for l in open(D+'buruj-notes.txt',encoding='utf-8'):
        p=[v.strip() for v in l.split('|')]
        if l[0]=='#' or len(p)<2:
            if l[0]!='#':o.append(l.rstrip())
            continue
        n,q=p[0],p[1].split();t=set(p[2].split()) if len(p)>2 else set()
        if n=='edge':
            x,y=map(float,q[0].split(','));r=60;a,b=int(x)-r,max(0,int(y)-r);C=cv2.GaussianBlur(I[b:int(y)+r,a-X0:a-X0+2*r],(0,0),2);m=(C>max(.45,C.max()*.5)).astype(np.uint8);_,Z=cv2.connectedComponents(m);yy,xx=np.nonzero(Z)
            if not len(xx):print('no mark at',x,y);continue
            j=np.hypot(xx+a-x,yy+b-y);M=Z==Z[yy[j.argmin()],xx[j.argmin()]]
            if j.min()>14 or M[0].any() or M[-1].any() or M[:,0].any() or M[:,-1].any():print('mark at',x,y,'off or running on: left out');continue
            c,_=cv2.findContours(M.astype(np.uint8),cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE);c=max(c,key=len)[:,0].astype(float);c=gaussian_filter1d(c,4,axis=0,mode='wrap')[::6]+[a,b]
            o.append('fill | '+' '.join(f'{a:.1f},{b:.1f}' for a,b in c)+' | cut');continue
        if 'own' in t or 'st' in t:t=(t-{'own','st'})|{'fix'}
        o.append(' | '.join([n,p[1]]+([' '.join(sorted(t))] if t else [])))
    return o
def main():
    I=cv2.imread(f'{W}/buruj-ink.png',0)[60:1060].astype(np.float32)/200;open(f'{W}/buruj.raw','w',encoding='utf-8').write('\n'.join(notes(I))+'\n')
    S=draw.read(f'{W}/buruj.raw');draw.LEVEL=.5;draw.fit([w for w in S if w['word']!='red'],I,X0)
    for w in S:
        for s in w['strokes']:
            if s['opt']&{'cut','area'}:continue
            own='fix' in s['opt'];s['opt']-={'fix'}
            if draw.ISDOT(s['name']):s['parts']=[[[q[0],q[1],22] for q in p] for p in s['parts']];continue
            for p in s['parts']:
                for q in p:
                    if len(q)<3:q.append(28)
                    q[2]=float(np.clip(q[2],*((7,36) if own else (20,33) if s['opt']&{'head'} else LIM)));q[1]=float(np.clip(q[1],14,986))
    S=clean(S);draw.write(S,D+'buruj.draw','# buruj: sura 85 round the opening of the side iwan, Shiraz; drawn after two films laid flat over each other (buruj-notes.txt, buruj-draw.py). Units: thousandths of the navy field\'s height; x from the arch\'s tip')
    V=draw.raster(S,X0,X0+I.shape[1]);np.save(f'{W}/buruj-ours.npy',(V*255).astype(np.uint8))
    for a,b in((-10900,-7000),(-7000,-3500),(-3500,3500),(3500,7000),(7000,10740)):print(a,b,end=' ');draw.check(S,I,a,b,f'{W}/check.png',ix=X0)
if __name__=='__main__':main()
