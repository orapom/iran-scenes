#!/usr/bin/env python3
"""Bakes texts into fixed outlines. Needs node, cc, hb-shape and (pip) fonttools numpy scipy pillow opencv-python shapely:
  sh src/lib/script/bake/fonts.sh .work/script-fonts                       once
  nice python3 src/lib/script/bake/bake.py <texts.mjs> <out.js> [--fonts .work/script-fonts] [--only id,id] [--sheet folder]
texts.mjs exports TEXTS (format: ../README.md). out.js holds FORMS (each letter form once, as broad as it is drawn) and LINES
(where each stands). --sheet also draws every text black on white for the reading back (never look the text up while reading)."""
import argparse, hashlib, json, os, pickle, subprocess, sys
import numpy as np, cv2
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
A = argparse.ArgumentParser(); A.add_argument('texts'); A.add_argument('out'); A.add_argument('--fonts', default='.work/script-fonts'); A.add_argument('--only'); A.add_argument('--sheet'); A = A.parse_args()
os.environ.setdefault('SCRIPT_THULUTH', f'{A.fonts}/thuluth.ttf')
from shapely.geometry import Polygon, MultiPolygon
from shapely.ops import unary_union
from scipy.ndimage import distance_transform_edt as edt
import hand, stack as S, table, penline, kufic, cells
from hand import C, area, box, flat, grow, ismark, mv, outline, raster, stretched, word
T = json.loads(subprocess.check_output(['node', '--input-type=module', '-e', f"import * as T from '{os.path.abspath(A.texts)}'; console.log(JSON.stringify(T.TEXTS))"]))

# small signs that fill the gaps in thuluth on tile, cloth and stone. None is a letter, a dot or a vowel sign.
SIGNS = {
  'v': [[('M', [(0, 170)]), ('Q', [(70, 130), (104, 0)]), ('L', [(122, 0)]), ('Q', [(150, 130), (236, 196)]), ('Q', [(146, 168), (112, 84)]), ('Q', [(84, 150), (0, 170)])]],
  'leaf': [[('M', [(0, 0)]), ('Q', [(30, 150), (190, 230)]), ('Q', [(150, 70), (0, 0)])], [('M', [(20, -6)]), ('Q', [(130, 30), (250, 20)]), ('Q', [(150, -50), (20, -6)])]],
  'hook': [[('M', [(40, 235)]), ('Q', [(-12, 120), (6, 44)]), ('Q', [(20, -8), (62, 0)]), ('Q', [(106, 12), (114, 88)]), ('L', [(84, 94)]), ('Q', [(80, 46), (58, 38)]), ('Q', [(36, 36), (34, 84)]), ('Q', [(26, 140), (40, 235)])]],
  'drop': [[('M', [(96, 176)]), ('Q', [(4, 160), (0, 78)]), ('Q', [(6, 6), (70, 0)]), ('Q', [(140, 8), (132, 76)]), ('Q', [(66, 88), (96, 176)])]],
  'ring': [[('M', [(0, 85)]), ('Q', [(8, 168), (74, 172)]), ('Q', [(146, 164), (142, 84)]), ('Q', [(134, 4), (68, 0)]), ('Q', [(4, 8), (0, 85)])], [('M', [(46, 86)]), ('Q', [(52, 52), (72, 50)]), ('Q', [(98, 54), (98, 86)]), ('Q', [(94, 120), (70, 122)]), ('Q', [(48, 116), (46, 86)])]],
}
SIGNS.update(kufic.BLOOMS)
def sign(n):                                 # 'v*0.4': that sign, so much of its size
    if n not in SIGNS: k, z = n.split('*'); SIGNS[n] = [[(o, [(x * float(z), y * float(z)) for x, y in a]) for o, a in c] for c in SIGNS[k]]
    return SIGNS[n]
