# The patterns: a man's shirt and trousers, a woman's manteau.
import numpy as np, math
from cloth import *
from body import V3, unit, SEX, rest
def ellipse(c, b_a=.72):
    """arc length from the front middle -> (x, z) on an ellipse of circumference c"""
    t = np.linspace(-math.pi, math.pi, 2001); x, z = np.sin(t), b_a * np.cos(t); s = np.r_[0, np.cumsum(np.hypot(np.diff(x), np.diff(z)))]; k = c / s[-1]; s = (s - s[1000]) * k; return lambda u: (np.interp(u, s, x * k), np.interp(u, s, z * k))
def top(G, sx, chest, waist, hem, length_, shoulder, neckw, neckf, neckb, drop, arm, slv, bicep, cuff, cap, vol, side_curve=0, zc=-.01, ease=.012):
    """a shirt or a manteau: front, back, two sleeves. chest, waist (y, girth), hem = girths; heights from the neck point of the shoulder"""
    K = SEX[sx]; J = rest(sx); y1 = J['neck'][1] + .030; q = chest / 4; hq = hem / 4; wq = waist[1] / 4; wy = waist[0]; el = ellipse(chest)
    A = (shoulder, -drop); U = (q, -arm)
    side = np.concatenate([bez(U, (q - .004, -arm - .06), (wq, wy + .06), (wq, wy), 24), bez((wq, wy), (wq, wy - .10), (hq * .97 + wq * .03, -length_ * .55 - .1), (hq, -length_ + side_curve), 30)[1:]])
    def body_panel(name, nd, z):
        hole = bez(A, (shoulder - .012 - .008 * (z > 0), -drop - .09), (shoulder - .015 - .010 * (z > 0), -arm + .004), U, 30); neck = bez((0, -nd), (neckw * .62, -nd), (neckw, -nd * .55), (neckw, 0), 24)
        m = lambda c: c[::-1] * [-1, 1]; hemc = bez((hq, -length_ + side_curve), (hq * .6, -length_ + side_curve * .15), (hq * .3, -length_), (0, -length_), 20)
        segs = [('neckR', neck), ('shR', line((neckw, 0), A)), ('holeR', hole), ('sideR', side), ('hem', np.concatenate([hemc, m(hemc)[1:]])), ('sideL', m(side)), ('holeL', m(hole)), ('shL', m(line((neckw, 0), A))), ('neckL', m(neck))]
        if z < 0: segs = segs
        def place(P):
            u, v = P.T; w = np.where(v < -arm, np.interp(v, side[::-1, 1], side[::-1, 0]), q); k = np.maximum(w, 1e-3) / q; x, zz = el(np.clip(u / k, -q, q)); x = x * k; zz = zz * k; t = sstep(-arm * .9, .0, v)
            Z = zc + zz * (1 - .80 * t); y = y1 + v + .02 * t + .015
            return pushout(np.stack([x, y, Z if z > 0 else 2 * zc - Z], 1), vol, ease)
        G.panel(name, segs, place)
    body_panel('front', neckf, 1); body_panel('back', neckb, -1)
    hl = length({n: c for n, c in G.pan['front']['segs']}['holeR']); hb = length({n: c for n, c in G.pan['back']['segs']}['holeR'])
    # the sleeve's cap as long as the two armholes
    lo, hi = bicep * .3, bicep * .9
    def capc(w): return bez((-w, 0), (-w * .55, .0), (-w * .50, cap), (0, cap), 30), bez((0, cap), (w * .50, cap), (w * .55, 0), (w, 0), 30)
    w = bicep / 2
    for _ in range(40):
        e = length(capc(w)[0]) * 2 - (hl + hb) * 1.01; w -= e * .3
    print('sleeve: half biceps', round(w, 3), 'armhole', round(hl + hb, 3))
    for s, n in ((1, 'L'), (-1, 'R')):
        S, W = J['sh' + n], J['wr' + n]; d = unit(W - S); out = unit(np.cross(d, V3(0, 0, 1.)) * -s); fw = V3(0, 0, 1.)
        c1, c2 = capc(w); cl = slv - cap; c = cuff / 2; und = lambda g: bez((g * w, 0), (g * (w * .8 + c * .2), -cl * .3), (g * (c * 1.12), -cl * .8), (g * c, -cl), 30)
        # u > 0 is the front half
        segs = [('capB', c1), ('capF', c2), ('underF', und(1)), ('cuff', line((c, -cl), (-c, -cl))), ('underB', und(-1)[::-1])]
        wid = und(1)
        def place(P, S=S, W=W, d=d, out=out):
            u, v = P.T; hw = np.where(v > 0, w, np.interp(v, wid[::-1, 1], wid[::-1, 0])); a = u / hw * math.pi; r = hw / math.pi; L = np.linalg.norm(W - S); s_ = L + .012 - (v + cl)
            x = S + d * s_[:, None] + (out * np.cos(a)[:, None] + fw * np.sin(a)[:, None]) * r[:, None]; return pushout(x, vol, .006)
        G.panel('slv' + n, segs, place); m = 'R' if n == 'R' else 'L'; X = 'R' if n == 'L' else 'L'       # pattern right (u > 0) is the person's left (x > 0)
        G.seam(f'slv{n}.underF', f'slv{n}.underB'); G.seam(f'slv{n}.capF', f'front.hole{X}', flip=(X == 'R')) if False else None
        if X == 'R': G.seam(f'slv{n}.capF', 'front.holeR', False); G.seam(f'slv{n}.capB', 'back.holeR', True)
        else: G.seam(f'slv{n}.capF', 'front.holeL', True); G.seam(f'slv{n}.capB', 'back.holeL', False)
    for a in ('sideR', 'sideL', 'shR', 'shL'): G.seam('front.' + a, 'back.' + a, False)
