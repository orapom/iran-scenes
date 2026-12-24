# notes (units, a few points a stroke) -> .draw: between two points the line follows the ridge of the photo's ink; `st`: as noted. Shorthands for small marks.
import sys,heapq,numpy as np
sys.path.insert(0,'src/lib/script/bake')
import draw
from scipy.ndimage import gaussian_filter
ink=np.load(sys.argv[3])[60:1060]; S=4
G=gaussian_filter(ink,3)[::S,::S]; G2=gaussian_filter(ink,9)[::S,::S]; C=1/(0.04+np.clip(G,0,1)**2*0.5+np.clip(G2,0,1)**3)
def route(a,b):
    p=tuple(int(round(v/S)) for v in (a[1],a[0]));q=tuple(int(round(v/S)) for v in (b[1],b[0]));m=9
    y0,y1=max(min(p[0],q[0])-m,0),min(max(p[0],q[0])+m,C.shape[0]-1);x0,x1=max(min(p[1],q[1])-m,0),min(max(p[1],q[1])+m,C.shape[1]-1)
    L=np.hypot(q[0]-p[0],q[1]-p[1]) or 1
    D={p:0};P={};H=[(0,p)]
    while H:
        d,u=heapq.heappop(H)
        if u==q:break
        if d>D[u]:continue
        for i,j in ((1,0),(-1,0),(0,1),(0,-1),(1,1),(1,-1),(-1,1),(-1,-1),(1,2),(2,1),(-1,2),(2,-1),(1,-2),(-2,1),(-1,-2),(-2,-1)):
            v=(u[0]+i,u[1]+j)
            if not(y0<=v[0]<=y1 and x0<=v[1]<=x1):continue
            far=abs((v[0]-p[0])*(q[1]-p[1])-(v[1]-p[1])*(q[0]-p[0]))/L
            e=d+np.hypot(i,j)*(C[v]+.02*far*far)
            if e<D.get(v,1e18):D[v]=e;P[v]=u;heapq.heappush(H,(e,v))
    R=[q]
    while R[-1]!=p:R.append(P[R[-1]])
    return [(x*S,y*S) for y,x in R[::-1]]
def snap(q,r=14):   # to the ridge near by
    x,y=q;Y,X=np.mgrid[-r:r+1:2,-r:r+1:2];A=gaussian_filter(ink[max(0,int(y)-60):int(y)+60,int(x)-60:int(x)+60],8);oy=int(y)-max(0,int(y)-60)
    v=A[np.clip(oy+Y,0,A.shape[0]-1),np.clip(60+X,0,A.shape[1]-1)]-(X*X+Y*Y)*.0006;i=np.unravel_index(v.argmax(),v.shape);return(x+X[i],y+Y[i])
def smooth(Q,g=5):
    from scipy.ndimage import gaussian_filter1d
    Q=np.array(Q,float)
    if len(Q)<8:return Q
    n=min(len(Q)-1,20);pad=np.r_[2*Q[0]-Q[n:0:-1],Q,2*Q[-1]-Q[-2:-n-2:-1]];return gaussian_filter1d(pad,min(g,len(Q)/6),axis=0)[n:-n]
def mark(n,q):
    x,y=q[:2];k=q[2] if len(q)>2 else 1;j=lambda P:' '.join(f'{x+a*k:.1f},{y+b*k:.1f},{w*k**.5:.1f}' for a,b,w in P)
    if n=='drop':return j([(11,-15,4),(4,-6,13),(-2,3,22),(-3,8,20)])
    if n=='v':k*=.86;y+=6;return j([(-24,-30,26),(-18,-18,24),(-5,8,15),(-2,36,5)])+' / '+j([(24,-34,20),(16,-22,17),(2,6,12),(-2,36,5)])
    if n=='meem-small':return j([(-150,32,8),(-90,28,13),(-40,14,14),(-14,-8,18),(6,-30,18),(22,-14,18),(16,14,18),(-4,22,17),(-22,6,15)])
    if n=='seen-small':return j([(-100,30,8),(-70,10,14),(-50,28,14),(-28,30,14),(-20,8,13),(-6,28,14),(14,22,14),(24,-4,14)])
out=[]
for l in open(sys.argv[1],encoding='utf-8'):
    l=l.strip()
    if not l or l[0]=='#':continue
    if l[0]=='=':out.append(l);continue
    p=[q.strip() for q in l.split('|')];o=set(p[2].split()) if len(p)>2 else set();n=p[0];parts=[[tuple(map(float,q.split(','))) for q in s.split()] for s in p[1].split('/')]
    if n in('drop','v','meem-small','seen-small'):out.append(f'{n} | {mark(n,parts[0][0])} | whole');continue
    if 'area' in o:   # a filled head: a round closed line through the corners noted, no polygon
        from scipy.interpolate import splprep,splev
        R=[]
        for q in parts:
            P=np.array([v[:2] for v in q]+[q[0][:2]]).T;t,_=splprep(P,s=60,per=1);x,y=splev(np.linspace(0,1,29)[:-1],t);R.append(' '.join(f'{u:.1f},{v:.1f}' for u,v in zip(x,y)))
        out.append(' | '.join([n,' / '.join(R),' '.join(sorted(o))]));continue
    if draw.ISDOT(n) or 'area' in o or draw.small(n):
        out.append(' | '.join([n,p[1]]+([' '.join(sorted(o))] if o else [])));continue
    R=[]
    for s in parts:
        if 'st' in o:R.append(s);continue
        s=[s[0]]+[snap(q) for q in s[1:-1]]+[s[-1]];Q=[s[0]]
        for a,b in zip(s,s[1:]):Q+=route(a,b)[1:]
        Q=smooth(Q,4);Q=np.c_[Q,np.full(len(Q),30.)];Q=draw.thin(draw.curve(Q,4.),2.5);R.append([q[:2] for q in Q])
    o.discard('st');out.append(' | '.join([n,' / '.join(' '.join(','.join(f'{v:.1f}' for v in q) for q in s) for s in R)]+([' '.join(sorted(o))] if o else [])))
open(sys.argv[2],'w',encoding='utf-8').write('\n'.join(out)+'\n')
