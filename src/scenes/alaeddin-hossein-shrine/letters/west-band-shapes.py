import sys,pickle,numpy as np,cv2
sys.path.insert(0,str(__import__('pathlib').Path(__file__).resolve().parents[3]/'lib/script/bake'));import draw
from shapely.ops import unary_union
from shapely.geometry import Point
from shapely import affinity
import os
BLUR=float(os.environ['BLUR']) if 'BLUR' in os.environ else None   # left of it the pictures are coarser: only large pieces
TEETH,TA=float(os.environ.get('TEETH','4.5')),260
def shapes(pk):
    res,S,C,SM,EY,CT=pickle.load(open(pk,'rb'));G=[draw.dot(*q) for _,p in res for q in p]
    for Q,free,closed in S:
        a=Q[:,2].max()
        try:G.append(draw.sweep(Q,1,(free[0] and not closed,free[1] and not closed)))
        except Exception as e:print('?',Q[0],e)
    from shapely.geometry import Polygon
    U=unary_union(G);out=[]
    for c in C:
        c=Polygon(c).buffer(0);r=c.difference(U).buffer(-3.5).buffer(3.5)
        for q in getattr(r,'geoms',[r]):
            if q.area>420 and not q.buffer(-6.5).is_empty:out.append(q.buffer(9).intersection(c))
    from shapely.geometry import Point
    for rr in SM:
        P=sorted([Polygon(r).buffer(0) for r in rr],key=lambda p:-p.area);g=P[0]
        for h in P[1:]:g=g.difference(h) if P[0].contains(h.representative_point()) else g.union(h)
        U=U.union(g)
    # what the pen's middle line leaves out: teeth, points, thick turns
    ink=unary_union([Polygon(q).buffer(0) for q,h in CT if not h]).difference(unary_union([Polygon(q).buffer(0) for q,h in CT if h]));from shapely.strtree import STRtree;UP=list(getattr(U,'geoms',[U]));tr=STRtree(UP)
    left=[]
    for g in getattr(ink,'geoms',[ink]):
        n=[UP[i] for i in tr.query(g)];d=(g.difference(unary_union(n)) if n else g).buffer(-TEETH).buffer(TEETH);left+=[(q,g) for q in getattr(d,'geoms',[d]) if q.area>(TA if BLUR is None or q.bounds[0]>BLUR else 380)]
        w,h=g.bounds[2]-g.bounds[0],g.bounds[3]-g.bounds[1]
        if max(w,h)<190 and g.area>900 and g.intersection(unary_union(n)).area<.72*g.area:out.append(g)   # a small sign: its own edge
    out+=[q.buffer(4).intersection(g) for q,g in left if any(UP[i].distance(q)<3 for i in tr.query(q.buffer(3)))]
    U=unary_union([U]+out).buffer(3,8).buffer(-7,8).buffer(4,8);U=U.difference(unary_union([affinity.scale(Point(x,y).buffer(max(9.5,r*.95)),.85,1.05) for x,y,r in EY]))   # the eyes stay open
    return [Polygon(q.exterior,[h for h in q.interiors if Polygon(h).area>110]) for q in getattr(U,'geoms',[U]) if q.area>170]
if __name__=='__main__':
    pk,a,b,k,out=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]),float(sys.argv[4]),sys.argv[5];F=np.load('flat.npy');X0=-200
    p=cv2.resize(F[40:1040,a-X0:b-X0],None,fx=k,fy=k,interpolation=cv2.INTER_AREA);d=np.zeros((int(1000*k)*2,int((b-a)*k)*2),np.uint8)
    U=unary_union([g for g in (pickle.load(open(pk,'rb')) if pk[0]=='g' else shapes(pk)) if g.bounds[2]>a and g.bounds[0]<b])
    for g in getattr(U,'geoms',[U]):
        cv2.fillPoly(d,[np.round((np.array(r.coords)-[a,0])*k*2*16).astype(np.int32) for r in [g.exterior,*g.interiors]],255,cv2.LINE_AA,4)
    d=cv2.resize(d,(p.shape[1],p.shape[0]),interpolation=cv2.INTER_AREA)[...,None]/255.;d=(np.array((112,38,31))*(1-d)+np.array((244,240,238))*d).astype(np.uint8)
    if len(sys.argv)>6:
        for im in(p,d):
            for x in range((a+99)//100*100,b,100):X=int((x-a)*k);cv2.line(im,(X,0),(X,im.shape[0]),(0,190,190),1);cv2.putText(im,str(x),(X+2,12),0,.38,(0,255,0),1,cv2.LINE_AA)
            for y in range(100,1000,100):Y=int(y*k);cv2.line(im,(0,Y),(im.shape[1],Y),(0,190,190),1)
    cv2.imwrite(out,np.vstack([p,np.zeros((8,p.shape[1],3),np.uint8),d]))
