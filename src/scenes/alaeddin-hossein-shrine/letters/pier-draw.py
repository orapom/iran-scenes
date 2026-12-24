"""Names of the pier strips drawn after four pictures laid over each other: the strokes of pier-notes.txt led along the ink of each cell, breadths fitted by draw.py; the small signs the strokes leave uncovered are followed
round their edges. -> pier/<name>.draw    Run from the repo's root:  python3 pier-draw.py <folder of the cells c<strip><row>.npy> [names]"""
import sys,cv2,os,subprocess,tempfile,numpy as np
sys.path.insert(0,'src/lib/script/bake');import draw
from scipy.ndimage import gaussian_filter1d,binary_dilation,distance_transform_edt as E
from shapely.geometry import Polygon
from shapely.ops import unary_union
from shapely.validation import make_valid
D='src/scenes/alaeddin-hossein-shrine/letters/';W=sys.argv[1];only=sys.argv[2:];K=2.;T=tempfile.mkdtemp();py=sys.executable
src=open(D+'trace.py',encoding='utf-8').read().replace('ink=np.load(sys.argv[3])[60:1060]','ink=np.load(sys.argv[3])');open(T+'/t.py','w').write(src)
C={};cur=None
for l in open(os.environ.get('NOTES') or D+'pier-notes.txt',encoding='utf-8'):
    l=l.strip()
    if l.startswith('@'):n,c=l[1:].split();cur=C[n]=(c,[])
    elif l and l[0]!='#':cur[1].append(l)
def edge(low):       # a quarter of the medallion's stepped edge, half sizes 1 x 1
    return [(0,1),(.12,.86),(.36,.8),(.5,.64),(.76,.62),(.82,.4),(.95,.3),(1,0)]
os.makedirs(D+'pier',exist_ok=True)
for n,(c,L) in C.items():
    if only and n not in only:continue
    q=np.load(f'{W}/c{c}.npy').astype(np.float32);low=int(c[1])%2==1;hw,hh=(200,150) if low else (190,270)
    lo,hi=np.percentile(q[390-hh+60:390+hh-60,310-hw+60:310+hw-60],[25,95]);I=((q-lo)/(hi-lo)).clip(0,1.15);I=cv2.resize(I,None,fx=K,fy=K,interpolation=cv2.INTER_CUBIC);np.save(T+'/i.npy',I)
    N=[]
    for l in L:
        if l[0]=='=':N.append(l);continue
        p=[v.strip() for v in l.split('|')];p[1]=' / '.join(' '.join(','.join(str(float(v)*K) for v in a.split(',')) for a in s.split()) for s in p[1].split('/'));N.append(' | '.join(p))
    open(T+'/n.txt','w').write('\n'.join(N));subprocess.run([py,T+'/t.py',T+'/n.txt',T+'/a.draw',T+'/i.npy'],check=True);S=draw.fit(draw.read(T+'/a.draw'),I)
    for w in S:
        for s in w['strokes']:
            if not draw.ISDOT(s['name']) and 'area' not in s['opt']:s['parts']=[[[a,b,float(np.clip(g,24,40))] for a,b,g in p] for p in s['parts']]
            elif draw.ISDOT(s['name']):s['parts']=[[[a[0],a[1],23] for a in p] for p in s['parts']]
    M=np.zeros(I.shape,np.uint8)
    def paint(M,g):
        for p in draw.rings(g):t=np.zeros_like(M);cv2.fillPoly(t,[np.round(np.array(r)).astype(np.int32) for r in p],1);M|=t
    for w in S:
        for s in w['strokes']:paint(M,draw.shape(s))
    F=np.zeros(I.shape,np.uint8);Q=[(x*a,y*b) for a,b,r in((1,1,0),(1,-1,1),(-1,-1,0),(-1,1,1)) for x,y in(edge(low)[::-1] if r else edge(low))];cv2.fillPoly(F,[np.int32([(310*K+x*hw*K*.9,390*K-y*hh*K*.93) for x,y in Q])],1)
    B=((I>.62)&(F>0)&~binary_dilation(M,iterations=13)).astype(np.uint8);k,Z,st,_=cv2.connectedComponentsWithStats(B,connectivity=4);fill=[]
    for i in range(1,k):
        if st[i,4]<260 or (cv2.connectedComponents(((Z==i)&(F>0)).astype(np.uint8))[0]<2):continue
        if np.median(E(M==0)[Z==i])<21 and st[i,4]<1500:continue          # a rim of a stroke drawn a little too thin, no sign of its own
        m=binary_dilation(Z==i,iterations=7)&(I>.55)&~(M>0)
        if (m&~(F>0)).mean()>0 and (m&~(F>0)).sum()>.1*m.sum():continue
        g=cv2.GaussianBlur(m.astype(np.float32),(0,0),2.2);cs,_=cv2.findContours((g>.5).astype(np.uint8),cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE)
        for a in cs:
            a=a[:,0].astype(float)
            if len(a)<40:continue
            G=make_valid(Polygon(gaussian_filter1d(a,4,axis=0,mode='wrap'))).simplify(.8)
            for p in getattr(G,'geoms',[G]):
                if p.geom_type=='Polygon' and p.area>300 and not p.buffer(-7).is_empty and p.buffer(-7).area>.12*p.area:fill.append([list(v) for v in p.exterior.coords[:-1]])
    if fill:S.append(dict(ref='said',word='…',strokes=[dict(name='fill',parts=[f],opt={'area'}) for f in fill]))
    R=np.zeros(I.shape,np.uint8)
    for w in S:
        for s in w['strokes']:paint(R,draw.shape(s))
    for w in S:
        for s in w['strokes']:s['parts']=[[[v/(.78*K) for v in a] for a in p] for p in s['parts']]
    draw.write(S,D+f'pier/{n}.draw','# a name on the front\'s piers, drawn stroke by stroke after four pictures of the wall laid over each other (pier-notes.txt, pier-draw.py; NOTES.md); units: thousandths of the cell\'s height, 0.78 m')
    cv2.imwrite(f'{W}/o-{n}.png',np.hstack([(I*220).clip(0,255).astype(np.uint8)[160:1420,120:1120],R[160:1420,120:1120]*235]));np.save(f'{W}/r-{n}.npy',R);print(n,'small signs',len(fill))
