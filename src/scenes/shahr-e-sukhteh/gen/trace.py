# The buildings' plans, traced from the published plans and aerial pictures and laid on the satellite image.
# python3 trace.py <work folder with fig/, tmp/, sat18.png>   writes ../plan/*.js and check overlays to <work>/check/.
# Every tracing (a filled plan, or walls drawn by hand as lines with a thickness) becomes one mask of standing wall in scene
# metres (x east, z south), then outlines. PLAN.md tells which source each came from and how sure it is. Needs numpy, opencv.
import sys, os, json, math
import numpy as np, cv2
W = os.path.abspath(sys.argv[1]); OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'plan')
os.makedirs(W + '/check', exist_ok=True)
SAT = cv2.imread(W + '/sat18.png'); MPP = 0.5140
LAT, LON = 30.5953, 61.3264
n = 2 ** 18 * 256
OX = (LON + 180) / 360 * n - 175720 * 256; OY = (1 - math.asinh(math.tan(math.radians(LAT))) / math.pi) / 2 * n - 107645 * 256
R = 0.05                                             # the mask's cell, metres
def s2m(p): p = np.asarray(p, float); return (p - [OX, OY]) * MPP
def m2s(p): p = np.asarray(p, float); return p / MPP + [OX, OY]
def affine(P, G):
    P, G = np.array(P, float), np.array(G, float); X, *_ = np.linalg.lstsq(np.c_[P, np.ones(len(P))], G, rcond=None); return X.T
def sim(rot, k, a, b):                               # turn by rot degrees (clockwise on screen), scale k, a -> b
    c, s = math.cos(math.radians(rot)) * k, math.sin(math.radians(rot)) * k; M = np.array([[c, -s], [s, c]]); return np.c_[M, np.array(b, float) - M @ np.array(a, float)]
def ap(M, p): p = np.atleast_2d(np.asarray(p, float)); return p @ M[:, :2].T + M[:, 2]
def mul(A, B): return np.vstack([A, [0, 0, 1]])[:2] @ np.vstack([B, [0, 0, 1]])
TO_M = np.array([[MPP, 0, -OX * MPP], [0, MPP, -OY * MPP]])

