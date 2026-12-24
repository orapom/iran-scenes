"""The long band of the east face, sura 76 from the end of verse 11's second word on and the closing words: insan-notes.txt -> insan.draw, and its measure against the photo's ink. The strokes were led along the ink of c2017-4 by
band-trace.py, breadths included, so nothing is moved here (draw.py's fit would only shift them again). Only a dot given to a letter is a dot; every other small piece of ink is followed round its own edge (`fill`; pale ones pen=dim), long slanting
ones are laid by the pen (`fatha`, `kasra`), what is under 14 units across and the border's beads are left out.
  python3 insan-draw.py <work dir with insan-wide.npy: 1120 rows, column 0 = x -200; never committed> [out.draw]      from the repo's root"""
import sys,cv2,os,numpy as np
sys.path.insert(0,'src/lib/script/bake');import draw
from scipy.ndimage import distance_transform_edt,binary_dilation,gaussian_filter1d
from shapely.geometry import Polygon
from shapely.validation import make_valid
X0=-200;D='src/scenes/alaeddin-hossein-shrine/letters/'
def paint(M,g,v=1):
    for p in draw.rings(g):
        q=[np.round(np.array(r)-[X0,0]).astype(np.int32) for r in p];x0,y0=np.maximum(q[0].min(0)-2,0);x1,y1=q[0].max(0)+3
        if x1<=x0 or y1<=y0:continue
        t=np.zeros((y1-y0,x1-x0),np.uint8);cv2.fillPoly(t,[r-[x0,y0] for r in q],1);u=M[y0:y1,x0:x1];u[t[:u.shape[0],:u.shape[1]]>0]=v
def field(I):          # the writing's ground, without the border's beads and the panel of scrolls at the left end
    x=np.arange(I.shape[1])+X0;y=np.arange(1000)[:,None];return (y>np.interp(x,[-100,0,60,150,3000,12000,15000,20000,24865],[330,330,140,26,48,76,90,97,100]))&(y<np.interp(x,[-100,-20,60,12000,24865],[640,860,952,983,988]))&(x>-90)
def small(s):          # a traced piece that is no letter: laid anew from the ink
    if draw.ISDOT(s['name']) or s['name'] in('drop','fill') or 'pen=dim' in s['opt']:return True
    if 'fix' in s['opt']:return False          # drawn by hand
    P=np.array([q[:2] for p in s['parts'] for q in p]);return s['name']=='stroke' and np.hypot(*np.ptp(P,axis=0))<175 and np.hypot(*np.diff(P,axis=0).T).sum()<215
TIE=.27
def loose(I,letters,lev=.5,skip=None):          # the pieces of ink that stand clear of the letters: mask, box, area, how bright
    M=np.zeros(I.shape,np.uint8)
    for s in letters:paint(M,draw.shape({**s,'word':[]}))
    if skip is not None:M|=skip
    m=((I>lev)&field(I)&~binary_dilation(M,iterations=5)).astype(np.uint8);m=cv2.morphologyEx(m,cv2.MORPH_OPEN,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(11,11)));n,Z,st,ce=cv2.connectedComponentsWithStats(m,connectivity=4);o=[]
    for i in range(1,n):
        x,y,w,h,a=st[i]
        if a<200:continue
        b=Z[y:y+h,x:x+w]==i;k=binary_dilation(np.pad(b,6),iterations=4);F=np.zeros(k.shape,np.float32);Y0,Xa=max(0,y-6),max(0,x-6);c=I[Y0:y+h+6,Xa:x+w+6];F[Y0-y+6:Y0-y+6+c.shape[0],Xa-x+6:Xa-x+6+c.shape[1]]=c;Mk=np.zeros(k.shape,bool);c=M[Y0:y+h+6,Xa:x+w+6]>0;Mk[Y0-y+6:Y0-y+6+c.shape[0],Xa-x+6:Xa-x+6+c.shape[1]]=c
        w=np.pad(b,6);rim=w&~cv2.erode(w.astype(np.uint8),np.ones((3,3),np.uint8)).astype(bool);tie=float((distance_transform_edt(~Mk)[rim]<=7.5).mean()) if Mk.any() else 0.          # how much of its rim lies on a letter
        G=np.where(binary_dilation(w,iterations=6)|(Mk&binary_dilation(w,iterations=9)),np.where(Mk,np.maximum(F,.75),F),0) if tie>=TIE else None          # a rest of the letter itself, reaching into it
        F=np.where(k&~Mk,F,0);r=cv2.minAreaRect(np.argwhere(b)[:,::-1].astype(np.float32));l,s=max(r[1])+1,min(r[1])+1;dt=distance_transform_edt(np.pad(b,1)).max()*2
        if dt<14:continue
        o.append(dict(F=F,x=x-6+X0,y=y-6,area=int(a),l=l,s=s,thick=dt,peak=float(np.percentile(F[F>0],85)),c=(ce[i][0]+X0,ce[i][1]),tie=tie,G=G,pts=np.argwhere(b)[:,::-1]+[x+X0,y],lev=lev))
    return o
