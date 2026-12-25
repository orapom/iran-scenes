"""The end of the band round the mosque's prayer niche, drawn after its photos laid flat: mihrab-frame-notes.txt says which letter runs where; our pen is laid along the lines (draw.py) and takes its place and breadth from
the ink, 16 thousandths of the field's height at most. Small marks: sh shadda, dm damma, v at x,y,size; fatha: its two ends.
  python3 mihrab-frame-draw.py <work dir with full.npy, the ink of the flat picture (never committed)>      from the repo's root, -> mihrab-frame.draw"""
import sys,importlib.util,numpy as np
D='src/scenes/alaeddin-hossein-shrine/letters/';sys.path.insert(0,'src/lib/script/bake');import draw
A=sys.argv;W=A[1];sys.argv=A[:2]
q=importlib.util.spec_from_file_location('south',D+'south-draw.py');south=importlib.util.module_from_spec(q)
try:q.loader.exec_module(south)          # the marks' shapes and the common outline
except (IndexError,FileNotFoundError):pass
R_=3000;I=np.load(f'{W}/full.npy').astype(np.float32)[60:1060,:R_];o=[]
for l in open(D+'mihrab-frame-notes.txt',encoding='utf-8'):
    if l.startswith('# READING'):break
    p=[v.strip() for v in l.split('|')]
    if l[0]=='#' or len(p)<2:o.append(l.rstrip());continue
    n,q=p[0],p[1].split()
    if n=='v':x,y,k=map(float,(q[0].split(',')+['1'])[:3]);o.append('v | '+' '.join(f'{x+a*k:.1f},{y+b*k:.1f}'+(',1' if c else '') for a,b,*c in south.HEART)+' | cut');continue
    if n in south.MARK:
        x,y,*k=map(float,q[0].split(','));k=k[0] if k else 1;N,P=south.MARK[n];o.append(f'{N} | '+' / '.join(' '.join(f'{x+a*k:.1f},{y+b*k:.1f},{w*k**.6:.1f}' for a,b,w in s) for s in P)+' | whole');continue
    if n=='fatha':(x0,y0),(x1,y1)=[tuple(map(float,v.split(','))) for v in q];o.append(f'fatha | {x0},{y0},27 {(x0+x1)/2},{(y0+y1)/2+2},28 {x1},{y1},24 | fix');continue
    if n in('dagger','ayn-small','sad-small','hah-small'):b=26 if n in('dagger','ayn-small') else 17;o.append(f'{n} | '+' '.join(v if v=='/' else f'{v},{b}' for v in q)+' | fix');continue
    if n=='sukun':x,y=map(float,q[0].split(','));o.append('sukun | '+' '.join(f'{x+24*np.cos(a):.1f},{y+27*np.sin(a):.1f},15' for a in np.linspace(.3,6.5,14))+' | fix');continue
    o.append(' | '.join([n]+p[1:]))
open(f'{W}/mf.raw','w',encoding='utf-8').write('\n'.join(o)+'\n')
S=draw.read(f'{W}/mf.raw');draw.LEVEL=.5
for w in S:
    for s in w['strokes']:
        if 'own' in s['opt']:s['opt']|={'fix'}
draw.fit(S,I)
for w in S:
    for s in w['strokes']:
        if s['opt']&{'fix','cut','whole'}:s['opt']-={'fix'};continue
        if draw.ISDOT(s['name']):s['parts']=[[[q[0],q[1],26] for q in p] for p in s['parts']];continue
        for p in s['parts']:
            for q in p:
                if len(q)>2:q[2]=float(np.clip(q[2],26,39))
                h=.5*(q[2] if len(q)>2 else 34);q[1]=float(np.clip(q[1],6,994-h if abs(p[-1][0]-p[0][0])>40 else 990))
from scipy.ndimage import gaussian_filter1d as gf
def soft(V,g,lim):           # a gaussian along the line, its ends kept, no point moved by more than lim
    n=min(len(V)-1,int(3*g));P=np.r_[2*V[0]-V[n:0:-1],V,2*V[-1]-V[-2:-n-2:-1]];Z=gf(P,g,axis=0)[n:n+len(V)];d=np.hypot(*(Z-V).T);k=np.minimum(1,lim/np.maximum(d,1e-6));k=gf(np.minimum(k,gf(k,g/2,mode='nearest')),g/3,mode='nearest')[:,None];return V+(Z-V)*k
for w in S:                 # a hand's calm line through the points the ink gave; uprights nearly straight; strokes noted with their breadth stay
    for s in w['strokes']:
        if s['opt']&{'cut','whole','own'} or draw.small(s['name']) or draw.ISDOT(s['name']):continue
        for i,P in enumerate(s['parts']):
            if len(P)<3 or any(len(q)<3 for q in P):continue
            Q=draw.curve(np.array(P,float),4.0);up=np.ptp(Q[:,1])>330 and np.ptp(Q[:,0])<75;r=max(np.ptp(Q[:,0]),np.ptp(Q[:,1]));Z=soft(Q[:,:2],60 if up else 4 if r<150 else 9,10 if up else 4 if r<150 else 15);b=gf(Q[:,2],40 if up else 12,mode='nearest');s['parts'][i]=[[round(float(v),1) for v in q] for q in draw.thin(np.c_[Z,b],.6)]
for w in S:
    for s in w['strokes']:s['opt']-={'own'}
S=south.clean(S)
draw.write(S,D+'mihrab-frame.draw','# The end of the band round the mosque\'s prayer niche, shrine of Sayyid Ala al-Din Husayn, Shiraz: last words of 2:257 and the closing sentence; drawn after its photos laid flat (mihrab-frame-notes.txt, mihrab-frame-draw.py). Units: thousandths of the field\'s height\n# as the original 2:257 النَّارِ: its shadda stands to the right of the ن, over the dot (os0101)')
draw.check(S,I,0,R_,f'{W}/mf-check.png')
import cv2;cv2.imwrite(f'{W}/ours.png',np.uint8(255-255*np.clip(draw.raster(S,0,R_),0,1)))
