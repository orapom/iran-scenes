#!/usr/bin/env python3
"""Sets the words of texts.mjs in the kiswa's hand and writes them as fixed outlines: letters.js (each letter form once) and
lines.js (where every letter of every field stands). Run by hand (needs node, cc, hb-shape, fonttools, numpy, scipy, pillow):
  nice python3 bake.py <LaylaThuluth.ttf> [cache folder] [jobs]
Font: Layla Thuluth 2.0, SIL Open Font License 1.1 (openfontlicense.org; the licence's text: src/scenes/imam-reza-shrine/fonts.js).
hand.py shapes a word, stack.py stacks the words of a field; here are the fields, the small signs in the gaps, the files."""
import hashlib, json, os, pickle, subprocess, sys
from multiprocessing import Pool
import numpy as np
from scipy.ndimage import distance_transform_edt as edt

HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
from hand import C, R, UP, word, raster, mv, area, flat, outline, stretched, ismark, box
import stack as S
CACHE = sys.argv[2] if len(sys.argv) > 2 else None; JOBS = int(sys.argv[3]) if len(sys.argv) > 3 else 2
T = json.loads(subprocess.check_output(['node', '--input-type=module', '-e', f"import * as T from '{HERE}/texts.mjs'; console.log(JSON.stringify(T))"]))

# the small signs that fill the gaps on the cloth: the open "v" over undotted letters, a short leaf, a drop. None is a letter, a dot or a vowel sign.
SIGNS = {
  'v': [[('M', [(0, 170)]), ('Q', [(70, 130), (104, 0)]), ('L', [(122, 0)]), ('Q', [(150, 130), (236, 196)]), ('Q', [(146, 168), (112, 84)]), ('Q', [(84, 150), (0, 170)])]],
  'spray': [[('M', [(-20, -210)]), ('Q', [(40, -60), (0, 60)]), ('Q', [(-20, 160), (40, 250)]), ('Q', [(80, 130), (40, 40)]), ('Q', [(60, -110), (-20, -210)])], [('M', [(14, -60)]), ('Q', [(60, 60), (230, 90)]), ('Q', [(170, -40), (14, -60)])], [('M', [(10, -80)]), ('Q', [(-60, 40), (-210, 50)]), ('Q', [(-140, -70), (10, -80)])]],
  'leaf': [[('M', [(0, 0)]), ('Q', [(30, 150), (190, 230)]), ('Q', [(150, 70), (0, 0)])], [('M', [(20, -6)]), ('Q', [(130, 30), (250, 20)]), ('Q', [(150, -50), (20, -6)])]],
}
def fill(ink, free, least=9.5):
    """a small sign in every gap that is wide enough, the widest first; clear of all writing"""
    H, W = free.shape; a = np.pad(ink | ~free, 1, constant_values=True); d = edt(~a)[1:-1, 1:-1]; out = []; n = 0
    while n < 60:
        y, x = np.unravel_index(np.argmax(d), d.shape); r = d[y, x]
        if r < least: break
        k = 'spray' if r > 25 else 'v' if n % 3 != 1 else 'leaf'; b = box(SIGNS[k]); out.append([k, x * C - (b[0] + b[2]) / 2, (H - y) * C - (b[1] + b[3]) / 2]); n += 1
        yy, xx = np.ogrid[:H, :W]; d = np.minimum(d, np.maximum(0, np.hypot(yy - y, xx - x) - (15 if k == 'spray' else 7)))
    return out

said = lambda parts: ' '.join(p[2] for p in parts)
def two(parts, w, h, shape='round', stretch=(.7, .8, .9, 1.0), signs=True, least=9.5, **q):
    s, sx, pl, free, P, left = S.stack(said(parts).split(' '), shape, w, h, stretch, **q); g, ink = S.grown(pl, free, P, left); W = free.shape[1]
    o = fill(ink, free, least) if signs else []; k = W / (W - 0.85 * left); f = lambda x: x - W * C * (1 - 1 / k)   # what is left over goes into the breadth, from the right
    return dict(k=[s * sx * k, s], g=[[n, f(x), y, d] for n, x, y, sg, d in g], o=[[n, f(x), y] for n, x, y in o], stand=[[q.text.split('+')[0], x + q.il, y + q.up, x + q.ir] for q, x, y, lv in pl])
