"""The thuluth hand (first made for the kiswa): words shaped from Layla Thuluth 2.0 (SIL Open Font License 1.1). hb-shape joins the letters; then, as a calligrapher does, the joined pieces of a word are drawn close (a letter may
stand over the tail of the one before it), and every vowel sign gets its own clear place beside its letter. Used by stack.py and table.py; the font's path comes in $SCRIPT_THULUTH."""
import copy, json, os, subprocess
import numpy as np
from PIL import Image, ImageDraw
from scipy.ndimage import distance_transform_edt as edt
from fontTools.ttLib import TTFont
from fontTools.pens.recordingPen import DecomposingRecordingPen
from penline import numbers

FONT = os.environ['SCRIPT_THULUTH']; F = TTFont(FONT); GS = F.getGlyphSet()
C = 20                                       # font units a cell when things are laid against each other
BOLD = 74                                    # added to the strokes when drawn (half each side): the padded thread
SIGN = 0.64                                  # the vowel signs' size
KNEE, HEAD = 640, 270                        # a tall stroke is drawn out between this height and its head
MARKS = {'damma', 'dammatan', 'fatha', 'fathatan', 'kasra', 'kasratan', 'sukun', 'superscriptalef'}
ismark = lambda n: n.split('*')[0] in MARKS or n.startswith('shadda')         # 'fatha*1.2*1.8': one and a fifth its size, then drawn 1.8 times as long
LOW = {'kasra', 'kasratan'}
BREAK = set('اأإآٱدذرزوؤةىء')               # letters that do not join the next one
tall = lambda n: n.startswith(('alef', 'lam', 'tah', 'zah')) and not n.startswith('alefmaksura')

def flat(c):
    out = []
    for o, a in c:
        if o in 'ML': out.append(a[0])
        else: p = out[-1]; out += [((1 - t) ** 2 * p[0] + 2 * t * (1 - t) * a[0][0] + t * t * a[1][0], (1 - t) ** 2 * p[1] + 2 * t * (1 - t) * a[0][1] + t * t * a[1][1]) for t in (.25, .5, .75, 1)]
    return out
area = lambda p: sum(a[0] * b[1] - b[0] * a[1] for a, b in zip(p, p[1:] + p[:1])) / 2
def box(cs): p = [q for c in cs for _, a in c for q in a]; x = [q[0] for q in p]; y = [q[1] for q in p]; return min(x), min(y), max(x), max(y)
mv = lambda cs, dx, dy: [[(o, [(x + dx, y + dy) for x, y in a]) for o, a in c] for c in cs]

def yback(drop, long, alone=0):              # the last yeh turned back: down to the left, round, and a long line to the right (drop: how far under the writing line, long: how far beyond the join)
    from scipy.interpolate import splprep, splev
    from shapely.geometry import Point, LineString
    from shapely.ops import unary_union
    D = -drop; way = [(1040, 55, 60), (950, 45, 66), (850, -5, 74), (650, D * .52, 70), (535, D * .8, 52)] + [(500, D * .93, 36), (520, D, 26)]
    if alone: way = [(1130, 330, 20), (1030, 420, 60), (850, 370, 70), (830, 250, 56), (960, 170, 60), (985, 70, 66), (870, -10, 72), (690, D * .45, 70), (545, D * .8, 52), (500, D * .93, 36), (520, D, 26)]
    (tck, _) = splprep(np.array(way).T, s=0, k=3); P = np.array(splev(np.linspace(0, 1, 60), tck)).T; b = [unary_union([Point(x, y).buffer(w / 2, quad_segs=4), Point(u, v).buffer(z / 2, quad_segs=4)]).convex_hull for (x, y, w), (u, v, z) in zip(P, P[1:])]
    e = 1040 + long; b.append(LineString([(520, D), (max(560, e - 160), D)]).buffer(15, quad_segs=3)); b.append(LineString([(max(540, e - 170), D), (e, D + 12)]).buffer(9, quad_segs=3))
    g = unary_union(b).simplify(2); return [[('M', [q[0]])] + [('L', [c]) for c in q[1:]] for q in [list(r.coords)[:-1] for r in [g.exterior, *g.interiors]]]

