"""The first panel, read before read.py was made of it: A3Pa on the Tachara's western stairs (flat pictures w/t537.png, w/opins.png by hand)."""
import json,cv2,numpy as np,sys
from cun import *; from align import *
S=seq('Q007281'); print(len(S),[s[0] for s in S[:20]]); print({s[0] for s in S}-set(lex()))
# this copy against the edition's: x-š-ç-a, no a before ç (line 11, clear on both photographs)
names=[q[0] for q in S]
for i in range(len(S)):
    if names[i:i+5]==['x','š','a','ç','a']: del S[i+2]; print('taken out at',i+2); break
names=[q[0] for q in S]
im=cv2.imread('w/t537.png')
# rules: a straight line through each rule's peaks in six stretches
from rules import rules
xs,P=rules(im,200,1640,60,3600,100,8); tot=np.mean(P,axis=0)
from scipy.signal import find_peaks
p,_=find_peaks(tot,distance=60,prominence=1.5); p=[q for q in p if 210<q<3600]; R=[]
for q in p:
    c=(xs[:-1]+xs[1:])/2; y=[q-14+int(P[i][q-14:q+15].argmax()) for i in range(len(c))]; w=[P[i][int(t)] for i,t in enumerate(y)]
    for _ in range(3):
        b,a=np.polyfit(c,y,1,w=w); r=np.abs(a+b*c-y); w=np.array(w)*(r<4)+1e-3
    R.append((float(a),float(b)))
R.insert(0,(R[0][0]-100,R[0][1]))
print(len(R)-1,'lines',[ (round(a),round(b,4)) for a,b in R][::6])
json.dump(R,open('w/a3pa-rules.json','w'))
T=[l.split() for l in open('a3pa.txt')]; flat=[k for l in T for k in l]
if flat!=names:
    import difflib
    for o in difflib.SequenceMatcher(None,names,flat).get_opcodes():
        if o[0]!='equal': print('EDITION/STONE',o,names[o[1]-3:o[2]+3],flat[o[3]-3:o[4]+3])
    raise SystemExit('the lines and the edition differ')
E={}; c=0
for l,t in enumerate(T): c+=len(t); E[l]=c
F=['w/t537.png','w/opins.png']; 
from fit import *; import align,pickle
L=lex(); A=run(F,R,S,110,1668,verbose=False,ends=E,lx=L)
for it in range(3):
    A=run(F,R,S,110,1668,verbose=False,ends=E,lx=L,M=learn(F,R,A,lx=L))
    L=classes(F,R,A,L,least=.3 if it==0 else .38)
A=run(F,R,S,110,1668,verbose=False,ends=E,lx=L,M=learn(F,R,A,lx=L)); json.dump(A,open('w/a3pa.json','w')); json.dump({k:L[k] for k in L},open('w/lex-a3pa.json','w'))
H=json.load(open('a3pa-hand.json'))     # places set by hand where the stone is broken or the fit went to a neighbour: "line,number": [x0,x1]
for q,(a,b) in H.items(): l,i=map(int,q.split(',')); A[l-1][i-1][2:4]=[a,b]
Z=singles(F,R,A,L,fixed={tuple(int(c)-1 for c in q.split(',')) for q in H}); json.dump(Z,open('w/a3pa-wedges.json','w'))
print('single signs', np.mean([z[5] for r in Z for z in r]))
for r in Z: print(' '.join(f"{z[1]}{'' if z[5]>.5 else '?' if z[5]>.35 else '!'}" for z in r))
