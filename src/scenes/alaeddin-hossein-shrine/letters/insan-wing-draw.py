# Lays the band of insan-wing-notes.txt: strokes read off the photo (`hand`) and words from the shrine's own bands (`word`: source, scale, base line, centre) -> insan-wing.draw
#   python3 insan-wing-draw.py wing.png     (from the repo's root; wing.png: the photos laid flat, 2 units a pixel, 60 units above and below; a scratch file, never in the repo)
#   then: pack.py draw insan-wing.js insan-wing=insan-wing.draw:0:15500:10.23:0.66 and far.mjs
import sys,re,math,cv2,numpy as np,importlib.util
from scipy.ndimage import distance_transform_edt,map_coordinates
FLAT=sys.argv[1]
sys.path.insert(0,'src/lib/script/bake');import draw,take
D=L='src/scenes/alaeddin-hossein-shrine/letters/'
SG=re.compile('[\u0610-\u061a\u064b-\u065f\u0670\u06d6-\u06ed\u0640]')
sk=lambda t:re.sub('[أإآٱ]','ا',SG.sub('',t)).replace('ى','ي').replace('ئ','ي').strip('…')
WORDS=[(r,w) for l in open('../dig/texts/WORDS.md',encoding='utf-8') for m in [re.match(r'- (basmala|76:(\d+)):? (.*)',l)] if m and (m[1]=='basmala' or int(m[2])<=10) for r in ['1:1' if m[1]=='basmala' else m[1]] for w in m[3].strip().split()]
ST={f:[w for w in draw.read(D+f+'.draw') if not w['ref'].startswith('said')] for f in('insan','kas','insan-west','insan-n2')}
REM={67:('kas',3061,'س(2) ل(2)'),68:('kas',2573,'و ا(أ)'),71:('kas',1032,'بر ا(2) ر dot'),39:('kas',13607,'ن س ا(2) ن(2) dots'),49:('kas',13607,'ن س ا(2) ن(2) dots'),66:('kas',4239,'ف ر ي ن dots'),74:('kas',13,'س'),75:('insan',18657,'ن dot(ن)'),77:('insan-west',15692,'ف و ر ا(2) dot'),107:('insan-west',803,'و')}
W=WORDS[-84:];K=8;P={};HAND={};cur=None
for l in open(L+'insan-wing-notes.txt',encoding='utf-8'):
    if l[0]=='#' or not l.strip():continue
    a=[v.strip() for v in l.split('|')]
    if l.startswith('word '):f,x=a[1].split('@');P[int(a[0].split()[1])]=(f,int(x),*map(float,a[2].split(',')),int(a[3]),int(a[4]));cur=None
    elif l.startswith('hand '):cur=int(l.split()[1]);HAND[cur]=[]
    else:HAND[cur].append(dict(name=a[0],parts=[[[float(v) for v in q.split(',')] for q in s.split()] for s in a[1].split('/')]))
def strokes(f,x,names=None):
    v=min((w for w in ST[f]),key=lambda w:abs(int(min(q[0] for s in w['strokes'] if not draw.small(s['name']) for a in s['parts'] for q in a) if any(not draw.small(s['name']) for s in w['strokes']) else 1e9)-x));S=[]
    for s in v['strokes']:
        n=s['name'];b=n.split('(')[0]
        if draw.small(n) and b not in('hamza',) or n.endswith('(barb)') or n.endswith('(head)') or b in('drop','v','stroke','fill'):continue
        if names and n not in names.split():continue
        S.append(dict(name=n,parts=[[list(q[:2]) for q in p] for p in s['parts']],opt=set()))
    if names:                                  # a dots stroke shared by a whole word: only pairs near the letters kept
        P=[q for s in S if not draw.ISDOT(s['name']) for p in s['parts'] for q in p];a,b=min(q[0] for q in P)-40,max(q[0] for q in P)+40
        for s in S:
            if draw.ISDOT(s['name']):s['parts']=[[q for q in p if a<q[0]<b] for p in s['parts']];s['parts']=[p for p in s['parts'] if p]
        S=[s for s in S if s['parts']]
    return S
def runs(S):                                   # the ends of strokes that stand free and tall
    U=[]
    for i,s in enumerate(S):
        if draw.ISDOT(s['name']) or draw.small(s['name']):continue
        for j,p in enumerate(s['parts']):
            for e in(0,-1):
                q=p if e==0 else p[::-1];k=0
                while k+1<len(q) and q[k+1][1]>q[k][1] and abs(q[k+1][0]-q[k][0])<=.32*(q[k+1][1]-q[k][1])+2:k+=1
                if k and q[k][1]-q[0][1]>210:U.append((i,j,e,k))
    return U
