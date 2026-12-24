"""Ten names of the pier strips, drawn after the averaged near pictures (pier-near-notes.txt): each stroke is moved onto the middle of the ink (draw.py), the medallion's three tips are laid on the field's own.
-> pier/<id>.draw, with a work folder the pictures photo | photo with our edge | ours.     python3 pier-near-draw.py <folder with <id>.png> <work folder> [ids]      from the repo's root; the photos stay outside the repo"""
import sys,cv2,numpy as np
sys.path.insert(0,'src/lib/script/bake');import draw
from shapely.ops import unary_union
D='src/scenes/alaeddin-hossein-shrine/letters/';P,W,*only=sys.argv[1:]
# half the field, in thousandths of the cell's height (0.78 m): the scene draws the field at 0.94 of a strip's half sizes and a name at 0.92 of its own (medallions.js)
HALF={k:(w*.94/.92/.78*1000,h*.94/.92/.78*1000) for k,w,h in[('violet',.236,.186),('low',.228,.17),('tall',.215,.318)]}
HALF['violet']=tuple(v*.95 for v in HALF['violet'])      # the averaged rim is a little closer at the four feet than these fields' own: the names keep clear of it
KIND=dict(sharif='tall',jamil='tall',ghafir='low',qahhar='low');MID=(310/.78,500)
N={}
for l in open(D+'pier-near-notes.txt',encoding='utf-8'):
    l=l.strip()
    if l.startswith('@'):a,b=l[1:].split('| tips');n,*src=a.split();cur=N[n]=([tuple(map(float,v.split(','))) for v in b.split()],[],src)
    elif l and l[0]!='#':cur[1].append(l)
def breadth(s,k):
    o=next((v for v in s['opt'] if v.startswith('w=')),None);s['opt'].discard(o)
    if not o:return
    v=[float(q)*k for q in o[2:].split(',')];v=v if len(v)==3 else [v[0]]*3 if len(v)==1 else [v[0],sum(v)/2,v[1]]
    A=s['parts'];L=[np.hypot(*np.diff(np.array(p)[:,:2],axis=0).T) for p in A];T=sum(map(sum,L)) or 1;a=0
    for p,l in zip(A,L):
        for q,d in zip(p,np.r_[0,l]):a+=d;q[2:]=[float(np.interp(a/T,[0,.18,.5,.8,1],[v[0],(v[0]+2*v[1])/3,v[1],(2*v[1]+v[2])/3,v[2]]))]
def fitted(n):
    (t,b,r),L,_=N[n];open(W+'/n.txt','w',encoding='utf-8').write('\n'.join(L));S=draw.read(W+'/n.txt');q=cv2.imread(f'{P}/{n}.png');I=cv2.GaussianBlur(q.min(2).astype(np.float32),(0,0),1.5);k=1.
    if n=='jamil':
        k=.75;I=cv2.resize(I,None,fx=k,fy=k,interpolation=cv2.INTER_AREA)
        for w in S:
            for s in w['strokes']:s['parts']=[[[v*k for v in a] for a in p] for p in s['parts']]
    I=((I-70)/(235-70)).clip(0,1.1)
    for w in S:
        for s in w['strokes']:
            m=s['name'].split('(')[0].split('~')[0]
            if m=='drop' and len(s['parts'][0])==1:
                (x,y),=s['parts'][0];f=.5 if w['word'] in('عليه','السلام') else 1;s['parts']=[[[x+1,y-9*f,9*f],[x,y,17*f],[x-1,y+5*f,18*f]]];s['opt']|={'fix'} if f<1 else {'whole'}
            else:
                breadth(s,k)
                if draw.small(m) and 'fix' not in s['opt'] and all(len(v)>2 for p in s['parts'] for v in p):s['opt'].add('whole')
    for w in S:
        for s in w['strokes']:
            if 'thin' in s['opt']:s['opt'].add('fix')
    J=I.copy();draw.LEVEL=.5;draw.fit(S,J)
    for w in S:
        for s in w['strokes']:
            s['opt']-={'fix','whole'}
            if draw.small(s['name']) and not s['name'].startswith(('fatha','kasra','shadda','drop')):s['opt'].add('round')
            if draw.ISDOT(s['name']):s['parts']=[[[a[0],a[1],15.5 if n=='jamil' else 17 if s['name']=='dot' and len(s['parts'][0])==1 and n in('fatima','hasan','husayn','qahhar') else 12 if n=='ghafir' else 14.5] for a in p] for p in s['parts']]
            elif not draw.small(s['name']):s['parts']=[[[a,b,float(np.clip(c,5,34))] for a,b,c in p] for p in s['parts']]
    return S,q,k,np.array([t,b,r])*k
if __name__=='__main__':
    for n in N:
        if only and n not in only:continue
        S,q,k,(t,b,r)=fitted(n);hw,hh=HALF[KIND.get(n,'violet')];c=(t+b)/2;M=np.array([[hw,0],[0,-hh]])@np.linalg.inv(np.c_[r-c,t-c]);g=np.sqrt(abs(np.linalg.det(M)))
        for w in S:
            for s in w['strokes']:s['parts']=[[[*(M@(np.array(a[:2])-c)+MID),*(v*g for v in a[2:])] for a in p] for p in s['parts']]
        for w in S:                              # small letters keep their narrow gaps: laid down as outlines, not run together as the big pen's are
            for s in w['strokes']:
                if 'thin' not in s['opt']:continue
                G=unary_union([draw.sweep(p,1.2,(False,False)) for p in s['parts']]).buffer(.6).buffer(-.6);assert G.geom_type=='Polygon',(n,s['name']);s['parts']=[[list(map(float,v)) for v in r.simplify(.25).coords[:-1]] for r in(G.exterior,*G.interiors)];s['opt']={'cut'}
        draw.write(S,D+f'pier/{n}.draw',f"# a name on the front's piers, drawn stroke by stroke after its photos ({', '.join(N[n][2])}; pier-near-notes.txt, pier-near-draw.py; NOTES.md); units: thousandths of the cell's height, 0.78 m")
        S=draw.read(D+f'pier/{n}.draw');H=np.zeros((1000,795),np.uint8)
        for w in S:
            for p,G in draw.pieces(w):
                for R in draw.rings(G):
                    z=np.zeros_like(H);cv2.fillPoly(z,[np.int32(np.round(v)) for v in R],255);H|=z
        A=np.linalg.inv(M);T=np.c_[A/k,(c-A@np.array(MID))/k];f=cv2.warpAffine(q,T,(795,1000),flags=cv2.INTER_CUBIC|cv2.WARP_INVERSE_MAP);o=f.copy();cs,_=cv2.findContours(H,cv2.RETR_CCOMP,cv2.CHAIN_APPROX_NONE);cv2.drawContours(o,cs,-1,(0,0,255),2);h=int(hh)+25
        cv2.imwrite(f'{W}/o-{n}.png',np.hstack([v[500-h:500+h,40:755] for v in(f,o,cv2.cvtColor(H,cv2.COLOR_GRAY2BGR))]));print(n,sum(len(w['strokes']) for w in S),'strokes')