class Plan:
    def __init__(s, id, box, M):                     # box: x0, z0, x1, z1 in scene metres; M: tracing px -> satellite px
        s.id, s.box, s.M = id, box, mul(TO_M, M); s.w, s.h = int((box[2] - box[0]) / R), int((box[3] - box[1]) / R)
        s.m = np.zeros((s.h, s.w), np.uint8); s.k = math.sqrt(abs(np.linalg.det(s.M[:, :2]))); s.stairs, s.hearths, s.plinths, s.sound, s.raised, s.view, s.lows = [], [], [], [], [], [], []
    def px(s, p, M=None): return (ap(s.M if M is None else M, p) - s.box[:2]) / R
    def line(s, pts, t, v=255, M=None):              # a wall: its centre line and thickness, in tracing px
        k = s.k if M is None else math.sqrt(abs(np.linalg.det(M[:, :2])))
        q = s.px(pts, M); T = t * k / R / 2
        for a, b in zip(q[:-1], q[1:]):
            d = b - a; L = np.hypot(*d) or 1; u = d / L; nn = np.array([-u[1], u[0]]) * T; a2, b2 = a - u * T * .9, b + u * T * .9
            cv2.fillPoly(s.m, [np.round(np.array([a2 + nn, b2 + nn, b2 - nn, a2 - nn])).astype(np.int32)], v)
    def poly(s, pts, v=255, M=None): cv2.fillPoly(s.m, [np.round(s.px(pts, M)).astype(np.int32)], v)
    def image(s, mask, M):                           # a filled plan: mask px -> tracing px
        T = mul(s.M, M); T = np.c_[T[:, :2], T[:, 2] - np.array(s.box[:2])] / R
        s.m |= cv2.warpAffine(mask, T, (s.w, s.h), flags=cv2.INTER_LINEAR)
    def fine(s, d=5, rot=4):                         # nudge the whole tracing on the satellite image (bright wall tops)
        x0, y0 = m2s(s.box[:2]); x1, y1 = m2s(s.box[2:]); p = 8; a, b, c, e = int(x0) - p, int(y0) - p, int(x1) + p, int(y1) + p
        g = cv2.cvtColor(SAT[b:e, a:c], cv2.COLOR_BGR2GRAY).astype(np.float32); g -= cv2.GaussianBlur(g, (0, 0), 6); f = 3; g = cv2.resize(g, None, fx=f, fy=f, interpolation=cv2.INTER_CUBIC)
        q = R / MPP * f; src = cv2.GaussianBlur(s.m, (0, 0), 5); best = (-9,); cx, cy = s.w / 2, s.h / 2; ox, oy = (x0 - a) * f, (y0 - b) * f
        for r in np.arange(-rot, rot + .1, 1):
            for k in (.96, 1, 1.04):
                C = cv2.getRotationMatrix2D((cx, cy), -r, k)
                T = C * q; T[:, 2] += [ox, oy]; t = cv2.warpAffine(src, T, (g.shape[1], g.shape[0])).astype(np.float32); sup = cv2.warpAffine(np.full_like(src, 255), T, (g.shape[1], g.shape[0]))
                t -= cv2.GaussianBlur(t, (0, 0), 18); t = t[p * f:-p * f, p * f:-p * f]
                res = cv2.matchTemplate(g, t, cv2.TM_CCOEFF_NORMED); h = p * f; lim = int(d * f / MPP * MPP); res = res[max(0, h - lim):h + lim + 1, max(0, h - lim):h + lim + 1]
                _, v, _, l = cv2.minMaxLoc(res); v -= .004 * abs(r)
                if v > best[0]: best = (v, r, k, (l[0] - min(h, lim)) / f * MPP, (l[1] - min(h, lim)) / f * MPP)
        v, r, k, dx, dz = best; print(s.id, 'fit %.2f turn %.0f scale %.2f move %.1f %.1f m' % best)
        c = np.array([(s.box[0] + s.box[2]) / 2, (s.box[1] + s.box[3]) / 2]); N = sim(r, k, c, c + [dx, dz]); s.apply(N); return s
    def apply(s, N):
        T = N.copy(); T[:, 2] = (ap(N, s.box[:2])[0] - s.box[:2]) / R; s.m = cv2.warpAffine(s.m, T, (s.w, s.h)); s.M = mul(N, s.M)
        for L in (s.stairs, s.sound, s.plinths, s.raised, s.view, s.lows):
            for o in L: o['p'] = ap(N, o['p'])
        s.hearths = [ap(N, h)[0] for h in s.hearths]
    def stair(s, a, b, w, steps, y): s.stairs.append(dict(p=ap(s.M, [a, b]), w=round(w * s.k, 2), steps=steps, y=y))   # a: foot, b: head, y: rise
    def hearth(s, *P): s.hearths += [ap(s.M, p)[0] for p in P]
    def plinth(s, pts, y): s.plinths.append(dict(p=ap(s.M, pts), y=y))
    def pit(s, pts, y): s.sound.append(dict(p=ap(s.M, pts), y=y))
    def lift(s, pts, y): s.raised.append(dict(p=ap(s.M, pts), y=y))        # a block of wall standing higher than the rest
    def low(s, pts, y): s.lows.append(dict(p=ap(s.M, pts), y=y))
    def rings(s):
        m = (cv2.GaussianBlur(s.m, (0, 0), 1.2) > 127).astype(np.uint8); cs, hi = cv2.findContours(m, cv2.RETR_CCOMP, cv2.CHAIN_APPROX_NONE); out, by = [], {}
        f = lambda c: [[round(float(x) * R + s.box[0], 2), round(float(z) * R + s.box[1], 2)] for x, z in cv2.approxPolyDP(c, 1.3, True)[:, 0]]
        for i, c in enumerate(cs):
            if hi[0][i][3] < 0 and cv2.contourArea(c) * R * R > .12: by[i] = [f(c)]
        for i, c in enumerate(cs):
            q = hi[0][i][3]
            if q in by and cv2.contourArea(c) * R * R > .12: by[q].append(f(c))
        return list(by.values())
    def write(s, meta, dig=1.2, close=3):
        rn = s.rings(); g = np.zeros((s.h, s.w), np.uint8)
        for r in rn: cv2.fillPoly(g, [np.round((np.array(r[0]) - s.box[:2]) / R).astype(np.int32)], 255)
        for o in s.sound + s.plinths: cv2.fillPoly(g, [np.round((o['p'] - s.box[:2]) / R).astype(np.int32)], 255)
        pad = int((dig + close) / R) + 2; g = cv2.copyMakeBorder(g, pad, pad, pad, pad, cv2.BORDER_CONSTANT); q = cv2.resize(g, None, fx=.25, fy=.25)
        el = lambda r: cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (int(r / R / 4) * 2 + 1,) * 2)
        q = cv2.dilate(cv2.erode(cv2.dilate(q, el(close)), el(close)), el(dig)); cs, _ = cv2.findContours((q > 99).astype(np.uint8), cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)
        dg = [[[round(float((x * 4 + 2 - pad) * R + s.box[0]), 1), round(float((z * 4 + 2 - pad) * R + s.box[1]), 1)] for x, z in cv2.approxPolyDP(c, 1.2, True)[:, 0]] for c in cs if len(c) > 8]
        L = lambda a: [[round(float(v), 2) for v in p] for p in a]; pad = 5
        xs = [p[0] for d in dg for p in d]; zs = [p[1] for d in dg for p in d]
        d = dict(id=s.id, **meta, box=[math.floor(min(xs) - pad), math.floor(min(zs) - pad), math.ceil(max(xs) + pad), math.ceil(max(zs) + pad)], walls=rn, dig=dg,
                 stairs=[dict(a=L(o['p'])[0], b=L(o['p'])[1], w=o['w'], steps=o['steps'], y=o['y']) for o in s.stairs], hearths=L(s.hearths),
                 plinths=[dict(p=L(o['p']), y=o['y']) for o in s.plinths], pits=[dict(p=L(o['p']), y=o['y']) for o in s.sound], raised=[dict(p=L(o['p']), y=o['y']) for o in s.raised], **({'lows': [dict(p=L(o['p']), y=o['y']) for o in s.lows]} if s.lows else {}), **({'view': L(s.view[0]['p'])} if s.view else {}))
        open(f'{OUT}/{s.id}.js', 'w').write('// Traced plan, scene metres (x east, z south), made by gen/trace.py: do not edit by hand. `walls`: outlines of standing wall, each\n'
            '// [outer ring, holes...]; `dig`: the excavated ground round them; stairs run from foot a to head b. See PLAN.md.\nexport const PLAN = ' + json.dumps(d, separators=(',', ':'), ensure_ascii=False) + ';\n')
        (a, b), (c, e) = m2s([d['box'][0], d['box'][1]]), m2s([d['box'][2], d['box'][3]]); a, b, c, e = map(int, (a, b, c, e)); f = 10
        im = cv2.resize(SAT[b:e, a:c], None, fx=f, fy=f, interpolation=cv2.INTER_CUBIC); im = cv2.convertScaleAbs(im, alpha=1.3); two = im.copy()
        for r in rn:
            for ring in r: cv2.polylines(im, [np.round((m2s(ring) - [a, b]) * f).astype(np.int32)], True, (0, 0, 255), 1)
        for r in dg: cv2.polylines(im, [np.round((m2s(r) - [a, b]) * f).astype(np.int32)], True, (255, 180, 0), 1)
        cv2.imwrite(f'{W}/check/{s.id}.jpg', np.hstack([two, im])); print(s.id, 'box', d['box'], 'rings', sum(map(len, rn)), os.path.getsize(f'{OUT}/{s.id}.js') // 1024, 'KB')

def dark(file, crop, thr=110, up=4):                 # the black walls of a printed plan
    a = cv2.imread(W + file); a = a[crop[1]:crop[3], crop[0]:crop[2]]; a = cv2.resize(a, None, fx=up, fy=up, interpolation=cv2.INTER_CUBIC)
    m = (cv2.cvtColor(a, cv2.COLOR_BGR2GRAY) < thr).astype(np.uint8) * 255
    cn, lab, st, _ = cv2.connectedComponentsWithStats(m)
    for i in range(1, cn):
        if st[i, 4] < 60 * up: m[lab == i] = 0
    return m
def scale(k): return np.array([[k, 0, 0], [0, k, 0]], float)
import traces
if __name__ == '__main__': traces.run(sys.modules[__name__], sys.argv[2:])
