#!/usr/bin/env python3
"""Shapes the words of texts.mjs into fixed outlines: letters.js (each letter form once) and lines.js (where every
letter of every field stands). Run by hand:  python3 bake.py <Amiri-Bold.ttf>   (needs node, hb-shape, fonttools, numpy,
pillow). Font: Amiri Bold (SIL Open Font License 1.1; the licence text is in src/scenes/imam-reza-shrine/fonts.js).
- hb-shape joins the letters. Then, as in the thuluth jali of the kiswa, everything above the letters' bodies is drawn
  taller (`warp`: alif, lam, kaf, ta), dots keep their shape, and the vowel signs are drawn lighter.
- The words run in one line that fills the field's height; a word may ride up over the tail of the one before it, as in
  the real pieces, but only when most of that one has passed (LAP), so the reading order is never in doubt. No word
  touches another (GAP) or its frame."""
import json, os, re, subprocess, sys
import numpy as np
from PIL import Image, ImageDraw
from fontTools.ttLib import TTFont
from fontTools.pens.recordingPen import DecomposingRecordingPen

HERE = os.path.dirname(os.path.abspath(__file__)); FONT = sys.argv[1]
F = TTFont(FONT); GS = F.getGlyphSet(); ORDER = F.getGlyphOrder(); CLS = F['GDEF'].table.GlyphClassDef.classDefs
T = json.loads(subprocess.check_output(['node', '--input-type=module', '-e', f"import * as T from '{HERE}/texts.mjs'; console.log(JSON.stringify(T))"]))
KNEE, TALL, MARK = 330, 2.8, 0.92           # the height the stretch starts at, how much, the vowel signs' size
CELL = 22                                    # font units a pixel when words are packed
warp = lambda y: y if y <= KNEE else KNEE + (y - KNEE) * TALL

def contours(gid):
    pen = DecomposingRecordingPen(GS); GS[ORDER[gid]].draw(pen); out, cur = [], []
    for op, a in pen.value:
        if op == 'moveTo': cur = [('M', [a[0]])]
        elif op == 'lineTo': cur.append(('L', [a[0]]))
        elif op == 'qCurveTo':
            pts = list(a)
            if pts[-1] is None:                # a contour with no on-curve point
                pts = pts[:-1]; st = ((pts[-1][0] + pts[0][0]) / 2, (pts[-1][1] + pts[0][1]) / 2); cur = [('M', [st])]; pts.append(st)
            for i in range(len(pts) - 2): m = ((pts[i][0] + pts[i + 1][0]) / 2, (pts[i][1] + pts[i + 1][1]) / 2); cur.append(('Q', [pts[i], m]))
            cur.append(('Q', [pts[-2], pts[-1]]))
        elif op == 'curveTo': raise SystemExit('cubic outline')
        else: out.append(cur); cur = []
    return out
def box(cs): p = [q for c in cs for _, a in c for q in a]; x = [q[0] for q in p]; y = [q[1] for q in p]; return min(x), min(y), max(x), max(y)
area = lambda p: sum(a[0] * b[1] - b[0] * a[1] for a, b in zip(p, p[1:] + p[:1])) / 2
CACHE, DOTS = {}, {}
def base(gid, dy):                           # a letter form standing dy above the line, stretched; small loose contours (dots, hamza) move whole
    k = (gid, dy)
    if k not in CACHE:
        cs = [[(o, [(x, y + dy) for x, y in a]) for o, a in c] for c in contours(gid)]; r = []; loose = []
        A = [area(flat(c)) for c in cs]; big = max(A, key=abs, default=0)
        for c, ar in zip(cs, A):           # loose = its own small piece of ink, off the line (a hole turns the other way)
            x0, y0, x1, y1 = box([c]); small = ar * big > 0 and (y0 - dy > 180 or y1 - dy < 0) and y1 - y0 < 330 and x1 - x0 < 520
            loose.append(small and len(cs) > 1)
            if loose[-1]: d = warp((y0 + y1) / 2) - (y0 + y1) / 2; d *= 0.62; r.append([(o, [(x, y + d) for x, y in a]) for o, a in c])
            else: r.append([(o, [(x, warp(y)) for x, y in a]) for o, a in c])
        own = lambda js, x0, x1: max((q[1] for j in js for q in flat(j) if x0 - 15 < q[0] < x1 + 15), default=-1e9)
        for i, l in enumerate(loose):          # what stood above its letter goes on standing clear above it
            if not l: continue
            x0, y0, x1, y1 = box([cs[i]]); body = [j for j in range(len(cs)) if not loose[j]]
            if y0 > own([cs[j] for j in body], x0, x1) - 45:
                up = own([r[j] for j in body], x0, x1) + 42 - box([r[i]])[1]
                if up > 0: r[i] = [(o, [(x, y + up) for x, y in a]) for o, a in r[i]]
        CACHE[k] = (cs, r); DOTS[k] = loose
    return CACHE[k]
