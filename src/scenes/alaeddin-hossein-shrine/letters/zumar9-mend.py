"""39:9's plate: the name of God in the closing formula, drawn anew. The first film run (270.8 to 274.8 s) has a cord hanging before its alif; 45 frames of a second one (303.6 to 305.1 s, seen from the side) laid flat over it show that alif from top to foot at x 1312 to 1286.
What had been taken for the alif is the first lam. Everything else of zumar9.draw stays as it was.    python3 zumar9-mend.py      from the repo's root"""
import sys
sys.path.insert(0,'src/lib/script/bake');import draw
F='src/scenes/alaeddin-hossein-shrine/letters/zumar9.draw';N='''= said اللَّهُ
ا | 1312,26,36 1305,250,38 1296,450,37 1286,648,30 | head
ل(1) | 1176,112,34 1206,185,38 1221,240,38 1205,279,37 1166,291,37 1130,268,36 | leaf
ل(2) | 1109,124,32 1118,200,34 1130,268,37 / 1130,268,37 1088,291,36 1052,303,36 1031,275,34 1026,180,28 1028,122,22 | tip
ه | 1028,122,20 1014,170,24 1000,214,28 972,250,30 946,263,26 928,245,14
'''
import tempfile,os
t=tempfile.NamedTemporaryFile('w',suffix='.draw',delete=False,encoding='utf-8');t.write(N);t.close();A=draw.read(t.name);os.unlink(t.name)
for w in A:
    for s in w['strokes']:s['word']=w['strokes']
r=lambda q:[[round(x,1),round(y,1)] for x,y in list(q.coords)[:-1]];C=[]
for s in A[0]['strokes']:
    g=draw.shape(s);g=max(getattr(g,'geoms',[g]),key=lambda q:q.area).simplify(.4);C.append(dict(name=s['name'],parts=[r(g.exterior)]+[r(h) for h in g.interiors],opt={'cut'}))
S=draw.read(F);w=S[16];assert w['ref']=='said' and len(w['strokes'])==8;w['strokes']=C+[s for s in w['strokes'] if draw.small(s['name'])];draw.write(S,F,open(F,encoding='utf-8').readline().rstrip())