def one(parts, w, h, sxmax=1.15, space=5, sxmin=.6):
    """one line that fills the field; words stand as close as their ink allows, a little over each other's tails"""
    ws = [word(t) for t in said(parts).split(' ')]; up = max(q.up for q in ws); dn = max(q.ink.shape[0] - q.up for q in ws); Wd = sum(q.ink.shape[1] for q in ws) + 60; occ = np.zeros((up + dn, Wd), bool); x = None; its = []
    from hand import grow
    for q in ws:
        t = grow(q.ink | q.sig, space) | q.far; m = q.ink | q.sig; y = up - q.up; mh, mw = m.shape
        if x is None: X = Wd - mw - 1
        else:
            X = min(x + pv.il + int(.3 * (pv.ir - pv.il)) - q.ir, Wd - mw - 1)
            while (occ[y:y + mh, X:X + mw] & t).any(): X -= 1
        occ[y:y + mh, X:X + mw] |= m | q.halo; x, pv = X, q; its.append((q, X, y))
    ys, xs = np.where(occ); t0, b0, l0, r0 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1; iw, ih = (r0 - l0) * C, (b0 - t0) * C
    s = min(h / ih, w / (iw * sxmin)); sx = min(sxmax, w / (iw * s)); ox = (w / (s * sx) - iw) / 2 - l0 * C; oy = (h / s - ih) / 2 + b0 * C
    return dict(k=[s * sx, s], g=[[n, gx + X * C + ox, gy + oy - y * C - q.y1, 0] for q, X, y in its for n, gx, gy, sg, _ in q.g])
def rows(parts, w, h, bands):
    r = []
    for p, (a, b, f) in zip(parts, bands): o = one([p], w * f, h * (b - a), 1.3); r.append([*o['k'], w * (1 - f) / 2, h * (1 - b), o['g']])
    return dict(rows=r)
OVAL = [(.5 + .5 * np.sign(np.cos(a)) * abs(np.cos(a)) ** .8, .5 + .5 * np.sign(np.sin(a)) * abs(np.sin(a)) ** .8) for a in np.linspace(0, 2 * np.pi, 33)[:-1]]

JOB = []
def field(name, fn, parts, w, h, *a, text=None, **q): JOB.append((name, fn.__name__, parts, w, h, a, q, said(text or parts)))
LOBED = (lambda q: [(x, y) for x, y in q] + [(1 - x, y) for x, y in q[::-1]])([(.1, 0), (.09, .17), (.035, .2), (.03, .36), (0, .4), (0, .6), (.03, .64), (.035, .8), (.09, .83), (.1, 1)])   # the silver field
def fields():
    for f, l in T['BELT'].items():
        for i, p in enumerate(l): field(f'belt-{f}-{i + 1}', two, p['t'], p['w'] - 0.08, 0.565)
    for f, l in T['PANELS'].items():
        for i, p in enumerate(l): field(f'panel-{f}-{i + 1}', two, p, 2.06, 0.45)
    for k, p in T['PENDANTS'].items():
        if k == 'akbar': field('pendant-akbar', rows, p, 0.36, 0.42, [(0.0, 0.5, 0.62), (0.5, 1, 0.95)])
        else: field(f'pendant-{k}', rows, p, 0.36, 0.40, [(0.02, 0.5, 0.74), (0.5, 0.98, 1.0 if k != 'hamd' else 0.88)])
    field('square-ring', two, T['SQUARE']['ring'], 2 * np.pi * 0.25, 0.175, 'rect', signs=False); B = T['SQUARE']['heart']; field('square-heart', two, B, 0.24, 0.2, OVAL, (.7, .85, 1.0), signs=False)
    Q = T['CURTAIN']; c = lambda k, fn, *a, **q: field(f'c-{k}', fn, Q[k], *a, **({'least': 16} if fn is two and k not in ('sariu', 'ruya') else {}), **q)
    for k in ('rabbi', 'hasbi'): c(k, rows, 0.2, 0.22, [(0.02, 0.5, 0.9), (0.5, 1, 0.85)])
    for k in ('qad', 'fala'): c(k, two, 0.74, 0.29)
    c('sariu', two, 2.06, 0.42, 'soft'); c('nur', rows, 0.40, 0.50, [(0, .25, .42), (.27, .5, .66), (.51, .76, .98), (.775, .965, .6)])
    for k in ('k1', 'k2', 'k3', 'k4'): c(k, one, 0.72, 0.135)
    for k in ('k5', 'k6', 'k7'): c(k, one, 0.82, 0.135)
    c('ruya', two, 2.10, 0.78, LOBED, (.5, .56, .62, .7, .8), bands=((0, .3), (.46, .66))); c('ring2', two, 2 * np.pi * 0.25, 0.175, 'rect', signs=False)
    c('malik', two, 0.76, 0.225, 'soft'); c('amin', two, 0.80, 0.225, 'soft')
    for k, w in (('q1', .70), ('q2', .71), ('q3', .69), ('q4', .67)): c(k, two, w, 0.215, 'soft')
    for k, w in (('f1', .98), ('f2', .60), ('f3', .64), ('f4', .58), ('f7', .58), ('f8', .62), ('f9', .56), ('f10', .98)): c(k, two, w, 0.235, 'round', (.7, .8, .9, 1.0))
    c('f5', two, 0.50, 0.25, 'round', (.8, .95, 1.1)); c('f6', two, 0.50, 0.25, 'round', (.8, .95, 1.1))
    z = lambda k, w, h: field(f'w-{k}', one, T['WEAVE'][k], w, h, 1.35)
    z('la', .30, .125); z('muh', .30, .125); z('sub', .30, .085); z('azim', .30, .085); z('ya', .25, .15); z('hannan', .13, .075); z('mannan', .13, .075)