LEAN=.075
def lay(S,sx,sy,base):                         # scaled, its foot on `base`, tall ends drawn to the upper line; x from 0
    U=runs(S);up={(i,j,(k if e==0 else len(S[i]['parts'][j])-1-k)) for i,j,e,k in U}
    skip=set()
    for i,j,e,k in U:
        n=len(S[i]['parts'][j]);skip|={(i,j,t if e==0 else n-1-t) for t in range(k)}
    P=[q for i,s in enumerate(S) if not draw.ISDOT(s['name']) for j,p in enumerate(s['parts']) for t,q in enumerate(p) if (i,j,t) not in skip];x0,y1=min(q[0] for q in P),max(q[1] for q in P)
    T=[dict(name=s['name'],parts=[[[(q[0]-x0)*sx,base+(q[1]-y1)*sy] for q in p] for p in s['parts']],opt=set(s['opt'])) for s in S]
    for i,j,e,k in U:
        p=T[i]['parts'][j];q=p if e==0 else p[::-1];kx,ky=q[k];top=22
        if ky-top<40:continue
        lean=LEAN*(ky-top);new=[[kx-lean,top],[kx-lean*.5,(top+ky)/2]]+q[k:];T[i]['parts'][j]=new if e==0 else new[::-1]
    for s in T:                               # dots stay a dot's breadth apart
        if draw.ISDOT(s['name']):
            for p in s['parts']:
                for a,b in zip(p,p[1:]):
                    d=math.hypot(b[0]-a[0],b[1]-a[1])
                    if d<46:f=46/max(d,1);b[0],b[1]=a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f
    m=min(q[0] for s in T for p in s['parts'] for q in p)
    for s in T:
        for p in s['parts']:
            for q in p:q[0]-=m;q[1]=min(978,max(22,q[1]))
    return T
out=[]
for k in range(32,116):
    S=[]
    if k in P:
        f,x,sx,sy,y,c=P[k];r=REM.get(k);A=lay(strokes(f,x,r[2] if r else None),sx,sy,y);w=max(q[0] for s in A for p in s['parts'] for q in p)
        S=[dict(name=s['name'],parts=[[[q[0]+c-w/2-K,q[1]] for q in p] for p in s['parts']],opt=[]) for s in A]
        if k==88:                                  # the two dots of the ya side by side under its tooth
            t=max((q for s in S if not draw.ISDOT(s['name']) and s['name'][0]=='ي' for p in s['parts'] for q in p),key=lambda q:q[0]);b=max(q[1] for s in S if s['name'][0]=='ي' for p in s['parts'] for q in p)
            for s in S:
                if draw.ISDOT(s['name']):s['parts']=[[[t[0]+62,b+30],[t[0]+10,b+34]]]
    out.append(dict(ref=W[k-32][0],word=W[k-32][1],i=k,strokes=[dict(name=s['name'],parts=s['parts'],opt=['hand']) for s in HAND.get(k,[])]+S))
W=out
g=cv2.imread(FLAT,0).astype(np.float32);g=cv2.resize(g,None,fx=2,fy=2,interpolation=cv2.INTER_CUBIC)[60:1060];I=np.clip((g-95)/80,0,1.1).astype(np.float32);soft=cv2.GaussianBlur(I,(0,0),7)
at=lambda P:map_coordinates(soft,[np.clip(P[:,1],0,999),np.clip(P[:,0],0,soft.shape[1]-1)],order=1)
# tall strokes
U=[]
for w in W:
    for s in w['strokes']:s['opt']=set(s['opt'])
    for i,j,e,k in runs(w['strokes']):
        p=w['strokes'][i]['parts'][j];q=p if e==0 else p[::-1]
        if q[0][1]<60:U.append(dict(w=w,i=i,j=j,e=e,k=k,q=[list(v) for v in q],d=0.,hand='hand' in w['strokes'][i]['opt']))
def line(u,d):
    a=np.array([v[:2] for v in u['q'][:u['k']+1]],float);t=np.clip((a[-1,1]-a[:,1])/(a[-1,1]-a[0,1]+1e-6),0,1);a[:,0]+=d*t;return a
