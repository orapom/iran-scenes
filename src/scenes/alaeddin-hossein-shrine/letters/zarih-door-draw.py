"""The enamels of the zarih's gilt door: zarih-door-mid-notes.txt and zarih-door-low-notes.txt (window pixels, 2000 a metre) -> one .draw a text, 1000 units its height (0.3 m, the low ones 0.24 m). `@ id [dx dy scale]`
  python3 zarih-door-draw.py <notes.txt> [id ...]     from the repo's root"""
import sys,os
sys.path.insert(0,'src/lib/script/bake');import draw
D='src/scenes/alaeddin-hossein-shrine/letters/';K=5/3
cur=None;N={};A={}
for l in open(sys.argv[1],encoding='utf-8'):
    if l.startswith('@'):q=l.split();cur=N[q[1]]=[];A[q[1]]=[float(v) for v in q[2:]] or [0,0,K]
    elif cur is not None and l.strip() and l[0]!='#':cur.append(l)
for n,L in N.items():
    if sys.argv[2:] and n not in sys.argv[2:]:continue
    f=D+f'zarih-door-{n}.draw';open(f,'w',encoding='utf-8').write(''.join(L));W=draw.read(f);dx,dy,k=A[n]
    for w in W:
        for s in w['strokes']:s['parts']=[[[round((c+[dx,dy,0][i])*k,1) for i,c in enumerate(q)] for q in p] for p in s['parts']]
    draw.write(W,f,'# an enamel of the zarih\'s gilt door, drawn stroke by stroke over bl17 laid flat ('+os.path.basename(sys.argv[1])+'; made by zarih-door-draw.py). 1000 units = '+('0.3 m, the window 800 broad' if k==K else '0.24 m, square'))
