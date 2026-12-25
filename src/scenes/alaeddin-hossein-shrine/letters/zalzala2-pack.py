"""Packs zalzala-w2, zalzala-e2 (the whole round each, the gold crest of the first drawings under them) and sharh2, each with its far picture. A ring closes: a word that crosses the seam is laid down a second
time, one round farther, and the frame cuts both at the same place.   python3 zalzala2-pack.py [w2 e2 sharh2 w2-flat e2-flat]      from the repo's root
-flat: the band laid out for the treasury, from the first letter to the last, no word cut (as a closed ring its seam falls in the basmala)"""
import sys,copy,os,subprocess,tempfile
sys.path.insert(0,'src/lib/script/bake');import draw
L='src/scenes/alaeddin-hossein-shrine/letters/';D='src/lib/script/drawn/';ROUND=8316;run=lambda *a:subprocess.run(a,check=True)
def pack(out,id,files,x0,n,w,h):
    run(sys.executable,'src/lib/script/bake/pack.py','draw',L+out+'.js',f'{id}={"+".join(files)}:{x0}:{x0+n}:{w}:{h}');run('node','src/lib/script/bake/far.mjs',L+out+'.js')
for a in sys.argv[1:] or ['w2','e2','sharh2']:
    if a=='sharh2':pack('sharh2','sharh',[L+'sharh2.draw'],1014,13659,8.369,.6127);continue
    if a.endswith('-flat'):
        b=a[:2];side='west' if b=='w2' else 'east';X=[q[0] for w in draw.read(L+f'zalzala-{b}.draw') for s in w['strokes'] for p in s['parts'] for q in p];x0,x1=round(min(X))-90,round(max(X))+90;C=[]
        for w in draw.read(D+f'zalzala-{side}-crest.draw'):
            Y=[q[0] for s in w['strokes'] for p in s['parts'] for q in p]
            for sh in (0,ROUND,-ROUND):
                if max(Y)+sh<x0 or min(Y)+sh>x1:continue
                c=copy.deepcopy(w)
                for s in c['strokes']:
                    for p in s['parts']:
                        for q in p:q[0]+=sh
                C.append(c)
        t=tempfile.NamedTemporaryFile('w',suffix='.draw',delete=False).name;draw.write(C,t);n=x1-x0;pack(f'zalzala-{b}-flat','zalzala',[L+f'zalzala-{b}.draw',t],x0,n,round(7.9*n/ROUND,3),.95);os.unlink(t);continue
    x0={'w2':-2658,'e2':-884}[a];W=[]                 # the same beginnings as the first drawings' files, so the bands keep their turn
    for w in draw.read(L+f'zalzala-{a}.draw'):
        X=[q[0] for s in w['strokes'] for p in s['parts'] for q in p];lo,hi=min(X)-60,max(X)+60
        for sh in (0,ROUND,-ROUND):
            if hi+sh<x0 or lo+sh>x0+ROUND:continue
            c=copy.deepcopy(w)
            for s in c['strokes']:
                for p in s['parts']:
                    for q in p:q[0]+=sh
            W.append(c)
    t=tempfile.NamedTemporaryFile('w',suffix='.draw',delete=False).name;draw.write(W,t);pack(f'zalzala-{a}','zalzala',[t,D+f'zalzala-{"west" if a=="w2" else "east"}-crest.draw'],x0,ROUND,7.9,.95);os.unlink(t)