smp=lambda a:np.c_[np.interp(np.linspace(a[0,1],a[-1,1],24),a[:,1],a[:,0]),np.linspace(a[0,1],a[-1,1],24)]
for rnd in range(6):
    for u in U:
        if u['hand']:continue
        best=(-9,0)
        for d in range(-16,17,4):
            a=smp(line(u,d));v=at(a).mean()-.0016*abs(d)
            for z in U:
                if z is u:continue
                b=smp(line(z,z['d']));n=min(a[-1,1],b[-1,1]);yy=np.linspace(30,n,6);gap=np.abs(np.interp(yy,a[:,1],a[:,0])-np.interp(yy,b[:,1],b[:,0])).min()
                if gap<50:v-=(50-gap)*.03
            if v>best[0]:best=(v,d)
        u['d']=best[1]
for u in U:
    a=line(u,u['d']);n=[list(map(float,v)) for v in a]+u['q'][u['k']+1:];P=u['w']['strokes'][u['i']]['parts'];P[u['j']]=n if u['e']==0 else n[::-1]
v=[at(smp(line(u,u['d']))).mean() for u in U];print(len(U),'tall strokes, on the photo\'s:',sum(x>.55 for x in v))
tops={(id(u['w']['strokes'][u['i']]),u['j']) for u in U}
S=[]
for w in W:
    T=[]
    for s in w['strokes']:
        n=s['name'];h='hand' in s['opt']
        if draw.ISDOT(n):T.append(dict(name=n,parts=[[[q[0],q[1],23.] for q in p] for p in s['parts']],opt={'fix'}));continue
        if draw.small(n) or n.startswith('hamza'):
            if len(s['parts'])==1 and len(s['parts'][0])==1:
                x,y=s['parts'][0][0];s['parts']=[[[x+a,y+b] for a,b in t] for t in([(22,-24),(-2,-30),(-20,-12),(-4,6),(26,2)],[(8,6),(-10,20),(-34,36)])]
            T.append(dict(name='hamza',parts=[[[*q[:2],17.] for q in p] for p in s['parts']],opt={'fix'}));continue
        P=[q for p in s['parts'] if len(p)>1 for q in draw.curve([[*q[:2],1] for q in p],10.).tolist()]
        if not P:continue
        hit=at(np.array(P)[:,:2]).mean();o=set() if h and n[0] not in 'سش' else {'fix'};k=next((True for j in range(len(s['parts'])) if (id(s),j) in tops),False)
        T.append(dict(name=n,parts=[[q[:2] for q in p] for p in s['parts'] if len(p)>1],opt=o|({'head' if n[0] in 'اأإ' else 'lam'} if k and s['parts'][0][0][1]<60 and s['parts'][0][0][1]<s['parts'][0][-1][1] else set())))
    S.append(dict(ref=w['ref'],word=w['word'],strokes=T))
free=[s for w in S for s in w['strokes'] if 'fix' not in s['opt']];print('strokes',sum(len(w['strokes']) for w in S),'fitted to the photo',len(free))
draw.LEVEL=.5;draw.fit(S,I)
for w in S:
    for s in w['strokes']:
        if 'fix' in s['opt'] and (draw.ISDOT(s['name']) or s['name']=='hamza'):s['opt']-={'fix'};continue
        if 'fix' not in s['opt']:
            for j,p in enumerate(s['parts']):
                Q=draw.curve([[*q[:2],1] for q in p],4.)[:,:2]
                if len(Q)>12:
                    m=16 if len(Q)>80 else 5;n=min(len(Q)-1,3*m);X=np.r_[2*Q[0]-Q[n:0:-1],Q,2*Q[-1]-Q[-2:-n-2:-1]];turn=np.abs(np.diff(np.unwrap(np.arctan2(*np.diff(draw.gaussian_filter1d(Q,4,axis=0),axis=0).T[::-1])))).sum();m=m if turn<1.6 else 5
                    s['parts'][j]=draw.thin(np.c_[draw.gaussian_filter1d(X,m,axis=0)[n:n+len(Q)],np.full(len(Q),30.)],1.).tolist()
        s['opt']-={'fix'}
        s['parts']=[take.nib([[q[0],min(982,max(14,q[1]))] for q in p],full=27,least=17) for p in s['parts']]
        for p in s['parts']:
            for q in p:q[2]=float(np.clip(q[2],16,27))
