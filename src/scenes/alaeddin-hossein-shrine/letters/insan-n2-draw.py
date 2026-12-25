"""The zarih's blue band, sura 76, two sides after the south one: north whole (insan-n2) and west (insan-west). The notes files hold the strokes; this lays our pen on them.
  name | x,y x,y ... [/ next part] | options      a stroke noted by hand (over the photo, or ours: the notes say which stretch), its breadth from the pen's direction (nib)
  sign @ x,y[,size]                               one of the small signs below, its middle there
  @ file:word[#n] | names or * | dx,dy[,sx,sy]    strokes of a word drawn before in the same hand, moved, stretched about its lower left corner (sx, sy); `a>b`: the stroke a bears the name b here; -a: not a
  @@ file                                         every word of a drawing as it stands
  ^ x0,k                                          from here on all is drawn together: x becomes x0+(x-x0)*k
  + word[#n]                                      what follows belongs to that word, drawn before
  - name name                                      of the word at hand these strokes go (to be drawn anew below it)
  == ref word                                     the last word's name, once it is whole
  < name,n                                       of that stroke, taken from a drawing, the last n points go: what follows is joined on there
  ~ X0>X1,sx[,dy]                                 what is noted after this in the word: x0 lands on x1, breadths in x times sx
  python3 insan-n2-draw.py insan-n2 [insan-west]     from the repo's root"""
import sys,math,re,numpy as np
sys.path.insert(0,'src/lib/script/bake');import draw
D='src/scenes/alaeddin-hossein-shrine/letters/';rng=np.random.default_rng(7);FULL,LEAST=50,30
SIGN={'sukun':'-28,-20 20,-33 47,-18 25,20 -42,55','damma':'25,55 15,-30 13,-60 32,-90 52,-65 50,-15 20,50 -10,85 -80,135','hook':'10,-60 -20,5 -20,40 10,38 17,18','alef-small':'-12,-65 5,0 3,60',
 'shadda':'-50,-22 -33,32 -3,23 0,-20 / 0,23 27,33 52,18 49,-32','v':'-65,-58 -55,-10 -20,12 0,75 / 0,25 5,-32 30,-58 60,-56 62,-34','hamza':'7,-55 -33,-45 -38,-12 -8,10 42,-8 / 42,-8 -38,62',
 'kaf-small':'10,-66 -32,-44 -48,-22 -28,1 8,-2 40,-14 / -90,68 -20,40 37,13','ayn-small':'28,-50 -14,-38 -27,-5 3,24 36,5 / 3,24 -17,77 -7,122 38,134'}
B={'fatha':27,'kasra':27}
def barb(s):      # the heads of this hand have a long barb on the right, about 130 units under the top
    P=s['parts'][0];Q=draw.curve(P,2.);T=draw.normals(Q);d=np.r_[0,np.cumsum(np.hypot(*np.diff(Q[:,:2],axis=0).T))];k=.62 if 'leaf' in s['opt'] else 1
    if d[-1]<200*k:return None
    at=lambda a,e:(lambda i:[float(v) for v in Q[i,:2]-T[i]*(Q[i,2]/2+e)])(int(np.searchsorted(d,a*k)));return [at(30,-6),at(34,0),at(80,8*k),at(124,20*k),at(130,20*k),at(150,1),at(158,-6)]
def nib(P,flat):
    if any(len(q)>2 for q in P):return [[*q[:2],q[2] if len(q)>2 else 42.] for q in P]
    Q=draw.curve([[*q,1] for q in P],4.)[:,:2];t=np.gradient(Q,axis=0);t/=np.hypot(*t.T)[:,None]+1e-9;b=np.clip(np.abs(t[:,0]*math.sin(draw.NIB)-t[:,1]*math.cos(draw.NIB))*FULL,LEAST,FULL-5)
    if flat:b=np.maximum(b,40)
    b=draw.gaussian_filter1d(b,8,mode='nearest');return draw.thin(np.c_[Q,b],1.2).tolist()
def parts(t):return [[[float(v) for v in q.split(',')] for q in p.split()] for p in t.split('/')]
STORE={}
def store(f):
    if f not in STORE:STORE[f]=draw.read(D+f+'.draw')
    return STORE[f]