_O = {}
def outline(n):                              # (strokes with their holes, dots and hamzas)
    if n in _O: return _O[n]
    if '@' in n: m, by = n.rsplit('@', 1); b, d = outline(m); dy, dx = (*map(int, by.split(',')), 0)[:2]; _O[n] = (b, mv(d, dx, dy)); return _O[n]
    if n.endswith('!'): _O[n] = (outline(n[:-1])[0], []); return _O[n]     # without its dots, as many a last yeh is written
    if n.startswith('yback'): _O[n] = (yback(*map(int, n.split(':')[1:])), []); return _O[n]
    if '*' in n: m, z, *l = n.split('*'); z = float(z); l = z * float(l[0]) if l else z; b, d = outline(m); q = box(d); k = max(0, .3 * (l - z) * (q[2] - q[0])) / (l * (q[2] - q[0])); _O[n] = (b, [[(o, [(x * l, y * z + k * x * l) for x, y in a]) for o, a in c] for c in d]); return _O[n]      # a long one rises as steeply as the short
    pen = DecomposingRecordingPen(GS); GS[n].draw(pen); cs, cur = [], []
    for op, a in pen.value:
        if op == 'moveTo': cur = [('M', [a[0]])]
        elif op == 'lineTo': cur.append(('L', [a[0]]))
        elif op == 'qCurveTo':
            pts = list(a)
            if pts[-1] is None: pts = pts[:-1]; st = ((pts[-1][0] + pts[0][0]) / 2, (pts[-1][1] + pts[0][1]) / 2); cur = [('M', [st])]; pts.append(st)
            for i in range(len(pts) - 2): m = ((pts[i][0] + pts[i + 1][0]) / 2, (pts[i][1] + pts[i + 1][1]) / 2); cur.append(('Q', [pts[i], m]))
            cur.append(('Q', [pts[-2], pts[-1]]))
        elif op == 'curveTo': raise SystemExit('cubic outline')
        else: cs.append(cur); cur = []
    if ismark(n): x0, y0, x1, y1 = box(cs); _O[n] = ([], [[(o, [((x - x0) * SIGN, (y - y0) * SIGN) for x, y in a]) for o, a in c] for c in cs]); return _O[n]
    A = [area(flat(c)) for c in cs]; big = max(A, key=abs); body, dots = [], []
    for c, ar in zip(cs, A):
        x0, y0, x1, y1 = box([c]); (dots if ar * big > 0 and abs(ar) < abs(big) and x1 - x0 < 620 and y1 - y0 < (480 if 'kaf' in n else 300) else body).append(c)
    dy = {'noonfinal': -400, 'noonisolated': -430}.get(n, 0)   # the dot of a last nun stands in its bowl, as in thuluth: no doubt whose it is
    _O[n] = (body, mv(dots, 0, dy)); return _O[n]

def knee(n):                                 # where a tall stroke begins to be drawn out: the slanting arms of lam-alef from low down, or they would grow a step and a club head
    return 330 if n.startswith('lamwithalef') else KNEE
def stretched(n, d):                         # the tall stroke drawn d higher, its head and its hamza carried up whole; the dot of za stays over the bowl
    body, dots = outline(n)
    if not d: return body, dots
    if n.startswith(('kafinitial', 'kafmedial')):      # its arm pressed down (d below 0), as where another word stands close over it; never drawn up
        top = box(body)[3]; k = max(.35, (top + d - 380) / (top - 380)) if d < 0 else 1; return [[(o, [(x, y if y <= 380 else 380 + (y - 380) * k) for x, y in a]) for o, a in c] for c in body], dots
    K = knee(n); top = box(body)[3] - (420 if n.startswith('alefwasla') else HEAD); f = lambda y: y if y <= K else y + d * min(1, (y - K) / (top - K))
    return [[(o, [(x, f(y)) for x, y in a]) for o, a in c] for c in body], [mv([c], 0, d)[0] if box([c])[1] > KNEE and not n.startswith('zah') else c for c in dots]

def raster(cs, x0, y1, W, H, S=2, C=C):           # ink on cells, row 0 at the top; holes stay open
    g = np.zeros((H * S, W * S), bool)
    for c in cs: im = Image.new('1', (W * S, H * S), 0); ImageDraw.Draw(im).polygon([((x - x0) / C * S, (y1 - y) / C * S) for x, y in flat(c)], fill=1); g ^= np.array(im)
    return g.reshape(H, S, W, S).any((1, 3))
def grow(m, r):                              # needs an empty rim of r
    o = m.copy()
    for dy in range(-int(r), int(r) + 1):
        for dx in range(-int(r), int(r) + 1):
            if (dx or dy) and dx * dx + dy * dy <= r * r + .5: o |= np.roll(np.roll(m, dy, 0), dx, 1)
    return o

