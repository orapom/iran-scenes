"""Names of God in the enamel ovals of the zarih's gilt flowers, stroke by stroke after the photo: each oval laid upright (750 x 1000 units), the strokes of zarih-names-notes.txt moved onto the middle of the ink (draw.py), their breadths as noted.
-> zarih-names/<id>.draw, and with a work folder the pictures photo | photo with our edge | ours, and one for a blind reader.   Four more, drawn before: zarih-medallions.py.
  python3 zarih-names-draw.py <folder with os1574.jpg, os1415.jpg> <folder with 295-1.jpg> <work folder> [ids]      from the repo's root; the photos stay outside the repo"""
import sys,os,cv2,numpy as np
sys.path.insert(0,'src/lib/script/bake');import draw
S,E,W=sys.argv[1:4];only=sys.argv[4:];D='src/scenes/alaeddin-hossein-shrine/letters/';K=.65;M=60      # K: this pen is broader than draw.py looks for
# the oval's blue field on the photo: file, middle, half axes, tilt in degrees
AT={'daim':('os1574',2289,640,82,114,3),'raziq':('os1574',2796,622,83,114,3),'nafi':('os1574',191,736,74,114,-2),'ghiyath':('os1574',3833,577,82,108,-6),'sahib':('os1574',4330,569,75,108,0),'imad':('os1574',1242,688,82,113,3),
'allah':('os1415',564,99,59,84,2),'jami':('295-1',1615,204,44.5,56,0),'sami':('295-1',1358,210,44.5,56,0),'mannan':('295-1',573,217,45.5,56,0),'radd':('295-1',310,222,44.5,55,0),'rafi':('295-1',36,219,44.5,55,0)}
pics={}
def oval(n):
    f,x,y,a,b,t=AT[n];p=(S if f[0]=='o' else E)+'/'+f+'.jpg';pics.setdefault(p,None)
    if pics[p] is None:pics[p]=cv2.imread(p)
    t=np.radians(t);c,s=np.cos(t),np.sin(t);A=np.array([[c*a/375,-s*b/500],[s*a/375,c*b/500]]);o=np.array([x,y])-A@[375+M,500+M]
    return cv2.warpAffine(pics[p],np.c_[A,o],(750+2*M,1000+2*M),flags=cv2.INTER_CUBIC|cv2.WARP_INVERSE_MAP)
def ink(q):
    I=cv2.GaussianBlur(q.min(2).astype(np.float32),(0,0),4);y,x=np.mgrid[0:1000+2*M,0:750+2*M];m=((x-375-M)/365)**2+((y-500-M)/490)**2<1;lo,hi=np.percentile(I[m],[30,93]);I=((I-lo)/(hi-lo)).clip(0,1.1);I[~m]=0;return I
N={};cur=None
for l in open(D+'zarih-names-notes.txt',encoding='utf-8'):
    if l.startswith('@'):cur=N[l.split()[1]]=[]
    elif l.strip() and l[0]!='#':cur.append(l)
def breadths(s):      # b= a= z= of the notes; a point's own breadth rules
    o={v[0]:float(v[2:]) for v in s['opt'] if v[1:2]=='='};s['opt']={v for v in s['opt'] if v[1:2]!='='};b=o.get('b')
    if b is None:return
    P=s['parts']
    for i,p in enumerate(P):
        for j,q in enumerate(p):
            if len(q)<3:q.append(o.get('a',b) if i==0 and j==0 else o.get('z',b) if i==len(P)-1 and j==len(p)-1 else b)
def scale(S,k,d=0):
    for w in S:
        for s in w['strokes']:s['parts']=[[[(q[0]+d)*k,(q[1]+d)*k,*[v*k for v in q[2:]]] for q in p] for p in s['parts']]
os.makedirs(D+'zarih-names',exist_ok=True);os.makedirs(W+'/read',exist_ok=True)
for i,(n,L) in enumerate(N.items()):
    if only and n not in only:continue
    open(W+'/n.txt','w',encoding='utf-8').write(''.join(L));S_=draw.read(W+'/n.txt');q=oval(n);I=ink(q);free=[]
    for w in S_:
        for s in w['strokes']:
            breadths(s)
            if draw.ISDOT(s['name']):s['parts']=[[[a,b] for a,b,*_ in p] for p in s['parts']]
            elif 'area' not in s['opt'] and draw.small(s['name']) or s['opt']&{'area'}:s['opt'].add('fix');free.append(s)
    scale(S_,K,M);draw.LEVEL=.5;J=cv2.resize(I,None,fx=K,fy=K,interpolation=cv2.INTER_AREA);draw.fit(S_,J);scale(S_,1/K)
    for w in S_:
        for s in w['strokes']:
            if not s['opt']&{'fix','area'} and not draw.ISDOT(s['name']):      # a hand draws calmer than a small photo's edge
                for j,p in enumerate(s['parts']):
                    Q=draw.curve(p,2.5);Q[:,:2]=draw.calm(Q[:,:2],7.);s['parts'][j]=draw.thin(Q,1.2).tolist()
            s['parts']=[[[a-M,b-M,*c] for a,b,*c in p] for p in s['parts']]
            if draw.ISDOT(s['name']):s['parts']=[[[a,b,40.] for a,b,*_ in p] for p in s['parts']]
            s['opt']-={'fix'}
    draw.write(S_,D+f'zarih-names/{n}.draw',f'# a name in a gilt flower of the zarih, drawn stroke by stroke after its photo (zarih-names-notes.txt, zarih-names-draw.py; NOTES.md). Units: thousandths of the blue oval\'s height; the oval fills 0..750 x 0..1000')
    R=(draw.raster(S_,-M,750+M,1,'ivory',M)*255).astype(np.uint8);R=R[:1000+2*M,:750+2*M];o=q.copy();cs,_=cv2.findContours((R>127).astype(np.uint8),cv2.RETR_CCOMP,cv2.CHAIN_APPROX_NONE);cv2.drawContours(o,cs,-1,(0,0,255),2);r=cv2.cvtColor(R,cv2.COLOR_GRAY2BGR);cv2.ellipse(r,(375+M,500+M),(375,500),0,0,360,(120,60,30),2)
    cv2.imwrite(f'{W}/o-{n}.png',np.hstack([q,o,r]));cv2.imwrite(f'{W}/read/{i+1:02d}.png',R)
    A=(I>.5);B=R>127;d=cv2.distanceTransform((~A).astype(np.uint8),2,5);print(n,'share of ours within 30 units of the ink %.3f'%(d[B]<=30).mean())