def fill(ink, free, least, size=1.0, field=None):      # field: the corners of the written field, in shares of its breadth and height from the upper left
    H, W = ink.shape
    if field: m = np.zeros((H, W), np.uint8); cv2.fillPoly(m, [np.array([(u * W, v * H) for u, v in field]).round().astype(np.int32)], 1); free = free & (m > 0)
    d = edt(~np.pad(ink | ~free, 1, constant_values=True))[1:-1, 1:-1]; out = []
    while len(out) < 400:
        y, x = np.unravel_index(np.argmax(d), d.shape)
        if d[y, x] < least: break
        k = 'v' if len(out) % 3 != 1 else 'leaf'; k = k if size == 1 else f'{k}*{size}'; b = box(sign(k)); out.append([k, x * C - (b[0] + b[2]) / 2, (H - y) * C - (b[1] + b[3]) / 2, 0, 1]); yy, xx = np.ogrid[:H, :W]; d = np.minimum(d, np.maximum(0, np.hypot(yy - y, xx - x) - 9))
    return out

# dense: as closely written as the old tile bands. What it sets unless the text says otherwise; ink: the share of the field the writing is to cover, from share.py
DENSE = dict(ink=.32, pen=(10, 150), least=88, sizes=(.45, 1.3), apart=70, kinds=('v', 'v', 'hook', 'hook', 'leaf'), opt=dict(cross=40, near=True, kaf=True, gap=3, clear=14, pen=32, below=(650, 400), side=150, sizes=((1.2, 2.2), (1.1, 1.6), (1, 1.2), (1, 1), (.85, 1))))
def inside(field, H, W):
    m = np.zeros((H, W), np.uint8); cv2.fillPoly(m, [np.array([(u * W, v * H) for u, v in field or [(0, 0), (1, 0), (1, 1), (0, 1)]]).round().astype(np.int32)], 1); return m > 0
CAP = dict(drop=.6, ring=.7)                # never as big as a letter's dot or a sukun
def fillers(ink, free, field, least, sizes, apart, kinds):       # small signs in every hole of `least` font units to its nearest stroke, each as big as its hole lets it be, the biggest hole first
    H, W = ink.shape; no = np.pad(ink | ~free | ~inside(field, H, W), 1, constant_values=True); d = edt(~no)[1:-1, 1:-1] * C; out = []; yy, xx = np.mgrid[:H, :W]; R = np.random.default_rng(len(kinds) * 1000 + W)
    while len(out) < 3000:
        y, x = np.unravel_index(np.argmax(d), d.shape); r = d[y, x]
        if r < least: break
        k = kinds[R.integers(len(kinds))]; k = 'v' if k == 'hook' and r < 1.25 * least else k;     # a hook squeezed in beside a sign would look like a part of it
        z = round(R.uniform(.72, 1) * min(sizes[1], CAP.get(k, 9), max(sizes[0], (r - 30) / 130)) * 10) / 10; n = f'{k}*{z}'; b = box(sign(n)); out.append([n, (x + .5) * C - (b[0] + b[2]) / 2, (H - y - .5) * C - (b[1] + b[3]) / 2, 0, 1])
        q = int(900 / C); a, e, f, g = max(0, y - q), y + q, max(0, x - q), x + q; d[a:e, f:g] = np.minimum(d[a:e, f:g], np.maximum(0, np.hypot(yy[a:e, f:g] - y, xx[a:e, f:g] - x) * C - 135 * z - apart))
    return out

def levels(ws, w, h, o):                     # stacked by the search: no table yet, or a text whose layout is ours
    s, sx, pl, free, P, left = S.stack(ws, o.get('shape', 'rect'), w, h, tuple(o.get('sx', (.7, .8, .9, 1.0))), beam=o.get('beam', 40)); g, ink = S.grown(pl, free, P, left); W = free.shape[1]; k = W / (W - 0.85 * left); f = lambda x: x - W * C * (1 - 1 / k)
    out, stand, j = [], [], 0
    for q, *_ in pl: a = len(out); out += [[n, f(x), y, d, 1] for n, x, y, sg, d in g[j:j + len(q.g)]]; j += len(q.g); stand.append((a, len(out)))
    return dict(k=[s * sx * k, s], g=out, stand=stand, gaps=[[n, f(x), y, d, a] for n, x, y, d, a in fill(ink, free, o['gaps'], o.get('gapsize', 1.0), o.get('field'))] if o.get('gaps') else [], notes=[], lost=[])
