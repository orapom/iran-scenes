"""The wedges themselves, moved to the stone's: first each sign's form (over the mean of its sure places), then every single sign (a little, held to its form)."""
import json,sys
from align import *
def moves(k):    # which numbers of a wedge may move, and how far together
    return {'v':[(0,),(1,)],'h':[(0,),(1,)],'\\':[(2,)],'<':[(0,),(1,)]}[k]
def draw(W,w,sx,sy,pad,y0,shape):
    T=np.zeros(shape,np.uint8)
    for p in polys(W,sx,sy,pad,y0): cv2.fillPoly(T,[np.round(p*8).astype(np.int32)],255,shift=3)
    return cv2.GaussianBlur(T.astype(np.float32)/255,(0,0),2.2)
def ncc(a,b,m=None):
    if m is not None: a=a[m]; b=b[m]
    a=a-a.mean(); b=b-b.mean(); return float((a*b).sum()/np.sqrt((a*a).sum()*(b*b).sum()+1e-6))
def fit(W,X,sx,sy,pad,y0,steps=(.05,.025,.012),free=.2,hold=.0,mask=None,rounds=3):
    W=[(k,list(v)) for k,v in W]; W0=[(k,list(v)) for k,v in W]
    f=lambda: ncc(draw(W,0,sx,sy,pad,y0,X.shape),X,mask)-hold*sum((a-b)**2 for (k,v),(k2,u) in zip(W,W0) for a,b in zip(v,u))
    best=f()
    for st in steps:
        for _ in range(rounds):
            old=best
            for i,(k,v) in enumerate(W):
                sets=moves(k)+([(1,2)] if k in'vh' else [(0,2),(1,3),(0,1,2,3)] if k=='\\' else [(2,3)])
                for s in sets:
                    for d in (st,-st):
                        while True:
                            for q in s: v[q]+=d
                            ok=all(abs(v[q]-W0[i][1][q])<=free for q in s) and (k not in 'vh' or v[2]-v[1]>.16) and (k!='<' or (v[1]>.2 and v[3]-v[2]>.3)); n=f() if ok else -9
                            if n>best+1e-4: best=n
                            else:
                                for q in s: v[q]-=d
                                break
            if best-old<1e-3: break
    return W,best
def patches(flats,rules,A):
    Fs=[cuts(cv2.imread(f)) for f in flats]; return [[strip(F,rules[l],rules[l+1],0,F.shape[1]) for l in range(len(A))] for F in Fs]
def classes(flats,rules,A,L,least=.38):
    st=patches(flats,rules,A); P={}
    for l,row in enumerate(A):
        for q,k,a,b,s,v in row:
            if v<least: continue
            for F in st:
                x=F[l][:,max(0,a-10):b+10]
                if (x>0).mean()<.6 or x.shape[1]<8: continue
                w=int(round(L[k][0]*100)); x=cv2.resize(x,(w+20,HH)); P.setdefault(k,[]).append((x-x.mean())/(x.std()+.05))
    N=dict(L)
    for k,p in P.items():
        if len(p)<2: continue
        m=np.median(p,axis=0) if len(p)>5 else np.mean(p,axis=0); mk=np.zeros(m.shape,bool); mk[9:93]=1
        W,c=fit(L[k][1],m.astype(np.float32),100,HH*SG,10,HH*TOP,mask=mk,free=.1,hold=1.); N[k]=(L[k][0],W); print(k,len(p),round(ncc(draw(L[k][1],0,100,HH*SG,10,HH*TOP,m.shape),m,mk),2),'->',round(c,2),end=' | ')
    print(); return N
def singles(flats,rules,A,L,hold=2.,free=.09,fixed=()):
    st=patches(flats,rules,A); out=[]
    for l,row in enumerate(A):
        o=[]
        for i,(q,k,a,b,s,v) in enumerate(row):
            P=[]
            for F in st:
                x=F[l][:,max(0,a-14):b+14]
                if (x>0).mean()>.8: P.append((x-x.mean())/(x.std()+.05))
            sx=(b-a)/L[k][0]
            if not P: o.append([q,k,a,b,L[k][1],0.]); continue
            m=np.mean(P,axis=0).astype(np.float32); mk=np.zeros(m.shape,bool); mk[8:94]=1; p0=a-max(0,a-14); W0=L[k][1]
            # the whole sign first: place, breadth
            bb=(-9,)
            for dx in (range(-14,15,2) if (l,i) not in fixed else (-2,0,2)):
                for q2 in ((.86,.93,1,1.08,1.16) if (l,i) not in fixed else (1,)):
                    c=ncc(draw(W0,0,sx*q2,HH*SG,p0+dx,HH*TOP,m.shape),m,mk)-.0006*dx*dx/4-3.*np.log(q2*(b-a)/(L[k][0]*76))**2
                    if c>bb[0]: bb=(c,dx,q2)
            _,dx,q2=bb; W,c=(W0,0) if bb[0]<.3 else fit(W0,m,sx*q2,HH*SG,p0+dx,HH*TOP,steps=(.03,.012),free=free,hold=hold,mask=mk,rounds=2)
            o.append([q,k,a+dx,a+dx+(b-a)*q2,W,round(ncc(draw(W,0,sx*q2,HH*SG,p0+dx,HH*TOP,m.shape),m,mk),2)])
        out.append(o)
    return out
