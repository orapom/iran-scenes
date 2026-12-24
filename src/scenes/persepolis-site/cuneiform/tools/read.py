"""read.py <name> [auto]: one panel from its photographs to its fitted wedges. panels/<name>.json: { q, label (the edition), pics: [[file, [x,y of the text field's corners: upper left, upper right, lower right, lower left]]],
n: lines on the stone, w: breadth of the field in line heights, first: signs of the edition that stood on lines lost above, edits: [[at, take, [put]]] where this stone differs from the edition }.
panels/<name>.txt: the stone's lines (written by `auto`, then corrected by eye against the sheets); panels/<name>-hand.json: places set by hand."""
import json,sys,os,cv2,numpy as np
from cun import *; from align import *; from fit import *; from rules import rules
name=sys.argv[1]; auto='auto' in sys.argv; C=json.load(open(f'panels/{name}.json')); R0=os.environ.get('REFS','places/persepolis-site/refs/script/'); cv2.setNumThreads(4)
M=40; H=C['n']*100; W=int(C['w']*100); F=[]
for i,(f,c) in enumerate(C['pics']):
    im=cv2.imread(os.path.join(R0,f)); q=np.float32(c); T=cv2.getPerspectiveTransform(q,np.float32([[M,M],[W+M,M],[W+M,H+M],[M,H+M]])); o=f'w/{name}-{i}.png'
    k=np.linalg.norm(q[3]-q[0])/H; im=cv2.GaussianBlur(im,(0,0),max(.01,.5*k-.3)) if k>1.4 else im
    cv2.imwrite(o,cv2.warpPerspective(im,T,(W+2*M,H+2*M),flags=cv2.INTER_CUBIC)); F.append(o)
# the lines between the lines: near every hundredth pixel, where the picture has a long level stroke; else evenly
im=cv2.imread(F[0]); xs,P=rules(im,M,M+W,0,H+2*M,100,6); R=[]; c=(xs[:-1]+xs[1:])/2; Q=np.mean(P,axis=0); off=0
for j in range(C['n']+1):
    y0=int(M+j*100+off); 
    y=[]; w=[]
    for i in range(len(c)):
        a,b=max(0,y0-16),min(H+2*M,y0+17); s=P[i][a:b]-.02*np.abs(np.arange(a,b)-y0); y.append(a+int(s.argmax())); w.append(max(P[i][y[-1]]-np.median(P[i][a:b]),.2))
    w=np.array(w); y=np.array(y,float)
    for _ in range(4): b,a=np.polyfit(c,y,1,w=w); r=np.abs(a+b*c-y); w=np.array(w)*(r<6)+1e-3
    if abs(b)>.02 or abs(a+b*W/2-y0)>16: a,b=y0,0
    R.append([float(a),float(b)]); off=.6*off+.4*(a+b*(M+W/2)-(M+j*100))
if C.get('rows')=='find':     # no ruled lines to be seen: the quiet strips between the rows of signs, in three parts of the breadth, their distances nearly even
    f=cuts(im); n=C['n']; Y=f.shape[0]; R3=[]; gl=None
    def way(e,near=None):
        e=cv2.GaussianBlur(e.reshape(-1,1),(0,0),3)[:,0]; e=(e-e.mean())/e.std(); D=np.full((n+1,Y),1e9); B=np.zeros((n+1,Y),int); D[0,max(0,M-45):M+45]=e[max(0,M-45):M+45]
        for j in range(1,n+1):
            for y in range(int(j*88),min(Y,int(M+45+j*108))):
                a=np.arange(max(0,y-118),max(1,y-80)); c=D[j-1,a]+.004*(np.abs(y-a-100)**1.5)*.35; k=int(c.argmin()); D[j,y]=c[k]+e[y]+(0 if near is None else .02*abs(y-near[j])); B[j,y]=a[k]
        lo=max(0,Y-M-60); y=lo+int(D[n,lo:].argmin()); o=[y]
        for j in range(n,0,-1): y=B[j,y]; o.append(y)
        return np.array(o[::-1],float)
    gl=way(f[:,M:M+W].mean(1)); q=W//3
    for i in range(3): R3.append(way(f[:,M+i*q:M+(i+1)*q].mean(1),gl))
    R=[]; cx=[M+q*(i+.5) for i in range(3)]
    for j in range(n+1): b,a=np.polyfit(cx,[r[j] for r in R3],1); b=float(np.clip(b,-.012,.012)); R.append([float(np.mean([r[j] for r in R3])-b*cx[1]),b])
    print('rows',[int(r[0]+r[1]*cx[1]) for r in R])
