"""Sura 82 over the great hall's other end wall, gold on turquoise: infitar-notes.txt says which letter runs where (read off two pictures laid flat); our pen, as broad as in ala.draw, is laid along it.
The basmala and the heh with two eyes come from ala.draw, and so do the small signs (hooks, commas, slanting strokes) that fill the ground: the pictures show that they are there, not which.
  python3 infitar-draw.py       from the repo's root, -> infitar.draw"""
import sys,copy,re,cv2,numpy as np
sys.path.insert(0,'src/lib/script/bake');import draw,take
from scipy.ndimage import distance_transform_edt as E
from shapely import affinity
D='src/scenes/alaeddin-hossein-shrine/letters/';A=draw.read(D+'ala.draw')
mapM=lambda x:x+float(np.interp(x,[9200,9340,9900,10590,10970,11300],[-160,-150,-105,-50,0,0]))       # the news photo's scale to the film's
heh=[s for s in next(w for w in A if w['word']=='فِيهَا')['strokes'] if s['name']=='ه']
def pen(P,least,full=44):
    Q=np.array([q[:2] for q in P],float)
    if len(Q)<2:return P
    R=np.array(take.nib(P,full,least),float);return R.tolist()
out=[copy.deepcopy(w) for w in A[:4]];mode=False
for w in out:w['ref']='1:1'
RING=lambda X,Y,a,b:[[X+a*np.cos(t),Y+b*np.sin(t+.25),26+4*np.cos(t-.6)] for t in np.linspace(0,2*np.pi,13)]
for s in out[2]['strokes']:
    if s['name']=='dot':s['parts']=[[[19643,810,22]]]          # clear of the tooth over it
    if s['name']=='م':s['parts']=[RING(19786,722,28,27)];s['opt']={'round'}          # its head is a smear on the pictures of sura 87
for l in open(D+'infitar-notes.txt',encoding='utf-8'):
    l=l.strip()
    if not l or l[0]=='#':continue
    if l[0]=='@':mode=l=='@M';continue
    if l[0]=='=':r,_,v=l[1:].strip().partition(' ');out.append(dict(ref=r,word=v,strokes=[]));continue
    p=[q.strip() for q in l.split('|')];n=p[0];o=set(p[2].split()) if len(p)>2 else set();m=mapM if mode else (lambda x:x);S=out[-1]['strokes'];k=p[1].split()
    if k[0]=='U':
        x,a,b=map(float,k[1:]);x=m(x);h=b-a;L=.085*h;w=draw.luck(x,a,2);S.append(dict(name=n,parts=[[[x,a,32],[x+L*.42+2*w[0],a+h*.4,31],[x+L*.8+2*w[1],a+h*.78,29],[x+L,b,25]]],opt=o));continue
    if k[0]=='O':
        a,b,c,d=map(float,k[1:]);a,b=m(a),m(b);X,Y=(a+b)/2,(c+d)/2;w=draw.luck(X,Y,3);r=[[X+((b-a)/2-6)*np.cos(t)*(1+.04*w[0]),Y+((d-c)/2-6)*np.sin(t+.25)*(1+.04*w[1]),26+4*np.cos(t-.6)] for t in np.linspace(0,2*np.pi,13)];S.append(dict(name=n,parts=[r],opt={'round'}));continue
    if k[0]=='A':
        x,y=m(float(k[1])),float(k[2]);g=float(k[3]) if len(k)>3 else 1;S.append(dict(name=n,parts=[[[x+a*g,y+b*g,c*g] for a,b,c in P] for P in([(17,-27,9),(0,-34,15),(-15,-19,17),(-2,-4,15),(18,-7,9)],[(24,-8,9),(0,6,17),(-26,18,8)])],opt=set()));continue
    if k[0]=='H':
        x,y=float(k[1]),float(k[2]);bs=[draw.shape({**s,'word':[]}).bounds for s in heh];cx=(min(b[0] for b in bs)+max(b[2] for b in bs))/2;cy=762
        for s in heh:S.append(dict(name=n,parts=[[[m(x)+q[0]-cx,y+q[1]-cy,*q[2:]] for q in t] for t in s['parts']],opt=set(s['opt'])))
        continue
    parts=[[[m(float(q.split(',')[0])),*map(float,q.split(',')[1:])] for q in t.split()] for t in p[1].split('/')]
    if draw.ISDOT(n):S.append(dict(name=n,parts=[[[*q,23][:3] for t in parts for q in t]],opt=set()));continue
    S.append(dict(name=n,parts=[pen(t,30 if o&{'lam','leaf','barb'} and i==0 else 24) for i,t in enumerate(parts)],opt=o))
