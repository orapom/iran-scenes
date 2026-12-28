"""Sets a thuluth text as the original stands: every joined piece of a word at the place, breadth and height that were read
off the flattened photo (the layout table). Strokes that would run into each other are moved apart by the least that is
needed; the tall strokes are then drawn up to the field's upper edge where the photo's do; the vowel signs come last, each in
the free place nearest its letter. Used by bake.py."""
import numpy as np
from scipy.ndimage import distance_transform_edt as edt
from scipy.signal import fftconvolve
import near as after
from hand import C, KNEE, LOW, box, grow, knee, mv, outline, raster, shape, stretched, tall
SX = (.62, 1.5)                              # how far a piece may be drawn narrower or broader than the hand's own
BARE = str.maketrans('', '', ''.join(map(chr, [*range(0x610, 0x61b), *range(0x64b, 0x660), 0x670, 0x640, *range(0x6d6, 0x6ee)])))
bare = lambda t: t.translate(BARE)
wide = lambda cs, f: [[(o, [(x * f, y) for x, y in a]) for o, a in c] for c in cs]

def place(words, lay, w, h, photo, em, gap=5, reach=(26, 9), top=0.03, mix=30, signs=True, room=2.6,
          cross=None, near=None, kaf=False, big=1, broad=None, sizes=((1, 1),), clear=34, pen=45, below=1300, side=0):
    """words: the text; lay: per word its pieces [letters, x0, x1, base line, options], in photo units (photo: breadth and
    height of the field there; x from its left, y from its upper edge); em: photo units that 1000 font units take.
    options: up: how high its tall strokes go (photo y), low: they stay as the hand draws them, short: they are this much shorter;
    through: they pass between and across the letters of the row above, as on interlaced bands (full: right up to the edge, whatever they cross); bare: a last yeh without dots;
    dots: [[letter, up, right], ...] the dots or hamza of its n-th letter moved so far (font units); fix: it does not give way; at: [[letter, x, y], ...] the middle of its n-th letter's dots stands at this place of the photo (such a piece does not give way either); sign: [[letter, name, x, y], ...] the vowel sign of its n-th letter stands with its middle at this place of the photo, without x and y it is left out (not with near); back: [y, x]: the last yeh is turned back and runs to x at the height y; stay: its uprights are not drawn on by cross; flat: the arm of its kaf
    is pressed down so far (font units).
    cross: how far under the upper edge (font units) the uprights end that are drawn on across the strokes above them; near: a sign only where its own letter is the
    nearest (comes with cross); sizes, clear, pen, below, side: near.py; kaf: the stem of a last kaf grows as an alif does; big: every piece so much higher than the table's em has it,
    broad: so much broader (left out: the same)."""
    if near is None: near = cross is not None
    signs = signs and not near; high = (lambda n: tall(n) or n.startswith(('arabickaf', 'kafisolated'))) if kaf else tall
    if big != 1 or broad: em *= big; k = (broad or big) / 2; lay = [[[q[0], (q[1] + q[2]) / 2 - k * (q[2] - q[1]), (q[1] + q[2]) / 2 + k * (q[2] - q[1]), *q[3:]] for q in row] for row in lay]
    s = em / 1000; W, H = int(photo[0] / s / C), int(photo[1] / s / C); P = 60; ink = np.zeros((H + 2 * P, W + 2 * P), bool); wall = np.ones_like(ink); wall[P:P + H, P:P + W] = False
    items, notes = [], []
    for wi, (t, row) in enumerate(zip(words, lay, strict=True)):
        pieces, marks = shape(t)
        if len(pieces) < len(row): pieces = [q for p in pieces for c in [[0] + [i for i in range(1, len(p)) if t[p[i][2]] == 'ء'] + [len(p)]] for q in (p[a:b] for a, b in zip(c, c[1:]))]      # a hamza after a joining letter (شيء) stands by itself if the table has it so
        assert len(pieces) == len(row), f'{t}: {len(pieces)} pieces, the table has {len(row)}'
        ends = [min([g[2] for g in p]) for p in pieces] + [len(t)]
        for i, (p, r) in enumerate(zip(pieces, row)):
            said = bare(t[ends[i]:ends[i + 1]]); assert bare(r[0]) == said, f'{t}: the table has {r[0]}, the text {said}'
            o = r[4] if len(r) > 4 else {}; end = p[-1][0]
            if 'back' in o: assert end.startswith(('yeh', 'alefmaksura')), t; p[-1][0] = f"yback:{round((o['back'][0] - r[3]) / s)}:0:{int(end.endswith('isolated'))}"
            elif o.get('bare'): p[-1][0] += '!'
            for j, *by in o.get('dots', []): p[j][0] += '@' + ','.join(map(str, by))
            if o.get('at'): o['fix'] = True
            x0 = min(box(sum(outline(n), []))[0] + x for n, x, _ in p); x1 = max(box(sum(outline(n), []))[2] + x for n, x, _ in p)
            f = (r[2] - r[1]) / s / (x1 - x0); g = round(min(SX[1], max(SX[0], f)) * 20) / 20
            if abs(g - f) > .12: notes.append(f'{t} / {r[0]}: {f:.2f} of its breadth asked, {g:.2f} drawn')
            cx = (r[1] + r[2]) / 2 / s; items.append(dict(w=wi, p=p, f=g, x=cx - (x0 + x1) / 2 * g, y=(photo[1] - r[3]) / s, o=o, t=t, n=r[0], x0=x0 * g, x1=x1 * g, d={j: -o[k] for j, q in enumerate(p) for k in ('short', 'flat') if o.get(k) and (tall(q[0]) if k == 'short' else q[0].startswith(('kafi', 'kafm')) and q[0] != 'kafisolated')}))
    for it in items:                         # dots at a place of the photo
        for j, x, y in it['o'].get('at', []):
            n, gx, _ = it['p'][j]; b = box(outline(n)[1]); it['p'][j][0] += f"@{round((photo[1] - y) / s - it['y'] - (b[1] + b[3]) / 2)},{round((x / s - it['x']) / it['f'] - gx - (b[0] + b[2]) / 2)}"
    def mask(it, d=None):                    # the piece's own cells, and where its corner lies
        cs = [c for i, (n, x, _) in enumerate(it['p']) for c in mv(wide(sum(stretched(n, (d or it['d']).get(i, 0)), []), it['f']), x * it['f'], 0)]; b = box(cs)
        X0, Y1 = int(b[0] // C) - 8, int(b[3] // C) + 9; m = raster(cs, X0 * C, Y1 * C, int((b[2] - b[0]) / C) + 18, int((b[3] - b[1]) / C) + 18)
        if d is None and it['o'].get('through'): m[:max(0, Y1 - KNEE // C)] = False
        return m, X0, Y1
    at = lambda X0, Y1, it: (P + H - Y1 - round(it['y'] / C), P + X0 + round(it['x'] / C))   # row, column in the big picture
    disc = lambda m, r: grow(np.pad(m, int(r) + 1), r)
    def lay_in(it, on):
        m, X0, Y1 = it['m']; r, c = at(X0, Y1, it); ink[r:r + m.shape[0], c:c + m.shape[1]] ^= m & (ink[r:r + m.shape[0], c:c + m.shape[1]] != on)
    for it in items: it['m'] = mask(it); it['want'] = (it['x'], it['y'])
    occ = np.zeros(ink.shape, np.int16); line = np.zeros_like(ink)          # line: turned-back yehs, which upright strokes may cross
    for it in items:
        if 'back' in it['o']: y, x = it['o']['back']; r = P + H - round((photo[1] - y) / s / C); line[r - 2:r + 3, P + int((it['want'][0] + it['x0']) / C):P + int(x / s / C)] = True
    def add(it, v): m, X0, Y1 = it['m']; r, c = at(X0, Y1, it); occ[r:r + m.shape[0], c:c + m.shape[1]] += v * m.astype(np.int16)
    rx, ry = reach
    for turn in range(4):
        for it in items:
            if it['o'].get('through') and len(it['p']) == 1 and tall(it['p'][0][0]) or it['o'].get('fix'):      # an upright that crosses stands where the photo has it
                if not turn: add(it, 1); it['over'] = 0
                continue
            if turn: add(it, -1)
            m, X0, Y1 = it['m']; big = disc(m, gap); q = int(gap) + 1; hx, hy = it['x'], it['y']; it['x'], it['y'] = it['want']; r, c = at(X0, Y1, it); r -= q; c -= q
            win = np.full((big.shape[0] + 2 * ry, big.shape[1] + 2 * rx), 1.0); R0, C0 = r - ry, c - rx; a, b, e, f = max(R0, 0), min(R0 + win.shape[0], occ.shape[0]), max(C0, 0), min(C0 + win.shape[1], occ.shape[1])
            win[a - R0:b - R0, e - C0:f - C0] = (occ[a:b, e:f] > 0) + .5 * wall[a:b, e:f] + (0 if set(it['o']) & {'back', 'through', 'short'} else .5 * line[a:b, e:f])
            over = np.maximum(0, np.round(fftconvolve(win, big[::-1, ::-1].astype(float), 'valid'), 1)); yy, xx = np.mgrid[-ry:ry + 1, -rx:rx + 1]; cost = xx ** 2 + (yy * 2.2) ** 2 + mix * over
            k = np.unravel_index(np.argmin(cost), cost.shape); it['x'] += xx[k] * C; it['y'] -= yy[k] * C; it['over'] = over[k]; add(it, 1)
    for it in items:
        dx, dy = (it['x'] - it['want'][0]) * s, (it['y'] - it['want'][1]) * s
        if it['over'] > 2: notes.append(f"{it['t']} / {it['n']}: {it['over']:.0f} cells close to another stroke")
        if abs(dx) > 14 * s * C or abs(dy) > 6 * s * C: notes.append(f"{it['t']} / {it['n']}: moved {dx:.0f}, {-dy:.0f} photo units")
    # the tall strokes, a step at a time, all together
    live = [(it, i) for it in items for i, (n, *_ ) in enumerate(it['p']) if high(n) and not it['o'].get('low') and not it['o'].get('short') and not it['o'].get('through')]; STEP = 80
    for it in sorted((q for q in items if q['o'].get('through')), key=lambda q: -q['x']):       # first the strokes that pass through the upper row: as high as their heads find room
        add(it, -1); lim = photo[1] - it['o'].get('up', top * photo[1])
        for i, (n, gx, _) in enumerate(it['p']):
            if not high(n): continue
            cs = lambda q: mv(wide(sum(stretched(n, q), []), it['f']), gx * it['f'], 0); best = None
            for d in range(2400, -241, -STEP):
                b = box(cs(d))
                if (it['y'] + b[3]) * s > lim: continue
                X0, Y1 = int(b[0] // C) - 8, int(b[3] // C) + 9; m = raster(cs(d), X0 * C, Y1 * C, int((b[2] - b[0]) / C) + 18, int((b[3] - knee(n)) / C) + 9); r, c = at(X0, Y1, it); o = occ[r:r + m.shape[0], c:c + m.shape[1]] > 0; hit = (o & m).any(1); run = most = 0
                for v in hit: run = run + 1 if v else 0; most = max(most, run)
                if it['o'].get('full'): best = (0, d, 0); break
                bad = 40 * (o & grow(m, 3))[:26].any() + max(0, most - 7) * 6 + d * -.02
                if best is None or bad < best[0]: best = (bad, d, most)
            it['d'][i] = best[1]
            if best[2] > 12: notes.append(f"{it['t']} / {it['n']}: a tall stroke runs along another for {best[2]} cells")
        it['m'] = mask(it, it['d']); add(it, 1)
    while live:
        go = []
        for it, i in live:
            n, gx, _ = it['p'][i]; d = it['d'].get(i, 0); cs = lambda q: mv(wide(sum(stretched(n, q), []), it['f']), gx * it['f'], 0); b = box(cs(d + STEP)); lim = photo[1] - it['o'].get('up', top * photo[1])
            if (it['y'] + b[3]) * s > lim or d >= 2400: continue
            X0, Y1 = int(b[0] // C) - 8, int(b[3] // C) + 9; w_, h_ = int((b[2] - b[0]) / C) + 18, int((b[3] - knee(n)) / C) + 10
            new, old = raster(cs(d + STEP), X0 * C, Y1 * C, w_, h_), raster(cs(d), X0 * C, Y1 * C, w_, h_); more = new & ~grow(old, 1); r, c = at(X0, Y1, it); o = occ[r:r + h_, c:c + w_]
            if ((o - old > 0) & grow(more, gap)).any(): continue
            o += new.astype(np.int16) - old.astype(np.int16); it['d'][i] = d + STEP; go.append((it, i))
        live = go
    for it in items:
        t = max(it['y'] + box(wide(sum(stretched(n, it['d'].get(i, 0)), []), 1))[3] for i, (n, *_) in enumerate(it['p'])); b = min(it['y'] + box(sum(outline(n), []))[1] for n, *_ in it['p'])
        if t * s > photo[1] + 1: notes.append(f"{it['t']} / {it['n']}: cut off by {t * s - photo[1]:.0f} photo units above")
        if b < 0: notes.append(f"{it['t']} / {it['n']}: cut off by {-b * s:.0f} photo units below")
    whose = np.full(occ.shape, -1, np.int32)  # which letter a place belongs to: the nearest one, uprights left out
    for ii, it in enumerate(items):
        if len(it['p']) == 1 and tall(it['p'][0][0]): continue
        _, X0, Y1 = it['m']; H_, W_ = it['m'][0].shape; r, c = at(X0, Y1, it)
        for i, (n, gx, _) in enumerate(it['p']):
            q = raster(mv(wide(sum(stretched(n, it['d'].get(i, 0)), []), it['f']), gx * it['f'], 0), X0 * C, Y1 * C, W_, H_)
            if tall(n): q[:max(0, Y1 - KNEE // C)] = False
            whose[r:r + H_, c:c + W_][q] = ii * 64 + i
    ix = edt(whose < 0, return_distances=False, return_indices=True); whose = whose[ix[0], ix[1]]
    # the signs (each nearest to its own letter, or left out): over or under their own letter, in the nearest free place
    G = []; solid = grow((occ > 0) | line, room) | wall; sg = np.zeros_like(solid); lost = []; todo = []; put = []
    for wi, t in enumerate(words):
        mine = [it for it in items if it['w'] == wi]; keys = sorted([(g[2], j, i) for j, it in enumerate(mine) for i, g in enumerate(it['p'])]); G.append((mine, []))
        for m in shape(t)[1] if signs else []:
            cl, j, i = max(k for k in keys if k[0] <= m['cl']); it = mine[j]; n, gx, _ = it['p'][i]; body, dots = stretched(n, it['d'].get(i, 0)); f = it['f']; b = box(wide(body, f)); ox, oy = it['x'] + gx * f, it['y']
            cs = outline(m['g'])[1]; bx = box(cs); mw, mh = bx[2], bx[3]; low = m['g'] in LOW; ds = [box(wide([c], f)) for c in dots]; hi = [q[3] for q in ds if q[1] > 200]; lo = [q[1] for q in ds if q[3] < 200]
            if low: ty = min([max(b[1], -260)] + lo) - 60 - mh; tx = (b[0] + b[2]) / 2 - mw / 2
            elif tall(n): ty = KNEE + 160; tx = b[0] - mw - 60
            else: ty = max([b[3]] + hi) + 60; tx = (b[0] + b[2]) / 2 - mw / 2
            set_ = next((q for q in it['o'].get('sign', []) if q[0] == i and q[1] == m['g']), None)
            if set_ and len(set_) < 4: lost.append(f"{t}: {m['g']} (as asked)"); continue
            if set_: put.append((wi, m['g'], cs, set_[2] / s - mw / 2, (photo[1] - set_[3]) / s - mh / 2)); continue
            todo.append((0 if m['g'].startswith('shadda') else 1, wi, m['g'], cs, ox + tx, oy + ty, ox, oy, b, n in ('lamfinal', 'lamisolated', 'arabickaffinal', 'kafisolated') or tall(n), next(q for q, v in enumerate(items) if v is it) * 64 + i, P + (ox + (b[0] + b[2]) / 2) / C if tall(n) else None))
    same = {}; tight = grow((occ > 0) | line, 1) | wall; mid = np.where(line.any(1))[0]; over_, under = np.zeros_like(solid), np.zeros_like(solid)
    if len(mid): under[:mid.min()] = True; over_[mid.max():] = True           # a word's signs stay on its own side of the long line
    for wi, name, cs, tx, ty in put:         # signs at a place of the photo: first, the others keep clear of them
        bx = box(cs); w_, h_ = int(bx[2] / C) + 9, int(bx[3] / C) + 9; r, c = P + H - round((ty + bx[3]) / C) - 4, P + round(tx / C) - 4; m = grow(raster(cs, -4 * C, bx[3] + 4 * C, w_, h_), 1.6)
        if (m & (occ[r:r + h_, c:c + w_] > 0)).any(): notes.append(f'{words[wi]}: its {name} touches a stroke')
        sg[r:r + h_, c:c + w_] |= m; G[wi][1].append([name, tx, ty, 0, 1.0])
    for _, wi, name, cs, tx, ty, ox, oy, b, alone, own, up_ in sorted(todo, key=lambda q: q[:2]):
        bx = box(cs); w_, h_ = int(bx[2] / C) + 9, int(bx[3] / C) + 9; r, c = P + H - round((ty + bx[3]) / C) - 4, P + round(tx / C) - 4
        for block, rim, ry, rx in ((solid, 1.6, 24, 26), (tight, 1, 24, 20)):          # a second look, closer to its neighbours and a little farther off
            m = grow(raster(cs, -4 * C, bx[3] + 4 * C, w_, h_), rim); yy, xx = np.mgrid[-ry:ry + 1, -rx:rx + 1]
            foot = P + H - round(oy / C); side = 0 if not len(mid) or abs(foot - mid.mean()) < 8 else under if foot > mid.mean() else over_
            R0, C0 = r - ry, c - rx; bad = block | sg | (side if rim > 1 else 0); win = np.ones((h_ + 2 * ry, w_ + 2 * rx)); a, z, e, f = max(R0, 0), min(R0 + win.shape[0], bad.shape[0]), max(C0, 0), min(C0 + win.shape[1], bad.shape[1])
            if z > a and f > e: win[a - R0:z - R0, e - C0:f - C0] = bad[a:z, e:f]
            if name in same: v = same[name][max(R0, 0):R0 + win.shape[0], max(C0, 0):C0 + win.shape[1]]; win[max(0, -R0):max(0, -R0) + v.shape[0], max(0, -C0):max(0, -C0) + v.shape[1]] += v     # two of a kind side by side would read as a tanwin
            over = np.round(fftconvolve(win, m[::-1, ::-1].astype(float), 'valid')); foot_ = (P + H - (r + yy) - 4) * C - bx[3]; low = name in LOW; far = (foot_ + bx[3] > oy + max(b[1], -260) + 60) | (foot_ + bx[3] < oy + b[1] - 200) if low else (foot_ < oy + b[3] * .7) | (foot_ > oy + b[3] + 420)   # above stays above, below stays below: a sign on the wrong side is another vowel
            cy, cx = np.clip(r + yy + h_ // 2, 0, whose.shape[0] - 1), np.clip(c + xx + w_ // 2, 0, whose.shape[1] - 1); cost = (xx * 1.2) ** 2 + yy ** 2 + 1e6 * ((over > 0) | (far & (low or not alone)) | (whose[cy, cx] != own) & (up_ is None or np.abs(cx - (up_ or 0)) > 9)); k = np.unravel_index(np.argmin(cost), cost.shape)
            if cost[k] < 1e6: break
        else: lost.append(f'{words[wi]}: {name}'); continue
        r, c = r + yy[k], c + xx[k]; sg[r:r + h_, c:c + w_] |= m; z = np.zeros_like(sg); z[r:r + h_, c:c + w_] = m; same[name] = same.get(name, np.zeros_like(sg)) | grow(z, 7); G[wi][1].append([name, (c + 4 - P) * C, (P + H - r - 4) * C - bx[3], 0, 1.0])
    for it in items:                         # the turned-back yehs at their full length
        if 'back' in it['o']: n, gx, k = it['p'][-1]; v = n.split(':'); y, x = it['o']['back']; it['p'][-1][0] = f"yback:{round(it['y'] - (photo[1] - y) / s)}:{max(0, round((x / s - it['x'] - gx * it['f']) / it['f'] - 1040))}:{v[3]}"
    out = []; stand = []
    for mine, sig in G:
        a = len(out)
        for it in mine:
            for i, (n, gx, _) in enumerate(it['p']): out.append([n, it['x'] + gx * it['f'], it['y'], it['d'].get(i, 0), it['f']])
        out += sig; stand.append((a, len(out)))
    allink = ((occ > 0) | sg | line)[P:P + H, P:P + W]
    r = dict(k=[w / photo[0] * s, h / photo[1] * s], g=out, stand=stand, ink=allink, free=np.ones_like(allink), notes=notes, lost=lost)
    if near or cross is not None: after.finish(r, words, lay, h, bare, high, cross, near, sizes, clear, pen, below, side); r['ink'] = r['ink'] | line[P:P + H, P:P + W]
    return r