SRC = ''.join(open(f'{HERE}/{f}').read() for f in ('hand.py', 'stack.py')) + open(__file__).read().split('\nJOB = []')[0]
def run(j):
    name, fn, parts, w, h, a, q, t = j; key = f'{CACHE}/{hashlib.md5((SRC + repr(j)).encode()).hexdigest()}.pk' if CACHE else None
    if key and os.path.exists(key): return name, pickle.load(open(key, 'rb'))
    print(name, flush=True); o = globals()[fn](parts, w, h, *a, **q); o.update(t=t, w=w, h=h)
    if key: os.makedirs(CACHE, exist_ok=True); pickle.dump(o, open(key, 'wb'))
    return name, o

LET, NO = [], {}
def path(cs): return ''.join(o + ' '.join(f'{round(x)} {round(y)}' for x, y in a) for c in cs for o, a in [*c, ('Z', [])]).replace(' -', '-')
def letter(n, d):                            # strokes | dots, hamzas and signs, never broadened | the holes of the strokes, kept open
    if (n, d) not in NO:
        NO[n, d] = len(LET)
        if n in SIGNS: LET.append('|' + path(SIGNS[n]))
        else: b, dots = stretched(n, d); A = [area(flat(c)) for c in b]; big = max(A, key=abs) if A else 0; LET.append('|'.join([path([c for c, a in zip(b, A) if a * big > 0]), path(dots), path([c for c, a in zip(b, A) if a * big <= 0])]).rstrip('|'))
    return NO[n, d]
def pack(o):
    g = lambda l: [v for n, x, y, d in l for v in (letter(n, d), round(x), round(y))]; r = dict(t=o['t']); um = lambda v: round(v * 1e6, 1)
    if 'g' in o: r['k'] = [um(v) for v in o['k']]
    r['w'], r['h'] = round(o['w'], 4), round(o['h'], 4)
    if 'g' in o: r['g'] = g(o['g'])
    if o.get('o'): r['o'] = g([[n, x, y, 0] for n, x, y in o['o']])
    if 'rows' in o: r['rows'] = [[um(a), um(b), round(x, 4), round(y, 4), g(l)] for a, b, x, y, l in o['rows']]
    return r

