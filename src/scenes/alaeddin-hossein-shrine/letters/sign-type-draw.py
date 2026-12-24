# makes sign-type.js of sign-type.draw: outlines as SVG paths, a letter's left edge at 0. Run in this folder: python3 sign-type-draw.py
import json
G, P, cur, x0 = {}, {}, None, 0
def pts(s):
    o = []
    for p in s.split():
        c = p.endswith('*'); x, y = map(float, p.rstrip('*').split(',')); o.append((x, y, c))
    return o
def curve(q, closed):
    # Catmull-Rom (centripetal lengths) between the points, broken at the corners
    n, r = len(q), lambda v: f'{v:.0f}' if abs(v - round(v)) < 0.05 else f'{v:.1f}'
    out = f'M{r(q[0][0])} {r(q[0][1])}'
    for i in range(n if closed else n - 1):
        a, b = q[i], q[(i + 1) % n]; p = q[i - 1] if closed or i else a; e = q[(i + 2) % n] if closed or i + 2 < n else b
        d = ((b[0] - a[0]) ** 2 + (b[1] - a[1]) ** 2) ** 0.5 or 1
        def tan(u, m, v, corner):
            if corner or u == m or m == v: return (0, 0)
            l, k = ((m[0] - u[0]) ** 2 + (m[1] - u[1]) ** 2) ** 0.5, ((v[0] - m[0]) ** 2 + (v[1] - m[1]) ** 2) ** 0.5
            t = ((m[0] - u[0]) / l * k + (v[0] - m[0]) / k * l, (m[1] - u[1]) / l * k + (v[1] - m[1]) / k * l); s = (t[0] ** 2 + t[1] ** 2) ** 0.5 or 1
            return (t[0] / s, t[1] / s)
        t, w = tan(p, a, b, a[2]), tan(a, b, e, b[2]); f = d * 0.36
        out += f'L{r(b[0])} {r(b[1])}' if t == w == (0, 0) else f'C{r(a[0] + t[0] * f)} {r(a[1] + t[1] * f)} {r(b[0] - w[0] * f)} {r(b[1] - w[1] * f)} {r(b[0])} {r(b[1])}'
    return out + ('Z' if closed else '')
def inside(p, q):
    c = False
    for i in range(len(q)):
        a, b = q[i], q[i - 1]
        if (a[1] > p[1]) != (b[1] > p[1]) and p[0] < (b[0] - a[0]) * (p[1] - a[1]) / (b[1] - a[1]) + a[0]: c = not c
    return c
def wound(c):   # outlines one way round, holes the other, so that strokes may cross each other
    o = []
    for q in c:
        hole = any(q is not r and all(inside(p, r) for p in q) for r in c); a = sum(q[i - 1][0] * q[i][1] - q[i][0] * q[i - 1][1] for i in range(len(q)))
        o.append(q if (a > 0) != hole else q[::-1])
    return o
raw = {}
for l in open('sign-type.draw', encoding='utf8'):
    l = l.strip()
    if not l or l[0] == '#': continue
    w = l.split()
    if w[0] in ('glyph', 'pen'): cur = w[1]; raw[cur] = (w[0], float(w[2]) if len(w) > 2 else 0, [])
    elif w[0] == 'stretch':
        k, o, c = raw[w[2]]; at, by = float(w[3]), float(w[4]); raw[w[1]] = (k, o, [[(x + (by if x > at else 0), y, z) for x, y, z in q] for q in c]); cur = None
    elif raw[cur][0] == 'pen': raw[cur][2].append((float(w[0]), pts(' '.join(w[1:]))))
    else: raw[cur][2].append(pts(l))
for n, (k, o, c) in raw.items():
    if k == 'glyph': G[n] = ''.join(curve([(x - o, y, z) for x, y, z in q], True) for q in wound(c))
    else: P[n] = [[w, curve([(x - o, y, z) for x, y, z in q], False)] for w, q in c]
with open('sign-type.js', 'w', encoding='utf8') as f:
    f.write('// made by sign-type-draw.py from sign-type.draw: the display letters of the signs, y down, each from its left edge; do not edit\n')
    f.write('export const TYPE = ' + json.dumps(G, separators=(',', ':')) + ';\nexport const PEN = ' + json.dumps(P, separators=(',', ':')) + ';\n')
print(len(G), len(P))