def flat(c):                                 # a contour as points
    out = []
    for o, a in c:
        if o in 'ML': out.append(a[0])
        else: p = out[-1]; out += [((1 - t) ** 2 * p[0] + 2 * t * (1 - t) * a[0][0] + t * t * a[1][0], (1 - t) ** 2 * p[1] + 2 * t * (1 - t) * a[0][1] + t * t * a[1][1]) for t in (.25, .5, .75, 1)]
    return out

GLYPHS, INDEX = [], {}
def glyph(key, cs):                          # the strokes, then after a bar what is never broadened: dots, hamzas and vowel signs
    if key not in INDEX:
        INDEX[key] = len(GLYPHS); part = ['', '']; loose = [True] * len(cs) if key[1] == 'mark' else DOTS[key]
        for c, l in zip(cs, loose): part[l] += ''.join(o + ' '.join(f'{round(x)} {round(y)}' for x, y in a) for o, a in c) + 'Z'
        GLYPHS.append('|'.join(part).rstrip('|').replace(' -', '-'))
    return INDEX[key]

class Word:
    def __init__(self, text):
        self.text = text; js = json.loads(subprocess.check_output(['hb-shape', '--output-format=json', '--no-glyph-names', FONT, text]))
        x = 0; items = []; assert all(g['g'] != 0 and g['g'] != '.notdef' for g in js), text
        for g in js:
            gid = g['g'] if isinstance(g['g'], int) else int(str(g['g']).replace('gid', '')); items.append([gid, x + g['dx'], g['dy'], CLS.get(ORDER[gid]) == 3]); x += g['ax']
        self.keys = [(i[0], i[2]) for i in items if not i[3]]; self.g = []; bases = [(i, *base(i[0], i[2])) for i in items if not i[3]]
        for (gid, gx, dy, _), raw, st in bases: self.g.append((glyph((gid, dy), st), gx, 0, st, 0))
        for gid, gx, dy, mk in items:
            if not mk: continue
            cs = contours(gid)
            if not cs: continue
            x0, y0, x1, y1 = box(cs); cx, cy = (x0 + x1) / 2, (y0 + y1) / 2; X0, X1, Y0, Y1 = x0 + gx - 20, x1 + gx + 20, y0 + dy, y1 + dy
            near = lambda j: [q for (i, raw, st) in bases for c in (raw, st)[j] for q in [(p[0] + i[1], p[1]) for p in flat(c)] if X0 < q[0] < X1]
            a, b = near(0), near(1); top0 = max((q[1] for q in a), default=0); top1 = max((q[1] for q in b), default=0); low = min((q[1] for q in a), default=0)
            if cy > top0 - 60: d = top1 - top0
            elif cy < 60: d = min(0, low - 25 - Y1)
            elif cy < KNEE: d = 0
            else: d = warp(cy) - cy
            st = [[(o, [((px - cx) * MARK + cx, (py - cy) * MARK + cy) for px, py in p]) for o, p in c] for c in cs]
            self.g.append((glyph((gid, 'mark'), st), gx, dy + d, st, 1))
        self.normal(); self.clear(); self.normal()
    def clear(self):                         # a dot lost in a broadened stroke would be a wrong letter: move it clear, or report it
        C = 6; W, H = int(self.w / C) + 32, int((self.y1 - self.y0) / C) + 32; pt = lambda c, gx, gy: [((x + gx - self.x0) / C + 14, (self.y1 - y - gy) / C + 14) for x, y in flat(c)]
        body = np.zeros((H, W), bool); dots = []
        for i, (k, gx, gy, st, m) in enumerate(self.g):
            for c, l in zip(st, [True] * len(st) if m else DOTS[self.keys[i]]):
                im = Image.new('1', (W, H), 0); ImageDraw.Draw(im).polygon(pt(c, gx, gy), fill=1); a = np.array(im)
                if l: (dots.append((a, m, i, c)) if area(flat(c)) * area(flat(max(st, key=lambda q: abs(area(flat(q)))))) > 0 else None)
                else: body ^= a
        body = grow(body, 7)[7:-7, 7:-7]
        lap = lambda a: float((a & body).sum() / max(1, a.sum()))
        for a, m, i, c in dots:
            f = lap(a); n = 0; k, gx, gy, st, _ = self.g[i]; y0 = box([c])[1]; sg = 1 if y0 > 100 else -1
            while f > 0.02 and n < 40: n += 1; f = lap(np.roll(a, -sg * n, 0))
            if n and n < 40:                    # moved clear: this word gets its own form of the letter
                st = [[(o, [(x, y + sg * n * C) for x, y in p]) for o, p in q] if q is c else q for q in st]
                if m: self.g[i] = (glyph((k, 'mark', self.text), st), gx, gy, st, m)
                else: key = (k, 'clear', self.text, i); DOTS[key] = DOTS[self.keys[i]]; self.keys[i] = key; self.g[i] = (glyph(key, st), gx, gy, st, m)
            elif n: BADDOTS.append((self.text, 'sign' if m else 'DOT', round(lap(a), 2)))
    def normal(self):
        pts = [box([[(o, [(x + gx, y + gy) for x, y in a]) for o, a in c] for c in st]) for _, gx, gy, st, m in self.g]
        self.x0, self.y0, self.x1, self.y1 = min(p[0] for p in pts), min(p[1] for p in pts), max(p[2] for p in pts), max(p[3] for p in pts)
        body = [p for p, g in zip(pts, self.g) if not g[4]]; self.b0, self.b1 = min(p[1] for p in body), max(p[3] for p in body); self.w = self.x1 - self.x0
        W, H = int(self.w / CELL) + 3, int((self.y1 - self.y0) / CELL) + 3; S = 3; im = Image.new('L', (W * S, H * S), 0)
        for _, gx, gy, st, m in self.g:          # even-odd per glyph: holes stay open
            g = Image.new('1', im.size, 0)
            for c in st: k = Image.new('1', im.size, 0); ImageDraw.Draw(k).polygon([(((x + gx - self.x0) / CELL + 1) * S, ((self.y1 - y - gy) / CELL + 1) * S) for x, y in flat(c)], fill=1); g = Image.fromarray(np.array(g) ^ np.array(k))
            im.paste(255, mask=g)
        self.m = np.array(im.resize((W, H), Image.BOX)) > 40
