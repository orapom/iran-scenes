#!/usr/bin/env python3
"""Packs what carry.mjs wrote down into the files the Rust player reads (rust/place/): place.bin (the table), p-<part>.bin (shapes), s-<n>.bin (orders to the drawing sheets).
  python3 tools/carry/pack.py <folder> <out folder>
Shapes are kept in whole steps (at most a quarter of a millimetre off, see QUANT), each number told by the one before it, their bytes laid side by side, then LZMA. The largest error is printed and stands in pack.json."""
import json, sys, os, lzma, struct, collections, hashlib, shutil
import numpy as np
SRC, OUT = sys.argv[1], sys.argv[2]; P = json.load(open(f'{SRC}/place.json')); BIN = np.memmap(f'{SRC}/bins', np.uint8, 'r'); shutil.rmtree(OUT, ignore_errors=True); os.makedirs(OUT)
def full(m):   # (numbers written once, named by their place in `vals`)
    if m and 'uni' in m: m['uni'] = {u: P['vals'][i] for u, i in m['uni'].items()}
for p in P['parts']: [full(m) for m in p['looks'] + (p['wet'] or []) + [p['shade'], p['top']]]
for c in P['people']: [full(m) for q in (c.get('front'), c.get('back')) if q for m in q['looks'] + (q['wet'] or [])]
for d in P['passes'] + P['shade']: full(d)
raw = lambda i: np.asarray(BIN[P['bins'][i][0]:P['bins'][i][0] + P['bins'][i][1]])
FILT = [{'id': lzma.FILTER_LZMA1, 'preset': 9 | lzma.PRESET_EXTREME, 'lc': 3, 'lp': 0, 'pb': 0, 'dict_size': 1 << 24}]
from concurrent.futures import ThreadPoolExecutor
POOL = ThreadPoolExecutor(4)   # (four of the computer's cores, the others are for others)
def save(name, b): z = lzma.compress(bytes(b), format=lzma.FORMAT_RAW, filters=FILT); open(f'{OUT}/{name}', 'wb').write(struct.pack('<I', len(b)) + z); return len(z) + 4, len(b)
class W:
    def __init__(s): s.b = bytearray()
    def u8(s, v): s.b.append(int(v) & 255)
    def uv(s, v):
        v = int(v); assert v >= 0
        while v > 127: s.b.append(v & 127 | 128); v >>= 7
        s.b.append(v)
    def sv(s, v): v = int(v); s.uv(v * 2 if v >= 0 else -v * 2 - 1)
    def u32(s, v): s.b += struct.pack('<I', int(v) & 0xffffffff)
    def f(s, *v): s.b += struct.pack(f'<{len(v)}f', *[float(x) for x in v])
    def d(s, *v): s.b += struct.pack(f'<{len(v)}d', *[float(x) for x in v])
    def st(s, t): t = t.encode(); s.uv(len(t)); s.b += t
def planes(a, n=3):   # whole numbers as zigzag, their bytes laid side by side: all the low ones, all the middle ones, all the high ones
    a = np.asarray(a, np.int64); z = np.where(a >= 0, a * 2, -a * 2 - 1).astype(np.uint64); assert not len(z) or int(z.max()) < 1 << (8 * n), int(z.max()); return b''.join(((z >> np.uint64(8 * k)) & np.uint64(255)).astype(np.uint8).tobytes() for k in range(n))

T = W(); T.b += b'IRC1'
# ---------------------------------------------------------------- names, shaders
names = {}; nm = lambda s: names.setdefault(s, len(names))
import re
def bare(t): t = re.sub(r'/\*[\s\S]*?\*/', '', t); L = [re.sub(r'\s+', ' ', re.sub(r'//.*$', '', l)).strip() for l in t.split('\n')]; return [l for l in L if l]
lines, progs, pidx = {}, [], {}
def live(L):   # what the preprocessor would leave out anyway goes out here (three.js writes every shader with all its cases); what cannot be decided stays
    D, out, st = {}, [], []; UNK = object()
    def ev(e):
        e = re.sub(r'defined\s*\(\s*(\w+)\s*\)|defined\s+(\w+)', lambda m: ' %d ' % ((m[1] or m[2]) in D) if known(m[1] or m[2]) else ' UNK ', e)
        for _ in range(9):
            f = re.sub(r'\b([A-Za-z_]\w*)\b', lambda m: m[1] if m[1] in ('UNK',) else '(%s)' % D[m[1]] if m[1] in D else '0' if known(m[1]) else 'UNK', e)
            if f == e: break
            e = f
        if 'UNK' in e: return None
        try: return bool(eval(e.replace('&&', ' and ').replace('||', ' or ').replace('!=', '<>').replace('!', ' not ').replace('<>', '!=')))
        except Exception: return None
    known = lambda n: n not in soft and not n.startswith(('GL_', '__'))
    soft = set()   # names given a meaning where it is not sure that the line is reached
    for l in L:
        m = re.match(r'#\s*(\w+)\s*(.*)', l); on = all(q[0] != 0 for q in st); sure = all(q[0] == 1 for q in st)
        if not m: out.append(l) if on else None; continue
        k, r = m[1], m[2]
        if k in ('if', 'ifdef', 'ifndef'):
            if not on: st.append([0, True, 'dead']); continue
            v = ev(r if k == 'if' else f'defined({r})') ; v = v if k != 'ifndef' or v is None else not v
            if v is None: out.append(l); st.append([2, False, 'kept'])
            else: st.append([int(v), v, 'cut'])
        elif k == 'elif':
            q = st[-1]
            if q[2] == 'dead': continue
            if q[2] == 'kept': out.append(l); continue
            if q[1]: q[0] = 0; continue
            v = ev(r); assert v is not None, l; q[0] = int(v); q[1] = v
        elif k == 'else':
            q = st[-1]
            if q[2] == 'kept': out.append(l)
            elif q[2] == 'cut': q[0] = int(not q[1])
        elif k == 'endif':
            q = st.pop()
            if q[2] == 'kept': out.append(l)
        elif on:
            out.append(l); n = re.match(r'(\w+)(\(?)\s*(.*)', r)
            if k == 'define':
                if sure: D[n[1]] = '0' if n[2] else n[3] or '1'
                else: soft.add(n[1])
            if k == 'undef': D.pop(r.strip(), None)
    return out
