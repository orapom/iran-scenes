"""The orders to the drawing sheets (tools/carry/orders.js) as the painter reads them (rust/place/src/orders.rs): for the dear sheets of a live scene (tools/cook/painted.py). The same text as in pack.py, which another job is changing now (31 Dec 2026): when it is done, pack.py should take it from here.
  use(sheets, raw): the sheets by number as page.js hands them over, and what gives the bytes of a piece; then deps(number, list), encode(number, places in the list)."""
import json, struct, lzma
import numpy as np
FILT = [{'id': lzma.FILTER_LZMA1, 'preset': 9 | lzma.PRESET_EXTREME, 'lc': 3, 'lp': 0, 'pb': 0, 'dict_size': 1 << 24}]
def squeeze(b): return struct.pack('<I', len(b)) + lzma.compress(bytes(b), format=lzma.FORMAT_RAW, filters=FILT)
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
N = [0, 2, 2, 4, 6, 6, 8, 0, 0, 0, 0, 4, 4, 0, 0, 0, 1, 1, 1, 1, 1, 1, 1, 11, 3, 3, 4, 1, 0]; Q = 32; SH = {}; OWN = {}; DER = {}; raw = None
def use(sheets, read):
    global raw; raw = read; SH.clear(); OWN.clear(); DER.clear(); SH.update(sheets)
    for i, s in SH.items(): OWN[int(i)] = raw(s['own']) if s.get('own') is not None else None
def deps(i, out):
    s = SH[str(i)]; assert not any(p['from'] is not None and p['from'] != i for p in s['pix'])
    for q in s['images'] + [k for k in s['inks'] if k['k'] == 3]: deps(q['src'], out) if q['src'] not in out else None
    for p in s['pix']:
        n = derive(i, p)
        if n and n[0] == 1 and n[1] not in out: deps(n[1], out)
    if i not in out: out.append(i)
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