WORDS, BADDOTS = {}, []
def words(parts): return [WORDS.setdefault(w, Word(w)) if w in WORDS else WORDS.setdefault(w, Word(w)) for p in parts for w in p[2].split(' ')]
def grow(m, r):                              # shifts, so it needs its empty rim
    p = np.pad(m, r); o = p.copy()
    for dy in range(-r, r + 1):
        for dx in range(-r, r + 1):
            if dx * dx + dy * dy <= r * r + 1: o |= np.roll(np.roll(p, dy, 0), dx, 1)
    return o

def field(shape, w, h, s, sx=1.0):              # the free room of a shape (metres) as a mask in packing cells; s = metres a font unit
    W, H = int(w / (s * sx) / CELL), int(h / s / CELL); im = Image.new('1', (W, H), 0); d = ImageDraw.Draw(im)
    if shape == 'round': r = H / 2; d.rounded_rectangle((0, 0, W - 1, H - 1), min(r, W / 2), fill=1)
    elif shape == 'soft': d.rounded_rectangle((0, 0, W - 1, H - 1), H * 0.3, fill=1)
    elif shape == 'rect': d.rectangle((0, 0, W, H), fill=1)
    else: d.polygon([(x * W, y * H) for x, y in shape], fill=1)
    return np.array(im)