def lean(L):   # functions nobody calls and names nobody uses go out: the card's compiler would read them all first and leave them out then
    t = '\n'.join(L)
    while True:
        words = collections.Counter(re.findall(r'[A-Za-z_]\w*', t)); D = collections.defaultdict(list)
        for m in re.finditer(r'(?m)^(?:(?:highp|mediump|lowp|const)\s+)*(?:void|float|int|uint|bool|[biu]?vec[234]|mat[234]|[A-Z]\w*)\s+(\w+)\s*\([^;{}]*\)\s*\{', t):
            d, i = 1, m.end()
            while d: d += {'{': 1, '}': -1}.get(t[i], 0); i += 1
            if t.count('#', m.start(), i) == 0: D[m[1]].append((m.start(), i))
        cut = [r for n, l in D.items() if n != 'main' and words[n] == len(l) for r in l] + [(m.start(), m.end()) for m in re.finditer(r'(?m)^#define (\w+).*\n', t) if words[m[1]] == 1] + [(m.start(), m.end()) for m in re.finditer(r'(?m)^struct (\w+) ?\{[^{}]*\};\n?', t) if words[m[1]] == 1]
        if not cut: break
        for a, b in sorted(cut, reverse=True): t = t[:a] + t[b:]
    return [l for l in t.split('\n') if l.strip()]
for k, p in P['progs'].items():
    pidx[int(k)] = len(progs); progs.append(([[lines.setdefault(l, len(lines)) for l in lean(live(bare(t)))] for t in p['sh']], [(n, l) for n, t, l in p['names']['a']], {n: t for n, t, s in p['names']['u']}, any('gl_VertexID' in l for t in p['sh'] for l in live(bare(t)))))
# what the player works out for every picture itself
DYN = {'modelViewMatrix', 'modelMatrix', 'projectionMatrix', 'viewMatrix', 'normalMatrix', 'cameraPosition', 'directionalLights[0].direction', 'hemisphereLights[0].direction', 'directionalShadowMatrix[0]', 'directionalLightShadows[0].shadowBias', 'directionalLightShadows[0].shadowMapSize', 'uTM', 'uNear[0]', 'fogDensity', 'scale', 'uPlain', 'gl_DrawID', 'isOrthographic'}
# ---------------------------------------------------------------- settings: (name, kind, numbers), each written once
settings, setl = {}, []
def setting(n, t, v):
    if n not in ('',) and t is None: kind = 32; v = [v]
    else: kind = {35675: 9, 35676: 16, 5124: 33, 35670: 33, 5126: 1, 35664: 2, 35665: 3, 35666: 4}[t]
    v = [float(x) for x in v]; key = (nm(n), kind, tuple(v)); 
    if key not in settings: settings[key] = len(setl); setl.append(key)
    return settings[key]
KNOTS = P['knots']; NOON = P['noon']; tracks, trl = {}, []
def track(n, t, a):   # numbers that change with the sun's height, one row at each of KNOTS
    kind = {35675: 9, 35676: 16, 5124: 33, 35670: 33, 5126: 1, 35664: 2, 35665: 3, 35666: 4}[t]; key = (nm(n), kind, tuple(tuple(np.float32(x).item() for x in v) for v in a))
    if key not in tracks: tracks[key] = len(trl); trl.append(key)
    return tracks[key]
SAMP = {35678, 35680, 35679, 36289, 36298, 36306, 35682}
def setof(m):
    r = []; U = progs[pidx[m['prog']]][2]
    for n, v in m['uni'].items():
        if n in DYN or v is None: continue
        if n not in U: continue
        r.append(track(n, U[n], v['t']) * 2 + 1 if isinstance(v, dict) else setting(n, U[n], v) * 2)
    for n, l in m['tex'].items(): r.append(setting(n, None, texid[l[0]] if l[0] in texid else -1) * 2)
    return r
# ---------------------------------------------------------------- textures
texs = P['texs']; texid = {t['id']: k for k, t in enumerate(texs)}; txo = {t['id']: t for t in texs}; shadowtex = P['shade'][0]['depth']; mirtex = next((p['looks'][0]['tex'][n][0] for p in P['parts'] if {'textureMatrix', 'uTM'} & set(p['looks'][0]['uni']) for n in ('tDiffuse', 'tMirror', 'uMir', 'uMirror') if n in p['looks'][0]['tex']), P['mir']['tex'] if P['mir'] and P['mir']['tex'] is not None else -1); print('mirror', mirtex)
use = collections.defaultdict(set); first = {}
order = sorted(range(len(P['parts'])), key=lambda i: i)
for p in P['parts']:
    for m in p['looks']:
        if m:
            for l in m['tex'].values():
                for t in l:
                    if t in txo and txo[t]['up'] and txo[t]['up'][0].get('sheet') is not None: use[t].add(p['mat'])
uf = {}
def find(x):
    while uf.setdefault(x, x) != x: x = uf[x]
    return x
bm = collections.defaultdict(set)
for t, ms in use.items():
    find(t)
    if len(ms) <= 4:
        for m in ms: bm[m].add(t)
