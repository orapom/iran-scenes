#!/usr/bin/env python3
"""The shared bake (src/lib/script/bake/bake.py) with one thing more, for texts that carry `cross`: the uprights of the lower words are drawn on to the upper edge
even where they have to cross a stroke of the word above, as c2015-minaret, bl18 and c2017-1 show them; never through a dot, a vowel sign or a hamza, never along
another upright, never through the name «الله», and with the head standing clear; `stay` in a piece's options keeps its uprights short. Then the vowel signs are set
anew, so that each stands nearest to its own letter and to no other; one that finds no such place is left out. Arguments as bake.py's."""
import os, runpy, sys
B = os.path.abspath('src/lib/script/bake'); sys.path.insert(0, B); os.environ.setdefault('SCRIPT_THULUTH', '.work/script-fonts/thuluth.ttf')
import numpy as np
from PIL import Image, ImageDraw
import table
from hand import C, HEAD, LOW, box, flat, ismark, mv, outline, shape, stretched, tall
from shapely.affinity import translate
from shapely.geometry import Polygon, box as rect
from shapely.ops import unary_union
from shapely.strtree import STRtree
plain = table.place
def solid(cs, x, y, f, fat):
    q = [Polygon([(x + a * f, y + b) for a, b in flat(c)]).buffer(0) for c in cs]
    return unary_union(q).buffer(fat) if q else Polygon()
def signs(words, r, h, body, small):
    G, top = r['g'], h / r['k'][1] - 30; new, stand, own, fixed, todo, lost = [], [], [], [], [], 0
    for wi, (t, (a, b)) in enumerate(zip(words, r['stand'])):
        P, marks = shape(t); base = [i for i in range(a, b) if not ismark(G[i][0])]; cl = [g[2] for p in P for g in p]; assert len(cl) == len(base), t
        s0 = len(new); new += [G[i] for i in base]; own += [body[i] for i in base]; fixed += [small[i] for i in base]; stand.append([s0, len(new)])
        for m in marks: todo.append((not m['g'].startswith('shadda'), wi, m['g'], s0 + max(range(len(cl)), key=lambda q: (cl[q] <= m['cl'], cl[q]))))
    tree, dots = STRtree(own), STRtree(fixed); put, found = [], [[] for _ in words]
    for _, wi, name, i in sorted(todo, key=lambda q: q[:2]):
        n, x, y, d, f = new[i]; b = own[i].bounds; m = solid(outline(name)[1], 0, 0, 1, 14); mb = m.bounds; w, hh = mb[2] - mb[0], mb[3] - mb[1]; low = name in LOW; d_ = fixed[i].bounds if not fixed[i].is_empty else None; K = []
        if n.startswith(('tah', 'zah')) and not low:      # over its bowl, on the right of the stem
            stem = own[i].intersection(rect(b[0], y + 750, b[2], y + 1000)).bounds or b; K = [(k + e / 40, stem[2] + 45 + e, y + 560 + 40 * k) for k in range(12) for e in range(0, 200, 40)]
        elif tall(n) and not low:                 # beside the stem, as high as need be
            stem = own[i].intersection(rect(b[0], y + 500, b[2], y + 900)).bounds or b
            K = [(k * .5 + (40 if side else 0), sx, yy) for k, yy in enumerate(range(int(y + 480), int(min(top - hh, b[3] - 350)), 60)) for side, sx in ((0, stem[0] - w - 45), (1, stem[2] + 45))]
        else:
            y0 = (min(b[1], d_[1] if d_ and d_[1] < y - 100 else 1e9) - hh - 45) if low else (max(b[3], d_[3] if d_ else -1e9) + 45); cx = (b[0] + b[2]) / 2 - w / 2; near = max(150, (b[2] - b[0]) * .5)
            K = [(abs(ex) / 40 + ey / 25, cx + ex, y0 + (-ey if low else ey)) for ex in range(-int(near), int(near) + 1, 45) for ey in range(0, 420, 40)]
        near = [(p, j) for p, j in put if p.bounds[0] < b[2] + 900 and p.bounds[2] > b[0] - 900]
        for _, sx, sy in sorted(K):
            q = translate(m, sx - mb[0], sy - mb[1]); qb = q.bounds
            if qb[1] < 25 or qb[3] > top or qb[0] < 0: continue
            hit = q.buffer(34)
            if any(own[j].intersects(hit) for j in tree.query(hit)) or any(fixed[j].intersects(hit) for j in dots.query(hit)) or any(hit.intersects(p) for p, _ in near): continue
            mine = q.distance(own[i])
            far = q.buffer(130 if tall(n) and not low and not n.startswith(('tah', 'zah')) else mine * (1.0 if name.startswith('shadda') else 1.12) + 6); others = [j for j in tree.query(far) if j != i and own[j].intersects(far)]
            if others: continue
            if tall(n) and not low and not n.startswith(('tah', 'zah')) and any(j != i and own[j].intersects(rect(qb[0], qb[1] - 1300, qb[2], qb[1])) for j in tree.query(rect(qb[0], qb[1] - 1300, qb[2], qb[1]))): continue      # over another letter it would be read as that one's
            # another sign of the same letter may stack on it; that of another letter keeps off
            if any(p.distance(q) < 70 and j != i for p, j in near): continue
            put.append((q, i)); found[wi].append([name, sx - mb[0], sy - mb[1], 0, 1.0]); break
        else: lost += 1
    out = []; st = []
    for (a, b), fs in zip(stand, found): s0 = len(out); out += new[a:b] + fs; st.append((s0, len(out)))
    ink = r['ink']; im = Image.new('1', (ink.shape[1], ink.shape[0])); D = ImageDraw.Draw(im)      # what is covered now, for the small signs in the gaps
    for q in [*own, *fixed, *(p for p, _ in put)]:
        for g in getattr(q, 'geoms', [q]):
            if not g.is_empty: D.polygon([(a / C, ink.shape[0] - b / C) for a, b in g.exterior.coords], fill=1)
    r['ink'] = np.array(im); r['g'], r['stand'], r['lost'] = out, st, []; print(f'  {len(todo) - lost} vowel signs by their own letters, {lost} left out')
