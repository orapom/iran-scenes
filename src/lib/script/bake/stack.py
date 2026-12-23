"""Stacks words in a field as thuluth jali does (first made for the kiswa): on two or three levels, each word as far to the right as it
goes, standing over or under its neighbour. A search (a beam) finds the largest writing that still fits. Used by bake.py.
Order: read from the right and, where words stand over each other, from the foot up. A word may stand over the one before
it, but goes down under it only when PASS cells or 55 % of that one have passed, and the Name never under the first word; so the words come one after the other.
No stroke, dot or sign of one word touches another word (GAP), so no letter can be made by a crossing, and every dot
stands nearer to its own letter than to any other word.
Then the tall strokes are drawn up as far as the free room lets them, toward the field's upper edge."""
import ctypes, subprocess, tempfile
import numpy as np
from PIL import Image, ImageDraw
from hand import C, R, word, grow, raster, stretched, outline, tall, mv, box, KNEE, HEAD

GAP, GAPS = 6, 3                             # clear cells round strokes and dots, round signs
PASS = 62                                    # cells of a word that must have passed before the next may go under it (or 55 %)
TALLER = 0.35                                # how much a taller stroke is worth against room to the left
STEP = 80                                    # tall strokes grow by whole steps, so that few forms are needed

def field(shape, w, h, s, sx):
    W, H = int(w / (s * sx) / C), int(h / s / C); im = Image.new('1', (W, H), 0); d = ImageDraw.Draw(im)
    if shape == 'round': d.ellipse((0, 0, H * s * s * 0 + H / sx, H - 1), fill=1); d.ellipse((W - 1 - H / sx, 0, W - 1, H - 1), fill=1); d.rectangle((H / sx / 2, 0, W - 1 - H / sx / 2, H - 1), fill=1)
    elif shape == 'soft': d.rounded_rectangle((0, 0, W - 1, H - 1), H * 0.3, fill=1)
    elif shape == 'rect': d.rectangle((0, 0, W, H), fill=1)
    else: d.polygon([(x * W, y * H) for x, y in shape], fill=1)
    return np.array(im)

CC = """// the first place, going left from x, where none of a word's cells lies on ink
int slide(const unsigned char* occ, int W, const int* pts, int n, int x, int lo) {
  for (; x >= lo; x--) { const unsigned char* o = occ + x; int i = 0; for (; i < n; i++) if (o[pts[i]]) break; if (i == n) return x; } return -100000; }"""
def _lib():
    d = tempfile.mkdtemp(); open(d + '/s.c', 'w').write(CC); subprocess.check_call(['cc', '-O3', '-shared', '-fPIC', '-o', d + '/s.so', d + '/s.c']); return ctypes.CDLL(d + '/s.so')
LIB = _lib(); IP = ctypes.POINTER(ctypes.c_int); BP = ctypes.POINTER(ctypes.c_ubyte)

_T = {}
def tested(w):
    if w.text not in _T: _T[w.text] = grow(w.ink, GAP) | grow(w.sig, GAPS) | w.far
    return _T[w.text]

_V = {}
def variant(w, d):
    if not d: return w
    if (w.text, d) not in _V: _V[w.text, d] = w.taller(d)
    return _V[w.text, d]