GAP, LAP = 5, 0.42          # clear cells round a word; how much of a word the next one may stand over or under
def pack(ws, free, levels):
    """greedy, right to left; None if it does not fit. A word may ride up over the tail of the one before it, but it
    starts only when most of that one has passed: read from the right, the words come one after the other"""
    H, W = free.shape; pad = 60; occ = np.ones((H + pad * 2, W + pad * 2), bool); occ[pad:pad + H, pad:pad + W] = ~free; res = []; prev = None
    for n, w in enumerate(ws):
        m = w.m; mh, mw = m.shape; g = grow(m, GAP); best = None
        if mh > H - 2 * GAP: return None
        lim = W if prev is None else prev[0] + int(LAP * min(prev[1], mw)) + 2
        for li, l in enumerate(levels):
            y = int(round(H - (l + w.y1) / CELL)) - 1; y = max(GAP, min(y, H - mh - GAP))      # deep or tall words keep inside the field
            for x in range(min(lim, W) - mw, -1, -1):
                v = x + mw - li * 1.5
                if best and v <= best[0]: break
                a = occ[y + pad - GAP:y + pad + mh + GAP, x + pad - GAP:x + pad + mw + GAP]
                if a.shape == g.shape and not (a & g).any(): best = (v, x, y); break
        if not best: return None
        _, x, y = best; occ[y + pad:y + pad + mh, x + pad:x + pad + mw] |= m; prev = (x, mw); res.append((w, x, y))
    return res, min(x for _, x, _ in res)

OUT, SHOW = {}, {}
def emit(name, parts, res, s, sx, w, h, free, shift=0):
    """positions in tenths of a millimetre from the field's left foot; k = metres a font unit"""
    its = []
    for i, (wd, x, y) in enumerate(res):
        ox = (x + 1 - shift) * CELL - wd.x0; oy = (free.shape[0] - y - 1) * CELL - wd.y1
        for gi, gx, gy, _, _m in wd.g: its.append((gi, round(gx + ox), round(gy + oy)))
    OUT[name] = dict(t=' '.join(p[2] for p in parts), k=[round(s * sx * 1e6), round(s * 1e6)], w=round(w, 4), h=round(h, 4), g=[v for i in its for v in i])
def two(name, parts, w, h, shape='round', stretch=(1.0,), lift=None):
    """the biggest writing that fits the field, words riding up where there is room"""
    ws = words(parts); best = None
    for sx in stretch:
        lo, hi = h / 12000, h / 1500
        for it in range(11):
            s = (lo + hi) / 2; H = h / s; free = field(shape, w, h, s, sx); ok = None
            dn = -min(np.percentile([q.y0 for q in ws], 30), -200) + 30; up = max(H - dn - np.percentile([q.y1 for q in ws], 60), 0)
            ok = pack(ws, free, [dn] if up < 90 else [dn + up * f for f in (0, .2, .4, .6, .8, 1)])
            if ok: lo = s; keep = (s * s * sx ** 0.6, s, sx, ok, free)
            else: hi = s
        if best is None or keep[0] > best[0]: best = keep
    _, s, sx, (res, left), free = best; n = len(res); emit(name, parts, res, s, sx, w, h, free, left * 0.45); print(f'{name:16s} {n:3d} words, {s * 1e3:.3f} mm a unit, left over {left * CELL * s * sx:.2f} m of {w:.2f}')