def shape(text):
    """the joined pieces of a word, in reading order, each [[glyph, x, index in the text], ...], and its signs"""
    text = numbers(text); js = json.loads(subprocess.check_output(['hb-shape', '--direction=rtl', '--output-format=json', FONT, text])); assert all(g['g'] not in ('.notdef', 0) for g in js), text
    js.reverse(); assert max(g['cl'] for g in js) < len(text)
    base = [g for g in js if not ismark(g['g'])]; marks = [g for g in js if ismark(g['g'])]; pieces = [[]]
    for i in range(len(base) - 1, 0, -1):    # lam and alif are one letter also where the lam bears a sign, which keeps the font from joining them
        a, b = base[i - 1], base[i]; k = b['g'][4:-5] if b['g'].startswith('alef') and b['g'].endswith('final') else None
        if k is None or a['g'] not in ('laminitial', 'lammedial') or k.startswith('maksura'): continue
        n = next((q for q in ([f'lamwithalef{k[4:] if k.startswith("with") else k}{e}' for e in (('final',) if a['g'] == 'lammedial' else ('isolated', 'isolatedd'))]) if q in GS), None)
        if n: base[i - 1:i + 1] = [{**a, 'g': n, 'ax': F['hmtx'][n][0]}]
    for a, b in zip(base, base[1:]):         # a dot under the arm of the kaf that follows keeps clear of it
        if b['g'] == 'kafmedial' and a['g'].startswith('feh'): a['g'] += '@-150'
    x = 0
    for i, g in enumerate(base):             # logical order, to the left
        x -= g['ax']; pieces[-1].append([g['g'], x, g['cl']]); end = base[i + 1]['cl'] if i + 1 < len(base) else 10 ** 6
        if i + 1 < len(base) and any(ch in BREAK for ch in text[g['cl']:end]): pieces.append([])
    return pieces, marks

