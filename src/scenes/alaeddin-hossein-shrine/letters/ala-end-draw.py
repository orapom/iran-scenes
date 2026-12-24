"""The name of God in the lobed end of the band with sura 87: ala-end-notes.txt, our pen laid along it.   python3 ala-end-draw.py   from the repo's root, -> ala-end.draw"""
import sys
sys.path.insert(0,'src/lib/script/bake');import draw,take
D='src/scenes/alaeddin-hossein-shrine/letters/';W=draw.read(D+'ala-end-notes.txt')
for w in W:
    for s in w['strokes']:s['parts']=[[list(q) for q in take.nib(p,37,25 if i==0 and s['opt'] else 21)] for i,p in enumerate(s['parts'])]
draw.write(W,D+'ala-end.draw',"# The name of God in the lobed left end of the band with sura 87, great mirrored hall, Shiraz (ala-end-notes.txt). Units of ala.draw: thousandths of the field's height")
