"""The three long panels of the east face (east-hamd, east-salam, east-izza: «بسمه تعالى» and 37:182, 181, 180), drawn after c2017-4 laid flat. <id>-notes.txt says which letter runs where. The field is only
0.31 m high and the pen broad for it (about 55 thousandths), twice the pen draw.py's fit looks for: the fit is done at half the size.
  python3 east-hamd-draw.py <id> <work dir with ink.npy (never committed)>      from the repo's root, -> <id>.draw"""
import sys, cv2, numpy as np
sys.path.insert(0, 'src/lib/script/bake'); import draw
D = 'src/scenes/alaeddin-hossein-shrine/letters/'; id, W = sys.argv[1:3]
HEART = [(0, -26), (18, -34), (36, -33), (45, -18), (36, 2), (16, 28), (5, 50, 1), (-5, 50, 1), (-16, 28), (-36, 2), (-45, -18), (-36, -33), (-18, -34)]
SHADDA = [[(-40, -20, 10), (-38, 6, 17), (-22, 17, 17), (-4, 8, 14), (-2, -14, 10)], [(-2, 8, 14), (14, 18, 17), (32, 8, 17), (40, -24, 11)]]
I = np.load(f'{W}/ink.npy').astype(np.float32)[60:1060, 60:-60]; J = cv2.resize(cv2.GaussianBlur(I, (0, 0), 3), None, fx=.5, fy=.5, interpolation=cv2.INTER_AREA); o = []
for l in open(f'{D}{id}-notes.txt', encoding='utf-8'):
    l = l.strip()
    if not l or l[0] == '#': continue
    if l.startswith('heart'): x, y, k = map(float, l.split('|')[1].split(',')); l = 'v | ' + ' '.join(f'{x + a * k:.1f},{y + b * k:.1f}' + (',1' if c else '') for a, b, *c in HEART) + ' | cut'
    q = [v.strip() for v in l.split('|')]
    if q[-1] == 'oval':                      # a closed head: middle and breadth, half width and half height
        (x, y, b), (rx, ry) = [tuple(map(float, v.split(','))) for v in q[1].split()]; l = f'{q[0]} | ' + ' '.join(f'{x + rx * np.cos(a):.1f},{y + ry * np.sin(a):.1f},{b:g}' for a in np.linspace(-.6, 2 * np.pi - .3, 17)) + ' | fix round'
    if q[0] == 'shadda' and ' ' not in q[1]: x, y, k = map(float, q[1].split(',')); l = 'shadda | ' + ' / '.join(' '.join(f'{x + a * k:.1f},{y + b * k:.1f},{c * k * 1.15:.1f}' for a, b, c in s) for s in SHADDA) + ' | whole'
    if q[0] == 'drop': l = f'leaf | {q[1]} | pen=pale'
    o.append(l)
open(f'{W}/{id}.raw', 'w', encoding='utf-8').write('\n'.join(o) + '\n'); S = draw.read(f'{W}/{id}.raw')
def times(k):
    for w in S:
        for s in w['strokes']:
            for p in s['parts']:
                for q in p: q[:] = [v * k if i < 2 or 'cut' not in s['opt'] else v for i, v in enumerate(q)]
pale = {id_: s for w in S for s in w['strokes'] if (id_ := __builtins__.id(s)) and 'pen=pale' in s['opt']}
for s in pale.values(): s['opt'].add('fix')
for w in S:
    for s in w['strokes']:
        if draw.small(s['name']) and not s['opt'] & {'cut', 'fix'}: s['opt'].add('whole')
times(.5); draw.LEVEL = .42; draw.fit(S, J)
for w in S:
    for s in w['strokes']:
        if s['opt'] & {'cut', 'whole', 'fix'}: continue
        if draw.ISDOT(s['name']): s['parts'] = [[[q[0], q[1], q[2] if len(q) > 2 else 23.] for q in p] for p in s['parts']]; continue
        for p in s['parts']:
            for q in p:
                if len(q) > 2: q[2] = float(np.clip(27.5 + (q[2] - 27.5) * .4, 17, 31))
times(2)
for w in S:
    for s in w['strokes']:
        s['opt'] -= {'fix'}
        b = draw.shape({**s, 'word': []}).bounds
        if draw.small(s['name']) or draw.ISDOT(s['name']):      # nothing runs over the field's two edges
            d = min(0, 985 - b[3]) + max(0, 12 - b[1])
            for p in s['parts']:
                for q in p: q[1] += d
        else:
            for p in s['parts']:
                for q in p: q[1] = float(np.clip(q[1], 6, 982 - .5 * (q[2] if len(q) > 2 else 54)))
from shapely.ops import unary_union; from shapely.geometry import Polygon
G = unary_union([g for w in S for pen, g in draw.pieces(w) if pen == 'ivory'])          # pinholes a stroke leaves inside a closed head are filled
for g in getattr(G, 'geoms', [G]):
    for r in g.interiors:
        h = Polygon(r)
        if h.area > 1100: continue
        w, s = min(((w, s) for w in S for s in w['strokes'] if not s['opt'] & {'cut', 'pen=pale'} and not draw.small(s['name']) and not draw.ISDOT(s['name'])), key=lambda v: draw.shape({**v[1], 'word': []}).distance(h.centroid))
        w['strokes'].append(dict(name=s['name'].split('~')[0] + '~(fill)', parts=[[list(c) for c in h.convex_hull.buffer(5).simplify(.5).exterior.coords[:-1]]], opt={'cut'}, word=w['strokes']))
draw.write(S, f'{D}{id}.draw', f'# {id}: long panel of the east face, Shiraz, shrine of Sayyid Ala al-Din Husayn; drawn after a photo laid flat ({id}-notes.txt, east-hamd-draw.py). Units: thousandths of the field\'s height, x from its left tip')
draw.check(S, I, 0, I.shape[1], f'{W}/check.png'); V = 255 - (draw.raster(S, 0, I.shape[1]) * 255).astype(np.uint8); cv2.imwrite(f'{W}/ours.png', V)