def single(ws, w, h, o):                     # one line that fills the field
    ws = [word(t) for t in ws]; up = max(q.up for q in ws); dn = max(q.ink.shape[0] - q.up for q in ws); Wd = sum(q.ink.shape[1] for q in ws) + 60; occ = np.zeros((up + dn, Wd), bool); x = None; its = []
    for q in ws:
        t = grow(q.ink | q.sig, o.get('space', 6)) | q.far; m = q.ink | q.sig; y = up - q.up; mh, mw = m.shape
        if x is None: X = Wd - mw - 1
        else:
            X = min(x + pv.il + int(.18 * (pv.ir - pv.il)) - q.ir, Wd - mw - 1)
            while (occ[y:y + mh, X:X + mw] & t).any(): X -= 1
        occ[y:y + mh, X:X + mw] |= m | q.halo; x, pv = X, q; its.append((q, X, y))
    ys, xs = np.where(occ); t0, b0, l0, r0 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1; iw, ih = (r0 - l0) * C + 200, (b0 - t0) * C + 160; lo, hi = o.get('sx', (.6, 1.2))
    s = min(h / ih, w / (iw * lo)); sx = min(hi, w / (iw * s)); ox = (w / (s * sx) - iw) / 2 - l0 * C + 100; oy = (h / s - ih) / 2 + b0 * C + 80; out, stand = [], []
    for q, X, y in its: a = len(out); out += [[n, gx + X * C + ox, gy + oy - y * C - q.y1, 0, 1] for n, gx, gy, sg, _ in q.g]; stand.append((a, len(out)))
    return dict(k=[s * sx, s], g=out, stand=stand, gaps=[], notes=[], lost=[])

SRC = ''.join(open(f'{HERE}/{f}').read() for f in ('hand.py', 'stack.py', 'table.py', 'near.py', 'penline.py', 'kufic.py', 'cells.py'))
def lay(name, t):
    key = f"{A.fonts}/cache/{hashlib.md5((SRC + json.dumps(t) + (repr((DENSE, CAP)) if t.get('dense') else '') + 'v6').encode()).hexdigest()}.pk"
    if os.path.exists(key): return pickle.load(open(key, 'rb'))
    dn = {**DENSE, **(t['dense'] if isinstance(t['dense'], dict) else {})} if t.get('dense') else None; said = ' '.join(p[-1] for p in t['say']); ws = said.split(' '); w, h, hd = t['w'], t['h'], t['hand']; print(name, hd, len(ws), 'words', flush=True)
    if hd == 'thuluth':
        if t.get('lay'):
            r = table.place(ws, t['lay'], w, h, t['photo'], t['em'], **{**(DENSE['opt'] if dn else {}), **t.get('opt', {})}); r['gaps'] = fillers(r['ink'], r['free'], t.get('field'), dn['least'], dn['sizes'], dn['apart'], dn['kinds']) if dn else fill(r['ink'], r['free'], t['gaps'], t.get('gapsize', 1.0), t.get('field')) if t.get('gaps') else []
        else: r = levels(ws, w, h, t) if t.get('levels', 1) > 1 else single(ws, w, h, t)
    elif hd == 'kufic': r = kufic.line(f'{A.fonts}/kufic.ttf', ws, w, h, t)
    elif hd == 'bannai': R = t['cells']; assert len({len(q) for q in R}) == 1 and set(''.join(R)) <= {'#', '.'}, f'{name}: rows of one length, of # and . only'; r = dict(k=[w / len(R[0]) / 100, h / len(R) / 100], g=[['\n'.join(R), 0, 0, 0, 1]], stand=[(0, 1)], gaps=[], notes=[], lost=[])
    else: r = penline.line(f'{A.fonts}/{hd}.ttf', ws, w, h, t)
    r.pop('ink', 0); r.pop('free', 0); os.makedirs(os.path.dirname(key), exist_ok=True); pickle.dump(r, open(key, 'wb')); return r

