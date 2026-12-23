#!/usr/bin/env python3
"""The store: every letter drawn so far (drawn/*.draw), to look one up and to take it, bent a little, to a place no photo shows (README, "The store").
  take.py list [files]        a table: letter, how often it was drawn in which band, and one place of each (word, x)
  take.py show «ح» out.png    every drawing of that letter side by side, to choose from
From a script of one's own:
  import draw, take
  W = draw.read('.../zalzala-west.draw')
  w = take.put('99:8', 'يَرَهُ', (take.word(W, 'لِيُرَوْا'), ('ي', 'ر', 'dots'), -780, 0), (take.word(E, 'ذَرَّةٍ'), ('ه',), -1485, 238, {'s': (1, .8)}))
  draw.write([w], 'mine.draw')
Each part: the word it comes from, its strokes' names (None: all), how far it moves in x and y, and options: s (breadth, height; about 1), at (the point that stays when it is scaled; else its lower left
corner), as {name: new name}, drop (y0, y1): an upright keeps its head at the edge and is only drawn longer or shorter, for a word that goes to another level.
Every copy is bent by a few thousandths of its own, so that no two are the same. A drawing without breadths gets them from nib(): the rule of the broad pen.
"""
import glob, math, os, sys
import numpy as np
import draw

HERE = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../drawn/'); rng = np.random.default_rng(3)
def word(L, w, n=0): return [q for q in L if q['word'].strip('…') == w][n]
def put(ref, w, *parts):
    out = dict(ref=ref, word=w, strokes=[])
    for src, names, dx, dy, *r in parts:
        o = r[0] if r else {}; sx, sy = o.get('s', (1, 1)); a, b = rng.uniform(-3, 3, 2); ph = rng.uniform(0, 6.3); S = [s for s in src['strokes'] if names is None or s['name'] in names]
        pts = [q for s in S for p in s['parts'] for q in p]; cx, cy = o.get('at', (min(q[0] for q in pts), max(q[1] for q in pts)))
        for s in S:
            t = dict(name=o.get('as', {}).get(s['name'], s['name']), parts=[], opt=set(s['opt']) | {'fix'})
            for p in s['parts']:
                z = []
                for x, y, *br in p:
                    if 'drop' in o: y0, y1 = o['drop']; y += dy if y > y1 else dy * max(0, (y - y0) / (y1 - y0))
                    else: y = cy + (y - cy) * sy + dy
                    z.append([cx + (x - cx) * sx + dx + a * math.sin(y / 170 + ph), y + b * math.sin(x / 140 + ph), *br])
                t['parts'].append(z)
            out['strokes'].append(t)
    return out
def nib(P, full=37, least=13):               # middle line [x, y] .. -> the same with the breadth a pen of `full` leaves in each direction; the last bit of a long stroke runs thin
    Q = draw.curve(np.array([q[:2] for q in P], float), 4.0); t = np.gradient(Q, axis=0); t /= np.hypot(*t.T)[:, None] + 1e-9; b = draw.gaussian_filter1d(np.clip(np.abs(t[:, 0] * math.sin(draw.NIB) - t[:, 1] * math.cos(draw.NIB)) * full, least, full - 2), 8, mode='nearest')
    if len(Q) > 40: b = b * np.minimum(1, .45 + np.linspace(1, 0, len(Q)) * 6)
    return draw.thin(np.c_[Q, b], 1.2).tolist()
def every(files): return [(os.path.basename(f)[:-5], w, s) for f in files for w in draw.read(f) for s in w['strokes'] if '\u0620' <= s['name'][0] <= '\u06ff' and '~' not in s['name']]

if __name__ == '__main__':
    a = sys.argv[1:]; files = [f for f in a[1:] if f.endswith('.draw')] or sorted(f for f in glob.glob(HERE + '*.draw') if 'vine' not in f and 'crest' not in f); T = {}
    for f, w, s in every(files): T.setdefault(s['name'].split('(')[0], {}).setdefault(f, []).append((w['word'], round(s['parts'][0][0][0]), s, w))
    if a[0] == 'list':
        print('| Letter | ' + ' | '.join(os.path.basename(f)[:-5] for f in files) + ' |\n|---|' + '---|' * len(files))
        for n in sorted(T): print(f'| {n} | ' + ' | '.join((lambda v: f'{len(v)}: {v[0][0]} {v[0][1]}' if v else '-')(T[n].get(os.path.basename(f)[:-5], [])) for f in files) + ' |')
    elif a[0] == 'show':
        from PIL import Image, ImageDraw
        L = [v for f in T.get(a[1], {}).values() for v in f]; im = Image.new('L', (8 * 240, 260 * -(-len(L) // 8))); d = ImageDraw.Draw(im)
        for i, (n, x, s, w) in enumerate(L):
            g = draw.shape({**s, 'word': w['strokes']}); b = g.bounds; k = min(1, 220 / max(b[2] - b[0], b[3] - b[1])); X, Y = i % 8 * 240 + 10, i // 8 * 260 + 10
            for p in draw.rings(g):
                for j, r in enumerate(p): d.polygon([(X + (u - b[0]) * k, Y + (v - b[1]) * k) for u, v in r], fill=0 if j else 255)
            d.text((X, Y + 232), str(x), fill=160)
        im.save(a[2]); print(len(L), 'drawings')
