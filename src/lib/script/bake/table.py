"""Sets a thuluth text as the original stands: every joined piece of a word at the place, breadth and height that were read
off the flattened photo (the layout table). Strokes that would run into each other are moved apart by the least that is
needed; the tall strokes are then drawn up to the field's upper edge where the photo's do; the vowel signs come last, each in
the free place nearest its letter. Used by bake.py."""
import numpy as np
from scipy.signal import fftconvolve
from hand import C, KNEE, LOW, box, grow, mv, outline, raster, shape, stretched, tall
SX = (.62, 1.5)                              # how far a piece may be drawn narrower or broader than the hand's own
BARE = str.maketrans('', '', ''.join(map(chr, [*range(0x610, 0x61b), *range(0x64b, 0x660), 0x670, 0x640, *range(0x6d6, 0x6ee)])))
bare = lambda t: t.translate(BARE)
wide = lambda cs, f: [[(o, [(x * f, y) for x, y in a]) for o, a in c] for c in cs]

def place(words, lay, w, h, photo, em, gap=5, reach=(26, 9), top=0.03, mix=30, signs=True, keep=()):
    """words: the text; lay: per word its pieces [letters, x0, x1, base line, options], in photo units (photo: breadth and
    height of the field there; x from its left, y from its upper edge); em: photo units that 1000 font units take.
    options: up: how high its tall strokes go (photo y), low: they stay as the hand draws them."""
    s = em / 1000; W, H = int(photo[0] / s / C), int(photo[1] / s / C); P = 60; ink = np.zeros((H + 2 * P, W + 2 * P), bool); wall = np.ones_like(ink); wall[P:P + H, P:P + W] = False
    items, notes = [], []
    for wi, (t, row) in enumerate(zip(words, lay, strict=True)):
        pieces, marks = shape(t); assert len(pieces) == len(row), f'{t}: {len(pieces)} pieces, the table has {len(row)}'
        ends = [min([g[2] for g in p]) for p in pieces] + [len(t)]
        for i, (p, r) in enumerate(zip(pieces, row)):
            said = bare(t[ends[i]:ends[i + 1]]); assert bare(r[0]) == said, f'{t}: the table has {r[0]}, the text {said}'
            x0 = min(box(sum(outline(n), []))[0] + x for n, x, _ in p); x1 = max(box(sum(outline(n), []))[2] + x for n, x, _ in p)
            f = (r[2] - r[1]) / s / (x1 - x0); g = round(min(SX[1], max(SX[0], f)) * 20) / 20
            if abs(g - f) > .12: notes.append(f'{t} / {r[0]}: {f:.2f} of its breadth asked, {g:.2f} drawn')
            cx = (r[1] + r[2]) / 2 / s; items.append(dict(w=wi, p=p, f=g, x=cx - (x0 + x1) / 2 * g, y=(photo[1] - r[3]) / s, o=r[4] if len(r) > 4 else {}, t=t, n=r[0], x0=x0 * g, x1=x1 * g, d={}))
    def mask(it, d=None):                    # the piece's own cells, and where its corner lies
        cs = [c for i, (n, x, _) in enumerate(it['p']) for c in mv(wide(sum(stretched(n, (d or it['d']).get(i, 0)), []), it['f']), x * it['f'], 0)]; b = box(cs)
        X0, Y1 = int(b[0] // C) - 8, int(b[3] // C) + 9; m = raster(cs, X0 * C, Y1 * C, int((b[2] - b[0]) / C) + 18, int((b[3] - b[1]) / C) + 18); return m, X0, Y1
    at = lambda X0, Y1, it: (P + H - Y1 - round(it['y'] / C), P + X0 + round(it['x'] / C))   # row, column in the big picture
    disc = lambda m, r: grow(np.pad(m, int(r) + 1), r)
    def lay_in(it, on):
        m, X0, Y1 = it['m']; r, c = at(X0, Y1, it); ink[r:r + m.shape[0], c:c + m.shape[1]] ^= m & (ink[r:r + m.shape[0], c:c + m.shape[1]] != on)
    for it in items: it['m'] = mask(it); it['want'] = (it['x'], it['y'])
    occ = np.zeros(ink.shape, np.int16)
    def add(it, v): m, X0, Y1 = it['m']; r, c = at(X0, Y1, it); occ[r:r + m.shape[0], c:c + m.shape[1]] += v * m.astype(np.int16)
    rx, ry = reach
    for turn in range(4):
        for it in items:
            if turn: add(it, -1)
            m, X0, Y1 = it['m']; big = disc(m, gap); q = int(gap) + 1; hx, hy = it['x'], it['y']; it['x'], it['y'] = it['want']; r, c = at(X0, Y1, it); r -= q; c -= q
            win = np.full((big.shape[0] + 2 * ry, big.shape[1] + 2 * rx), 1.0); R0, C0 = r - ry, c - rx; a, b, e, f = max(R0, 0), min(R0 + win.shape[0], occ.shape[0]), max(C0, 0), min(C0 + win.shape[1], occ.shape[1])
            win[a - R0:b - R0, e - C0:f - C0] = (occ[a:b, e:f] > 0) + .5 * wall[a:b, e:f]
            over = np.maximum(0, np.round(fftconvolve(win, big[::-1, ::-1].astype(float), 'valid'), 1)); yy, xx = np.mgrid[-ry:ry + 1, -rx:rx + 1]; cost = xx ** 2 + (yy * 2.2) ** 2 + mix * over
            k = np.unravel_index(np.argmin(cost), cost.shape); it['x'] += xx[k] * C; it['y'] -= yy[k] * C; it['over'] = over[k]; add(it, 1)
    for it in items:
        dx, dy = (it['x'] - it['want'][0]) * s, (it['y'] - it['want'][1]) * s
        if it['over'] > 2: notes.append(f"{it['t']} / {it['n']}: {it['over']:.0f} cells close to another stroke")
        if abs(dx) > 14 * s * C or abs(dy) > 6 * s * C: notes.append(f"{it['t']} / {it['n']}: moved {dx:.0f}, {-dy:.0f} photo units")
    # the tall strokes, a step at a time, all together
    live = [(it, i) for it in items for i, (n, *_ ) in enumerate(it['p']) if tall(n) and not it['o'].get('low')]; STEP = 80
    while live:
        go = []
        for it, i in live:
            n, gx, _ = it['p'][i]; d = it['d'].get(i, 0); cs = lambda q: mv(wide(sum(stretched(n, q), []), it['f']), gx * it['f'], 0); b = box(cs(d + STEP)); lim = photo[1] - it['o'].get('up', top * photo[1])
            if (it['y'] + b[3]) * s > lim or d >= 2400: continue
            X0, Y1 = int(b[0] // C) - 8, int(b[3] // C) + 9; w_, h_ = int((b[2] - b[0]) / C) + 18, int((b[3] - KNEE) / C) + 10
            new, old = raster(cs(d + STEP), X0 * C, Y1 * C, w_, h_), raster(cs(d), X0 * C, Y1 * C, w_, h_); more = new & ~grow(old, 1); r, c = at(X0, Y1, it); o = occ[r:r + h_, c:c + w_]
            if ((o - old > 0) & grow(more, gap)).any(): continue
            o += new.astype(np.int16) - old.astype(np.int16); it['d'][i] = d + STEP; go.append((it, i))
        live = go
    # the signs: over or under their own letter, in the nearest free place
    G = []; solid = grow(occ > 0, 2.6) | wall; sg = np.zeros_like(solid); lost = []; todo = []
    for wi, t in enumerate(words):
        mine = [it for it in items if it['w'] == wi]; keys = sorted((g[2], it, i) for it in mine for i, g in enumerate(it['p'])) if False else sorted([(g[2], j, i) for j, it in enumerate(mine) for i, g in enumerate(it['p'])]); G.append((mine, []))
        for m in shape(t)[1] if signs else []:
            cl, j, i = max(k for k in keys if k[0] <= m['cl']); it = mine[j]; n, gx, _ = it['p'][i]; body, dots = stretched(n, it['d'].get(i, 0)); f = it['f']; b = box(wide(body, f)); ox, oy = it['x'] + gx * f, it['y']
            cs = outline(m['g'])[1]; bx = box(cs); mw, mh = bx[2], bx[3]; low = m['g'] in LOW; ds = [box(wide([c], f)) for c in dots]; hi = [q[3] for q in ds if q[1] > 200]; lo = [q[1] for q in ds if q[3] < 200]
            if low: ty = min([max(b[1], -260)] + lo) - 60 - mh; tx = (b[0] + b[2]) / 2 - mw / 2
            elif tall(n): ty = KNEE + 160; tx = b[0] - mw - 60
            else: ty = max([b[3]] + hi) + 60; tx = (b[0] + b[2]) / 2 - mw / 2
            todo.append((0 if m['g'].startswith('shadda') else 1, wi, m['g'], cs, ox + tx, oy + ty, ox, oy, b))
    yy, xx = np.mgrid[-24:25, -26:27]
    for _, wi, name, cs, tx, ty, ox, oy, b in sorted(todo, key=lambda q: q[:2]):
        bx = box(cs); w_, h_ = int(bx[2] / C) + 9, int(bx[3] / C) + 9; m = grow(raster(cs, -4 * C, bx[3] + 4 * C, w_, h_), 1.6); r, c = P + H - round((ty + bx[3]) / C) - 4, P + round(tx / C) - 4
        R0, C0 = r - 24, c - 26; bad = solid | sg; win = np.ones((h_ + 48, w_ + 52)); a, z, e, f = max(R0, 0), min(R0 + win.shape[0], bad.shape[0]), max(C0, 0), min(C0 + win.shape[1], bad.shape[1])
        if z > a and f > e: win[a - R0:z - R0, e - C0:f - C0] = bad[a:z, e:f]
        over = np.round(fftconvolve(win, m[::-1, ::-1].astype(float), 'valid')); cost = (xx * 1.2) ** 2 + yy ** 2 + 1e6 * (over > 0); k = np.unravel_index(np.argmin(cost), cost.shape)
        if cost[k] >= 1e6: lost.append(f'{words[wi]}: {name}'); continue
        r, c = r + yy[k], c + xx[k]; sg[r:r + h_, c:c + w_] |= m; G[wi][1].append([name, (c + 4 - P) * C, (P + H - r - 4) * C - bx[3], 0, 1.0])
    out = [[n, it['x'] + gx * it['f'], it['y'], it['d'].get(i, 0), it['f']] for mine, sig in G for it in mine for i, (n, gx, _) in enumerate(it['p'])]
    out = []; stand = []
    for mine, sig in G:
        a = len(out)
        for it in mine:
            for i, (n, gx, _) in enumerate(it['p']): out.append([n, it['x'] + gx * it['f'], it['y'], it['d'].get(i, 0), it['f']])
        out += sig; stand.append((a, len(out)))
    allink = ((occ > 0) | sg)[P:P + H, P:P + W]
    return dict(k=[w / photo[0] * s, h / photo[1] * s], g=out, stand=stand, ink=allink, free=np.ones_like(allink), notes=notes, lost=lost)