def place(words, lay, w, h, photo, em, **o):
    cross = o.pop('cross', 0); r = plain(words, lay, w, h, photo, em, **o)
    if not cross: return r
    top = h / r['k'][1] - cross; G = r['g']
    for g in G: g[3] = 0 if g[0].startswith('zah') else g[3]        # its dot would go up with the stem, far from the letter
    body, small, own = [], [], []
    for i, (n, x, y, d, f) in enumerate(G):
        b, m = ([], outline(n)[1]) if ismark(n) else stretched(n, d)
        body.append(solid(b, x, y, f, 45)); small.append(solid(m, x, y, 1 if ismark(n) else f, 30))
    stay = set()
    for t, row, (a, b) in zip(words, lay, r['stand']):
        j = a
        for p, q in zip(shape(t)[0], row): stay |= set(range(j, j + len(p))) if len(q) > 4 and q[4].get('stay') else set(); j += len(p)
    n0 = n1 = 0; holy = {i for t, (a, b) in zip(words, r['stand']) if table.bare(t) in ('الله', 'لله', 'بالله', 'والله') for i in range(a, b)}
    for i, (n, x, y, d, f) in enumerate(G):
        if ismark(n) or not tall(n) or i in stay or n.startswith('zah'): continue
        b = box(stretched(n, d)[0]); up = top - (y + max(box(sum(stretched(n, d), []))[3], b[3])); n0 += up > 120
        if up <= 120: continue
        X0, _, X1, _ = body[i].bounds; others = [j for j in range(len(G)) if j != i and any(not q.is_empty and q.bounds[0] < X1 + 700 and q.bounds[2] > X0 - 700 for q in (body[j], small[j]))]; tb = [body[j] for j in others]; ts = [small[j] for j in others if not ismark(G[j][0])] + [body[j] for j in others if j in holy]
        for e in range(int(up // 20) * 20, 100, -20):       # as high as it goes
            nb, nm = stretched(n, d + e); a = solid(nb, x, y, f, 45); lo = y + b[3] - 40; new = a.intersection(rect(a.bounds[0] - 9, lo, a.bounds[2] + 9, 1e5)); head = a.intersection(rect(a.bounds[0] - 9, y + box(nb)[3] - HEAD, a.bounds[2] + 9, 1e5)).buffer(40)
            mark = solid(nm, x, y, f, 60) if nm else Polygon()
            if any(new.buffer(20).intersects(q) for q in ts) or any(head.intersects(q) for q in tb) or (nm and any(mark.intersects(q) for q in tb + ts)): continue
            if any(new.intersection(q).area > 40000 for q in tb): continue      # along another stroke, not across it
            G[i][3] = d + e; body[i], small[i] = a, solid(nm, x, y, f, 30); n1 += 1; break
    for i in range(len(G) - 1):       # the hamza of a tooth keeps clear of the arm of the kaf that follows
        if 'hamza' in G[i][0] and not ismark(G[i][0]) and G[i + 1][0].startswith('kaf'): G[i][0] += '@-110'; small[i] = solid(stretched(G[i][0], 0)[1], *G[i][1:3], G[i][4], 30)
    signs(words, r, h, body, small)
    print(f'  {n1} of {n0} short uprights drawn on'); return r
table.place = place
sys.argv[0] = f'{B}/bake.py'; runpy.run_path(sys.argv[0], run_name='__main__')
