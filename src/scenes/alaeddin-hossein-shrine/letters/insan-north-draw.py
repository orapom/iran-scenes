"""The zarih's north side, gilt band on blue enamel: 76:12 «صبروا» to the first half of 76:15 «عليهم» (insan-north) and the band's left end, 76:15 «أكواب» to 76:16 «قوارير» (insan-north-end). The strokes of the two notes files led along the ink of north.npy
(two photos laid flat, made in .work, never committed), their breadths fitted (draw.py) as on the south side (kas-draw.py). Small signs are strokes of our pen, moved onto the ink.
  python3 insan-north-draw.py <work dir with north.npy>      from the repo's root"""
import sys,cv2,numpy as np,subprocess
sys.path.insert(0,'src/lib/script/bake');import draw
W=sys.argv[1];D='src/scenes/alaeddin-hossein-shrine/letters/';py=sys.executable;K=.7      # this pen is broader than draw.py looks for: fitted on a sheet made smaller by that much
A=np.load(W+'/north.npy');G=A[60:1060];SG=cv2.GaussianBlur(G,(0,0),4);small=cv2.resize(G,None,fx=K,fy=K,interpolation=cv2.INTER_AREA)
PAD=200;np.save(W+'/pad.npy',np.pad(A,((0,0),(PAD,PAD))))      # trace.py wants room left of the first letter
HEAD={'insan-north':'76:12 «صبروا» to 76:15 «عليـ»','insan-north-end':'its left end, 76:15 «أكواب» to 76:16 «قوارير»'}
def size(S,k):
    for w in S:
        for s in w['strokes']:s['parts']=[[[v*k for v in q] for q in p] for p in s['parts']]
def slide(S,d):
    for w in S:
        for s in w['strokes']:
            for p in s['parts']:
                for q in p:q[0]+=d
def barb(s):      # the heads of this hand have a long barb on the right, about 130 units under the top
    P=s['parts'][0];Q=draw.curve(P,2.);T=draw.normals(Q);d=np.r_[0,np.cumsum(np.hypot(*np.diff(Q[:,:2],axis=0).T))];k=.62 if 'leaf' in s['opt'] else 1
    if d[-1]<200*k:return None
    at=lambda a,e:(lambda i:[float(v) for v in Q[i,:2]-T[i]*(Q[i,2]/2+e)])(int(np.searchsorted(d,a*k)));return [at(30,-6),at(34,0),at(80,8*k),at(124,20*k),at(130,20*k),at(150,1),at(158,-6)]
def move(s,r=16):      # a small sign goes as a whole to where the ink is
    P=np.array([q[:2] for p in s['parts'] for q in draw.curve([[*v[:2],20] for v in p],6.)]);best=(-9,0,0)
    for dx in range(-r,r+1,2):
        for dy in range(-r,r+1,2):
            x=np.clip(P[:,0]+dx,0,G.shape[1]-1).astype(int);y=np.clip(P[:,1]+dy,0,999).astype(int);v=SG[y,x].mean()-(dx*dx+dy*dy)*.0003
            if v>best[0]:best=(v,dx,dy)
    for p in s['parts']:
        for q in p:q[0]+=best[1];q[1]+=best[2]
def heads(S):      # `h=7`: the first 7 points are a round head whose eye is only a slit: laid as noted, the rest is led along the ink
    for w in S:
        for s in list(w['strokes']):
            for o in [o for o in s['opt'] if o.startswith('h=')]:
                s['opt'].discard(o);n=int(o[2:]);p=s['parts'][0];c=np.mean([q[:2] for q in p[:n]],0);f=np.r_[.88,np.full(n-3,.82),.92,1];h=dict(name=s['name'].split('(')[0].replace('~','')+'~(head)',parts=[[[*(c+(np.array(q[:2])-c)*k),46. if j<n-2 else 42.] for j,(q,k) in enumerate(zip(p[:n],f))]],opt={'st','fix','round'});w['strokes'].insert(w['strokes'].index(s)+1,h)
                if n>=len(p):s['parts']=s['parts'][1:] or [p[-2:]]
                else:s['parts'][0]=p[n-2:]
PEN={'fatha':27,'kasra':27}
for id in HEAD:
    S=draw.read(D+id+'-notes.txt');heads(S);slide(S,PAD);draw.write(S,f'{W}/{id}-n.txt');subprocess.run([py,D+'trace.py',f'{W}/{id}-n.txt',f'{W}/{id}-a.draw',W+'/pad.npy'],check=True);S=draw.read(f'{W}/{id}-a.draw');slide(S,-PAD)
    for w in S:
        for s in w['strokes']:
            if draw.small(s['name']):
                move(s);b=PEN.get(s['name'],21)
                for p in s['parts']:
                    n=len(p)
                    for i,q in enumerate(p):q[2:]=[b if n==2 else b*(.72 if i in(0,n-1) else 1.05)]
                s['opt'].add('fix')
    keep=[(s,[[list(q) for q in p] for p in s['parts']]) for w in S for s in w['strokes'] if draw.small(s['name'])]
    size(S,K);draw.fit(S,small);size(S,1/K)
    for s,p in keep:s['parts']=p
    for w in S:
        for s in list(w['strokes']):
            if draw.ISDOT(s['name']):s['parts']=[[[a,b,27.] for a,b,*_ in p] for p in s['parts']]
            elif 'area' not in s['opt'] and not draw.small(s['name']):s['parts']=[[[a,b,float(np.clip((q or [40])[0]+3,28 if 10*len(p)>50 else 20,54))] for a,b,*q in p] for p in s['parts']]
            if s['opt']&{'head','leaf'} and (b:=barb(s)):w['strokes'].insert(w['strokes'].index(s)+1,dict(name=s['name'].split('(')[0][-1]+'~(barb)',parts=[b],opt={'area'}))
        for s in w['strokes']:s['opt']-={'fix','st'}
    asis=''.join('\n'+l.rstrip() for l in open(D+id+'-notes.txt',encoding='utf-8') if l.startswith('# as the original'))
    draw.write(S,D+id+'.draw',f'# The zarih of Sayyid Ala al-Din Husayn, Shiraz, north side: {HEAD[id]}; drawn after one photo ({id}-notes.txt, insan-north-draw.py; NOTES.md). Units: thousandths of the height between its lines'+asis)