def prove(name, o):
    """draws every word apart, as broad as on the cloth, and looks: no word touches another, no dot or hamza is lost in a
    stroke, every dot stands nearest to its own word; in the stacked fields each word begins left of the one before it, or above it"""
    Z, bad, ws = 10, [], o['t'].split(' '); lays = [o['g']] if 'g' in o else [r[4] for r in o['rows']]
    for g in lays:
        ims, i = [], 0; bx = [box(sum(stretched(n, d), [])) for n, x, y, d in g]; x0 = min(b[0] + q[1] for b, q in zip(bx, g)) - 200; x1 = max(b[2] + q[1] for b, q in zip(bx, g)) + 200; y0 = min(b[1] + q[2] for b, q in zip(bx, g)) - 200; y1 = max(b[3] + q[2] for b, q in zip(bx, g)) + 200
        W, H = int((x1 - x0) / Z), int((y1 - y0) / Z); ras = lambda cs, x, y: raster(mv(cs, x, y), x0, y1, W, H, 1, Z)
        while i < len(g) and ws:
            w = word(ws.pop(0)); my = g[i:i + len(w.g)]; i += len(w.g); assert [q[0] for q in my] == [q[0] for q in w.g], name
            st = np.zeros((H, W), bool); dt = st.copy(); dots = []
            for n, x, y, d in my:
                b, c = stretched(n, d); st |= ras(b, x, y) if b else False; m = ras(c, x, y) if c else None
                if c and ismark(n): dt |= m
                for q in c if not ismark(n) else []: m = ras([q], x, y); dt |= m; dots.append(m)
            ims.append((w.text, edt(~st) <= 4.4, edt(~dt) <= .9, dots, st))
        for a, (t, s, d, dots, raw) in enumerate(ims):
            own = edt(~raw)
            for m in dots:
                if (m & s).mean() > .02 * m.mean(): bad.append(f'{t}: a dot in its stroke')
            for b, (t2, s2, d2, _, raw2) in enumerate(ims):
                if b > a and ((s | d) & (s2 | d2)).any(): bad.append(f'{t} touches {t2}')
                if a != b and dots:
                    e = edt(~raw2)
                    for m in dots:
                        if e[m].min() < own[m].min(): bad.append(f'a dot of {t} nearer to {t2}')
    p = o.get('stand', [])
    for a, b in zip(p, p[1:]):
        if b[3] > a[3] + 4: bad.append(f'{b[0]} begins right of {a[0]}')
    return bad

if __name__ == '__main__':
    fields(); JOB.sort(key=lambda j: -len(j[7]) if j[1] == 'two' else 0)
    with Pool(JOBS) as p: OUT = dict(p.imap_unordered(run, JOB))
    names = []; JOB.clear(); fields(); names = [j[0] for j in JOB]; L = {n: pack(OUT[n]) for n in names}
    head = '// Made by bake.py from texts.mjs: do not edit. '
    open(f'{HERE}/letters.js', 'w').write(head + 'The letter forms, each once, in font units (y up): strokes | dots and signs |\n// holes. Shaped from Layla Thuluth 2.0, SIL Open Font License 1.1 (openfontlicense.org), its tall strokes drawn up for the kiswa.\nexport const LETTERS = ' + json.dumps(LET, separators=(',', ':')).replace('","', "',\n'").replace('["', "['").replace('"]', "']") + ';\n')
    open(f'{HERE}/lines.js', 'w').write(head + "The writing of each field: t the words (Quran text:\n// Tanzil Project, tanzil.net, CC BY 3.0), w h its size in metres, k micrometres a font unit across and up, g the\n// letters (number in letters.js, x, y in font units from the field's left foot), o the small signs in the gaps (no\n// writing); rows: [kx, ky, x m, y m, letters].\nexport const LINES = {\n" + ',\n'.join(f"  '{k}': " + json.dumps(v, ensure_ascii=False, separators=(',', ':')) for k, v in L.items()) + '\n};\n')
    open(f'{HERE}/sizes.js', 'w').write(head + 'Widths of the belt pieces in metres, right to left.\nexport const BELT = ' + json.dumps({f: [p['w'] for p in l] for f, l in T['BELT'].items()}) + ';\n')
    n = 0
    for k in names:
        if k[:2] != 'w-':
            for b in prove(k, OUT[k]): n += 1; print('  LOOK', k, b)
    print('proved:', n, 'to look at')
    print(len(LET), 'letter forms,', os.path.getsize(f'{HERE}/letters.js') // 1024, '+', os.path.getsize(f'{HERE}/lines.js') // 1024, 'KB')