spec=importlib.util.spec_from_file_location('south',L+'south-draw.py');a=sys.argv;sys.argv=[a[0],'x'];south=importlib.util.module_from_spec(spec)
try:spec.loader.exec_module(south)
except SystemExit:pass
sys.argv=a
for k,m in((58,17),(53,18),(42,20),(91,20),(35,22)):     # small closed heads keep their eyes open: a finer pen
    for s in S[k-32]['strokes']:
        if s['name'][0] in 'هطصم' and not draw.ISDOT(s['name']):
            for p in s['parts']:
                for q in p:
                    if len(q)>2:q[2]=min(q[2],m)
for s in S[58-32]['strokes']:
    if s['name'][0]=='ه' and len(s['parts'])>1:
        for p in s['parts'][1:]:
            for q in p:q[2]=min(q[2],11)
S=south.clean(S)
# dots move (72 units across, 36 up or down at most) to where they touch no line; hamzas on their alifs where the source of the word has none
HZ={45:('ئا',),68:('ا(أ)',)}
def lines(skip=()):
    M=np.zeros((1000,15560),np.uint8)
    for w in S:
        for s in w['strokes']:
            if id(s) in skip or draw.ISDOT(s['name']):continue
            for p in s['parts']:
                Q=draw.curve(p,5.) if len(p)>1 else np.array(p)
                for u,v in zip(Q,Q[1:]):cv2.line(M,(int(u[0]),int(u[1])),(int(v[0]),int(v[1])),255,int(max(8,u[2] if len(u)>2 else 26)))
    return M
D=distance_transform_edt(lines()==0);DOTS=[];moved=0
hold=[(w,s,j) for w in S for s in w['strokes'] if draw.ISDOT(s['name']) for j in range(len(s['parts']))]
allp=[q for w,s,j in hold for q in s['parts'][j]]
for w,s,j in hold:
    p=s['parts'][j]
    G=[p] if len(p)>1 and max(np.hypot(a[0]-b[0],a[1]-b[1]) for a,b in zip(p,p[1:]))<90 else [[q] for q in p]
    for g in G:
        oth=np.array([q[:2] for q in allp if not any(q is z for z in g)]);far=np.array([q[:2] for v,t,i in hold if v is not w for q in t['parts'][i]]);best=(-1e9,0,0)
        for dx in range(-72,73,6):
            for dy in range(-36,37,6):
                c=0
                for q in g:
                    x,y=q[0]+dx,q[1]+dy
                    if not(26<=y<=974 and 26<=x<=15500):c-=99;continue
                    c+=min(0,D[int(y),int(x)]-32)+3*min(0,np.hypot(*(oth-[x,y]).T).min()-50)+.6*min(0,np.hypot(*(far-[x,y]).T).min()-105)
                v=c/len(g)-.28*np.hypot(dx,dy)
                if v>best[0]:best=(v,dx,dy)
        if best[1] or best[2]:moved+=1
        for q in g:q[0]+=best[1];q[1]+=best[2]
        if best[0]<-24:print('dot still tight',w['word'],best,g)
print('dots moved',moved)
B0=np.zeros((1000,15560),np.uint8)
for q in allp:cv2.circle(B0,(int(q[0]),int(q[1])),24,1,-1)
for k,names in HZ.items():
    w=S[k-32];s=next(t for t in w['strokes'] if t['name'] in names or t['name']==names[0]);P=s['parts'][0];D=distance_transform_edt((lines()|B0)==0)
    if k==45:q=max(P,key=lambda q:q[0]);cx,cy=q[0]+0,q[1]-95
    else:q=min(P,key=lambda q:q[1]);cx,cy=q[0]+48,q[1]+60
    yy,xx=np.mgrid[34:900:6,int(cx-110):int(cx+111):6];v=np.minimum(D[yy,xx],44)-.12*np.hypot(xx-cx,yy-cy);i=np.unravel_index(v.argmax(),v.shape);x,y=int(xx[i]),int(yy[i]);z=float(np.clip(D[y,x]/40,.6,1))
    print('hamza',w['word'],x,y,'from',int(cx),int(cy),'room',round(float(D[y,x])))
    if D[y,x]<24:continue
    w['strokes'].append(dict(name='hamza',parts=[[[x+a*z,y+b*z,15.] for a,b in t] for t in([(22,-24),(-2,-30),(-20,-12),(-4,6),(26,2)],[(8,6),(-10,20),(-34,36)])],opt=set()))