def pack(ws, free, levels, beam=24):
    H, W = free.shape; P = 330; WW = W + 2 * P; HH = H + 2 * R + 4
    wall = np.ones((HH, WW), np.uint8); wall[R:R + H, P:P + W] = ~free; rnd = np.random.default_rng(1)
    states = [(0, wall, [], (W + P,) * 3, 0)]
    band = lambda y: min(2, max(0, int(y * 3 / H)))
    for n, w0 in enumerate(ws):
      out = {}
      for d in (0, 480, 960, 1440):
        w = variant(w0, d)
        if w is None or d / C > H * .5: continue
        ib = w.ink | w.sig; mh, mw = ib.shape; tr, tc = np.where(tested(w)); q = rnd.permutation(len(tr)); pts = (tr[q] * WW + tc[q]).astype(np.int32); pp = pts.ctypes.data_as(IP)
        rows = [np.where((w.ink | w.sig)[r0])[0] for r0 in range(mh)]
        for sc, occ, pl, fr, bon in states:
            pv = pl[-1] if pl else None
            for lv in levels:
                y = int(R + H - int(lv) - w.up)              # row of the word's top (its rim included)
                if y < 0 or y + mh > HH: continue
                if pv is None: lim = P + W - 2
                else:
                    if n == 1 and w0.text.startswith('الل') and lv - pv[3] <= H * 0.22: continue      # the Name stands over the first word, never under it
                    q, px, py, plv = pv; l, r = px + q.il, px + q.ir
                    lim = r + 3 if lv - plv > H * 0.22 else r - int(min(0.55 * (r - l), PASS)) if plv - lv > H * 0.12 else l + int(0.30 * (r - l))
                    if len(pl) > 1: q2, x2, y2, _ = pl[-2]; lim = min(lim, x2 + q2.il + int(0.75 * (q2.ir - q2.il)))
                x = int(min(lim - w.ir, WW - mw - 1)); lo = P - R - 2
                x = LIB.slide(ctypes.cast(occ.ctypes.data + y * WW, BP), WW, pp, len(pts), x, max(lo, x - 260))
                if x < lo: continue
                f = list(fr); t, b = y - R + R, y - R + mh - R
                for k in range(3):
                    a, e = int(H * k / 3), int(H * (k + 1) / 3); xs = [rows[r][0] for r in range(max(0, a - (y - R)), min(mh, e - (y - R))) if len(rows[r])]
                    if xs: f[k] = min(f[k], x + min(xs))
                s2 = sum(f) + 0.8 * min(f) + bon + TALLER * d / C * w.nt; key = (d, int(lv), x // 6, tuple(v // 14 for v in f))
                if key not in out or out[key][0] < s2: out[key] = (s2, occ, pl, (w, x, y, lv), tuple(f), bon + TALLER * d / C * w.nt)
      if not out: return None
      states = []
      for s2, occ, pl, it, f, bn in sorted(out.values(), key=lambda o: -o[0])[:beam]:
        o = occ.copy(); m = it[0].ink | it[0].sig | it[0].halo; o[it[2]:it[2] + m.shape[0], it[1]:it[1] + m.shape[1]] |= m; states.append((s2, o, pl + [it], f, bn))
    sc, _, pl, fr, _ = max(states, key=lambda s: min(s[3])); left = min(x + w.il for w, x, *_ in pl) - P
    return pl, left, P

def grown(pl, free, P, left):
    """draws the tall strokes up; gives the letters: [glyph, x, y (font units from the field's left foot), sign, stretch]"""
    H, W = free.shape; WW = W + 2 * P; HH = H + 2 * R + 4; occ = np.ones((HH, WW), bool); occ[R:R + H, P:P + W] = ~free; ink = np.zeros_like(occ); out = []
    for w, x, y, lv in pl: ink[y:y + w.ink.shape[0], x:x + w.ink.shape[1]] |= w.ink | w.sig
    for w, x, y, lv in pl:
        ox, oy = (x - P) * C, (R + H - y) * C - w.y1
        for n, gx, gy, sg, d in w.g: out.append([n, gx + ox, gy + oy, sg, d])
    apart = []                               # the ground round every word's dots, where no stroke of another word may grow
    for w, x, y, lv in pl: z = np.zeros_like(ink); z[y:y + w.ink.shape[0], x:x + w.ink.shape[1]] = w.far; apart += [z] * len(w.g)
    every = sum(z.astype(np.int16) for z in {id(z): z for z in apart}.values())
    todo = [i for i, g in enumerate(out) if tall(g[0]) and not g[3]]; live = set(todo)
    while live:                              # all a step at a time, so that neighbours grow alike
        for i in sorted(live):
            n, gx, gy, _, d = out[i]; b, dots = stretched(n, d + STEP); b1, d1 = stretched(n, d); x0, _, x1, y1 = box(b + dots); y0 = KNEE
            c0, c1 = int((gx + x0) / C) + P - 6, int((gx + x1) / C) + P + 7; r0 = R + H - int((gy + y1) / C) - 7; r1 = R + H - int((gy + KNEE) / C)
            if r0 < 0 or c0 < 0 or c1 > WW: live.discard(i); continue
            fr = lambda cs: raster(mv(cs, gx, gy), (c0 - P) * C, (R + H - r0) * C, c1 - c0, r1 - r0)
            new, old = fr(b + dots), fr(b1 + d1); add = new & ~grow(old, 1)
            if (grow(add, 5) & ((ink[r0:r1, c0:c1] & ~old) )).any() or (grow(new, 3) & occ[r0:r1, c0:c1]).any() or (add & (every[r0:r1, c0:c1] - apart[i][r0:r1, c0:c1] > 0)).any(): live.discard(i); continue
            ink[r0:r1, c0:c1] = (ink[r0:r1, c0:c1] & ~old) | new; out[i][4] = d + STEP
            if out[i][4] >= 1600: live.discard(i)
    return out, ink[R:R + H, P:P + W]

def stack(ws, shape, w, h, stretch=(.72, .84), beam=64, most=None, bands=None):
    """the biggest writing that fits; gives s (metres a font unit up), sx, the letters, the ink"""
    ws = [word(t) for t in ws]; best = None
    for sx in stretch:
        lo, hi = h / 9000, min(h / 1500, most or 1)
        if best: lo = max(lo, best[0] * (best[1] / sx) ** .5)
        for it in range(7):
            s = (lo * hi) ** .5; free = field(shape, w, h, s, sx); H = free.shape[0]
            ok = pack(ws, free, sorted({int(v) for v in np.linspace(8, H - 30, 17) if not bands or any(a <= v / H <= b for a, b in bands)}), beam) if H > 60 else None
            if ok: lo = s; k = (s, sx, ok, free); best = k if not best or s * s * sx > best[0] ** 2 * best[1] else best
            else: hi = s
            if hi / lo < 1.02: break
    s, sx, (pl, left, P), free = best; print(f'   {len(ws)} words, {s * 1e6:.0f} um, x {sx}, left {left}/{free.shape[1]}', flush=True)
    return s, sx, pl, free, P, left