for ts in bm.values():
    ts = sorted(ts)
    for t in ts[1:]: uf[find(t)] = find(ts[0])
packs = collections.defaultdict(list)
for t in sorted(uf): packs[find(t)].append(t)
packs = list(packs.values()); STUFF = json.load(open(f'{SRC}/stuff.json')) if os.path.exists(f'{SRC}/stuff.json') else {}; taken_ = set()
for t, c in STUFF.items(): STUFF[t] = next(q for q in c if (q[0], q[1]) not in taken_); taken_.add((STUFF[t][0], STUFF[t][1]))   # (two alike: each from a making of its own)
for g in sorted({v[0] for v in STUFF.values()}): packs.append([int(t) for t, v in sorted(STUFF.items(), key=lambda q: q[1][1]) if v[0] == g])   # sheets of numbers the player works out itself (match.mjs)
assert all([STUFF[str(t)][1] for t in p] == list(range(len(p))) for p in packs if str(p[0]) in STUFF)
packof = {t: (k, j) for k, ts in enumerate(packs) for j, t in enumerate(ts)}
# ---------------------------------------------------------------- orders to the sheets
N = [0, 2, 2, 4, 6, 6, 8, 0, 0, 0, 0, 4, 4, 0, 0, 0, 1, 1, 1, 1, 1, 1, 1, 11, 3, 3, 4, 1, 0]; Q = 32; SH = P['sheets']
def deps(i, out):
    s = SH[str(i)]; assert not any(p['from'] is not None and p['from'] != i for p in s['pix'])
    for q in s['images'] + [k for k in s['inks'] if k['k'] == 3]: deps(q['src'], out) if q['src'] not in out else None
    for p in s['pix']:
        n = derive(i, p)
        if n and n[0] == 1 and n[1] not in out: deps(n[1], out)
    if i not in out: out.append(i)
DER = {}
def derive(i, p):   # a relief's slopes, worked out of another sheet's blue (normalCanvas() in paint.js): which sheet, how strong; None: the points themselves are kept
    if i in DER: return DER[i]
    DER[i] = None; s = SH.get(str(i - 1)); full = p['x'] == 0 and p['y'] == 0
    want = raw(p['d']).reshape(p['h'], p['w'], 4)
    if p['from'] == i: DER[i] = None; return None
    for j in (i - 1, i - 2, i + 1):
        s = SH.get(str(j))
        if not s or (s['w'], s['h']) != (p['w'], p['h']) or OWN.get(j) is None: continue
        b = OWN[j].reshape(p['h'], p['w'], 4)[..., 2].astype(np.float64) / 255; dx = np.empty_like(b); dy = np.empty_like(b); x = np.arange(p['w']); y = np.arange(p['h'])
        dx = b[:, np.minimum(x + 1, p['w'] - 1)] - b[:, np.maximum(x - 1, 0)]; dy = b[np.minimum(y + 1, p['h'] - 1)] - b[np.maximum(y - 1, 0)]
        w = want.astype(np.float64); nx = w[..., 0] / 255 * 2 - 1; nz = np.maximum(w[..., 2] / 255 * 2 - 1, 0.05); k = (np.abs(dx) > 0.02) & (nz > 0.2)
        if k.sum() < 20: continue
        st = float(np.median(-(nx[k] / nz[k]) / dx[k]))
        for st in sorted([st] + [round(st * q) / q for q in (2, 4, 8, 20, 100)], key=lambda a: 0):
            l = np.sqrt((dx * st) ** 2 + (dy * st) ** 2 + 1); g = np.stack([(-dx * st / l * .5 + .5) * 255, (dy * st / l * .5 + .5) * 255, (1 / l * .5 + .5) * 255], -1); e = np.abs(np.floor(g + .5) - w[..., :3]); 
            if e.max() <= 2: DER[i] = (1, j, st); return DER[i]
    print('  sheet', i, p['w'], p['h'], 'kept point by point'); return None
OWN = {}
def encode(i, local):
    s = SH[str(i)]; ops = raw(s['ops']); nums = np.frombuffer(raw(s['nums']).tobytes(), np.float32).astype(np.float64).tolist(); co, an, ik, fl = [], [], [], []; pal, inks = {}, []; k = 0; px = py = sx = sy = 0; cur = 0
    for o in ops.tolist():
        n = N[o]; v = nums[k:k + n]; k += n
        if o == 1: x, y = round(v[0] * Q), round(v[1] * Q); co += (x - sx, y - sy); sx, sy = px, py = x, y
        elif o == 2: x, y = round(v[0] * Q), round(v[1] * Q); co += (x - px, y - py); px, py = x, y
        elif o in (3, 4):
            for j in range(0, n, 2): x, y = round(v[j] * Q), round(v[j + 1] * Q); co += (x - px, y - py); px, py = x, y
        elif o in (5, 6):
            x, y = round(v[0] * Q), round(v[1] * Q); co += (x - px, y - py, round(v[2] * Q * 4)); px, py = x, y; j = 3
            if o == 6: co.append(round(v[3] * Q * 4)); j = 4
            an += [round(a * 1024) for a in v[j:-1]]; an.append(int(v[-1]))
        elif o in (16, 17):
            q = s['inks'][int(v[0])]; key = (0, *q['c']) if q['k'] == 0 else (q['k'], json.dumps(q))
            if key not in pal: pal[key] = len(inks); inks.append(q)
            ik.append(pal[key] - cur); cur = pal[key]
        elif o == 11: x, y, w, h = [round(a * Q * 8) for a in v]; co += (x, y, w, h)
        elif o == 26: pass
        else: fl += v
    b = W(); b.uv(s['w']); b.uv(s['h']); b.uv(len(inks))
    for q in inks:
        b.u8(q['k'])
        if q['k'] == 0: b.b += bytes(int(min(255, max(0, round(c)))) for c in q['c'][:3]); b.f(q['c'][3])
        elif q['k'] < 3:
            b.d(*q['a']); b.d(*q['m']); st = sorted(q['stops'], key=lambda a: a[0]); b.uv(len(st))
            for o, c in st: b.f(o); b.b += bytes(int(min(255, max(0, round(x)))) for x in c[:3]); b.f(c[3])
        else: b.uv(local[q['src']]); b.d(*q['m'])
    b.uv(len(s['images'])); [b.uv(local[q['src']]) for q in s['images']]
    b.uv(len(s['masks'])); 
    for m in s['masks']: b.uv(m['w']); b.uv(m['h']); b.b += raw(m['a']).tobytes()
    b.uv(len(s['pix']))
    for p in s['pix']:
        d = derive(i, p); b.uv(p['w']); b.uv(p['h'])
        if d: b.u8(1); b.uv(local[d[1]]); b.d(d[2])
        elif p['from'] == i and len(s['pix']) == 1 and (raw(p['d']).reshape(-1, 4)[:, 0] == raw(p['d']).reshape(-1, 4)[:, 1]).all(): b.u8(2)      # its own points, the red laid over green and blue (lantern.js)
        else: b.u8(0); b.b += raw(p['d']).tobytes()
    o2 = np.array([o for o in ops.tolist() if o != 26], np.uint8); b.uv(len(o2)); b.b += o2.tobytes()
    for a in (co, an, ik): b.uv(len(a)); b.b += planes(a)
    b.uv(len(fl)); b.f(*fl); return b.b
