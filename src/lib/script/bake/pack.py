#!/usr/bin/env python3
"""Packs writing for the web (README, "Light"): the finished outline of the letters as true corners and calm curves between them, in short whole numbers, range-coded. light/core.js reads it.
  pack.py draw  out.js id=a.draw+b.draw:x0:x1:w:h ...        drawings (draw.py), x0..x1 of them on w x h metres; every pen is a layer of its own
  pack.py lines in-lines.js out.js [id ...]                  texts baked before ({ FORMS, LINES }: bake.py, draw.py); a form used twice is stored once
  options: --tol .85 (how far a curve may lie beside the outline, in thousandths of the height; small marks closer)   --ground .85 (the same for the layers behind the letters)
           --units 2000 (steps the height is counted in; more for a high panel of small letters)
           --whole-ground (the stems and leaves of ground.py by their outlines, not as strokes: heavier, for comparing)
All strokes of one pen are melted first, so no stroke's end is hidden under another. The curves share their direction at every joint that is not a corner: edges are smoother than the outline
they are laid on, which has a point every 2 units.
"""
import base64, gzip, json, math, pathlib, subprocess, sys
import numpy as np
from scipy.ndimage import gaussian_filter1d
from scipy.spatial import cKDTree
from shapely.geometry import Polygon, box
from shapely.ops import unary_union
sys.path.insert(0, str(pathlib.Path(__file__).parent))
import draw
PLANTS = True
TURN, ALPHA = 512, 32                        # directions in a turn; steps of a handle's length, in shares of the chord

# ---- a binary range coder with learning odds (as in LZMA)
class Coder:
    def __init__(s): s.low, s.rng, s.cache, s.size, s.out, s.P = 0, 0xffffffff, 0, 1, bytearray(), {}
    def shift(s):
        if s.low < 0xff000000 or s.low > 0xffffffff:
            c = s.low >> 32
            while s.size: s.out.append((s.cache + c) & 255); s.cache = 255; s.size -= 1
            s.cache = (s.low >> 24) & 255
        s.size += 1; s.low = (s.low << 8) & 0xffffffff
    def bit(s, k, b):
        p = s.P.get(k, 1024); r = (s.rng >> 11) * p; n = 4 if p > 200 and p < 1848 else 5
        if b: s.low += r; s.rng -= r; s.P[k] = p - (p >> n)
        else: s.rng = r; s.P[k] = p + ((2048 - p) >> n)
        while s.rng < 1 << 24: s.rng = (s.rng << 8) & 0xffffffff; s.shift()
    def uint(s, c, v):                       # how many bits, one by one, then the bits: the first two learnt
        v += 1; n = v.bit_length() - 1
        for i in range(n): s.bit(c + i, 1)
        s.bit(c + n, 0)
        for i in range(n - 1, -1, -1): s.bit(c + 20 + n * 4 + ((v >> (i + 1)) & 1 if i == n - 2 else 2 if i == n - 1 else 3), v >> i & 1)
    def int(s, c, v, sign=0):
        s.bit(c + 199, v != 0)
        if v: s.bit(c + 190 + sign, v < 0); s.uint(c, abs(v) - 1)
    def done(s):
        for _ in range(5): s.shift()
        return bytes(s.out[1:])