def edge(o):          # its own edge, calm
    F=cv2.GaussianBlur(cv2.resize(o['F'],None,fx=3,fy=3,interpolation=cv2.INTER_CUBIC),(0,0),3.2);cs,_=cv2.findContours((F>o['lev']).astype(np.uint8),cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE);r=[]
    for c in cs:
        c=c[:,0].astype(float)/3-.33+[o['x'],o['y']]
        if len(c)<45:continue
        g=make_valid(Polygon(gaussian_filter1d(c,5,axis=0,mode='wrap'))).simplify(.7);r+=[[[round(a,1),round(b,1)] for a,b in p.exterior.coords[:-1]] for p in getattr(g,'geoms',[g]) if p.geom_type=='Polygon' and p.area>150]
    return r
def slant(o):          # a vowel's long slanting stroke -> two ends and a breadth
    if o['l']<78 or o['s']>46 or o['l']/o['s']<2.1 or o['area']<.6*o['l']*o['s']:return None
    P=o['pts'].astype(float);c=P.mean(0);d=np.linalg.svd(P[::3]-c,full_matrices=False)[2][0];d*=np.sign(d[0])
    if not -.95<d[1]<-.12:return None          # up to the right; upright and level ones are signs of another kind
    t=(P-c)@d;b=min(27,o['area']/o['l']*1.05);return [[round(float(v),1) for v in(*(c+d*k),b)] for k in(t.min()+6,(t.min()+t.max())/2,t.max()-6)]
def better(I,L,rests):          # where a stroke left a rest of its own ink beside it, it is laid on the ink once more; kept only if letters and ink then agree better
    C=[[draw.curve(p,4) for p in s['parts']] for s in L];n=0;hit=set()
    for o in rests:
        P=o['pts'][::7].astype(float)
        for i,c in enumerate(C):
            for k,q in enumerate(c):
                if q[:,0].min()-40<o['c'][0]<q[:,0].max()+40 and (np.hypot(q[:,None,0]-P[None,:,0],q[:,None,1]-P[None,:,1])-q[:,None,2]/2).min()<9:hit.add((i,k))
    for i,k in sorted(hit):
        s=L[i];p=s['parts'][k];Q=draw.curve(p,4)
        if len(Q)<8:continue
        a,b=int(Q[:,0].min()-70),int(Q[:,0].max()+70);a=max(a,X0);J=np.asarray(I[:,a-X0:b-X0],float);W=np.zeros(J.shape,np.uint8)
        def lay(M,z):
            for r in draw.rings(draw.shape({**s,'parts':[z],'word':[]})):
                q=[np.round(np.array(e)-[a,0]).astype(np.int32) for e in r];t=np.zeros(M.shape,np.uint8);cv2.fillPoly(t,q,1);M|=t
        for j,t in enumerate(L):
            for m,z in enumerate(t['parts']):
                if (j,m)!=(i,k) and C[j][m][:,0].max()>a and C[j][m][:,0].min()<b:lay(W,z)
        G=(J-.5)*field(I)[:,a-X0:b-X0];sc=lambda z:(lambda M:float((G*M).sum()))((lambda M:(lay(M,z),M)[1])(W.copy()))
        best,own,old=sc(p),p,sc(p);R=draw.thin(Q,2.5)
        for wide in(1,1.25):
            t=dict(name='stroke',parts=[[[x,y] for x,y,_ in R]],opt=set())
            if wide>1:t['parts']=[[[x,y,min(34,w*wide)] for x,y,w in own]]
            else:draw.fit([dict(ref='',word='',strokes=[t])],J,a,4)
            z=t['parts'][0]
            if len(z)<2 or any(len(q)<3 for q in z):continue
            c=draw.curve(z,4)
            if abs(len(c)-len(Q))>.12*len(Q)+6 or max(np.hypot(*(c[0]-Q[0])[:2]),np.hypot(*(c[-1]-Q[-1])[:2]))>16:continue
            if np.hypot(c[:,None,0]-Q[None,:,0],c[:,None,1]-Q[None,:,1]).min(1).max()>13 or np.any((c[:,1]+c[:,2]/2>992)&(c[:,1]+c[:,2]/2>(Q[:,1]+Q[:,2]/2).max()+6)):continue          # not over to a neighbour, not out of the field
            e=sc(z)
            if e>best+25:best,own=e,z
        if best>old+60:s['parts'][k]=[[round(float(v),1) for v in q] for q in own];C[i][k]=draw.curve(own,4);n+=1
    return n,len(hit)