FORMS, NO = [], {}
def solid(n, d, f, bold, hd):                # the form as it is drawn: strokes broadened, their eyes kept open
    if hd == 'bannai': return cells.polygon(n.split('\n'))
    if hd != 'thuluth': body, dots = penline.outline(f'{A.fonts}/{hd}.ttf', n)
    elif n.split('*')[0] in SIGNS: body, dots = [], sign(n)
    else: body, dots = stretched(n, d)
    pts = lambda c: [(x * f, y) for x, y in flat(c)]; bold = max(bold, 56) if n.startswith('yback') else bold
    def poly(cs, b, small):
        if not cs: return None
        A_ = [area(flat(c)) for c in cs]; big = max(A_, key=abs); out = unary_union([Polygon(pts(c)).buffer(0) for c, a in zip(cs, A_) if a * big > 0]); eyes = [Polygon(pts(c)).buffer(0) for c, a in zip(cs, A_) if a * big <= 0]
        out = out.buffer(b / 2, join_style='mitre', mitre_limit=1.6) if b else out   # crisp corners, as a reed pen leaves them
        return out.difference(unary_union([e.buffer(-b * small, quad_segs=3) for e in eyes])) if eyes else out
    q = [p for p in (poly(body, bold, .12), poly(dots, 0 if n.endswith('tan') else bold * (.22 if hd == 'thuluth' else .5), .3)) if p is not None]; p = unary_union(q).simplify(2.2); assert not p.is_empty, n
    return p
def form(n, d, f, bold, hd):
    k = (n, d, round(f, 2), bold, hd)
    if k not in NO:
        p = solid(*k[:3], bold, hd); NO[k] = len(FORMS); FORMS.append((p, ';'.join('/'.join(' '.join(f'{round(x)} {round(y)}' for x, y in list(r.coords)[:-1]) for r in [g.exterior, *g.interiors]) for g in (p.geoms if isinstance(p, MultiPolygon) else [p]))))
    return NO[k]

def look(name, t, r, F):                     # each word drawn apart, as broad as it will be: does any touch another? is any dot lost?
    ws = ' '.join(p[-1] for p in t['say']).split(' '); from shapely.affinity import translate
    from shapely.strtree import STRtree
    if any(set(q[4]) & {'through', 'back'} for row in t.get('lay', []) for q in row if len(q) > 4): return []   # interlaced: table.py has noted what is wrong
    P = [unary_union([translate(FORMS[i][0], x, y) for i, x, y in F[a:b]]) for a, b in r['stand']]; bad = []; tr = STRtree(P)
    for i, p in enumerate(P):
        for j in tr.query(p):
            if j > i and p.intersection(P[j]).area > 60: bad.append(f'{ws[i]} touches {ws[j]}')
    W, H = t['w'] / r['k'][0], t['h'] / r['k'][1]; b = unary_union(P).bounds
    if min(b[0], b[1]) < -40 or b[2] > W + 40 or b[3] > H + 40: bad.append(f'outside the field: {[round(v) for v in b]} of {W:.0f} x {H:.0f}')
    return bad