# ---- an outline -> corners and curves. A node: x, y (whole), corner?; a segment: directions at its two ends, handle lengths
ang = lambda x, y: round(math.atan2(y, x) / (2 * math.pi) * TURN)
wrap = lambda a: (a + TURN // 2) % TURN - TURN // 2
B = np.array([[(1 - t) ** 3, 3 * t * (1 - t) ** 2, 3 * t * t * (1 - t), t ** 3] for t in np.linspace(0, 1, 49)])
BB = np.array([[(1 - t) ** 3, 3 * t * (1 - t) ** 2, 3 * t * t * (1 - t), t ** 3] for t in np.linspace(0, 1, 401)])
def bez(p, a0, a1, h0, h1, q, T=B): L = math.hypot(*(q - p)); f = 2 * math.pi / TURN; c = np.array([p, p + np.array([math.cos(a0 * f), math.sin(a0 * f)]) * L * h0 / ALPHA, q - np.array([math.cos(a1 * f), math.sin(a1 * f)]) * L * h1 / ALPHA, q]); return T @ c
def seg_dist(S, C):                          # how far the points S lie from the broken line C
    a, b = C[:-1], C[1:]; d = b - a; v = S[:, None] - a[None]; t = np.clip((v * d).sum(2) / ((d * d).sum(1) + 1e-12), 0, 1); return np.sqrt(((v - t[..., None] * d) ** 2).sum(2).min(1))
def fit(S, p, q, a0, a1):                    # the best handles for the points S between p and q, -> error, handles
    L = math.hypot(*(q - p)); f = 2 * math.pi / TURN
    if L < 1: return 99, 11, 11
    u, v = np.array([math.cos(a0 * f), math.sin(a0 * f)]), -np.array([math.cos(a1 * f), math.sin(a1 * f)])
    d = np.r_[0, np.cumsum(np.hypot(*np.diff(S, axis=0).T))]; t = d / d[-1]
    for r in range(4):
        b0, b1, b2, b3 = (1 - t) ** 3, 3 * t * (1 - t) ** 2, 3 * t * t * (1 - t), t ** 3; A1, A2 = b1[:, None] * u, b2[:, None] * v; R = S - (b0 + b1)[:, None] * p - (b2 + b3)[:, None] * q
        M = np.array([[(A1 * A1).sum(), (A1 * A2).sum()], [(A1 * A2).sum(), (A2 * A2).sum()]]) + np.eye(2) * 1e-3 * len(S); x = np.linalg.solve(M, [(A1 * R).sum() + 1e-3 * len(S) * L / 3, (A2 * R).sum() + 1e-3 * len(S) * L / 3]); x = np.clip(x, L * .06, L * 1.4)
        if r == 3: break
        c = np.array([p, p + u * x[0], q + v * x[1], q]); C = np.c_[b0, b1, b2, b3] @ c; D = 3 * np.c_[-(1 - t) ** 2, (1 - t) * (1 - 3 * t), t * (2 - 3 * t), t * t] @ c; t = np.clip(t - ((C - S) * D).sum(1) / ((D * D).sum(1) + 1e-6), 0, 1); t = np.maximum.accumulate(t)
    h0, h1 = (max(1, round(v_ / L * ALPHA)) for v_ in x); return float(seg_dist(S, bez(p, a0, a1, h0, h1, q)).max()), h0, h1
def ring(R, tol, u):                         # u: whole steps a unit
    R = np.asarray(R, float); R = R[np.r_[True, np.hypot(*np.diff(R, axis=0).T) > 1e-6]]
    if len(R) < 3: return None
    Z = np.r_[R, R[:1]]; d = np.r_[0, np.cumsum(np.hypot(*np.diff(Z, axis=0).T))]; n = max(12, int(d[-1])); s = np.linspace(0, d[-1], n, endpoint=False); Q = np.c_[np.interp(s, d, Z[:, 0]), np.interp(s, d, Z[:, 1])]; at = lambda i: Q[np.asarray(i) % n]
    sharp = .72 if d[-1] > 90 else 1.15 if d[-1] > 50 else 9; tol *= min(1, .4 + d[-1] / 400)      # (a small eye is round, and its shape shows)
    # corners: where the way turns more than 41 degrees at once (a small round head turns too, but slowly); the two sides are drawn on until they meet
    k = min(3, n // 6); m = 1; out = at(np.arange(n) + k) - at(np.arange(n) + m); inn = at(np.arange(n) - m) - at(np.arange(n) - k); t = np.abs((np.arctan2(out[:, 1], out[:, 0]) - np.arctan2(inn[:, 1], inn[:, 0]) + np.pi) % (2 * np.pi) - np.pi)
    c = [i for i in range(n) if t[i] > sharp and t[i] >= max(t[(i + j) % n] for j in range(-k, k + 1))]; c = [i for j, i in enumerate(c) if j == 0 or i - c[j - 1] > k]
    if len(c) > 1 and c[0] + n - c[-1] <= k: c.pop()
    nodes = []
    for i in c:
        a, b, x, y = at(i - m), at(i + m), inn[i] / (np.hypot(*inn[i]) + 1e-9), out[i] / (np.hypot(*out[i]) + 1e-9); D = x[0] * y[1] - x[1] * y[0]; p = a + x * (((b - a)[0] * y[1] - (b - a)[1] * y[0]) / D) if abs(D) > .3 else Q[i]
        
        if np.hypot(*(p - Q[i])) < 1.35: nodes.append((i, p))
    if not nodes: i = int(gaussian_filter1d(t, 3, mode='wrap').argmin()); nodes = [(i, None)]
    N, S = [], []; rnd = lambda p: np.round(np.asarray(p, float) * u)
    for j, (i, p) in enumerate(nodes):
        e, z = nodes[(j + 1) % len(nodes)]; e = e if e > i else e + n; G = at(np.arange(i, e + 1)).copy()
        if p is None: M = gaussian_filter1d(Q, 2.2, axis=0, mode='wrap')[np.arange(i, e + 1) % n]; T = np.gradient(gaussian_filter1d(Q, 2.2, axis=0, mode='wrap'), axis=0)[np.arange(i, e + 1) % n]; T[0] = T[-1] = T[0] + T[-1]
        else:
            G[0], G[-1] = p, z
            if len(G) > 6: G = np.r_[G[:1], G[2:-2], G[-1:]]      # (the rounding of the corner itself is left out)
            g = min(2.2, len(G) / 5); w = min(len(G) - 1, 12); pad = np.r_[2 * G[0] - G[w:0:-1], G, 2 * G[-1] - G[-2:-w - 2:-1]]; M = gaussian_filter1d(pad, g, axis=0)[w:-w]; T = np.gradient(M, axis=0)
        A = [ang(*v) for v in T]; a, first = 0, len(N); N.append((*map(int, rnd(G[0])), p is not None)); a0 = A[0]; last = len(G) - 1
        def go(a, b, a0):
            P, q = rnd(G[a]) / u, rnd(G[b]) / u; return fit(np.r_[P[None], G[a + 1:b], q[None]], P, q, a0, A[b])
        while a < last:
            ok = None; step = 8; b = min(a + 6, last); good, bad = a, None
            while True:                      # as far as one curve reaches: doubling, then halving
                r = go(a, b, a0) if b > a + 1 else (0, 11, 11)
                if r[0] <= tol: good, ok = b, r; 
                else: bad = b
                if bad is None:
                    if b == last: break
                    b = min(last, b + step); step *= 2
                elif bad - good <= 1 + (good - a) // 24: break
                else: b = (good + bad) // 2
                if b <= a + 1 and ok is None: good, ok = min(a + 2, last), go(a, min(a + 2, last), a0); break
            if 0 < last - good < 5 and good - a > 12: g2 = go(a, last - 6, a0); good, ok = (last - 6, g2) if last - 6 > a + 4 and g2[0] <= tol * 1.3 else (good, ok)
            S.append((a0, A[good], ok[1], ok[2])); a, a0 = good, A[good]
            if a < last: N.append((*map(int, rnd(G[a])), False))
    keep = [i for i in range(len(N)) if N[i][:2] != N[(i + 1) % len(N)][:2]]; return ([N[i] for i in keep], [S[i] for i in keep]) if len(keep) > 1 else None
def ways(r):                                 # node, segment -> is it a straight line?
    N, S = r; o = []
    for i, (a0, a1, h0, h1) in enumerate(S):
        p, q = N[i], N[(i + 1) % len(N)]; c = ang(q[0] - p[0], q[1] - p[1]); o.append(bool(p[2] and q[2] and math.hypot(q[0] - p[0], q[1] - p[1]) * max(abs(wrap(a0 - c)) * h0, abs(wrap(a1 - c)) * h1) / ALPHA * 2 * math.pi / TURN < .9))
    return o
def flat(r, u):                              # the ring as this script understands it, for measuring
    N, S = r; W = ways(r); o = []
    for i, s in enumerate(S): p, q = (np.array(N[j % len(N)][:2], float) for j in (i, i + 1)); o += list(p + (q - p) * np.linspace(0, 1, max(2, int(math.hypot(*(q - p))) + 1))[:-1, None]) if W[i] else list(bez(p, *s, q, BB)[:-1])
    return np.array(o) / u
def pack(G, tol, u, least=8):
    out = []
    for p in getattr(G, 'geoms', [G]):
        if p.geom_type != 'Polygon' or p.area < least: continue
        q = [ring(list(r.coords)[:-1], tol, u) for r in [p.exterior] + [i for i in p.interiors if Polygon(i).area > least]]
        if q[0]: out.append([r for r in q if r])
    return out

# ---- the plant behind the letters (ground.py): a stem or leaf is told by its two ends, its bend and its breadth; core.js grows it again. A third of the outlines' weight
PLANT = 4                                    # units of the height in one step: no eye measures a leaf's end to 2 mm
def strokes(S):                              # [(pen, name, points)] -> [(pen, leaf?, x0, y0, dx, dy, bend, swing, breadth)] in steps
    out = []
    for q, name, P in S:
        P = np.array(P, float); a, b = P[0, :2], P[-1, :2]; v = b - a; L = math.hypot(*v)
        if L < 6: continue
        C = draw.curve(np.c_[P[:, :2], np.zeros(len(P))], 1.0)[:, :2]; n = np.array([-v[1], v[0]]) / L; t = np.linspace(0, 1, len(C)); h = (C - a) @ n        # beside the straight way: a bow and an S
        M = np.c_[4 * t * (1 - t), 10.4 * t * (1 - t) * (1 - 2 * t)]; w = np.linalg.lstsq(M, h, rcond=None)[0]; leaf = name != 'stem'; W = P[:, 2].max() if leaf else np.median(P[:, 2])
        out.append((q, int(leaf), round(a[0] / PLANT), round(a[1] / PLANT), round(v[0] / PLANT), round(v[1] / PLANT), round(w[0] / 3), round(w[1] / 3), max(1, round(W))))
    return sorted(out, key=lambda r: (r[2] // 24, r[3], r[2]))
def plant(S, x0):
    C = Coder(); px, py, last = round(x0 / PLANT), 0, 0
    for q, leaf, x, y, dx, dy, b, c, w in S:
        k = q * 2 + leaf
        for i in range(3): C.bit(10 + i + 8 * last + (k >> (3 - i)) * 100 if i else 10 + 8 * last, k >> (2 - i) & 1)
        last = k; C.int(1000, x - px); C.int(1200, y - py); px, py = x, y; o = 1000 * (1 + leaf); C.int(1000 + o, dx); C.int(1200 + o, dy); C.int(1400 + o, b); C.int(1600 + o, c); C.uint(1800 + o, w)
    return base64.b64encode(C.done()).decode()

def write(texts):                            # id -> dict(w, h, u, pens, recs=[(pen, polygon, x, y)])
    out = {}
    for id, t in texts.items():
        C = Coder(); px = py = last = 0; seen = {}
        for q, rec, X, Y in t['recs']:
            for i in range(len(t['pens']) - 1): C.bit(10 + i + 8 * last, q > i)
            last = q; x0, y0 = rec[0][0][0][0] + X, rec[0][0][0][1] + Y
            if t['share']: C.bit(50, builtin_id(rec) in seen)
            C.int(1000, x0 - px); C.int(1200, y0 - py); px, py = x0, y0
            if t['share']:
                if builtin_id(rec) in seen: C.uint(800, len(seen) - 1 - seen[builtin_id(rec)]); continue
                seen[builtin_id(rec)] = len(seen)
            C.uint(900, len(rec) - 1); ox, oy = x0, y0
            for k, r in enumerate(rec):
                N, S = r; W = ways(r); n = len(N); C.uint(100, n - 2)
                if k: C.int(1400, N[0][0] + X - ox); C.int(1600, N[0][1] + Y - oy); ox, oy = N[0][0] + X, N[0][1] + Y
                f = 2
                for v in N: C.bit(700 + f, v[2]); f = int(v[2])
                sx = sy = 0; sg = lambda v: 0 if v == 0 else 1 if v > 0 else 2
                for i in range(n):
                    p, e = N[i], N[(i + 1) % n]; dx, dy = e[0] - p[0], e[1] - p[1]
                    if i < n - 1: C.int(2000, dx, 1 + sx); C.int(2200, dy, 1 + sy); sx, sy = sg(dx), sg(dy)
                    if p[2] and e[2]: C.bit(710, W[i])
                    if W[i]: continue
                    a0, a1, h0, h1 = S[i]; c = ang(dx, dy); d0, d1 = wrap(a0 - c), wrap(a1 - c)
                    if p[2] or i == 0: C.int(2400, d0)
                    if e[2] or i < n - 1: C.int(2600, wrap(d1 + d0))
                    C.int(2800, h0 - 11); C.int(3000, h1 - h0)
        d = C.done(); out[id] = dict(w=t['w'], h=t['h'], u=t['u'], pens=t['pens'], n=len(t['recs']), **({'s': 1} if t['share'] else {}), **t.get('plant', {}), d=base64.b64encode(d).decode()); k = sum(len(r[1]) for _, p, *_ in t['recs'] for r in p); print(f"  {id}: {len(t['recs'])} shapes, {k} curves, {len(d) / 1000:.2f} KB for {t['w']:g} m: {len(d) / 1000 / t['w']:.2f} KB a metre")
    return out
builtin_id = id
def save(path, out): open(path, 'w', encoding='utf-8').write('// made by src/lib/script/bake/pack.py: the outlines of writing, read by src/lib/script/light/core.js; do not edit\nexport default ' + json.dumps(out, separators=(',', ':')) + ';\n')

def proof(path, T):                          # read back by core.js: every corner and joint must come out where it was put
    js = "const {core}=await import(process.argv[1]),T=(await import(process.argv[2])).default,C=core(),o={};for(const i in T)o[i]=C.records(T[i]).map(r=>[r.q,r.p]);process.stdout.write(JSON.stringify(o))"; R = json.loads(subprocess.run(['node', '--input-type=module', '-e', js, str(pathlib.Path(__file__).parent.parent / 'light/core.js'), str(pathlib.Path(path).resolve())], capture_output=True, text=True, check=True).stdout)
    for id, t in T.items():
        for (q, rec, X, Y), (q2, P) in zip(t['recs'], R[id], strict=True):
            assert q == q2 and len(P) == len(rec)
            for (N, S), p in zip(rec, P): have = {(round(x), round(y)) for x, y in p}; assert all((v[0] + X, v[1] + Y) in have for v in N), (id, 'a joint is lost')
    print('  read back: every joint in its place')
    if subprocess.run(['node', str(pathlib.Path(__file__).parent / 'areas.mjs'), str(pathlib.Path(path).resolve())]).returncode: sys.exit(f'{path}: the ink that lines() draws is not the ink stored; do not use it')

def pieces(W): return draw.pieces(W) if hasattr(draw, 'pieces') else ((next((o[4:] for o in s['opt'] if o.startswith('pen=')), 'ivory'), draw.shape(s)) for s in W['strokes'])
def drawings(jobs, tol, u, ground):
    T = {}
    for id, files, a, b, w, h in jobs:
        F = box(a - 12, -60, b + 12, 1060); L = {}; G0 = []      # (a letter the frame cuts runs on a little behind it)
        for f in files:
            for W in draw.read(f):
                if PLANTS and W['ref'] == 'ground' and all(s['name'] in ('stem', 'leaf') for s in W['strokes']):
                    G0 += [(next(o[4:] for o in s['opt'] if o.startswith('pen=')), s['name'], q) for s in W['strokes'] for q in s['parts'] if max(v[0] for v in q) > a - 12 and min(v[0] for v in q) < b + 12]; continue
                for q, G in pieces(W):
                    if not G.is_empty and G.intersects(F): L.setdefault(q, []).append(G if G.within(F) else G.intersection(F))
        pens = ['ink'] + sorted((set(L) | {q for q, *_ in G0}) - {'ivory'}); recs = []; far = []; grown = {q for q, *_ in G0}; assert not grown & set(L), 'a pen of the ground also used elsewhere'
        for i, q in enumerate(['ivory'] + pens[1:]):
            if q in grown: continue
            G = unary_union(L.get(q, [])); P = pack(G, ground if i else tol, u); pts = np.array([p for g in getattr(G, 'geoms', [G]) if g.area >= 8 for r in [g.exterior, *g.interiors] if Polygon(r).area > 8 for p in r.coords]); C = np.vstack([flat(r, u) for p in P for r in p]); far.append(np.percentile(cKDTree(C).query(pts)[0], [50, 99, 100]).round(2).tolist())
            P.sort(key=lambda p: (round(p[0][0][0][0] / u / 150), p[0][0][0][1])); recs += [(i, p, round(-a * u), 0) for p in P]
        print(f'  {id}: outline beside the drawing, units (half of it, 99 %, worst): {dict(zip([q for q in pens if q not in grown], far))}'); T[id] = dict(w=w, h=h, u=[round((b - a) * u), 1000 * u], pens=pens, recs=recs, share=False)
        if G0: S = strokes([(pens.index(q) - 1, n, p) for q, n, p in G0]); g = plant(S, a); T[id]['plant'] = dict(v=[len(S), round(a), round(b - a)], g=g); print(f'  {id}: ground of {len(S)} strokes, {len(g) * .75 / 1000:.2f} KB: {len(g) * .75 / 1000 / w:.2f} KB a metre')
    return T
def lines(src, ids, units, tol):
    J = json.loads(subprocess.run(['node', '--input-type=module', '-e', "const m=await import(process.argv[1]);process.stdout.write(JSON.stringify({F:m.FORMS,L:m.LINES}))", str(pathlib.Path(src).resolve())], capture_output=True, text=True, check=True).stdout); T = {}; under = {i for i in J['L'] for b in J['L'] if i != b and i.startswith(b + '-') and J['L'][i]['w'] == J['L'][b]['w'] and J['L'][i]['h'] == J['L'][b]['h'] and not J['L'][i].get('t')}
    for id in ids or [i for i in J['L'] if i not in under]:
        l = J['L'][id]; sub = [i for i in under if i.startswith(id + '-')]; u = units / 1000; kx, ky = (l['k'][i] * 1e-6 * 1000 / l['h'] for i in (0, 1)); cache = {}; recs = []
        for q, g in enumerate([l['g']] + ([l['o']] if l.get('o') else []) + [J['L'][i]['g'] for i in sub]):
            for i in range(0, len(g), 3):
                f = g[i]
                if f not in cache:
                    polys = [[[float(v) for v in s.split()] for s in a.split('/')] for a in J['F'][f].split(';')]; G = unary_union([Polygon(*(lambda r: (r[0], r[1:]))([[(s[j] * kx, -s[j + 1] * ky) for j in range(0, len(s), 2)] for s in p])).buffer(0) for p in polys]); cache[f] = pack(G, tol, u, 1.5)
                recs += [(q, r, round(g[i + 1] * kx * u), round((1000 - g[i + 2] * ky) * u)) for r in cache[f]]
        T[id] = dict(w=l['w'], h=l['h'], u=[round(l['w'] / l['h'] * units), units], pens=['ink'] + (['signs'] if l.get('o') else []) + [i[len(id) + 1:] for i in sub], recs=recs, share=True)
    return T

if __name__ == '__main__':
    a = sys.argv[1:]; PLANTS = '--whole-ground' not in a; a = [v for v in a if v != '--whole-ground']; opt = lambda n, d: (lambda i: (a.pop(i), a.pop(i))[1])(a.index(n)) if n in a else d
    tol, ground, units = float(opt('--tol', .85)), float(opt('--ground', .85)), int(opt('--units', 2000))
    if a and a[0] == 'draw': T = drawings([(lambda n, v: (n, v[0].split('+'), *map(float, v[1:])))(*(lambda k: (k[0], k[1].split(':')))(j.split('=', 1))) for j in a[2:]], tol, units // 1000, ground); out = a[1]
    elif a and a[0] == 'lines': T = lines(a[1], a[3:], units, tol); out = a[2]
    else: sys.exit(__doc__)
    D = write(T); save(out, D); proof(out, T); s = open(out, 'rb').read(); m = sum(t['w'] for t in D.values()); z = len(gzip.compress(s, 9)); print(out, f"{len(s) / 1000:.1f} KB, {z / 1000:.1f} KB zipped, {m:.1f} m: {z / 1000 / m:.2f} KB zipped a metre")
