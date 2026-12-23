"""What a laid-out thuluth text (table.py) can be given at the end, as the tile bands of the 14th c. solar in Shiraz have it:
cross: the uprights are drawn on to the field's upper edge even across the strokes of the words above; never through a dot, a hamza or the name «الله», never along another stroke,
always with the head standing clear. near: the vowel signs are set anew, each where its own letter is the nearest one; one that finds no such place is left out and named.
Positions are measured on the outlines as they are drawn, not on cells. Used by table.py."""
from shapely.affinity import translate
from shapely.geometry import Polygon, box as rect
from shapely.ops import unary_union
from shapely.strtree import STRtree
import numpy as np
from PIL import Image, ImageDraw
from hand import C, HEAD, LOW, box, flat, ismark, outline, shape, stretched, tall
HOLY = {'الله', 'لله', 'بالله', 'والله', 'اللهم', 'ولله', 'فالله', 'تالله'}
BOWL = ('tah', 'zah')

def solid(cs, x, y, f, fat):
    q = [Polygon([(x + a * f, y + b) for a, b in flat(c)]).buffer(0) for c in cs]
    return unary_union(q).buffer(fat) if q else Polygon()

def uprights(r, words, lay, top, bare, high, pen=45):
    """draws them on; gives the body and the dots of every letter as they then stand"""
    G = r['g']; body, small = [], []
    for n, x, y, d, f in G:
        b, m = stretched(n, d); body.append(solid(b, x, y, f, pen)); small.append(solid(m, x, y, f, 30))
    stay, holy, n0, n1 = set(), set(), 0, 0
    for t, row, (a, b) in zip(words, lay, r['stand']):
        if bare(t) in HOLY: holy |= set(range(a, b))
        for p, q in zip(shape(t)[0], row):
            if len(q) > 4 and (q[4].get('stay') or q[4].get('low')): stay |= set(range(a, a + len(p)))
            a += len(p)
    for i, (n, x, y, d, f) in enumerate(G):
        if not high(n) or i in stay: continue
        b = box(stretched(n, d)[0]); up = top - (y + max(box(sum(stretched(n, d), []))[3], b[3]))
        if up <= 120: continue
        n0 += 1; X0, _, X1, _ = body[i].bounds; js = [j for j in range(len(G)) if j != i and any(not q.is_empty and q.bounds[0] < X1 + 700 and q.bounds[2] > X0 - 700 for q in (body[j], small[j]))]
        tb = [body[j] for j in js]; ts = [small[j] for j in js] + [body[j] for j in js if j in holy]
        for e in range(int(up // 20) * 20, 100, -20):       # as high as it goes
            nb, nm = stretched(n, d + e); a = solid(nb, x, y, f, pen); lo = y + b[3] - 40; new = a.intersection(rect(a.bounds[0] - 9, lo, a.bounds[2] + 9, 1e5)); head = a.intersection(rect(a.bounds[0] - 9, y + box(nb)[3] - HEAD, a.bounds[2] + 9, 1e5)).buffer(40); mark = solid(nm, x, y, f, 60)
            if any(new.buffer(20).intersects(q) for q in ts) or any(head.intersects(q) for q in tb) or (nm and any(mark.intersects(q) for q in tb + ts)): continue
            if any(new.intersection(q).area > 34000 for q in tb): continue      # along another stroke, not across it
            G[i][3] = d + e; body[i], small[i] = a, solid(nm, x, y, f, 30); n1 += 1; break
    for i in range(len(G) - 1):               # the hamza of a tooth keeps clear of the arm of the kaf that follows
        if 'hamza' in G[i][0] and G[i + 1][0].startswith('kaf') and '@' not in G[i][0]: G[i][0] += '@-110'; small[i] = solid(stretched(G[i][0], 0)[1], *G[i][1:3], G[i][4], 30)
    return body, small, (n1, n0)

def signs(r, words, top, body, small, sizes=((1, 1),), clear=34, under=1300, side=0):
    """sizes: (size, breadth) of the signs, the first that finds room is taken; the breadth is for fatha and kasra only, which old bands draw long. clear: free ground round a sign;
    under: how far down from a sign beside a stem no other letter may stand (several: the first is tried first, the next only where nothing was found);
    side: a sign over a letter has nobody else's stroke so close above it, a sign under one nobody's so close below: it would be read as that one's"""
    G = r['g']; new, stand, own, fixed, todo, lost = [], [], [], [], [], []
    for wi, (t, (a, b)) in enumerate(zip(words, r['stand'])):
        P, marks = shape(t); cl = [g[2] for p in P for g in p]; assert len(cl) == b - a, t; s0 = len(new); new += G[a:b]; own += body[a:b]; fixed += small[a:b]; stand.append([s0, len(new)])
        for m in marks:
            i = max(range(len(cl)), key=lambda q: (cl[q] <= m['cl'], cl[q])); todo.append((not m['g'].startswith('shadda'), wi, m['g'], s0 + i, new[s0 + i][0].startswith('lamwithalef') and not set(t[cl[i]:m['cl'] + 1]) & set('اأإآٱ')))      # the lam's own sign stands on the right of a lam-alef
    full = [o.union(k) for o, k in zip(own, fixed)]; tree, dots = STRtree(own), STRtree(fixed); put, found = [], [[] for _ in words]
    def seat(name, i, right, under):
        n, x, y, d, f = new[i]; b = own[i].bounds; m = solid(outline(name)[1], 0, 0, 1, 14); mb = m.bounds; w, hh = mb[2] - mb[0], mb[3] - mb[1]; low = name.split('*')[0] in LOW; d_ = None if fixed[i].is_empty else fixed[i].bounds; bowl = n.startswith(BOWL); stemmed = tall(n) and not low and not bowl
        if bowl and not low:                  # over its bowl, on the right of the stem (za: beside or over its dot)
            stem = own[i].intersection(rect(b[0], y + 750, b[2], y + 1000)).bounds or b; K = [(k + e / 40, stem[2] + 45 + e, y + 560 + 40 * k) for k in range(12) for e in range(0, 200, 40)]
        elif stemmed:                         # beside the stem, as high as need be
            stem = own[i].intersection(rect(b[0], y + 500, b[2], y + 900)).bounds or b
            K = [(k * .5 + (40 if side else 0), sx, yy) for k, yy in enumerate(range(int(y + 480), int(min(top - hh, b[3] - 350)), 60)) for side, sx in ((0, stem[0] - w - 45), (1, stem[2] + 45)) if side or not right]
        else:
            y0 = (min(b[1], d_[1] if d_ and d_[1] < y - 100 else 1e9) - hh - 45) if low else (max(b[3], d_[3] if d_ else -1e9) + 45); cx = (b[0] + b[2]) / 2 - w / 2; wide = max(150, (b[2] - b[0]) * .5)
            K = [(abs(ex) / 40 + ey / 25, cx + ex, y0 + (-ey if low else ey)) for ex in range(-int(wide), int(wide) + 1, 45) for ey in range(0, 420, 40)]
        near = [(p, j) for p, j in put if p.bounds[0] < b[2] + 900 and p.bounds[2] > b[0] - 900]
        for _, sx, sy in sorted(K):
            q = translate(m, sx - mb[0], sy - mb[1]); qb = q.bounds
            if qb[1] < 25 or qb[3] > top or qb[0] < 0: continue
            hit = q.buffer(clear)
            if any(own[j].intersects(hit) for j in tree.query(hit)) or any(fixed[j].intersects(hit) for j in dots.query(hit)) or any(hit.intersects(p) for p, _ in near): continue
            mine = q.distance(own[i]); far = q.buffer(130 if stemmed else mine * (1.0 if name.startswith('shadda') else 1.12) + 6)
            if any(j != i and own[j].intersects(far) for j in tree.query(far)): continue
            if stemmed:                       # over another letter it would be read as that one's
                below = rect(qb[0], qb[1] - under, qb[2], qb[1])
                if any(j != i and own[j].intersects(below) for j in tree.query(below)): continue
            if side and not stemmed:
                yonder = rect(qb[0], qb[1] - side, qb[2], qb[1]) if low else rect(qb[0], qb[3], qb[2], qb[3] + side)
                if any(j != i and own[j].intersects(yonder) for j in tree.query(yonder)): continue
            if any(j != i and p.distance(q) < max(70, side) for p, j in near): continue      # another sign of the same letter may stack on it; that of another letter keeps off
            put.append((q, i)); return [name, sx - mb[0], sy - mb[1], 0, 1.0]
    for _, wi, name, i, right in sorted(todo, key=lambda q: q[:2]):
        long = name in ('fatha', 'kasra'); at = None
        for u, (z, l) in ((u, q) for u in (under if isinstance(under, (list, tuple)) else (under,)) for q in dict.fromkeys((z, l if long else 1) for z, l in sizes)):
            at = seat(name if z == l == 1 else f'{name}*{z}' if l == 1 else f'{name}*{z}*{l}', i, right, u)
            if at: found[wi].append(at); break
        if not at: lost.append(f'{words[wi]}: {name}')
    out, st = [], []
    for (a, b), fs in zip(stand, found): s0 = len(out); out += new[a:b] + fs; st.append((s0, len(out)))
    ink = r['ink']; im = Image.new('1', (ink.shape[1], ink.shape[0])); D = ImageDraw.Draw(im)      # what is covered now, for the small signs in the gaps
    for q in [*full, *(p for p, _ in put)]:
        for g in getattr(q, 'geoms', [q]):
            if g.is_empty: continue
            D.polygon([(a / C, ink.shape[0] - b / C) for a, b in g.exterior.coords], fill=1)
    r.update(g=out, stand=st, ink=np.array(im), lost=lost); return len(todo) - len(lost), len(todo)

def finish(r, words, lay, h, bare, high, cross=None, near=True, sizes=((1, 1),), clear=34, pen=45, under=1300, side=0):
    full = h / r['k'][1]
    if cross: body, small, (a, b) = uprights(r, words, lay, full - cross, bare, high, pen); print(f'   {a} of {b} short uprights drawn on')
    else: body = [solid(stretched(n, d)[0], x, y, f, pen) for n, x, y, d, f in r['g']]; small = [solid(stretched(n, d)[1], x, y, f, 30) for n, x, y, d, f in r['g']]
    if near: a, b = signs(r, words, full - 30, body, small, sizes, clear, under, side); print(f'   {a} of {b} vowel signs stand by their own letter')