json.dump(R,open(f'w/{name}-rules.json','w'))
S=texts(C); SG0=HERE+C.get('signs','oldpersian.txt'); lex0=lex; lex=lambda: lex0(SG0)
for at,take,put in sorted(C.get('edits',[]),reverse=True): S[at:at+take]=[[p,'clear',0,''] for p in put]
S=S[C.get('first',0):]
if C.get('last'): S=S[:C['last']-C.get('first',0)]
names=[s[0] for s in S]; print(len(S),set(names)-set(lex())); X0,X1=M-6,M+W+8; L=lex()
LX='w/lex-a3pa.json' if not C.get('signs') else 'w/lex-'+C['signs'][:-4]+'.json'      # the forms as learnt on the clearest stone (`keep` writes them)
if os.path.exists(LX):
  for l,v in json.load(open(LX)).items(): L[l]=(v[0],[(k,p) for k,p in v[1]])
for l,v in C.get('forms',{}).items(): L[l]=lex()[v]      # a sign this stone's carver cut otherwise: { its name: its other form in the list }
XS={'v':(0,),'h':(1,2),'<':(0,1),'\\':(0,2)}; wide=C.get('wide',{}); wd=lambda l: wide.get(l,wide.get('*',1.))      # how much broader this carver cut a sign than the list has it
def scaled(l,W,f): return [(k,[x*f if i in XS[k] else x for i,x in enumerate(v)]) for k,v in W]
if wide: L={l:(w*wd(l),scaled(l,W,wd(l))) for l,(w,W) in L.items()}
E={}; T=None
if not auto:
    T=[l.split() for l in open(f'panels/{name}.txt')]; flat=[k for l in T for k in l]
    if flat!=names:
        import difflib
        for o in difflib.SequenceMatcher(None,names,flat,autojunk=False).get_opcodes():
            if o[0]!='equal': print('EDITION/STONE',o,names[max(0,o[1]-4):o[2]+3],flat[max(0,o[3]-4):o[4]+3])
        raise SystemExit('the lines and the edition differ')
    n=0
    for l,t in enumerate(T): n+=len(t); E[l]=n
else: E={int(k):v for k,v in C.get('ends',{}).items()}
A=run(F,R,S,X0,X1,gap=(0,C.get('gap',46)),verbose=False,ends=E,lx=L)
# how high the signs stand in their lines on this stone
import align,fit
def tune(A):
    st=patches(F,R,A); P=[]
    for l,row in enumerate(A):
        for q,k,a,b,s,v in row:
            if v>=.3 and k!=':':
                for f in st:
                    x=f[l][:,max(0,a-14):b+14]
                    if (x>0).mean()>.8: P.append((k,a,b,x))
    P=P[::max(1,len(P)//140)]; best=(-9,)
    for t in (.05,.08,.11,.14,.17,.2,.23):
        for g in (.62,.68,.74,.8,.86):
            if t+g>1.0: continue
            c=np.mean([max(ncc(draw(L[k][1],0,(b-a)/L[k][0]*q,100*g,a-max(0,a-14)+d,100*t,x.shape),x) for d in (-6,0,6) for q in (1,1.1)) for k,a,b,x in P])
            if c>best[0]: best=(c,t,g)
    print('signs from',best[1],'tall',best[2],'fit',round(best[0],3)); align.TOP,align.SG=best[1:]; fit.TOP,fit.SG=best[1:]; globals()['TOP'],globals()['SG']=best[1:]
tune(A)
for it in range(3):
    A=run(F,R,S,X0,X1,gap=(0,C.get('gap',46)),verbose=False,ends=E,lx=L,M=learn(F,R,A,lx=L))
    L=classes(F,R,A,L,least=.3 if it==0 else .38)
if 'keep' in sys.argv: O=json.load(open(LX)) if os.path.exists(LX) else {}; O.update({k:L[k] for k in set(names)}); json.dump(O,open(LX,'w'))
A=run(F,R,S,X0,X1,gap=(0,C.get('gap',46)),verbose=False,ends=E,lx=L,M=learn(F,R,A,lx=L)); json.dump(A,open(f'w/{name}.json','w'))
if auto: open(f'panels/{name}.txt','w').write('\n'.join(' '.join(q[1] for q in r) for r in A)+'\n')
h=f'panels/{name}-hand.json'; Hd=json.load(open(h)) if os.path.exists(h) else {}
for q,(a,b) in Hd.items(): l,i=map(int,q.split(',')); A[l-1][i-1][2:4]=[a+M,b+M]
Z=singles(F,R,A,L,fixed={tuple(int(c)-1 for c in q.split(',')) for q in Hd}); Z=[[[*z[:4],scaled(z[1],z[4],1/wd(z[1])),z[5]] for z in r] for r in Z]; json.dump(Z,open(f'w/{name}-wedges.json','w')); json.dump({'top':TOP,'tall':SG,'M':M,'W':W,'H':H},open(f'w/{name}-meta.json','w')); print('single signs', np.mean([z[5] for r in Z for z in r]))
for r in Z: print(' '.join(f"{z[1]}{'' if z[5]>.5 else '?' if z[5]>.35 else '!'}" for z in r))
os.system(f"{sys.executable} {HERE}over.py w/{name}-0.png w/{name}-rules.json w/{name}-wedges.json w/{name}-o.png 0 {C['n']} {min(1.15,1900/(W+100))} {TOP} {SG}")