# a letter's later parts bear its name with ~ where the checker asks for one letter once
# --- the small signs
N=20900;M=np.zeros((1000,N),np.uint8)
def paint(g,grow=0):
    for p in draw.rings(g.buffer(grow) if grow else g):cv2.fillPoly(M,[np.round(np.array(c)).astype(np.int32) for c in p],1)
for w in out:
    for s in w['strokes']:s['word']=w['strokes'];paint(draw.shape(s))
M[:42]=1;M[958:]=1
xs=np.arange(N)            # the lobed ends of the field
for x in range(0,1100):
    t=np.interp(x,[150,300,420,600,800,1000,1100],[500,300,190,260,230,120,0]);u=np.interp(x,[150,300,420,600,800,1000,1100],[500,760,860,830,840,900,1000]);M[:int(t)+25,x]=1;M[int(u)-25:,x]=1
    q=20900-x;M[:int(t)+25,min(q,N-1)]=1;M[int(u)-25:,min(q,N-1)]=1
F=[]
for w in A:
    if w['ref']!='said':continue
    for s in w['strokes']:
        g=draw.shape(s);b=g.bounds;W,H=b[2]-b[0],b[3]-b[1]
        if g.is_empty or g.geom_type!='Polygon' or not 260<g.area<3400 or H>110 or W>190:continue
        c=g.minimum_rotated_rectangle;e=np.array(c.exterior.coords);a,d=np.hypot(*(e[1]-e[0])),np.hypot(*(e[2]-e[1]))
        if max(a,d)/min(a,d)<1.45 and g.area/c.area>.7:continue                    # looks like a dot: a dot belongs to a letter
        if g.area>1050 and not g.area/c.area>.8:continue                              # the larger ones could be taken for letters
        if g.area/c.area>.8 and (max(a,d)>150 or min(a,d)>34 or len(F)%3):continue
        F.append(affinity.translate(g,-(b[0]+b[2])/2,-(b[1]+b[3])/2))
print('signs to choose from',len(F));rng=np.random.default_rng(82);said=dict(ref='said',word='…',strokes=[]);used={}
F.sort(key=lambda g:-g.area);n=0
torn={9,10,11,13,14,17,21,30,38,56,57,58,59,60,62,63,67,69,80,86}          # signs cut into by a letter in ala.draw, their edges broken: the next whole one stands in for each
F=[F[min((j for j in range(len(F)) if j not in torn),key=lambda j:(abs(j-i),j))] for i in range(len(F))]
for rounds in range(3):
    d=E(M==0)
    for x0 in range(150,20750,150):
        q=d[:,x0:x0+150];y,x=np.unravel_index(np.argmax(q+rng.uniform(0,6,q.shape)),q.shape)
        r=q[y,x]
        if r<34:continue
        ok=[i for i,g in enumerate(F) if used.get(i,-9999)<x0-1400]
        for i in sorted(ok,key=lambda i:rng.uniform(0,1)-F[i].area/2600*(r>45)):
            g=affinity.rotate(F[i],float(rng.uniform(-4,4)));g=affinity.translate(g,x+x0,y);b=[int(v) for v in g.bounds]
            if b[1]<44 or b[3]>956 or b[0]<150 or b[2]>20850:continue
            t=np.zeros((b[3]-b[1]+34,b[2]-b[0]+34),np.uint8)
            for p in draw.rings(g.buffer(13)):cv2.fillPoly(t,[np.round(np.array(c)-[b[0]-17,b[1]-17]).astype(np.int32) for c in p],1)
            u=M[max(0,b[1]-17):b[1]-17+t.shape[0],b[0]-17:b[0]-17+t.shape[1]];t=t[-u.shape[0]:] if b[1]<17 else t[:u.shape[0]]
            if (u&t[:,:u.shape[1]]).any():continue
            used[i]=x0;paint(g);n+=1
            h=draw.rings(g.simplify(.4));said['strokes']+=[dict(name='fill',parts=[[[round(a,1),round(c,1)] for a,c in ring] for ring in p],opt={'cut'}) for p in h];break
print('signs set',n);out.append(said)
draw.write(out,D+'infitar.draw',"# Sura 82 over the great mirrored hall's other end wall, Shiraz; drawn after a film's still and a news photo (infitar-notes.txt, infitar-draw.py). Units: thousandths of the turquoise field's height")
