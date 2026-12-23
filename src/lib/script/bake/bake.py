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
}
SIGNS.update(kufic.BLOOMS)
def fill(ink, free, least, size=1.0, field=None):      # field: the corners of the written field, in shares of its breadth and height from the upper left
    H, W = ink.shape
    if field: m = np.zeros((H, W), np.uint8); cv2.fillPoly(m, [np.array([(u * W, v * H) for u, v in field]).round().astype(np.int32)], 1); free = free & (m > 0)
    d = edt(~np.pad(ink | ~free, 1, constant_values=True))[1:-1, 1:-1]; out = []
    while len(out) < 400:
        y, x = np.unravel_index(np.argmax(d), d.shape)
        if d[y, x] < least: break
        k = 'v' if len(out) % 3 != 1 else 'leaf'; k = k if size == 1 else f'{k}*{size}'; SIGNS.setdefault(k, [[(o, [(x_ * size, y_ * size) for x_, y_ in a]) for o, a in c] for c in SIGNS[k.split('*')[0]]]); b = box(SIGNS[k]); out.append([k, x * C - (b[0] + b[2]) / 2, (H - y) * C - (b[1] + b[3]) / 2, 0, 1]); yy, xx = np.ogrid[:H, :W]; d = np.minimum(d, np.maximum(0, np.hypot(yy - y, xx - x) - 9))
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

SRC = ''.join(open(f'{HERE}/{f}').read() for f in ('hand.py', 'stack.py', 'table.py', 'penline.py', 'kufic.py', 'cells.py'))
def lay(name, t):
    key = f"{A.fonts}/cache/{hashlib.md5((SRC + json.dumps(t) + 'v5').encode()).hexdigest()}.pk"
    if os.path.exists(key): return pickle.load(open(key, 'rb'))
    said = ' '.join(p[-1] for p in t['say']); ws = said.split(' '); w, h, hd = t['w'], t['h'], t['hand']; print(name, hd, len(ws), 'words', flush=True)
    if hd == 'thuluth':
        if t.get('lay'):
            r = table.place(ws, t['lay'], w, h, t['photo'], t['em'], **t.get('opt', {})); r['gaps'] = fill(r['ink'], r['free'], t['gaps'], t.get('gapsize', 1.0), t.get('field')) if t.get('gaps') else []
        else: r = levels(ws, w, h, t) if t.get('levels', 1) > 1 else single(ws, w, h, t)
    elif hd == 'kufic': r = kufic.line(f'{A.fonts}/kufic.ttf', ws, w, h, t)
    elif hd == 'bannai': R = t['cells']; assert len({len(q) for q in R}) == 1 and set(''.join(R)) <= {'#', '.'}, f'{name}: rows of one length, of # and . only'; r = dict(k=[w / len(R[0]) / 100, h / len(R) / 100], g=[['\n'.join(R), 0, 0, 0, 1]], stand=[(0, 1)], gaps=[], notes=[], lost=[])
    else: r = penline.line(f'{A.fonts}/{hd}.ttf', ws, w, h, t)
    r.pop('ink', 0); r.pop('free', 0); os.makedirs(os.path.dirname(key), exist_ok=True); pickle.dump(r, open(key, 'wb')); return r

FORMS, NO = [], {}
def solid(n, d, f, bold, hd):                # the form as it is drawn: strokes broadened, their eyes kept open
    if hd == 'bannai': return cells.polygon(n.split('\n'))
    if hd != 'thuluth': body, dots = penline.outline(f'{A.fonts}/{hd}.ttf', n)
    elif n in SIGNS: body, dots = [], SIGNS[n]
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
def sheet(name, t, r, F, dst):
    px = min(2200 / t['w'], 1400 / t['h'], max(700, 260 / t['h'])); kx, ky = r['k'][0] * px, r['k'][1] * px; W, H = int(t['w'] * px), int(t['h'] * px); q = 3; im = np.full((H * q, W * q), 255, np.uint8)
    for i, x, y in F:
        for g in (FORMS[i][0].geoms if isinstance(FORMS[i][0], MultiPolygon) else [FORMS[i][0]]): cv2.fillPoly(im, [np.array([((x + u) * kx * q, (H - (y + v) * ky) * q) for u, v in c.coords]).round().astype(np.int32) for c in [g.exterior, *g.interiors]], 0)
    cv2.imwrite(f'{dst}/{name}.png', cv2.copyMakeBorder(cv2.resize(im, (W, H), interpolation=cv2.INTER_AREA), *[max(20, H // 12)] * 4, cv2.BORDER_CONSTANT, value=255))

out, n = {}, 0
for name, t in T.items():
    if A.only and name not in A.only.split(','): continue
    r = lay(name, t); hd = t['hand']; b = t.get('bold', 86 if hd == 'thuluth' else 0); F = [(form(g, d, f, b, hd), round(x), round(y)) for g, x, y, d, f in r['g']]; G_ = 60 * t.get('gapsize', 1.0); O = [(form(g, 0, 1, G_, 'thuluth'), round(x), round(y)) for g, x, y, *_ in r['gaps']]
    for m in [*look(name, t, r, F), *r['notes'], *('no room for ' + v for v in r['lost'])]: n += 1; print('  LOOK', name, m)
    if A.sheet: os.makedirs(A.sheet, exist_ok=True); sheet(name, t, r, F, A.sheet)
    out[name] = dict(t=' '.join(p[-1] for p in t['say']), hand=hd, w=round(t['w'], 4), h=round(t['h'], 4), k=[round(v * 1e6, 2) for v in r['k']], g=[v for q in F for v in q], **({'o': [v for q in O for v in q]} if O else {}), **({'cells': [len(t['cells'][0]), len(t['cells'])]} if hd == 'bannai' else {}))
head = f'// Made by src/lib/script/bake/bake.py from {os.path.basename(A.texts)}: do not edit. '
q = lambda s: json.dumps(s, ensure_ascii=False, separators=(',', ':'))
open(A.out, 'w').write(head + 'FORMS: the letter forms in font units (y up): areas ";", rings "/".\n// LINES: t the words (Quran: Tanzil Project, tanzil.net, CC BY 3.0), w h metres, k micrometres a font unit across and up, g the letters\n// [form, x, y] from the left foot, o small signs in the gaps (no writing). Outlines shaped from fonts under the SIL Open Font License 1.1.\n'
  + 'export const FORMS = [\n' + ',\n'.join(q(s) for _, s in FORMS) + '\n];\nexport const LINES = {\n' + ',\n'.join(f'  {q(k)}: {q(v)}' for k, v in out.items()) + '\n};\n')
print(len(out), 'texts,', len(FORMS), 'forms,', os.path.getsize(A.out) // 1024, 'KB,', n, 'to look at')