def build(id):
    W=[];head=[];AT=None;Z=(0,0,1,0);tight=None
    def put(P):return [[[Z[1]+(q[0]-Z[0])*Z[2],q[1]+Z[3],*q[2:]] for q in p] for p in P]
    for l in open(D+id+'-notes.txt',encoding='utf-8'):
        l=l.strip()
        if l.startswith('# as the original'):head.append(l)
        if not l or l[0]=='#':continue
        if l[0]=='+':w,_,n=l[1:].strip().partition('#');AT=[q for q in W if q['word']==w][int(n or 0)];continue
        if l[:2]=='- ':w=AT or W[-1];no=set(l[2:].split());assert no<={s['name'] for s in w['strokes']},l;w['strokes']=[s for s in w['strokes'] if s['name'] not in no];continue
        if l[0]=='<':n,k=l[1:].strip().split(',');p=[s for s in (AT or W[-1])['strokes'] if s['name']==n][-1]['parts'][-1];del p[-int(k):];continue
        if l[:2]=='==':ref,_,w=l[2:].strip().partition(' ');W[-1].update(ref=ref,word=w);continue
        if l[0]=='=':AT=None;Z=(0,0,1,0);ref,_,w=l[1:].strip().partition(' ');W.append(dict(ref=ref,word=w,strokes=[]));continue
        if l[0]=='^':tight=(len(W),*map(float,l[1:].split(',')));continue
        if l[0]=='~':a,b=l[1:].strip().split('>');b=[float(v) for v in b.split(',')];Z=(float(a),b[0],b[1],(b+[0])[2]);continue
        if l.startswith('@@'):W+=store(l[2:].strip());continue
        if l[0]=='@':
            a=[q.strip() for q in l[1:].split('|')];f,w=a[0].split(':');w,_,n=w.partition('#');L=W if f=='here' else store(f);src=[q for q in L if q['word'].strip('…')==w][int(n or 0)];v=[float(q) for q in a[2].split(',')];sx,sy=(v[2:]+[1,1])[:2] if len(v)>2 else (1,1)
            names=dict((q.split('>')+[q])[:2] if '>' in q else (q,q) for q in a[1].split());no={q[1:] for q in names if q[0]=='-'};out=[];on=False
            for s in src['strokes']:
                if not(s['name'].endswith('~(barb)') or s['name'].endswith('~(head)')):on=(('*' in names or no and all(q[0]=='-' for q in names)) and s['name'] not in no) or s['name'] in names
                if on:out.append(dict(name=names.get(s['name'],s['name']),parts=[[list(q) for q in p] for p in s['parts']],opt=set(s['opt'])))
            if not out:sys.exit('nothing taken: '+l)
            pts=[q for s in out for p in s['parts'] for q in p];cx,cy=min(q[0] for q in pts),max(q[1] for q in pts);e,g=rng.uniform(-3,3,2);ph=rng.uniform(0,6.3)      # no two copies quite the same
            for s in out:
                for p in s['parts']:
                    for q in p:x,y=q[:2];q[0]=cx+(x-cx)*sx+v[0]+e*math.sin(y/170+ph);q[1]=cy+(y-cy)*sy+v[1]+g*math.sin(x/140+ph)
            (AT or W[-1])['strokes']+=out;continue
        m=re.match(r'(\S+) @ (\S+)$',l)
        if m:
            x,y,*k=map(float,m[2].split(','));x,y=put([[[x,y]]])[0][0];k=(k or [1])[0];n=m[1].split('(')[0];P=parts(SIGN[n]);(AT or W[-1])['strokes'].append(dict(name=m[1] if n!='v' else 'hook',parts=[[[x+a*k,y+b*k,21*(.72 if i in(0,len(p)-1) else 1.05)] for i,(a,b) in enumerate(p)] for p in P],opt=set()));continue
        a=[q.strip() for q in l.split('|')];o=set(a[2].split()) if len(a)>2 else set();s=dict(name=a[0],parts=put(parts(a[1])),opt=o)
        if draw.ISDOT(s['name']):s['parts']=[[[*q[:2],27.] for q in p] for p in s['parts']]
        elif 'area' in o:pass
        elif draw.small(s['name']):b=B.get(s['name'],21);s['parts']=[[[*q[:2],b if len(p)==2 else b*(.72 if i in(0,len(p)-1) else 1.05)] for i,q in enumerate(p)] for p in s['parts']]
        else:s['parts']=[nib(p,i==0 and o&{'head','lam'}) for i,p in enumerate(s['parts'])]
        (AT or W[-1])['strokes'].append(s)
        if o&{'head','leaf'} and (b:=barb(s)):(AT or W[-1])['strokes'].append(dict(name=s['name'].split('(')[0][-1]+'~(barb)',parts=[b],opt={'area'}))
    for w in W[tight[0]:] if tight else []:
        for s in w['strokes']:
            for p in s['parts']:
                for q in p:q[0]=tight[1]+(q[0]-tight[1])*tight[2]
    first=open(D+id+'-notes.txt',encoding='utf-8').readline()[2:].strip()
    draw.write(W,D+id+'.draw','\n'.join(['# '+first]+head));return W
if __name__=='__main__':
    for id in sys.argv[1:]:build(id)