def main():
    W=sys.argv[1];notes=(D if os.path.exists(D+'insan-notes.txt') else W+'/')+'insan-notes.txt';S=draw.read(notes);I=np.asarray(np.load(W+'/insan-wide.npy',mmap_mode='r')[60:1060]);said=[w for w in S if w['word']=='…'];S=[w for w in S if w['word']!='…'];big=[s for w in said for s in w['strokes'] if not small(s) and not all(q[1]<np.interp(q[0],[0,12000,24865],[45,85,112]) for p in s['parts'] for q in p)]
    named=[s for w in S for s in w['strokes']];dots=np.zeros(I.shape,np.uint8)
    for s in named:
        if draw.ISDOT(s['name']):
            for p in s['parts']:
                for q in p:cv2.circle(dots,(int(q[0]-X0),int(q[1])),25,1,-1)
    L=[s for s in named if not draw.ISDOT(s['name'])]+big
    for _ in range(2):print('strokes laid anew, looked at',*better(I,L,[o for o in loose(I,L,.5,dots) if o['tie']>=.2]))
    A=loose(I,L,.5,dots);cover=dots.copy()
    for o in A:
        ya,xa=max(0,o['y']),max(0,o['x']-X0);c=cover[ya:o['y']+o['F'].shape[0],xa:o['x']-X0+o['F'].shape[1]];f=o['F'][ya-o['y']:,xa-(o['x']-X0):][:c.shape[0],:c.shape[1]];c|=(f>.3).astype(np.uint8)
    B=loose(I,L,.27,binary_dilation(cover,iterations=3).astype(np.uint8));T=[np.array([q[:2] for q in p]) for s in L for p in s['parts']];X=np.concatenate(T);fill=[];tally={}
    no=[[float(v) for v in l[2:].split(',')] for l in open(notes,encoding='utf-8') if l.startswith('#! ') and l[3].isdigit()]
    for o,dim in [(o,0) for o in A]+[(o,1) for o in B if o['thick']>16 and not(o['c'][0]<95 and not 440<o['c'][1]<690)]:
        if any(np.hypot(o['c'][0]-x,o['c'][1]-y)<r for x,y,r in no):continue
        if o['tie']>=TIE:          # no sign: what a stroke left over at its own edge joins it, a pale blur is nothing
            if not dim:
                for r in edge({**o,'F':o['G']}):fill.append(dict(name='fill',parts=[r],opt={'area'}));tally['joined']=tally.get('joined',0)+1
            continue
        p=slant(o)
        if p:
            v=X-o['c'];j=np.hypot(v[:,0]*1.5,v[:,1]).argmin();n='fatha' if v[j][1]>0 else 'kasra';fill.append(dict(name=n,parts=[p],opt={'pen=dim'} if dim else set()));tally[n]=tally.get(n,0)+1;continue
        for r in edge(o):fill.append(dict(name='fill',parts=[r],opt={'area','pen=dim'} if dim else {'area'}));tally['pale' if dim else 'fill']=tally.get('pale' if dim else 'fill',0)+1
    g={}
    for s in big+fill:g.setdefault(int(s['parts'][0][0][0]//400),[]).append(s)
    S+=[dict(ref='said',word='…',strokes=g[k]) for k in sorted(g,reverse=True)];print('letters\' strokes without a name',len(big),'signs',tally)
    draw.write(S,sys.argv[2] if len(sys.argv)>2 else W+'/insan.draw','# Sura 76 from the end of verse 11\'s «فوقاهم» to its end, and the closing words, on the east face, after c2017-4 (insan-notes.txt, insan-draw.py; NOTES.md). `said …` at the end: small signs, and strokes not given to a letter. Units: thousandths of the height')
    R=np.zeros(I.shape,np.uint8);P=np.zeros_like(R)
    for w in S:
        for pen,q in draw.pieces(w):paint(P if pen=='dim' else R,q)
    np.save(W+'/insan-ours.npy',R+2*P*(R==0));F=(I>.5)&field(I)
    for x in range(0,I.shape[1],2500):
        a_=F[:,x:x+2500];b_=R[:,x:x+2500]>0;a,b=distance_transform_edt(~b_)[a_],distance_transform_edt(~a_)[b_];print(x+X0,f'photo near ours {(a<=30).mean():.3f}, ours near the photo {(b<=30).mean():.3f}; within 1 %: {(a<=10).mean():.3f} / {(b<=10).mean():.3f}')
if __name__=='__main__':main()
