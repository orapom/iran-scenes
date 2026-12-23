"""Kufic for relief and tile bands: one line shaped from Qahiri (OFL), its uprights drawn up as high as the band asks, a half palmette
growing out of every tall head (floriated Kufic), and small three-lobed blooms standing in the room between them. The blooms are no
writing and come out apart (LINES[..].o). Old Kufic has no dots and no vowel signs, so none are drawn unless `dots: true`. Used by bake.py."""
import numpy as np
from scipy.ndimage import distance_transform_edt as edt
import penline
from hand import C, box, mv, raster
OURS = {'glyph00073': 'reh~', 'glyph00120': 'ain~'}      # letters drawn anew (penline.py)
KNEE = 330                                   # above this an upright may be drawn out; no other letter of the hand is so high
def bloom(k):                                # k: its height in cells of 60
    s = k * 60; q = lambda *p: [(x * s, y * s) for x, y in p]
    c = [('M', q((-.03, 0))), ('Q', q((-.02, .2), (-.07, .34))), ('Q', q((-.2, .26), (-.34, .36))), ('Q', q((-.36, .52), (-.2, .56))), ('Q', q((-.12, .55), (-.09, .47))), ('Q', q((-.17, .72), (0, 1)))]
    r = [('Q', q((.17, .72), (.09, .47))), ('Q', q((.12, .55), (.2, .56))), ('Q', q((.36, .52), (.34, .36))), ('Q', q((.2, .26), (.07, .34))), ('Q', q((.02, .2), (.03, 0)))]
    return [c + r]
BLOOMS = {f'bloom{k}': bloom(k) for k in range(3, 9)}
def line(path, ws, w, h, o):
    up = o.get('tall', 260); leaf = o.get('leaf', True); O = lambda n: penline.outline(path, n)[0]; x, out, stand, side = 0, [], [], 0
    for t in reversed(ws):
        if not o.get('dots'): t = ''.join(c for c in t.replace('آ', 'ا') if not (0x610 <= ord(c) <= 0x61a or 0x64b <= ord(c) <= 0x65f or ord(c) in (0x670, 0x640) or 0x6d6 <= ord(c) <= 0x6ed))
        g, _ = penline.shaped(path, t); a = len(out); row = []; talls = []
        for n, gx, gy in g:
            n = OURS.get(n, n)
            b = box(O(n))
            if not o.get('dots') and b[3] - b[1] < 100 and b[2] - b[0] < 140: continue          # a dot or a sign
            if b[3] > 420 and b[1] < 60: n = f'{n}^{up}^'; talls.append(len(row))
            row.append((n, gx, gy))
        near = lambda i, j: 0 <= j < len(talls) and abs(row[talls[i]][1] - row[talls[j]][1]) < 280
        way = []                                 # leaves grow away from an upright close by; one between two has none
        for i in range(len(talls)): l, r = near(i, i - 1), near(i, i + 1); side += not (l or r); way.append('-' if not leaf or l and r else 'R' if l else 'L' if r else 'LR'[side % 2])
        for i, d in zip(talls, way): row[i] = (row[i][0] + d, *row[i][1:])
        B = [box(O(n)) for n, *_ in row]; lo = min(b[0] + q[1] for b, q in zip(B, row)); hi = max(b[2] + q[1] for b, q in zip(B, row)); out += [[n, x - lo + gx, gy, 0, 1] for n, gx, gy in row]; stand.append((a, len(out))); x += hi - lo + o.get('space', 70)
    B = [box(O(n)) for n, *_ in out]; y0 = min(b[1] + q[2] for b, q in zip(B, out)); y1 = max(b[3] + q[2] for b, q in zip(B, out)); iw = x + 60; ih = y1 - y0 + 60; lo, hi = o.get('sx', (.8, 1.25)); s = min(h / ih, w / (iw * lo)); sx = min(hi, w / (iw * s)); ox = (w / (s * sx) - iw) / 2 + 60; oy = (h / s - ih) / 2 - y0 + 30
    for q in out: q[1] += ox; q[2] += oy
    gaps = []
    if o.get('blooms', True):
        W, H = int(w / (s * sx) / C), int(h / s / C); ink = np.zeros((H, W), bool)
        for n, gx, gy, *_ in out: ink |= raster(mv(O(n), gx, gy), 0, H * C, W, H)
        base = H - int((oy + 230) / C); d = None
        for k in (8, 7, 6, 5):           # the big ones first, each upright, its foot nearest the letters
            m = raster(mv(BLOOMS[f'bloom{k}'], .4 * k * 60, 0), -2 * C, k * 60 + 2 * C, int(.8 * k * 60 / C) + 4, k * 3 + 4); mh, mw = m.shape
            for y in range(base - mh, 1, -2):
                X = 1
                while X + mw < W:
                    dd = edt(~ink) if d is None else d; d = dd
                    if d[y:y + mh, X:X + mw][m].min() > 2.6: gaps.append([f'bloom{k}', (X + 2) * C + .4 * k * 60, (H - y - mh + 2) * C, 0, 1]); ink[y:y + mh, X:X + mw] |= m; d = None; X += mw
                    else: X += 2
    return dict(k=[s * sx, s], g=out, stand=stand[::-1], gaps=gaps, notes=[], lost=[])