ALEFS = '\u0627\u0623\u0625\u0622\u0671'
R, UP, DN = 16, 2000, 1100                   # rim, and the room above and below the line (font units)
class Word:
    """g: [glyph name, x, y, is it a sign, stretch]; ink / inkd: cells of strokes and dots, of signs; origin: x0, y1"""
    def __init__(self, text):
        self.text = text; pieces, marks = shape(text)
        self.kern(pieces); self.signs(marks); xs = [box(sum(outline(n), []))[0] + gx for n, gx, *_ in self.g] ; self.finish()
    def frame(self, items):
        b = [box(sum(outline(n), [])) for n, *_ in items]; return min(q[0] + i[1] for q, i in zip(b, items)) - R * C, max(q[2] + i[1] for q, i in zip(b, items)) + R * C
    def kern(self, pieces):
        W = 560; H = (UP + DN) // C; occ = None; self.g = []; self.cl = {}; at = W * C - 400 - R * C; prev = None; cells = {}
        for p in pieces:
            l, r = self.frame(p); w = int((r - l) / C) + 1; cs = [c for n, gx, _ in p for c in sum(outline(n), [])]
            m = np.zeros((H, w), bool)
            for n, gx, _ in p: m |= raster(mv(sum(outline(n), []), gx, 0), l, UP, w, H)
            big = grow(m, 6); inkl, inkr = l + R * C, r - R * C
            if prev is None: x = W - w - 4
            else:
                lim = prev[0] + int(0.42 * (prev[1] - prev[0]))   # at most over the last part of the piece before it
                x = lim - (w - R)
                while True:
                    a = occ[:, max(x, 0):x + w]
                    if not (a & big[:, max(0, -x):max(0, -x) + a.shape[1]]).any(): break
                    x -= 1
            if occ is None: occ = np.zeros((H, W), bool)
            assert x > 0, self.text
            occ[:, x:x + w] |= m; ox = x * C - l
            for n, gx, cl in p: self.g.append([n, gx + ox, 0, 0, 0]); self.cl[cl] = len(self.g) - 1
            prev = (x + R, x + w - R)
        self.occ = occ
    def signs(self, marks):
        H, W = self.occ.shape; ink = self.occ.copy(); solid = grow(ink, 3.6); sg = np.zeros_like(ink); keys = sorted(self.cl); self.bad = 0
        above = {}
        for g in marks:
            k = max(c for c in keys if c <= g['cl']); i = self.cl[k]; n, gx, *_ = self.g[i]; b, d = outline(n); x0, y0, x1, y1 = box(b); low = g['g'] in LOW
            cs = outline(g['g'])[1]; bx = box(cs); mw, mh = bx[2], bx[3]
            d0 = [box([c]) for c in d]; hi = [q for q in d0 if q[1] > 200]; lo = [q for q in d0 if q[3] < 200]
            if low:
                ty = min([y0 if not n.startswith(('hah', 'jeem', 'khah', 'ain', 'ghain')) or n.endswith(('initial', 'medial')) else y1 * .2] + [q[1] for q in lo]) - 60 - mh; tx = (max(x0, x1 - 700) + x1) / 2 - mw / 2
                if n.endswith(('final', 'isolated')) and x1 - x0 > 900 and not lo: ty = max(ty, -330)
            elif n in ('lamfinal', 'lamisolated', 'arabickaffinal', 'kafisolated'): ty = 420 if n[0] == 'l' else 760; tx = x0 + 380 - mw / 2
            elif n.startswith('lamwithalef') and not any(ch in ALEFS for ch in self.text[k:g['cl'] + 1]):      # the lam's own sign stands over the lam-alif, between its two heads, not beyond the alif
                top = [x for c in b for _, a in c for x, y in a if y > y1 * .85]; ty = max([y1] + [q[3] for q in hi]) + 40; tx = (min(top) + max(top)) / 2 - mw / 2
            elif tall(n) and hi: ty = hi[0][3] + 40; tx = (hi[0][0] + hi[0][2]) / 2 - mw / 2      # over its hamza, so that nobody gives it to a neighbour
            elif tall(n): ty = y1 - mh - 120; tx = x0 - mw - 40
            else: ty = max([y1] + [q[3] for q in hi]) + 50; tx = (max(x0, x1 - 760) + x1) / 2 - mw / 2
            if low and n.startswith('kaf'): tx = x0 + 420 - mw / 2
            tx += gx
            m = raster(cs, -4 * C, bx[3] + 4 * C, int(mw / C) + 9, int(mh / C) + 9); mh_, mw_ = m.shape; best = None; mg = grow(m, 2.2)
            for ddy in range(-22, 34):
                for ddx in range(-24, 25):
                    f = ddy if not low else -ddy; cost = (ddx * 1.5) ** 2 + (f * (0.8 if f > 0 else 1.3)) ** 2
                    if best and cost >= best[0]: continue
                    X = int(tx / C) + ddx - 4; Y = int((UP - ty - mh) / C) - ddy - 4
                    if X < 0 or Y < 0 or Y + mh_ > H or X + mw_ > W: continue
                    if low and UP - (Y + mh_) * C > 260: continue
                    if (mg & (solid | sg)[Y:Y + mh_, X:X + mw_]).any(): continue
                    best = (cost, X, Y)
            if not best: self.bad += 1; print('no room for', g['g'], 'in', self.text); continue
            _, X, Y = best; sg[Y:Y + mh_, X:X + mw_] |= m; self.g.append([g['g'], (X + 4) * C, UP - (Y + 4) * C - bx[3], 1, 0])
        self.sg = sg
    def finish(self):                        # cut to the ink, with a rim
        a = self.occ | self.sg; ys, xs = np.where(a); t, b, l, r = ys.min() - R, ys.max() + R + 1, xs.min() - R, xs.max() + R + 1; pad = lambda m: np.pad(m, ((R, R), (R, R)))[t + R:b + R, l + R:r + R]
        self.ink, self.sig = pad(self.occ), pad(self.sg); self.x0, self.y1 = int(l) * C, int(UP - t * C); self.w = r - l - 2 * R
        for g in self.g: g[1] -= self.x0
        self.nt = sum(tall(g[0]) for g in self.g if not g[3])
        # dots: how far each stands from its own letter (cells); another word keeps farther off than that
        self.halo = np.zeros_like(self.ink); self.far = np.zeros_like(self.ink); H, W = self.ink.shape
        for n, gx, gy, sg, _ in self.g:
            if sg: continue
            b, dots = outline(n)
            for c in dots:
                own = raster(mv(b, gx, 0), 0, self.y1, W, H); dt = raster(mv([c], gx, 0), 0, self.y1, W, H); e = edt(~own); r = min(14, e[dt].min() + 3.2)
                self.far |= grow(dt, r); self.halo |= grow(dt, max(0, r - 5))
        self.x0 = 0; col = np.where(self.ink.any(0))[0]; self.il, self.ir = int(col[0]), int(col[-1]); self.up = self.y1 // C   # row of the writing line
    def taller(self, d):                     # the same word, its tall strokes d higher where its own signs leave room
        k = d // C; w = copy.copy(self); w.g = [list(g) for g in self.g]; w.text = f'{self.text}+{d}'
        up = lambda m: np.pad(m, ((k, 0), (0, 0))); w.ink, w.sig, w.halo, w.far = up(self.ink), up(self.sig), up(self.halo), up(self.far); w.y1 = self.y1 + k * C; w.up = self.up + k; H, W = w.ink.shape; n = 0
        for g in w.g:
            if not tall(g[0]) or g[3]: continue
            f = lambda q: raster(mv(sum(stretched(g[0], q), []), g[1], 0), 0, w.y1, W, H)
            old, new = f(0), f(d); add = new & ~grow(old, 1)
            if (grow(add, 5) & ((w.ink & ~old) | w.sig)).any(): continue
            w.ink = (w.ink & ~old) | new; g[4] = d; n += 1
        return w if n else None
WORDS = {}
def word(t):
    if t not in WORDS: WORDS[t] = Word(t)
    return WORDS[t]