def sheet(name, t, r, F, dst):              # F: what is drawn
    px = min(2200 / t['w'], 1400 / t['h'], max(700, 260 / t['h'])); kx, ky = r['k'][0] * px, r['k'][1] * px; W, H = int(t['w'] * px), int(t['h'] * px); q = 3; im = np.full((H * q, W * q), 255, np.uint8)
    for i, x, y in F:
        for g in (FORMS[i][0].geoms if isinstance(FORMS[i][0], MultiPolygon) else [FORMS[i][0]]): cv2.fillPoly(im, [np.array([((x + u) * kx * q, (H - (y + v) * ky) * q) for u, v in c.coords]).round().astype(np.int32) for c in [g.exterior, *g.interiors]], 0)
    cv2.imwrite(f'{dst}/{name}.png', cv2.copyMakeBorder(cv2.resize(im, (W, H), interpolation=cv2.INTER_AREA), *[max(20, H // 12)] * 4, cv2.BORDER_CONSTANT, value=255))

def covered(t, r, F, O, hd):               # the share of the field under ink; F, O: the letters and the small signs as they are drawn
    q = 1200 / (t['h'] / r['k'][1]); H, W = 1200, int(t['w'] / r['k'][0] * q); im = np.zeros((H, W), np.uint8)
    for i, x, y in F + O:
        for g in getattr(FORMS[i][0], 'geoms', [FORMS[i][0]]): m = [np.array([((x + u) * q, H - (y + v) * q) for u, v in c.coords]).round().astype(np.int32) for c in [g.exterior, *g.interiors]]; b = cv2.boundingRect(m[0]); z = np.zeros((b[3], b[2]), np.uint8); cv2.fillPoly(z, [c - b[:2] for c in m], 1); y0, x0 = max(0, b[1]), max(0, b[0]); s = im[y0:max(0, b[1] + b[3]), x0:max(0, b[0] + b[2])]; s |= z[y0 - b[1]:, x0 - b[0]:][:s.shape[0], :s.shape[1]]
    f = inside(t.get('field'), H, W); return (im.astype(bool) & f).sum() / f.sum()
def drawn(t, r, hd, b):
    G_ = 60 * t.get('gapsize', 1.0); return [(form(g, d, f, b, hd), round(x), round(y)) for g, x, y, d, f in r['g']], [(form(g, 0, 1, G_ if not t.get('dense') else 22, 'thuluth'), round(x), round(y)) for g, x, y, *_ in r['gaps']]

out, n = {}, 0
for name, t in T.items():
    if A.only and name not in A.only.split(','): continue
    r = lay(name, t); hd = t['hand']; b = t.get('bold', 86 if hd == 'thuluth' else 0); ink = ''
    if t.get('dense') and hd == 'thuluth' and 'bold' not in t:          # the pen as broad as the asked share of ink needs it, within reason
        dn = {**DENSE, **(t['dense'] if isinstance(t['dense'], dict) else {})}; lo, hi = dn['pen']; keep = len(FORMS), dict(NO)
        while hi - lo > 4:
            b = (lo + hi) // 2; F, O = drawn(t, r, hd, b); lo, hi = (b, hi) if covered(t, r, F, O, hd) < dn['ink'] else (lo, b)
            del FORMS[keep[0]:]; NO.clear(); NO.update(keep[1])
        b = lo; ink = f", {dn['ink']:.3f} asked"
    F, O = drawn(t, r, hd, b); print(f'  {name}: pen {b}, ink {covered(t, r, F, O, hd):.3f} of the field{ink}') if hd != 'bannai' else None
    for m in [*look(name, t, r, F), *r['notes'], *('no room for ' + v for v in r['lost'])]: n += 1; print('  LOOK', name, m)
    if A.sheet: os.makedirs(A.sheet, exist_ok=True); sheet(name, t, r, F, A.sheet); O and sheet(f'{name}+signs', t, r, F + O, A.sheet)      # and once more with the small signs in the gaps, as visitors see it
    out[name] = dict(t=' '.join(p[-1] for p in t['say']), hand=hd, w=round(t['w'], 4), h=round(t['h'], 4), k=[round(v * 1e6, 2) for v in r['k']], g=[v for q in F for v in q], **({'o': [v for q in O for v in q]} if O else {}), **({'cells': [len(t['cells'][0]), len(t['cells'])]} if hd == 'bannai' else {}))
head = f'// Made by src/lib/script/bake/bake.py from {os.path.basename(A.texts)}: do not edit. '
q = lambda s: json.dumps(s, ensure_ascii=False, separators=(',', ':'))
open(A.out, 'w').write(head + 'FORMS: the letter forms in font units (y up): areas ";", rings "/".\n// LINES: t the words (Quran: Tanzil Project, tanzil.net, CC BY 3.0), w h metres, k micrometres a font unit across and up, g the letters\n// [form, x, y] from the left foot, o small signs in the gaps (no writing). Outlines shaped from fonts under the SIL Open Font License 1.1.\n'
  + 'export const FORMS = [\n' + ',\n'.join(q(s) for _, s in FORMS) + '\n];\nexport const LINES = {\n' + ',\n'.join(f'  {q(k)}: {q(v)}' for k, v in out.items()) + '\n};\n')
print(len(out), 'texts,', len(FORMS), 'forms,', os.path.getsize(A.out) // 1024, 'KB,', n, 'to look at')