for i, s in SH.items(): OWN[int(i)] = raw(s['own']) if s.get('own') is not None else None
sizes = collections.Counter(); packinfo = []
for k, ts in enumerate(packs):
    if str(ts[0]) in STUFF: g = P['stuff'][STUFF[str(ts[0])][0]]; b = W(); b.uv(0); b.uv(g[0]); b.uv(len(g) - 1); b.d(*g[1:]); packinfo.append(dict(texs=[texid[t] for t in ts], bytes=POOL.submit(save, f's-{k}.bin', b.b), size=[[txo[t]['w'], txo[t]['h']] for t in ts], stuff=[STUFF[str(t)][1] for t in ts])); continue
    out = []; [deps(txo[t]['up'][0]['sheet'], out) for t in ts]; local = {i: j for j, i in enumerate(out)}; b = W(); b.uv(len(out)); [b.b.__iadd__(encode(i, local)) for i in out]; b.uv(len(ts)); [b.uv(local[txo[t]['up'][0]['sheet']]) for t in ts]
    packinfo.append(dict(texs=[texid[t] for t in ts], bytes=POOL.submit(save, f's-{k}.bin', b.b), size=[[txo[t]['w'], txo[t]['h']] for t in ts]))
# ---------------------------------------------------------------- shapes
DT = {5126: np.float32, 5123: np.uint16, 5125: np.uint32, 5121: np.uint8, 5122: np.int16, 5124: np.int32}
buf = lambda i: raw(P['bufs'][str(i)][0])
def group(p):
    q = p['path'].split('/')
    if p.get('tag') in ('rain-near', 'rain-far', 'splash', 'snow-near', 'snow-far', 'hail', 'bolt', 'seal'): return 'weather'
    if p.get('tag') in ('stars', 'milky', 'moon', 'halo') or p['which'][NOON] < 0: return 'night'      # (nothing of them is seen by day)
    if p['sky']: return 'open'
    q = q[1:]
    if P['id'] == 'nasir-al-mulk': return 'open' if 'prayer-hall' in p['path'] or 'visitors' in p['path'] and 'court' not in p['path'] else 'mosque'
    if q[0].startswith(('court-', 'hall-')): return q[0]
    if 'pilgrims' in p['path']: return 'pilgrims-' + str(sum(1 for x in P['parts'][:P['parts'].index(p)] if 'pilgrims' in x['path'] and x['path'].endswith('people-batch')))
    return 'open' if q[0] in ('hero', 'imam-reza-shrine') and 'pilgrims' not in p['path'] else 'rest-' + q[0] if q[0] in ('zarih',) else 'open'
parts, partix = [], {}
def part(n):
    if n not in partix: partix[n] = len(parts); parts.append([n, bytearray(), []])
    return partix[n]
bufs, bufix = [], {}; err = collections.Counter()
def add(pi, key, meta, data):
    if key in bufix: return bufix[key]
    q = parts[pi]; bufs.append((pi, len(q[1]), *meta)); q[1].extend(data); bufix[key] = len(bufs) - 1; return bufix[key]