def one(name, parts, w, h, sxmax=1.25, just=True, space=150):
    """one line that fills the field, the signs above and below it included"""
    ws = words(parts); y0 = min(q.y0 for q in ws); y1 = max(q.y1 for q in ws); L = sum(q.w for q in ws) + space * (len(ws) - 1); s = min(h / (y1 - y0), w / L); sx = min(sxmax, w / (L * s))
    lay(name, parts, ws, s, sx, w, h, y0, y1, L, space)
def lay(name, parts, ws, s, sx, w, h, y0, y1, L, space):
    its = []; x = (w / (s * sx) + L) / 2; oy = (h / s - (y1 - y0)) / 2 - y0
    for q in ws:
        x -= q.w
        for gi, gx, gy, _, _m in q.g: its.append((gi, round(gx + x - q.x0), round(gy + oy)))
        x -= space
    OUT[name] = dict(t=' '.join(p[2] for p in parts), k=[round(s * sx * 1e6), round(s * 1e6)], w=round(w, 4), h=round(h, 4), g=[v for i in its for v in i])
def rows(name, parts, w, h, bands):
    """words in rows from the top, each row [y0, y1, width] of the field (fractions, from the top)"""
    g = []; kk = []
    for p, (a, b, f) in zip(parts, bands):
        one('_', [p], w * f, h * (b - a), 1.5, space=90); o = OUT.pop('_'); kk.append((o, w * (1 - f) / 2, h * (1 - b)))
    s = min(o['k'][1] for o, _, _ in kk); OUT[name] = dict(t=' '.join(p[2] for p in parts), w=round(w, 4), h=round(h, 4), rows=[[o['k'][0], o['k'][1], round(x, 4), round(y, 4), o['g']] for o, x, y in kk])

def lines(name, parts, w, h, cut, bands, stretch):
    """long writing in lines one under the other: cut = how many words each line has; bands as in rows()"""
    ws = [x for p in parts for x in p[2].split(' ')]; out = []
    for n, (a, b, f) in zip(cut, bands): two('_', [[0, 0, ' '.join(ws[:n])]], w * f, h * (b - a), 'soft', stretch); ws = ws[n:]; o = OUT.pop('_'); out.append([o['k'][0], o['k'][1], round(w * (1 - f) / 2, 4), round(h * (1 - b), 4), o['g']])
    assert not ws; OUT[name] = dict(t=' '.join(p[2] for p in parts), w=round(w, 4), h=round(h, 4), rows=out)

halves = lambda t: (lambda w: [[1, 1, ' '.join(w[:2])], [1, 1, ' '.join(w[2:])]])(t.split(' '))

