"""One line, or words at given places, in a hand whose font joins and sets its own signs (nastaliq, naskh). Used by bake.py."""
import json, re, subprocess
from fontTools.ttLib import TTFont
from fontTools.pens.recordingPen import DecomposingRecordingPen
from fontTools.pens.cu2quPen import Cu2QuPen
_F, _O = {}, {}
P_ = lambda *p: [('M', [p[0]])] + [('L', [q]) for q in p[1:]]
OWN = {  # two Kufic letters drawn anew, for the font's own are easily misread: a joined reh with a head and a curved tail, an ain open to both sides
  'reh~': [[('M', [(290, 80)]), ('L', [(225, 80)]), ('L', [(165, 168)]), ('L', [(95, 112)]), ('Q', [(112, 60), (82, -20)]), ('Q', [(45, -130), (-70, -205)]), ('Q', [(130, -190), (170, -25)]), ('Q', [(176, 0), (205, 0)]), ('L', [(290, 0)])]],
  'ain~': [P_((0, 0), (242, 0), (242, 80), (143, 80), (205, 240), (140, 268), (105, 165), (70, 268), (5, 240), (67, 80), (0, 80))],
}
def font(path):
    if path not in _F: f = TTFont(path); _F[path] = f, f.getGlyphSet()
    return _F[path]
def outline(path, n):                        # the same form as hand.outline: contours of M L Q
    if (path, n) in _O: return _O[path, n]
    if n in OWN: _O[path, n] = (OWN[n], []); return _O[path, n]
    if '^' in n:                             # kufic.py: an upright drawn up, and the half palmette on its head
        m, up, side = n.split('^'); cs = [[(o, [(x, y + int(up) if y > 330 else y) for x, y in a]) for o, a in c] for c in outline(path, m)[0]]; P = [q for c in cs for _, a in c for q in a]; T = max(y for _, y in P); X = [x for x, y in P if y > T - 60]; l, r = min(X), max(X)
        if side != '-':
            f = (lambda x, y: (l + r - x, y)) if side == 'R' else (lambda x, y: (x, y)); q = lambda *p: [f(*v) for v in p]
            leaf = [('M', q((r, T - 90))), ('Q', q((r + 25, T + 90), (l - 40, T + 215))), ('Q', q((l - 20, T + 140), (l - 62, T + 104))), ('Q', q((l - 120, T + 128), (l - 178, T + 84))), ('Q', q((l - 112, T + 70), (l - 92, T + 24))), ('Q', q((l - 40, T + 40), (l, T - 90)))]
            ar = lambda c: (lambda v: sum(a[0] * b[1] - b[0] * a[1] for a, b in zip(v, v[1:] + v[:1])))([a[-1] for _, a in c])
            if ar(leaf) * ar(max(cs, key=lambda c: abs(ar(c)))) < 0: v = [(o, a) for o, a in leaf]; pts = [a[-1] for _, a in v]; leaf = [('M', [pts[-1]])] + [('Q', [v[i][1][0], pts[i - 1]]) for i in range(len(v) - 1, 0, -1)]
            cs = cs + [leaf]
        _O[path, n] = (cs, []); return _O[path, n]
    pen = DecomposingRecordingPen(font(path)[1]); font(path)[1][n].draw(pen); cs, cur = [], []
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
    _O[path, n] = (cs, []); return _O[path, n]
NUMBER = re.compile(r'[0-9٠-٩۰-۹]+(?:[/.,:٫٬][0-9٠-٩۰-۹]+)*')
def numbers(t): return NUMBER.sub(lambda m: m[0][::-1], t)      # digits run left to right inside a line from the right: turned round here, they come out right when the whole word is laid from the right
def shaped(path, t):                         # [glyph, x, y], and the pen's way
    way = [] if re.search('[A-Za-z]', t) else ['--direction=rtl']; js = json.loads(subprocess.check_output(['hb-shape', *way, '--no-glyph-names', '--output-format=json', path, numbers(t) if way else t])); assert all(g['g'] for g in js), f'letters missing from the font: {t}'
    N = font(path)[0].getGlyphOrder(); x, out = 0, []
    for g in js: out.append([N[g['g']], x + g['dx'], g['dy']]); x += g['ax']
    out = [g for g in out if outline(path, g[0])[0]]; P = [(gx + p[0], gy + p[1]) for n, gx, gy in out for c in outline(path, n)[0] for _, a in c for p in a]
    return out, (min(p[0] for p in P), min(p[1] for p in P), max(p[0] for p in P), max(p[1] for p in P))
def line(path, ws, w, h, o):
    if o.get('lay'):                         # [word, x0, x1, base line] in photo units
        ph = o['photo']; s = o['em'] / 1000; k = [w / ph[0] * s, h / ph[1] * s]; out, stand, notes = [], [], []
        for t, r in zip(ws, o['lay'], strict=True):
            assert ''.join(c for c in t if not 0x64b <= ord(c) <= 0x65f) == ''.join(c for c in r[0] if not 0x64b <= ord(c) <= 0x65f), (t, r[0]); g, b = shaped(path, t); f = (r[2] - r[1]) / s / (b[2] - b[0]); a = len(out)
            if not .6 < f < 1.7: notes.append(f'{t}: {f:.2f} of its breadth')
            f = round(min(1.7, max(.6, f)), 2); x0 = (r[1] + r[2]) / 2 / s - (b[0] + b[2]) / 2 * f; out += [[n, x0 + x * f, (ph[1] - r[3]) / s + y, 0, f] for n, x, y in g]; stand.append((a, len(out)))
        return dict(k=k, g=out, stand=stand, gaps=[], notes=notes, lost=[])
    x, out, stand, B, sp = 0, [], [], [], o.get('space', 130)
    for t in reversed(ws):                   # from the left
        g, b = shaped(path, t); a = len(out); out += [[n, x - b[0] + gx, y, 0, 1] for n, gx, y in g]; stand.append((a, len(out))); B.append(b); x += b[2] - b[0] + sp
    iw = x - sp + 120; lo, hi = min(b[1] for b in B) - 50, max(b[3] for b in B) + 50; ih = hi - lo; mn, mx = o.get('sx', (.75, 1.25)); s = min(h / ih, w / (iw * mn)); sx = min(mx, w / (iw * s)); ox = (w / (s * sx) - iw) / 2 + 60; oy = (h / s - ih) / 2 - lo
    n = len(out); return dict(k=[s * sx, s], g=[[a, gx + ox, gy + oy, d, f] for a, gx, gy, d, f in out], stand=stand[::-1], gaps=[], notes=[], lost=[])