# meta: (what: 0 points of a shape, 1 index; how it is packed; how it lies on the card: 0 floats, 1 signed 16 bits, 2 unsigned 16 bits, 3 bytes; count; numbers each; step)
RAW = False
def pack_attr(pi, name, a, man=False):   # man: a figure in cloth: a quarter of a millimetre, a tenth of a degree
    a = np.nan_to_num(np.ascontiguousarray(a)).astype(np.float32); n, c = a.shape; h = hashlib.md5(a.tobytes() + name.encode() * (name in ('normal', 'color'))).hexdigest()
    if RAW: h += 'raw'
    if (h, c) in bufix: return bufix[(h, c)]
    v = a.astype(np.float64); ext = float(np.ptp(v, axis=0).max()) if n else 0; top = float(np.abs(v).max()) if n else 0
    if name == 'normal': step, card = 1 / 4096, 1 if top <= 1.0001 else 0
    elif name == 'position': step, card = ((1 / 4000 if ext >= 1 else 1 / 4000 / 2.0 ** np.ceil(np.log2(1 / max(ext, 1e-3)))) if ext < 1500 else ext / (1 << 17)), 0   # (one and the same step for all that is larger than a metre: a quarter of a millimetre, so that what was set out in whole millimetres stays where it was: walls in one plane, and shaders that ask which side of a line a point is on)   # (the sky's own things, 860 m away: a hundred-thousandth of their distance)
    elif name == 'uv': step, card = min(1 / 8192, max(ext / 65536, 1e-7)), 0
    else: step, card = min(1 / 4096, max(ext / 65536, 1e-7)), 2 if name == 'color' and v.min() >= 0 and top <= 1 else 0
    if RAW: card = 0   # (told anew under way, as floats)
    if man: step = max(step, 1 / 2048 if name == 'position' else 1 / 512 if name == 'normal' else 1 / 1024)
    q = np.round(v / step).astype(np.int64); e = float(np.abs(q * step - v).max()) if n else 0; err[name] = max(err[name], e)
    d = np.diff(q, axis=0, prepend=np.zeros((1, c), np.int64)); by = 3 if (np.abs(d).max() if n else 0) < 1 << 22 else 4
    return add(pi, (h, c), (0, by, card, n, c, step), b''.join(planes(d[:, k], by) for k in range(c)))
def pack_raw(pi, a, c, what=0):   # kept to the last bit: bytes of floats side by side
    a = np.ascontiguousarray(a); h = hashlib.md5(a.tobytes()).hexdigest(); w = a.dtype.itemsize; b = np.frombuffer(a.tobytes(), np.uint8).reshape(-1, w * c); return add(pi, (h, c, 'raw'), (what, 0, {4: 0, 1: 3, 2: 2}[w], len(b), c, 0.0), b.T.tobytes())
def pack_index(pi, ix):
    ix = np.asarray(ix, np.int64); h = hashlib.md5(ix.tobytes()).hexdigest(); return add(pi, (h, 'index'), (1, 3, 1 if (ix.max() if len(ix) else 0) > 65535 else 0, len(ix), 1, 1.0), planes(np.diff(ix, prepend=0)))