if __name__ == '__main__':
    BW = 0.95
    for f, l in T['BELT'].items():
        for i, p in enumerate(l): two(f'belt-{f}-{i + 1}', p['t'], p['w'] - 0.10, 0.555, 'round', (.6, .68, .76, .85, .95, 1.05))
    for f, l in T['PANELS'].items():
        for i, p in enumerate(l): two(f'panel-{f}-{i + 1}', p, 2.02, 0.43, 'round', (.6, .68, .76, .85, .95, 1.05))
    for k, p in T['PENDANTS'].items(): rows(f'pendant-{k}', p, 0.36, 0.42, [(0.04, 0.5, 0.66 if k != 'akbar' else 0.62), (0.54, 0.96, 0.86 if k != 'hamd' else 0.77)])
    one('square-ring', T['SQUARE']['ring'], 2 * np.pi * 0.235, 0.15, 1.3, space=60); rows('square-heart', halves(T['SQUARE']['heart'][0][2]), 0.19, 0.17, [(.06, .49, .74), (.53, .98, 1)])
    C = T['CURTAIN']; c = lambda k, fn, *a, **q: fn(f'c-{k}', C[k], *a, **q)
    for k in ('rabbi', 'hasbi'): c(k, rows, 0.2, 0.22, [(0.02, 0.5, 0.9), (0.5, 1, 0.85)])
    for k in ('qad', 'fala'): c(k, two, 0.74, 0.29, 'round', (.75, .85, .95, 1.05, 1.18))
    c('sariu', lines, 2.06, 0.42, (9, 6), ((0, .53, .95), (.47, 1, .95)), (.9, 1.0, 1.1, 1.2, 1.35, 1.5)); c('nur', rows, 0.40, 0.50, [(0, .255, .42), (.285, .5, .6), (.52, .75, .98), (.775, .97, .6)])
    for k in ('k1', 'k2', 'k3', 'k4'): c(k, one, 0.70, 0.135, 1.3, space=60)
    for k in ('k5', 'k6', 'k7'): c(k, one, 0.80, 0.135, 1.3, space=60)
    c('ruya', lines, 2.10, 0.76, (9, 8), ((0, .5, .82), (.49, .97, .86)), (.6, .68, .76, .85, .95, 1.05)); c('ring2', one, 2 * np.pi * 0.245, 0.15, 1.3, space=50)
    c('malik', two, 0.76, 0.225, 'soft', (.75, .85, .95, 1.05, 1.18)); c('amin', two, 0.80, 0.225, 'soft', (.75, .85, .95, 1.05, 1.18))
    c('q1', two, 0.70, 0.215, 'soft', (.75, .85, .95, 1.05, 1.18)); c('q2', two, 0.71, 0.215, 'soft', (.75, .85, .95, 1.05, 1.18)); c('q3', two, 0.69, 0.215, 'soft', (.75, .85, .95, 1.05, 1.18)); c('q4', two, 0.67, 0.215, 'soft', (.75, .85, .95, 1.05, 1.18))
    for k, w in (('f1', .98), ('f2', .60), ('f3', .64), ('f4', .58), ('f7', .58), ('f8', .62), ('f9', .56), ('f10', .98)): c(k, two if k in ('f2', 'f7', 'f10') else one, w, 0.235, *(['round', (.75, .85, .95, 1.05, 1.18)] if k in ('f2', 'f7', 'f10') else [1.3]))
    c('f5', one, 0.50, 0.25, 1.2); c('f6', one, 0.50, 0.25, 1.2)
    W = T['WEAVE']; z = lambda k, w, h: one(f'w-{k}', W[k], w, h, 1.35, space=60)
    z('la', .30, .125); z('muh', .30, .125); z('sub', .30, .085); z('azim', .30, .085); z('ya', .25, .15); z('hannan', .13, .075); z('mannan', .13, .075)
    head = '// Made by bake.py from texts.mjs: do not edit. '
    open(f'{HERE}/letters.js', 'w').write(head + 'The letter forms, each once, in font units (y up). Shaped from Amiri Bold,\n// SIL Open Font License 1.1 (text in src/scenes/imam-reza-shrine/fonts.js), its tall strokes drawn out for the kiswa.\nexport const LETTERS = ' + json.dumps(GLYPHS, separators=(',', ':')).replace('","', "',\n'").replace('["', "['").replace('"]', "']") + ';\n')
    open(f'{HERE}/lines.js', 'w').write(head + "The writing of each field: t the words (Quran text:\n// Tanzil Project, tanzil.net, CC BY 3.0), w h its size in metres, k micrometres a font unit across and up, g the\n// letters (number in letters.js, x, y in font units from the field's left foot); rows: [kx, ky, x m, y m, letters].\nexport const LINES = {\n" + ',\n'.join(f"  '{k}': " + json.dumps(v, ensure_ascii=False, separators=(',', ':')) for k, v in OUT.items()) + '\n};\n')
    open(f'{HERE}/sizes.js', 'w').write(head + 'Widths of the belt pieces in metres, right to left.\nexport const BELT = ' + json.dumps({f: [p['w'] for p in l] for f, l in T['BELT'].items()}) + ';\n')
    for b in BADDOTS: print('touching:', *b)
    print(len(GLYPHS), 'letter forms,', os.path.getsize(f'{HERE}/letters.js') // 1024, '+', os.path.getsize(f'{HERE}/lines.js') // 1024, 'KB')