def trousers(G, sx, waist, hip, rise, thigh, knee, hem, inseam, vol):
    """four panels; the waist line at the top of the hips"""
    K = SEX[sx]; J = rest(sx); cr = J['hipL'][1] - .112 * K['H'] / 1.76; y1 = cr + rise; el = ellipse(hip, .74)
    for f, tag in ((1, 'F'), (-1, 'B')):
        wq, hq = waist / 4, hip / 4 + (-.006 if f > 0 else .006); ext = .045 if f > 0 else .085; kn, he = knee / 4 + (-.008 if f > 0 else .008), hem / 4 + (-.006 if f > 0 else .006); mid = (hq - ext) / 2; up = 0 if f > 0 else .022
        rs, kv, hv = -rise, -rise - inseam * .48, -rise - inseam
        cf = np.concatenate([line((.004 if f > 0 else .018, up), (0, rs + .09), 12), bez((0, rs + .09), (0, rs + .03), (-ext * .35, rs + .002), (-ext, rs), 20)[1:]])        # centre, waist to crotch
        ins = np.concatenate([bez((-ext, rs), (-ext * .55 + (mid - kn) * .45, rs - .08), (mid - kn - .004, kv + .10), (mid - kn, kv), 24), line((mid - kn, kv), (mid - he, hv), 24)[1:]])
        out = np.concatenate([bez((wq + .004, 0), (hq - .006, -.06), (hq, rs + .12), (hq, rs + .05), 20), bez((hq, rs + .05), (hq, rs - .06), (mid + kn + .012, kv + .14), (mid + kn, kv), 24)[1:], line((mid + kn, kv), (mid + he, hv), 24)[1:]])
        for s, n in ((1, 'L'), (-1, 'R')):
            m = lambda c: c * [s, 1]; segs = [('waist', m(line(out[0], cf[0]))), ('mid', m(cf)), ('in', m(ins)), ('hem', m(line(ins[-1], out[-1]))), ('out', m(out[::-1]))]
            def place(P, s=s, n=n, f=f, tag=tag):
                u, v = P[:, 0] * s, P[:, 1]; y = y1 + v; xo = np.interp(v, out[::-1, 1], out[::-1, 0]); lv = v < rs; xi = np.where(lv, np.interp(v, ins[::-1, 1], ins[::-1, 0]), np.interp(v, cf[::-1, 1], cf[::-1, 0]))
                X, Z = el(np.clip(u, -.1, hip / 4)); Z = np.maximum(Z, 0) + .012
                t = np.clip((u - xi) / np.maximum(xo - xi, 1e-3), 0, 1); a = (t - .5) * math.pi; r = (xo - xi) / math.pi * 1.08; h, k, q = J['hip' + n], J['kn' + n], J['an' + n]; j = np.clip((h[1] - y) / (h[1] - q[1]), -.2, 1.1); cx = abs(h[0]) + (abs(q[0]) - abs(h[0])) * j; X2 = cx + r * np.sin(a); Z2 = r * np.cos(a) + .008
                b = sstep(rs + .05, rs - .06, v); X = X * (1 - b) + X2 * b; Z = Z * (1 - b) + Z2 * b; return pushout(np.stack([s * X, y, f * Z - .010], 1), vol, .007)
            G.panel(tag + n, segs, place)
    for n in 'LR': G.seam(f'F{n}.out', f'B{n}.out', False); G.seam(f'F{n}.in', f'B{n}.in', False)
    G.seam('FL.mid', 'FR.mid', False); G.seam('BL.mid', 'BR.mid', False)