geos, geoix, geoparts = [], {}, []; stats = collections.Counter()
def geometry(p, pr, pi):   # -> number; the shape's attributes, welded (corners alike in everything become one) unless the shader asks for a corner's number
    kind, call = p['kind'], p['call']; key = json.dumps([kind, call, p['attrs'], p['index']], sort_keys=True)
    if key in geoix: return geoix[key]
    A = p['attrs']; per = {n: a for n, a in A.items() if not a['div']}; inst = {n: a for n, a in A.items() if a['div']}; out = []; D = {}; lone = True
    for n, a in per.items():
        if a['type'] != 5126 or a['stride'] not in (0, a['size'] * 4): lone = False
    idx = None if p['index'] < 0 else np.frombuffer(buf(p['index']).tobytes(), DT[call[2] if 'Elements' in kind and 'multi' not in kind else call[3 - 0] if False else 5125 if P['bufs'][str(p['index'])][1] == 'Uint32Array' else 5123])
    mode = call[0]; count = 0;  firsti = 0; many = 0; multi = None
    if 'multi' in kind: multi = (call[1], [int(x) // (4 if idx.dtype == np.uint32 else 2) for x in call[3 if False else 4 - 1 + 0]] if False else None)
    if lone:
        for n, a in per.items(): D[n] = np.frombuffer(buf(a['b']).tobytes(), np.float32).reshape(-1, a['size'])
        nv = min(len(d) for d in D.values()); D = {n: d[:nv] for n, d in D.items()}
        if 'multi' not in kind:
            if 'Elements' in kind: count, off = call[1], call[3] // idx.dtype.itemsize; use_ = idx[off:off + count].astype(np.int64)
            else: count = call[2]; use_ = np.arange(call[1], call[1] + count)
            many = call[4] if kind == 'drawElementsInstanced' else call[3] if kind == 'drawArraysInstanced' else 0
            if not pr[3] and mode == 4 and not p.get('raw'):   # weld
                M = np.concatenate([D[n][use_] for n in D], 1); M = M + 0.0; _, f, inv = np.unique(M.view(np.dtype((np.void, M.dtype.itemsize * M.shape[1]))).ravel(), return_index=True, return_inverse=True); rank = np.argsort(np.argsort(f)); f.sort(); new = rank[inv.ravel()]; stats['corners'] += len(use_); stats['welded'] += len(f); D = {n: D[n][use_[f]] for n in D}; idx = new
            elif 'Elements' in kind: idx = use_
            else: D = {n: d[use_] for n, d in D.items()}; idx = None
        global RAW; RAW = bool(p.get('raw'))
        for n, a in per.items(): out.append((a['at'], a['size'], pack_attr(pi, n, D[n], 'aSwing' in per), 0, 0, 0))
        RAW = False
    else:   # lying among one another (sprites): as it is
        bs = {a['b'] for a in per.values()}; ref = {b: pack_raw(pi, np.frombuffer(buf(b).tobytes(), np.float32), 1) for b in bs}; [out.append((a['at'], a['size'], ref[a['b']], 0, a['stride'], a['off'])) for a in per.values()]; count, off = call[1], call[3] // 2; idx = idx[off:off + count]
        many = 0
    for n, a in inst.items(): c = a['stride'] // 4 if a['stride'] else a['size']; out.append((a['at'], a['size'], pack_raw(pi, np.frombuffer(buf(a['b']).tobytes(), np.float32), c), a['div'], a['stride'], a['off']))
    if 'multi' in kind: st = 4 if idx.dtype == np.uint32 else 2; counts, offs = call[1], call[4]; last = max([k for k, c in enumerate(counts) if c], default=-1) + 1; multi = ([(c, o // st) for c, o in zip(counts, offs)][:last], list(range(last)))   # (empty ones stay: the shader goes by their number)
    ib = -1 if idx is None else pack_index(pi, idx); n = count if idx is None or 'multi' in kind else len(idx); geoix[key] = len(geos); geos.append((mode, n, many, ib, out, multi)); geoparts.append(pi); return geoix[key]
print(collections.Counter(tuple(type(x).__name__ for x in p['call']) for p in P['parts'] if 'multi' in p['kind']))
R = []; ST = {}; stl = []
def state(s):
    if s is None: return 0
    f = s['func'] or [1, 0, 1, 0]; po = s['poly'] or [0, 0]; key = (int(s['cull']), int(s['front'] == 2304), int(s['face'] == 1028), int(s['blend']), *f, int(s['depth']), s['dfunc'], int(s['mask']), int(s['color']), *po)
    if key not in ST: ST[key] = len(stl); stl.append(key)
    return ST[key]
for p in P['parts']:
    pi = part(group(p)); m0 = p['looks'][0]; tp = p.get('top'); g = geometry(p, progs[pidx[m0['prog']]], pi); sh = p['shade']; sg = geometry(sh, progs[pidx[sh['prog']]], pi) if sh else 0
    R.append((p, g, [(pidx[m['prog']], setof(m), state(m['state'])) if m else None for m in p['looks'] + (p['wet'] or [])], (sg, pidx[sh['prog']], setof(sh), state(sh['state'])) if sh else None, (geometry(tp, progs[pidx[tp['prog']]], pi), pidx[tp['prog']], setof(tp), state(tp['state'])) if tp else None))
# ---------------------------------------------------------------- people: near figures one file each, everyone's place, colours and the pieces of the batch that show him from afar
crowds, mgeo = [], {}
def man(i, front, back):   # -> the two shapes (outsides, insides) for one surface's places of attributes
    key = (i, tuple(sorted((n, a['at']) for n, a in front['attrs'].items())))
    if key in mgeo: return mgeo[key]
    m = P['men'][i]; pi = part(f'man-{i}'); at = [(front['attrs'][n]['at'], c, pack_attr(pi, n, np.frombuffer(raw(b).tobytes(), np.float32).reshape(-1, c), True), 0, 0, 0) for n, (b, c) in m['attrs'].items() if n in front['attrs']]; r = []
    for ix in (m['index'], m['open'] if m['open'] is not None else m['index']): ix = np.frombuffer(raw(ix).tobytes(), np.uint32); ib = pack_index(pi, ix); geos.append((4, len(ix), 0, ib, at, None)); geoparts.append(pi); r.append(len(geos) - 1)
    mgeo[key] = r; return r
for c, q in enumerate(P.get('people', [])):
    k = next((k for k, p in enumerate(P['parts']) if p.get('crowd') == c), None)
    if k is None or not q.get('front'): print('  crowd', c, 'left out'); continue
    looks = [[(pidx[m['prog']], setof(m), state(m['state'])) if m else None for m in q[w]['looks'] + (q[w]['wet'] or [])] for w in ('front', 'back')]; A = q['front']['attrs']
    crowds.append((k, q['lod'], looks, [A['instanceMatrix']['at'], A['iC0']['at'], A['iC1']['at'], A['iP0']['at'], A['iP1']['at']], [(m['m'], m['d'], m['tier'], man(m['near'], q['front'], q['back']), man(m['close'], q['front'], q['back']), m['go'], m['sh']) for m in q['list']], q['front']['mat']))
# ---------------------------------------------------------------- pictures worked out by the card before the first one (what gold and tile mirror)
PS = []
for d in P['passes']:
    if 'mips' in d: PS.append((1, texid.get(d['mips'], -1))); continue
    if d['into'] is None or d['into']['tex'] not in texid or txo[d['into']['tex']]['kind'] != 34067: continue   # (cubes only: what the wet floor mirrored meanwhile is no matter)
    PS.append((0, geometry(d, progs[pidx[d['prog']]], part('open')), pidx[d['prog']], [2 * setting(n, progs[pidx[d['prog']]][2][n], v) for n, v in d['uni'].items() if v is not None and n not in ('uPlain',)] + [2 * setting(n, None, texid.get(l[0], -1)) for n, l in d['tex'].items()], state(d['state']), texid[d['into']['tex']], d['into'].get('face') or 0, d['into'].get('level') or 0, d['port']))
# ---------------------------------------------------------------- the table
rawtex = {}
for t in texs:
    if t['up'] and t['up'][0].get('raw') is not None and str(t['id']) not in STUFF:
        users = [part(group(p)) for p in P['parts'] for m in p['looks'] + (p['wet'] or []) if m and any(t['id'] in l for l in m['tex'].values())]; pi = min(users) if users else part('open'); u = t['up'][0]; d = raw(u['raw']); d = np.frombuffer(np.arange(t['w'] * t['h'], dtype=np.uint32).tobytes(), np.uint8) if t['id'] in P.get('plain', []) else d   # (whom a batch draws, in the order of its people)
        pass; w = {5126: 4, 5125: 4, 5121: 1, 5123: 2, 5131: 2}[u['ty']]; ch = len(d) // w // (t['w'] * t['h'] * (t.get('d') or 1)); d = d.reshape(-1, w * ch)
        h = hashlib.md5(d.tobytes()).hexdigest(); rawtex[t['id']] = add(pi, (h, 'tex'), (2, 0, int(w == 1), len(d), w * ch, 0.0), (np.diff(d, axis=0, prepend=np.zeros((1, w * ch), np.uint8)).T if w == 1 else d.T).tobytes()); 
B = W(); B.uv(len(texs))
for t in texs:
    u = t['up'][0] if t['up'] else {}; pr = t['par']; src = (3, 0, 0) if t['id'] == shadowtex else (4, 0, 0) if t['id'] == mirtex else (1, *packof[t['id']]) if t['id'] in packof else (2, rawtex[t['id']], int(u['ty'] == 5121)) if t['id'] in rawtex else (0, 0, 0); f = u.get('f', t.get('f')) or 6408; ty = u.get('ty', t.get('ty')) or 5121
    B.uv(t['w']); B.uv(t['h']); B.uv(t.get('d') or 0); B.u32(t['format']); B.u32(t['kind']); B.uv(t['levels'] if t['kind'] == 34067 else 0); B.u8(int(t['mips']) | int(bool(u.get('flip'))) << 1 | int(bool(u.get('prem'))) << 2)
    for k, dflt in (('10242', 10497), ('10243', 10497), ('32882', 10497), ('10241', 9986), ('10240', 9729), ('34046', 1), ('34892', 0), ('34893', 515)): B.uv(int(pr.get(k, dflt)))
    B.u32(f); B.u32(ty); B.u8(src[0]); B.uv(src[1]); B.uv(src[2]); own = OWN.get(u.get('sheet')) if u.get('sheet') is not None else None; B.b += bytes(np.round(own.reshape(-1, 4).mean(0)).astype(np.uint8)) if own is not None else bytes([128, 128, 128, 255])
B.uv(len(stl)); [B.sv(x) for s in stl for x in s]
B.uv(len(bufs)); [(B.uv(a), B.uv(o), B.u8(w), B.u8(by), B.u8(cd), B.uv(n), B.uv(c), B.d(step)) for a, o, w, by, cd, n, c, step in bufs]
B.uv(len(geos))
for (mode, n, many, ib, at, multi), pi in zip(geos, geoparts):
    B.u8(mode); B.uv(n); B.uv(many); B.uv(ib + 1); B.uv(len(at)); [(B.u8(l), B.u8(sz), B.uv(b), B.u8(dv), B.uv(st), B.uv(of)) for l, sz, b, dv, st, of in at]; B.uv(len(multi[0]) if multi else 0)
    if multi: [(B.uv(c), B.uv(o), B.uv(k)) for (c, o), k in zip(*multi)]
B.uv(len(R)); mats = {m: k for k, m in enumerate(sorted({p['mat'] for p in P['parts']}))}
def stones(p):   # where each of them stands (matrices)
    if 0 < p.get('rule', 0) < 10: a = np.frombuffer(buf(p['attrs']['instanceMatrix']['b']).tobytes(), np.float32)[:16 * p['call'][-1]]; B.uv(len(a)); B.b += a.tobytes()
def which(p): B.uv(len(p['looks'])); B.u8(int(bool(p['wet']))); [B.sv(x) for x in p['which']]
B.uv(len(KNOTS)); B.d(*KNOTS)
def lk(m): B.uv(m[0]); B.uv(m[2]); B.uv(len(m[1])); [B.uv(x) for x in sorted(m[1])]
for p, g, main, sh, tp in R:
    B.uv(p['i']); B.uv(p['id']); B.f(p['order']); B.uv(mats[p['mat']]); B.u8(int(p['clear']) | int(p['cull']) << 1 | int(p['mirror']) << 2 | int(bool(p.get('moves'))) << 3 | int(p['sky']) << 4 | int(p['sprite']) << 5); B.d(*p['wm']); B.u8(int(bool(p['wm2']) and p['wm2'] != p['wm'])); B.d(*p['wm2']) if p['wm2'] and p['wm2'] != p['wm'] else None; B.d(*(p['ball'] or [0, 0, 0, 1e9])); B.uv(g); B.st(p.get('tag') or ''); B.u8(p.get('rule') or 0); stones(p); which(p); [lk(m or main[i % len(p['looks'])]) for i, m in enumerate(main)]
    B.u8(int(bool(sh)))
    if sh: B.uv(sh[0]); B.uv(sh[1]); B.uv(sh[3]); B.uv(len(sh[2])); [B.uv(x) for x in sorted(sh[2])]
    B.u8(int(bool(tp)))
    if tp: B.uv(tp[0]); lk((tp[1], tp[2], tp[3]))
def look(m): B.uv(m[0]); B.uv(m[2]); B.uv(len(m[1])); [B.uv(x) for x in sorted(m[1])]
B.uv(len(crowds))
for (k, l, looks, at, L, mat), q in zip(crowds, [q for c, q in enumerate(P.get('people', [])) if q.get('front') and any(p.get('crowd') == c for p in P['parts'])]):
    B.uv(k); B.f(l['near'], l['far'], l['dot']); [(which(q[w]), [lk(m or looks[i][0]) for m in looks[i]]) for i, w in enumerate(('front', 'back'))]; ar = l.get('area') or [0, 0, 0, 0]; B.d(*ar); B.u8(int('area' in l)); B.uv(next((j for j, p in enumerate(P['parts']) if p.get('shadowOf') == P['people'].index(q)), -1) + 1); [B.uv(a) for a in at]; B.uv(len(L))
    for m, d, tier, near, close, go, sh in L: B.u8(sh[0] | sh[1] << 1); B.u8(int(bool(go))); B.d(*go) if go else None; B.f(*m); B.f(*d); [(B.uv(a), B.uv(n)) for a, n in tier]; [B.uv(g) for g in (*near, *close)]
FL = P.get('flocks', []); B.uv(len(FL))
for i, f in enumerate(FL):
    at = {tuple(p['flock']): j for j, p in enumerate(P['parts']) if p.get('flock')}; B.u8(f['mode']); [B.uv(at[(i, l)]) for l in range(3)]; B.uv(at.get((i, 3), -1) + 1); B.d(*f['kind']); B.d(*f['lo']); B.d(*f['hi']); B.u8(int(bool(f['land']))); B.d(*(f['land'] or [])); B.d(*f['home']); B.d(f['cdir'])
    B.uv(len(f['slots'])); [(B.d(*s[:3]), B.d(s[3] if s[3] < 900 else float('nan')), B.u8(s[4])) for s in f['slots']]; B.uv(len(f['birds'])); [(B.d(*b['p']), B.d(*b['v']), B.d(*b['dir']), B.d(*b['n']), B.u8(b['rest']), B.uv(b['slot'] + 1)) for b in f['birds']]
B.uv(len(PS))
for q in PS:
    B.u8(q[0])
    if q[0]: B.uv(q[1] + 1); continue
    B.uv(q[1]); B.uv(q[2]); B.uv(len(q[3])); [B.uv(x) for x in q[3]]; B.uv(q[4]); B.uv(q[5]); B.u8(q[6]); B.u8(q[7]); [B.uv(x) for x in q[8]]
B.d(*P['view']['pos']); B.d(*P['view']['look']); B.d(P['view']['fov']); L_ = (P['extra'] or {}).get('lamps', []); B.uv(len(L_)); [B.d(*l) for l in L_]; o_ = (P['extra'] or {}).get('own') or [0, 0, []]; B.uv(o_[0]); B.uv(o_[1]); B.b += bytes(o_[2])
# what is drawn from where
net = P['net']; NW = net['words']; B.uv(NW); bits = np.frombuffer(raw(net['bits']).tobytes(), np.uint32).reshape(-1, NW); B.uv(len(bits)); x = bits.copy(); x[1:] ^= bits[:-1]; B.b += x.astype('<u4').tobytes(); B.uv(len(net['layers']))
for L in net['layers']: B.f(L['y'], L['step'], L['x0'], L['z0']); B.uv(L['nx']); B.uv(L['nz']); c = np.frombuffer(raw(L['cells']).tobytes(), np.uint16); B.b += (c & 255).astype(np.uint8).tobytes() + (c >> 8).astype(np.uint8).tobytes()
T.uv(len(names)); [T.st(n) for n in names]; T.uv(len(lines)); T.st('\n'.join(lines)); T.uv(len(progs))
for sh, at, un, _ in progs:
    for s in sh: T.uv(len(s)); [T.uv(l) for l in s]
    T.uv(len(at)); [(T.st(n), T.u8(l)) for n, l in at]
T.uv(len(setl))
for n, k, v in setl: T.uv(n); T.u8(k); T.uv(len(v)); T.f(*v)
T.uv(len(KNOTS)); T.uv(len(trl))
for n, k, v in trl: T.uv(n); T.u8(k); T.uv(len(v[0])); T.b += np.array(v, np.float32).tobytes()
T.d(*P['where'][:25]); T.d(*P['heights']); T.d(P['where'][25] if len(P['where']) > 25 else 42.67); T.uv(len(parts)); [T.st(p[0]) for p in parts]; T.uv(len(packs)); [(T.uv(len(ts)), [T.uv(texid[t]) for t in ts]) for ts in packs]; T.b += B.b
for q in packinfo: z, n = q['bytes'].result(); q['bytes'] = z; sizes['sheets'] += z; sizes['sheets raw'] += n
if os.path.exists(f'{SRC}/floor.raw'): save('floor.bin', open(f'{SRC}/floor.raw', 'rb').read()); shutil.copy(f'{SRC}/levels.json', f'{OUT}/levels.json')
info = dict(place=save('place.bin', T.b), parts={}, sheets=packinfo, error=dict(err), stats=dict(stats))
info['parts'] = dict(zip([p[0] for p in parts], POOL.map(lambda p: save(f'p-{p[0]}.bin', p[1]), parts)))
info['sheets total'] = dict(sizes); info['shapes total'] = [sum(v[0] for v in info['parts'].values()), sum(v[1] for v in info['parts'].values())]; json.dump(info, open(f'{OUT}/pack.json', 'w'), indent=1)
print('table', info['place'], 'shapes', info['shapes total'], 'sheets', dict(sizes), 'errors', {k: round(v, 7) for k, v in err.items()}, dict(stats), 'settings', len(setl), 'tracks', len(trl), 'geos', len(geos), 'states', len(stl), 'passes', len(PS)); print({k: v[0] for k, v in info['parts'].items() if 'man' not in k}); M_ = [v[0] for k, v in info['parts'].items() if 'man' in k]; print('figures', len(M_), sum(M_), M_[:8])
if '--weigh' in sys.argv:   # what weighs in the opening's file: each surface's numbers packed by themselves
    o = [p[0] for p in parts].index('open'); who = collections.defaultdict(set)
    for p, g, m, sh, tp in R:
        for k in (g, *([sh[0]] if sh else [])): mode, n, many, ib, at, mu = geos[k]; [who[b].add(p['path'][-46:]) for b in ([ib] if ib >= 0 else []) + [a[2] for a in at]]
    for t, b in rawtex.items(): who[b].add(f'sheet {t}')
    L = [];
    for i, (pi, off, what, by, card, n, c, step) in enumerate(bufs):
        if pi == o: size = n * c * (by or {0: 4, 1: 1, 2: 2, 3: 1}[card if what != 2 else 3]) if what != 1 else n * 3; L.append((len(lzma.compress(bytes(parts[o][1][off:off + size]), format=lzma.FORMAT_RAW, filters=FILT[:1])), what, n, c, sorted(who[i])[:2]))
    for l in sorted(L, reverse=True, key=lambda a: a[0])[:22]: print(l)