# small signs: first where the photo has a mark no letter claims, then where the net has a hole
N=15360;V=draw.raster(S,0,N)>.5;busy=V.astype(np.uint8);E=dict(ref='said',word='…',strokes=[])
def edge(x):return N
def mark(kind,x,y,k,L=120):
    if kind=='slant':
        h=L/2;c,s=np.cos(np.radians(28)),np.sin(np.radians(28));E['strokes'].append(dict(name='fill',parts=[[[round(x+h*c),round(y-h*s),20.],[round(x),round(y+2),20.],[round(x-h*c),round(y+h*s),15.]]],opt={'pen=dim'}));cv2.line(busy,(int(x-h*c),int(y+h*s)),(int(x+h*c),int(y-h*s)),1,24)
    elif kind=='v':E['strokes'].append(dict(name='fill',parts=[[[round(x+a_*k,1),round(y+b*k,1)]+([1] if c else []) for a_,b,*c in south.HEART]],opt={'cut','pen=dim'}));cv2.circle(busy,(int(x),int(y)),int(42*k),1,-1)
    else:
        nm,P=south.MARK['drop'];E['strokes'].append(dict(name='fill',parts=[[[round(x+a_*k,1),round(y+b*k,1),round(q*k**.6,1)] for a_,b,q in t] for t in P],opt={'pen=dim'}));cv2.circle(busy,(int(x),int(y)),int(34*k),1,-1)
J=cv2.GaussianBlur(I,(0,0),4)[:,:N];R=((J>.75)&(distance_transform_edt(~V)>13)).astype(np.uint8);R[:16]=0;R[978:]=0;R[640:930,180:960]=0;R[:,:60]=0;R[:,15200:]=0
n,Z,T,C=cv2.connectedComponentsWithStats(R);c0=0
for i in np.argsort(-T[:,4]):
    if i==0 or T[i,4]<700:continue
    q=np.argwhere(Z==i)[:,::-1].astype(float);c=q.mean(0);x,y=int(c[0]),int(c[1]);lo=max(0,x-200);d=distance_transform_edt(np.pad(busy[:,lo:x+200]==0,((1,1),(0,0))))[1:-1]
    if d[y,x-lo]<26:continue
    w,v=np.linalg.eigh(np.cov((q-c).T));l=4*w[1]**.5;b=4*max(w[0],1)**.5
    if l>90 and l>2.2*b:
        h=min(l,150)
        while h>70 and min(d[int(np.clip(y-t*.47,0,999)),int(np.clip(x-lo+t*.88,0,d.shape[1]-1))] for t in np.linspace(-h/2,h/2,9))<17:h-=10
        if h>70:mark('slant',x,y,1,L=h);c0+=1;continue
    mark('v',x,y,.85) if d[y,x-lo]>48 and T[i,4]>2600 and c0%6==0 else mark('drop',x,y,float(np.clip(d[y,x-lo]/34,.7,1.3)));c0+=1
seq=['drop','drop','slant','drop','drop','v','drop','drop','slant','drop','drop','slant','drop','drop','drop','drop','drop','slant'];j=0
for a0 in range(0,N,600):
    lo,hi=max(0,a0-150),min(N,a0+750)
    for _ in range(60):
        d=distance_transform_edt(np.pad(busy[:,lo:hi]==0,((1,1),(0,0))))[1:-1];z=d.copy();z[:,:a0-lo]=0;z[:,a0-lo+600:]=0
        if a0<60:z[:,:40]=0
        yy,xx=np.mgrid[:1000,lo:hi];z[xx>15290-140*np.abs(yy/500-1)**0*0]=0
        y,x=np.unravel_index(z.argmax(),z.shape)
        if z.max()<41:break
        r=z.max();x+=lo;kd=seq[j%18]
        if kd=='slant':
            h=140
            while h>80 and min(d[int(np.clip(y-t*.47,0,999)),int(np.clip(x-lo+t*.88,0,d.shape[1]-1))] for t in np.linspace(-h/2,h/2,9))<20:h-=10
            mark('slant',x,y,1,L=h) if h>80 else mark('drop',x,y,1.2)
        else:mark(kd,x,y,float(np.clip(r/{'v':54,'drop':30}[kd],.7,1. if kd=='v' else 1.4)))
        j+=1
print('small signs: after the photo',c0,'ours',j)
S.append(E)
for w in S:
    for s in w['strokes']:
        s.pop('word',None)
        for p in s['parts']:
            for q in p:q[:]=[round(float(v),1) for v in q]
draw.write(S,L+'insan-wing.draw','# basmala and 76:1 to 76:10, long band of the halls\' south face, east wing, Shiraz, right to left (insan-wing-notes.txt). Units: thousandths of the navy field\'s height')
