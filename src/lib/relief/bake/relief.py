#!/usr/bin/env python3
"""Carved figures DRAWN after an original, with depth (README.md beside this folder goes step by step).

A drawing is a text file; x runs right, y down, in millimetres on the panel laid flat; heights in millimetres above the sunk ground.
  panel w h                                 size of the panel
  form name | x,y[,e] x,y ...  | top= edge= r= k= cut=   one body: its closed outline; `~` after a point: no edge from there to the next point (it runs on into its neighbour);
                                            top: height of its face, edge: height where its side meets what lies behind (or e, corner by corner: found and lost edges), r: how far in the shoulder is rounded (half the width: a limb),
                                            k: how soft it joins what is there, lay: 0..1, how far its side runs out flat into the ground instead of ending in an edge (a leg on a wall: 1), cut: depth of the channel carved round it; `over`: it replaces what is there, else the higher one shows
    rib  | x,y,h x,y,h ...                  heights of the face, read from the shadows; between them it runs smoothly
    fold | x,y[,s] x,y ... [/ more] | w= d=       a valley between two swellings (cloth); s: share of its depth there
    line | ...              | w= d=          a cut line        cord | ... | w= d=   a raised cord (hem, belt, seam, lip)
    step | ...              | w= d= l=       a layer's edge: high on its left as one draws it, falling away over l
    comb | guide / guide    | n= w= d= kind= wave=     n lines between two guides and alongside them, evenly but by hand (pleats, hair, fringe); `across`: from the first guide over to the second
    curl | x,y,r[,turn] ... | d=            a snail curl      knob | x,y,r[,h] ... | d=   a round knob
  limb name | x,y,breadth,height ...  | a body from its middle line (a finger, a roll of cloth); takes the same lines under it
  chip name | x,y ...      | d= rag=        a broken place with a ragged edge (`lumps`: spongy, `boulder` cell=: broken off in blocks)     crack | x,y ... | w= d=     hole | x,y ... | d=
  rough | x,y ...          | a= s=          more weathering there; `all` for the whole panel
  skin | x,y ...           | a= soft=       the grain there: 1 as cut and weathered, .3 rubbed smooth, 1.6 pitted; what is said last counts; bodies are smoother than the ground by themselves
  run | x,y x,y ...        | col= a= l= w=  water ran down from this line: streaks of a colour, l long
  spots | x,y ...          | col= a= n= r=  crisp patches (lichen, lime): n of 0..1 of the ground covered, r their size; `high`, `low` as for paint
  scratches | x,y ...      | rows= col= a= d=   a patch scratched full of short marks in rows (never letters: what cannot be read is not written)
  worn  | x,y ...          | a=             how far wind and water have softened it there (0..1), or `all`
  paint | x,y ...          | col=#rrggbb a= soft= speck=    the stone's colour there (lichen, runs, bare stone)

  relief.py bake in.relief out.npz [--mm 1]         height field and colour
  relief.py fit in.relief out.relief [--sweeps 2] --photos flat1.png flat2.png ...   heights, depths, places nudged until our light and shade agree with the photos'
  relief.py bodies in.relief out.relief             adds two paint lines for each body (crest, hollows), their colours still to be measured
  relief.py colours in.relief out.relief --photo flat.png --render ours.png   the colour of every paint line measured on the photo, the light of our own render of the same panel taken out
  relief.py check in.relief out.png --photos flat1.png flat2.png ...   share of our lines near the photos' edges, and the reverse
  relief.py look out.npz out.png [--light az,el]    a quick picture to judge by
  relief.py lines in.relief flat.png out.png        our lines over the photo laid flat
"""
import re, sys, zlib
import numpy as np
from scipy.interpolate import CubicSpline
from scipy.ndimage import distance_transform_edt, gaussian_filter, map_coordinates, zoom
from PIL import Image, ImageDraw

VIVID = 1.25                                       # layers laid over one another dull the stains: how far they are drawn apart again
MASKS = None                                       # when colours are measured: every paint's own cover
QUIET = False                                      # while fitting: the bare drawing, without a hand's tremble or weather
STROKES = ('fold', 'line', 'cord', 'step', 'comb', 'curl', 'knob')
def opts(s):
    o = {}
    for q in (s or '').split(): k, _, v = q.partition('='); o[k] = (float(v) if re.fullmatch(r'-?[\d.]+', v) else v) if v else True
    return o
def points(s): return [[([float(v) for v in q.rstrip('~').split(',')], q.endswith('~')) for q in part.split()] for part in s.split('/')]
def read(path):
    D = dict(size=(1000, 1000), items=[]); cur = None
    for n, ln in enumerate(open(path, encoding='utf-8'), 1):
        ln = ln.split('#!')[0].strip()
        if not ln or ln.startswith('# '): continue
        if ln.startswith('panel'): D['size'] = tuple(int(v) for v in ln.split()[1:3]); continue
        p = [q.strip() for q in ln.split('|')]; kind, _, name = p[0].partition(' ')
        try: it = dict(kind=kind, name=name, all=len(p) > 1 and p[1] == 'all', parts=[] if len(p) < 2 or p[1] == 'all' else points(p[1]), opt=opts(p[2] if len(p) > 2 else ''), sub=[], line=n)
        except ValueError: raise SystemExit(f'line {n}: {ln}')
        if kind in STROKES + ('rib',) and cur is not None: cur['sub'].append(it); continue
        D['items'].append(it); cur = it if kind in ('form', 'limb') else None if kind == 'end' else cur if kind == 'rib' else None
    return D

# ---- geometry
def way(P, step=3.0, closed=False, crisp=False):   # a smooth way through the points; a point said twice is a corner; crisp: straight from point to point, corners only just broken
    P = np.asarray(P, float)
    if crisp and closed:
        V = np.vstack([P, P[:1]]); d = np.hypot(*np.diff(V[:, :2], axis=0).T); a = np.r_[0, np.cumsum(d)]; u = np.arange(0, a[-1], step); return gaussian_filter(np.column_stack([np.interp(u, a, V[:, i]) for i in range(V.shape[1])]), (1.7, 0), mode='wrap')
    if closed: P = np.vstack([P, P[:1]])
    segs, a = [], 0
    for i in range(1, len(P)):
        if np.allclose(P[i, :2], P[i - 1, :2]):
            if i - a > 1: segs.append(P[a:i])
            a = i
    segs.append(P[a:]); out = []; whole = closed and len(segs) == 1
    for S in segs:
        if len(S) < 2: continue
        d = np.hypot(*np.diff(S[:, :2], axis=0).T); t = np.r_[0, np.cumsum(np.sqrt(d + 1e-9))]; n = max(2, int(d.sum() / step) + 1); u = np.linspace(0, t[-1], n)
        Q = np.column_stack([np.interp(u, t, S[:, i]) for i in range(S.shape[1])])
        if len(S) > 2: Q[:, :2] = CubicSpline(t, S[:, :2], bc_type='periodic' if whole else 'natural')(u)
        out.append(Q)
    return np.vstack(out)
def fill(Q, shape, mm, o=(0, 0)):
    im = Image.new('L', (shape[1], shape[0])); ImageDraw.Draw(im).polygon([((x - o[0]) / mm, (y - o[1]) / mm) for x, y in Q[:, :2]], fill=1); return np.asarray(im) > 0
seed = lambda *a: np.random.default_rng(zlib.crc32(repr(a).encode()))
def noise(shape, cell, rng, mm=1.0, aniso=(1, 1)):   # smooth noise, about -1..1, `cell` in mm
    if QUIET: return np.zeros(shape)
    h, w = shape; cy, cx = cell * aniso[1] / mm, cell * aniso[0] / mm; g = rng.standard_normal((int(h / cy) + 4, int(w / cx) + 4)); y, x = np.arange(h) / cy + 1, np.arange(w) / cx + 1
    return zoom_at(g, y, x) * 1.2
def zoom_at(g, y, x):                              # bicubic by separable interpolation
    from scipy.interpolate import RectBivariateSpline
    return RectBivariateSpline(np.arange(g.shape[0]), np.arange(g.shape[1]), g, kx=3, ky=3, s=0)(y, x)
def plate(ribs, X, Y):                             # heights between the ribs: a thin plate through them, held calm outside
    P = np.array(ribs, float)
    if len(P) < 3: 
        if len(P) == 1: return np.full(X.shape, P[0, 2])
        d = P[1, :2] - P[0, :2]; t = np.clip(((X - P[0, 0]) * d[0] + (Y - P[0, 1]) * d[1]) / (d @ d), 0, 1); return P[0, 2] + t * (P[1, 2] - P[0, 2])
    s = 100.0; A = P[:, :2] / s; r = np.hypot(A[:, None, 0] - A[None, :, 0], A[:, None, 1] - A[None, :, 1]); n = len(A); K = np.zeros((n + 1, n + 1)); K[:n, :n] = r - np.eye(n) * .02 * 0 ; K[:n, n] = K[n, :n] = 1
    c = np.linalg.solve(K + np.diag([-.04] * n + [0]), np.r_[P[:, 2], 0]); out = np.full(X.shape, c[n])
    for i in range(n): out += c[i] * np.sqrt((X / s - A[i, 0]) ** 2 + (Y / s - A[i, 1]) ** 2 + .01)
    return np.clip(out, P[:, 2].min() - 12, P[:, 2].max() + 12)

class Field:
    def __init__(s, w, h, mm): s.w, s.h, s.mm = w, h, mm; s.shape = (int(h / mm), int(w / mm)); s.H = np.zeros(s.shape); s.col = np.zeros((*s.shape, 3)); s.rough = np.ones(s.shape); s.id = np.zeros(s.shape, np.int16)
    def box(s, Q, pad): m = s.mm; a = np.maximum(((Q[:, :2].min(0) - pad) / m).astype(int), 0); b = np.minimum(((Q[:, :2].max(0) + pad) / m).astype(int) + 1, (s.shape[1], s.shape[0])); return slice(a[1], max(b[1], a[1])), slice(a[0], max(b[0], a[0]))
def coords(F, B): return np.meshgrid((np.arange(B[1].start, B[1].stop) + .5) * F.mm, (np.arange(B[0].start, B[0].stop) + .5) * F.mm)

def near(Q, X, Y, reach):                          # for each point: distance to the line, side (+ left of its way), place along it 0..1, its strength s
    seg = Q[1:, :2] - Q[:-1, :2]; L = np.hypot(*seg.T) + 1e-9; cum = np.r_[0, np.cumsum(L)]; D = np.full(X.shape, 1e9); side = np.zeros(X.shape); at = np.zeros(X.shape); st = np.ones(X.shape); x0, y0, mm = X[0, 0], Y[0, 0], (X[0, 1] - X[0, 0]) if X.shape[1] > 1 else 1
    for i in range(len(seg)):
        a, b = np.minimum(Q[i, :2], Q[i + 1, :2]) - reach, np.maximum(Q[i, :2], Q[i + 1, :2]) + reach
        c0, c1, r0, r1 = max(int((a[0] - x0) / mm), 0), min(int((b[0] - x0) / mm) + 2, X.shape[1]), max(int((a[1] - y0) / mm), 0), min(int((b[1] - y0) / mm) + 2, X.shape[0])
        if c0 >= c1 or r0 >= r1: continue
        x, y = X[r0:r1, c0:c1] - Q[i, 0], Y[r0:r1, c0:c1] - Q[i, 1]; t = np.clip((x * seg[i, 0] + y * seg[i, 1]) / L[i] ** 2, 0, 1); d = np.hypot(x - t * seg[i, 0], y - t * seg[i, 1]); s = (r0, r1, c0, c1); W = D[r0:r1, c0:c1]; m = d < W
        W[m] = d[m]; side[r0:r1, c0:c1][m] = np.sign(x * -seg[i, 1] + y * seg[i, 0])[m] * -1; at[r0:r1, c0:c1][m] = ((cum[i] + t * L[i]) / cum[-1])[m]
        if Q.shape[1] > 2: st[r0:r1, c0:c1][m] = (Q[i, 2] + t * (Q[i + 1, 2] - Q[i, 2]))[m]
    return D, side, at, st, cum[-1]
def profile(kind, D, side, at, st, L, w, d, l, taper=.18):
    e = np.clip(np.minimum(at, 1 - at) / max(min(taper, 25 / L if L > 0 else taper), 1e-3) + .15, 0, 1); e = e * e * (3 - 2 * e) * st; q = D / w
    if kind == 'fold': return e * d * (-np.exp(-q ** 1.5 * 1.1) + np.where(side > 0, .6, .3) * np.exp(-((q - 1.6) / .7) ** 2))
    if kind == 'line': return -e * d * np.exp(-q ** 2)
    if kind == 'cord': return e * d * np.sqrt(np.clip(1 - q ** 2, 0, 1)) - e * d * .25 * np.exp(-((q - 1.35) / .4) ** 2)
    if kind == 'step': return e * d * np.where(side > 0, np.exp(-D / l) * np.clip(D / 2.5, 0, 1) ** .5, -.35 * np.exp(-(D / w) ** 2))
def comb(it, F_seed):                              # lines between two guides
    a, b = (way([q for q, _ in p] if len(p[0][0]) == 2 else [q for q, _ in p]) for p in it['parts'][:2]); o = it['opt']; n = int(o.get('n', 6)); rng = seed('comb', F_seed, it['line']); out = []
    if 'across' in o: f = lambda g, t: np.array([np.interp(t * (len(g) - 1), np.arange(len(g)), g[:, j]) for j in (0, 1)]); g0, g1 = a, b; ends = np.linspace(0, 1, 9); a, b = (np.array([f(g0, t) + (f(g1, t) - f(g0, t)) * v for v in ends]) for t in (0, 1)); mid = lambda t: np.array([f(g0, t) + (f(g1, t) - f(g0, t)) * v for v in np.linspace(0, 1, 24)])
    u = np.linspace(0, 1, 24)
    for i in range(n):
        t = np.clip((i + .5 + rng.uniform(-.22, .22)) / n, 0, 1); A = np.array([np.interp(u * (len(a) - 1), np.arange(len(a)), a[:, j]) for j in (0, 1)]).T; B = np.array([np.interp(u * (len(b) - 1), np.arange(len(b)), b[:, j]) for j in (0, 1)]).T
        tt = t + o.get('wave', .06) * np.interp(u, np.linspace(0, 1, 5), rng.standard_normal(5)) / 2; Q = A + (B - A) * tt[:, None]; Q = Q if 'across' not in o else mid(t) + (B - A) * (tt - t)[:, None]; s0, s1 = rng.uniform(0, .18), rng.uniform(.8, 1); k = (u >= s0) & (u <= s1); out.append(np.c_[Q[k], np.full(k.sum(), rng.uniform(.6, 1.2))])
    return out
def strokes(it, X, Y, tag):
    o = it['opt']; k = it['kind']; w, d, l = o.get('w', 7), o.get('d', 4), o.get('l', 22); out = np.zeros(X.shape)
    if k in ('curl', 'knob'):
        for p in it['parts']:
            for q, _ in p:
                x, y, r = q[:3]; D = np.hypot(X - x, Y - y); m = D < r * 1.3
                if not m.any(): continue
                if k == 'knob': out[m] = np.maximum(out[m], (q[3] if len(q) > 3 else d) * np.sqrt(np.clip(1 - (D[m] / r) ** 2, 0, 1))); out[m] -= .3 * d * np.exp(-((D[m] / r - 1.1) / .12) ** 2); continue
                a = np.arctan2(Y - y, X - x) * (q[3] if len(q) > 3 else 1); s = D / r; e = np.clip((1.15 - s) / .25, 0, 1); g = np.cos(2 * np.pi * (s * 1.7) - a); out += np.where(m, e * d * (.75 * np.sqrt(np.clip(1 - (s / 1.1) ** 2, 0, 1)) + .45 * g * np.clip(s * 3, 0, 1)), 0)
        return out
    ways = [(q, o.get('kind', 'fold')) for q in comb(it, tag)] if k == 'comb' else [(way([q for q, _ in p]), k) for p in it['parts']]
    for Q, kind in ways:
        if len(Q) < 2: continue
        reach = {'fold': 5 * w, 'line': 3 * w, 'cord': 2.5 * w, 'step': max(3 * w, 4 * l)}[kind]; out += np.where((R := near(Q, X, Y, reach))[0] < reach, profile(kind, *R, w, d, l), 0)
    return out

def form(F, it, idx):
    o = it['opt']; raw = it['parts'][0]; P = [[*q[:2], q[2] if len(q) > 2 else o.get('edge', 10.0)] for q, _ in raw]; Q = way(P, 3, True, 'crisp' in o); r = o.get('r', 30); B = F.box(Q, 90); g = seed(it['name'])
    if 'plain' not in o and not QUIET: L = len(Q); w = g.standard_normal((2, 7)); u = np.arange(L) * 3; Q[:, :2] += sum(np.c_[np.sin(u / c + w[0, i]), np.cos(u / c * 1.13 + w[1, i])] * a for i, (c, a) in enumerate(((31, .7), (17, .6), (9, .45), (5.3, .3))))
    if B[0].start >= B[0].stop or B[1].start >= B[1].stop: return
    X, Y = coords(F, B); M = fill(Q, X.shape, F.mm, (B[1].start * F.mm, B[0].start * F.mm))
    if not M.any(): return
    openend = [i for i, (_, f) in enumerate(raw) if f]; din = distance_transform_edt(M) * F.mm; dout = distance_transform_edt(~M) * F.mm
    if openend:                                    # where the outline is open there is no shoulder: distance to the closed parts only
        E = []; V = np.array(P); n = len(V)
        idxs = [int(np.argmin(np.hypot(*(Q[:, :2] - v[:2]).T))) for v in V]; keep = np.ones(len(Q), bool)
        for i in openend:
            a, b = idxs[i], idxs[(i + 1) % n]; keep[(np.arange(a, b + 1) if b >= a else np.r_[np.arange(a, len(Q)), np.arange(0, b + 1)])] = False
        im = np.ones(M.shape, bool); K = Q[keep]; jx = np.clip(((K[:, 0] - B[1].start * F.mm) / F.mm).astype(int), 0, M.shape[1] - 1); jy = np.clip(((K[:, 1] - B[0].start * F.mm) / F.mm).astype(int), 0, M.shape[0] - 1); im[jy, jx] = False
        din = distance_transform_edt(im) * F.mm if len(K) else np.full(M.shape, 1e3)
    ribs = [q for s in it['sub'] if s['kind'] == 'rib' for p in s['parts'] for q, _ in p]; T = plate(ribs, X, Y) if ribs else np.full(X.shape, o.get('top', 60.0)); e = o.get('edge', 10.0)
    if any(len(q) > 2 for q, _ in raw):            # a height of its own at each corner of the outline: found and lost edges
        lab = np.zeros(M.shape, int); jx = ((Q[:, 0] - B[1].start * F.mm) / F.mm).astype(int); jy = ((Q[:, 1] - B[0].start * F.mm) / F.mm).astype(int); ok = (jx >= 0) & (jy >= 0) & (jx < M.shape[1]) & (jy < M.shape[0]); lab[jy[ok], jx[ok]] = np.flatnonzero(ok) + 1; ii = distance_transform_edt(lab == 0, return_indices=True, return_distances=False); e = gaussian_filter(Q[np.maximum(lab[ii[0], ii[1]] - 1, 0), 2], 9 / F.mm)
    lay = o.get('lay', .3 if r > 24 and 'crisp' not in o else 0); r = min(r, max(float(din[M].max()) * .96, 4)) if lay > .3 else r; dd = gaussian_filter(np.minimum(din, r * 1.2), min(r * .16, 7) / F.mm + lay * r * .16 / F.mm)      # a body has no ridge along its middle
    s = np.clip(np.where(M, dd, 0) / r, 0, 1); vary = np.clip(.5 + .75 * noise(X.shape, 85, g, F.mm), 0, 1); round_ = np.clip(1 - (1 - s) ** 2, 0, 1) ** ((.5 + .45 * vary) if r > 24 else .62); round_ = round_ * (1 - lay) + lay * (.5 - .5 * np.cos(np.pi * s)); e = e * (1 + .28 * noise(X.shape, 70, g, F.mm)) if 'plain' not in o else e; e = np.minimum(e, T); h = e + (T - e) * round_
    for q in it['sub']:
        if q['kind'] != 'rib': h = h + strokes(q, X, Y, it['name']) * np.clip(din / 5 + .15, 0, 1)
    H = F.H[B]; c = o.get('cut', 0.0); k = o.get('k', 11.0); k = k * (1 + 2.6 * np.clip(noise(X.shape, 75, g, F.mm) + .15, 0, 1)) if r > 24 and 'crisp' not in o else k      # in places a body melts into what lies behind it
    if c: H = H - np.where(~M, c * np.clip(.9 + .8 * noise(X.shape, 45, g, F.mm), 0, 2) * np.exp(-(dout / 7.0) ** 2), 0) * np.clip((e + 12 - H) / 12 + .4, 0, 1)
    if 'over' in o: N = np.where(M, h, H)
    else: x = np.clip(.5 + .5 * (h - H) / k, 0, 1); N = np.where(M, H + (h - H) * x + k * x * (1 - x), H)
    F.id[B] = np.where(M & (h > H - 1), idx, F.id[B]); F.H[B] = N

def limb(it):                                      # limb | x,y,breadth,height ... : a finger, an arm, a roll of cloth
    Q = way([q for q, _ in it['parts'][0]], 5); t = np.gradient(Q[:, :2], axis=0); t /= np.hypot(*t.T)[:, None] + 1e-9; n = np.c_[-t[:, 1], t[:, 0]]; w = Q[:, 2:3] / 2; cap = lambda i, g: [Q[i, :2] + g * t[i] * w[i] * np.cos(a) + n[i] * w[i] * np.sin(a) * g for a in np.radians((-60, -25, 25, 60))]
    L = [*(Q[:, :2] + n * w)[::3], *cap(-1, 1)[::-1], *(Q[:, :2] - n * w)[::-3], *cap(0, -1)[::-1]]; o = {'r': float(Q[:, 2].mean() / 2), **it['opt']}; e = o.get('edge')
    return {**it, 'kind': 'form', 'parts': [[([*map(float, p)], False) for p in L]], 'opt': o if e is not None else {**o, 'edge': float(Q[:, 3].min() * .45)}, 'sub': [dict(kind='rib', name='', all=False, parts=[[([float(q[0]), float(q[1]), float(q[3])], False) for q in Q[::max(1, len(Q) // 6)]]], opt={}, sub=[], line=it['line'])] + it['sub']}
def rock(X, Y, cell, g):                           # broken rock: flat faces that meet in edges, -1..1
    if QUIET: return np.zeros(X.shape)
    from scipy.spatial import cKDTree
    lo, hi = (X.min() - cell, Y.min() - cell), (X.max() + cell, Y.max() + cell); n = int((hi[0] - lo[0]) * (hi[1] - lo[1]) / cell ** 2) + 4; S = np.c_[g.uniform(lo[0], hi[0], n), g.uniform(lo[1], hi[1], n)]; d, i = cKDTree(S).query(np.c_[X.ravel(), Y.ravel()], k=3); b, k = g.uniform(-.6, .6, n), g.normal(0, .75, (n, 2)) / cell
    v = b[i] + (k[i] * (np.stack([X.ravel(), Y.ravel()], 1)[:, None] - S[i])).sum(2); return np.max(v[:, :2], 1).reshape(X.shape).clip(-1.3, 1.3)
def touches(it, size, pad=95):
    P = np.array([q[:2] for p in it['parts'] for q, _ in p]); return len(P) and (P.max(0) > -pad).all() and P[:, 0].min() < size[0] + pad and P[:, 1].min() < size[1] + pad
def ragged(F, it, B, X, Y, rag): Q = way([q[:2] for q, _ in it['parts'][0]], 3, True); M = fill(Q, X.shape, F.mm, (B[1].start * F.mm, B[0].start * F.mm)); s = np.where(M, distance_transform_edt(M), -distance_transform_edt(~M)) * F.mm; g = seed(it['name'], it['line']); return s + rag * (noise(X.shape, 30, g, F.mm) + .22 * noise(X.shape, 9, g, F.mm))
def bake(D, mm=1.0, log=False):
    F = Field(*D['size'], mm); weather = []; paints = []; wornat = []; skins = []
    for n, it in enumerate(D['items'], 1):
        k, o = it['kind'], it['opt']
        if QUIET and (it['all'] or k in ('rough', 'worn', 'paint', 'skin', 'run', 'spots', 'scratches') or not touches(it, D['size'])): continue
        if k == 'limb': it = limb(it); k = 'form'; o = it['opt']
        if k == 'form': form(F, it, n); continue
        if k in ('rough', 'worn'): (weather if k == 'rough' else wornat).append(it); continue
        if k in ('paint', 'run', 'spots', 'scratches'): paints.append(it); continue
        if k == 'skin': skins.append(it); continue
        if k in STROKES or k == 'crack':
            for p in it['parts']:
                Q = way([q for q, _ in p]); w = o.get('w', 3); B = F.box(Q, 6 * w + 60 * (k == 'step')); X, Y = coords(F, B)
                if not X.size: continue
                if k == 'crack': g = seed('c', it['line']); R = near(Q, X + 4 * noise(X.shape, 18, g, mm) + 1.5 * noise(X.shape, 6, g, mm), Y + 4 * noise(X.shape, 18, g, mm) + 1.5 * noise(X.shape, 6, g, mm), 5 * w); ww = w * (1 + .45 * noise(X.shape, 14, g, mm)); F.H[B] -= np.where(R[0] < 5 * w, o.get('d', 10) * R[3] * np.clip(np.minimum(R[2], 1 - R[2]) * 8 + .2, 0, 1) * np.clip(1.25 - R[0] / np.maximum(ww, 1), 0, 1), 0)
                else: F.H[B] += strokes({**it, 'parts': [p]}, X, Y, 'all')
            continue
        if k in ('chip', 'hole'):
            Q = np.array([q[:2] for q, _ in it['parts'][0]]); B = F.box(Q, 40); X, Y = coords(F, B)
            if not X.size: continue
            s = ragged(F, it, B, X, Y, o.get('rag', 8)); g = seed('chip', it['line']); d = o.get('d', 12)
            if k == 'chip' and 'boulder' in o: c = o.get('cell', 120); F.H[B] -= np.clip(s / o.get('soft', 7), 0, 1) * d * np.clip(1.5 + .6 * rock(X, Y, c, g) + .5 * noise(X.shape, c * .7, g, mm) - .95 * np.abs(noise(X.shape, c * .5, g, mm)) - .42 * np.abs(noise(X.shape, c * .2, g, mm)) + .14 * noise(X.shape, 15, g, mm), .05, 2.6); F.rough[B] += np.clip(s / 8, 0, 1) * o.get('a', .8)      # broken off in blocks
            elif k == 'chip': F.H[B] -= np.clip(s / o.get('soft', 7), 0, 1) * d * (1 + (.5 * rock(X, Y, 130, g) + 1.3 * noise(X.shape, 70, g, mm) + .35 * rock(X, Y, 40, g) + 1.2 * np.clip(noise(X.shape, 26, g, mm) - .7, 0, 1) + .25 * noise(X.shape, 11, g, mm) if 'lumps' in o else .35 * noise(X.shape, 22, g, mm) + .2 * noise(X.shape, 7, g, mm))); F.rough[B] += np.clip(s / 8, 0, 1) * o.get('a', .8)
            else: t = np.clip(s / o.get('soft', 16), 0, 1); t = t * t * (3 - 2 * t); F.H[B] = F.H[B] * (1 - t) + t * (-d + .2 * d * rock(X, Y, 55, g) + .1 * d * rock(X, Y, 18, g))
    if QUIET: return F
    A = np.ones(F.shape); X, Y = coords(F, (slice(0, F.shape[0]), slice(0, F.shape[1])))
    base = 1.0
    for it in weather:
        if it['all']: base = it['opt'].get('a', 1.0); A *= base; continue
        s = np.clip(ragged(F, it, (slice(0, F.shape[0]), slice(0, F.shape[1])), X, Y, 14) / 40 + .5, 0, 1); A = A * (1 - s) + s * it['opt'].get('a', 1.0)
    if wornat:                                     # rubbed and rained away: edges and lines melt, more here, less there
        W = np.zeros(F.shape)
        for it in wornat:
            v = it['opt'].get('a', .5)
            if it['all']: W = np.maximum(W, v); continue
            sm = np.clip(ragged(F, it, (slice(0, F.shape[0]), slice(0, F.shape[1])), X, Y, 20) / 90 + .5, 0, 1); W = W * (1 - sm) + v * sm
        W = np.clip(W * (1 + .9 * noise(F.shape, 120, seed('worn'), mm) + .4 * noise(F.shape, 45, seed('worn2'), mm)), 0, 1); a, b = gaussian_filter(F.H, 5 / mm), gaussian_filter(F.H, 12 / mm); F.H = np.where(W < .5, F.H + (a - F.H) * W * 2, a + (b - a) * (W * 2 - 1))
        up = np.clip(gaussian_filter(F.H, 11 / mm) - F.H, 0, None) + .6 * np.clip(gaussian_filter(F.H, 24 / mm) - F.H, 0, None); F.H = F.H + up * np.clip(.12 + 1.0 * W, 0, .5) * (F.H > -30)      # the groove at a body's foot fills: it grows out of the rock
    full = (slice(0, F.shape[0]), slice(0, F.shape[1])); G = 1.3 - .34 * np.clip((gaussian_filter(F.H, 6 / mm) - 14) / 70, 0, 1); G = np.clip(G * (1 + .35 * noise(F.shape, 130, seed('skin'), mm) + .2 * noise(F.shape, 40, seed('skin2'), mm)), .25, 1.7)
    for it in skins: t = np.clip(ragged(F, it, full, X, Y, 14) / it['opt'].get('soft', 40) + .5, 0, 1); G = G * (1 - t) + t * it['opt'].get('a', 1.0)
    F.grain = np.clip(G * (.5 + .5 * np.clip(F.rough, 0, 2)), .2, 1.8); A = A * F.rough * (.35 + .65 * F.grain); g = seed('stone'); low = gaussian_filter(F.H, 2.2 / mm)      # wind and water: edges softened a little, then a skin of grain, pits and small flakes
    wear = np.clip(A * .6, 0, 1); F.H = F.H * (1 - wear) + low * wear
    gr = lambda c, a=(1, 1): noise(F.shape, c, g, mm, a)
    big = gr(90) * 1.4 + gr(38) * .7; worn = lambda v: np.where(v > 0, v * .55, v * 1.15)      # tops worn flat, hollows deeper
    mid = worn(gr(21, (1.3, .8)) * .8 + gr(11, (.8, 1.3)) * .75 + gr(6.2) * .9) * .56; fine = gr(3.6) * .36 + (gr(2.1) * .3 if mm < 1.6 else 0)
    pits = -np.clip(gr(9, (1.4, .8)) + .8 * gr(60) - 2.6, 0, 1) * 3.0; patch = np.clip(.9 + .3 * gr(150) + .25 * gr(50), .4, 1.6)
    F.skin = (mid + fine + pits) * A * patch; F.H = F.H + big * np.minimum(A, 1.2) + F.skin
    for it in paints:
        if it['kind'] == 'scratches': it['M'] = scratches(F, it, X, Y); F.H = F.H - it['opt'].get('d', 3) * it['M'][0]
    # colour: linear mixing in sRGB is good enough for stains
    hexc = lambda s: np.array([int(s[i:i + 2], 16) for i in (1, 3, 5)]) / 255
    C = np.ones((*F.shape, 3)) * hexc('#a08a6a'); sp = (.55 * gr(max(2.6, 1.3 * mm)) + .55 * gr(5.5), .6 * gr(12) + .5 * gr(40), gr(120))
    hh = F.H - gaussian_filter(F.H, 34 / mm); rise = np.clip(hh / 14 + .35, 0, 1.3); sink = np.clip(.3 - hh / 10, 0, 1.3); gy = np.gradient(gaussian_filter(F.H, 3 / mm), mm, axis=0); up = np.clip(gy * 1.6 + .35, 0, 1.3)
    for it in paints:
        fol = lambda o: (rise if 'high' in o else 1) * (sink if 'low' in o else 1) * (up if 'up' in o else 1)
        o = it['opt']; c = hexc(o.get('col', '#a08a6a')); a = o.get('a', .6)
        if it['kind'] == 'run':                      # streaks: broad where the water left the edge, thinner and fainter below
            P = way([q[:2] for q, _ in it['parts'][0]], 4); l = o.get('l', 300); xs = P[np.argsort(P[:, 0])]; top = np.interp(X[0], xs[:, 0], xs[:, 1], left=1e6, right=1e6); d = (Y - top[None]) / l; gs = seed('run', it['line']); w = o.get('w', 16)
            st = noise(F.shape, w, gs, mm, (1, 14)) + .6 * noise(F.shape, w * .4, gs, mm, (1, 30)) + .5 * noise(F.shape, w * 4, gs, mm, (1, 6)); xe = np.clip(np.minimum(X - xs[0, 0], xs[-1, 0] - X) / 30, 0, 1); m = np.clip(.45 + .75 * st - 1.1 * np.clip(d, 0, 9), 0, 1) * np.clip(d * l / 8, 0, 1) * xe * a * (1 + .2 * sp[0]) * fol(o); m = np.clip(m, 0, 1); C = C * (1 - m[..., None]) + c * m[..., None]; continue
        if it['kind'] == 'scratches':
            dark, pale, area = it['M']; C = C * (1 - .45 * area[..., None]) + hexc('#908c78') * .45 * area[..., None]; C = C * (1 - .45 * pale[..., None]) + hexc('#d6d2c0') * .45 * pale[..., None]; m = a * dark; C = C * (1 - m[..., None]) + c * m[..., None]; continue
        if it['kind'] == 'spots':
            t = np.ones(F.shape) if it['all'] else np.clip(ragged(F, it, full, X, Y, 22) / o.get('soft', 60) + .5, 0, 1); gs = seed('spots', it['line']); r = o.get('r', 9); f = noise(F.shape, r, gs, mm) + .55 * noise(F.shape, r * .42, gs, mm) + .6 * noise(F.shape, r * 6, gs, mm); m = np.clip((f - (1.55 - 2.2 * o.get('n', .3) * t)) * 3.2, 0, 1) * (t > .02) * a * np.clip(fol(o), 0, 1); C = C * (1 - m[..., None]) + c * m[..., None]; continue
        if it['all']: m = np.full(F.shape, a) * np.clip(.5 + o.get('speck', .3) * sp[0] + .5 * sp[1] * o.get('cloud', .5) + .5 * sp[2] * o.get('cloud', .5), 0, 1) * fol(o); m = np.clip(m, 0, 1); C = C * (1 - m[..., None]) + c * m[..., None]; continue
        B = F.box(np.array([q[:2] for q, _ in it['parts'][0]]), o.get('soft', 50) + 60)
        if B[0].start >= B[0].stop or B[1].start >= B[1].stop: continue
        s = ragged(F, it, B, X[B], Y[B], o.get('rag', 14)); m = np.clip(s / o.get('soft', 50) + .5, 0, 1); m = m * m * (3 - 2 * m); q = o.get('speck', .3); f = fol(o); m = a * m * np.clip(1 + q * .3 * sp[0][B] + q * .85 * sp[1][B] + q * .3 * sp[2][B], .5, 1.6 / max(a, .4)) * (f[B] if np.ndim(f) else f); m = np.clip(m, 0, 1); C[B] = C[B] * (1 - m[..., None]) + c * m[..., None]
        if MASKS is not None: MASKS.append((it, B, m))
    fl = np.clip(gr(4.2) + .5 * gr(45) - 2.35, 0, .5) * 1.3; C = C * (1 - fl[..., None]) + hexc('#e6e1d0') * fl[..., None]      # flecks of bare white stone
    C = C * (1 - .88 * np.clip((-F.H - 45) / 75, 0, 1))[..., None]      # no light finds its way into the deep holes
    hi = F.H - gaussian_filter(F.H, 7 / mm); tone = 1 + .035 * np.clip(hi, -4, 4) + .05 * gr(20) * .6 + .05 * gr(3) * .7; grey = C.mean(-1, keepdims=True); dev = C - grey; mid = dev.mean((0, 1)); C = grey + mid + (dev - mid) * VIVID; F.col = np.clip(C * tone[..., None], 0, 1); return F

def scratches(F, it, X, Y):                        # rows of short strokes, some long and flat, some upright, some dots; with a pale burr on the side away from the light
    full = (slice(0, F.shape[0]), slice(0, F.shape[1])); o = it['opt']; mm = F.mm; rnd = np.random.default_rng(seed('scratches', it['line'])); p = o.get('rows', 34); k = 2; im = Image.new('L', (F.shape[1] * k, F.shape[0] * k)); D = ImageDraw.Draw(im); Q = np.array([q[:2] for q, _ in it['parts'][0]]); x0, y0 = Q.min(0); x1, y1 = Q.max(0)
    for row in np.arange(y0 - 40, y1 + 60, p):
        x = x0 + rnd.uniform(0, 12)
        while x < x1:
            t = rnd.random(); l = rnd.uniform(16, 48) if t < .5 else rnd.uniform(5, 14); h = rnd.uniform(-9, 9) if t < .5 else rnd.uniform(12, 26) * (1 if rnd.random() < .4 else -1); y = row - (x - x0) * .12 + rnd.uniform(-7, 7); bow = rnd.uniform(-11, 11); w = rnd.uniform(3, 7.5) if t < .9 else rnd.uniform(6, 10); n = 10
            pts = [((x + l * i / n + (bow * .6 * np.sin(np.pi * i / n) if t >= .5 else 0)) / mm * k, (y + h * i / n + (bow * np.sin(np.pi * i / n) if t < .5 else 0)) / mm * k) for i in range(n + 1)]
            for i in range(n): D.line([pts[i], pts[i + 1]], fill=255, width=max(1, int(w * (1.1 - .7 * i / n) / mm * k)))
            x += (l if t < .5 else 7) * rnd.uniform(.45, 1.0) + 3
    g = seed('scr', it['line']); M = np.asarray(im.resize((F.shape[1], F.shape[0]), Image.BOX)).astype(float) / 255; area = np.clip(ragged(F, it, full, X, Y, o.get('rag', 7)) / 10 + .5, 0, 1); M = np.clip(gaussian_filter(M, .6 / mm) * (1.05 + .5 * noise(F.shape, 9, g, mm) + .35 * noise(F.shape, 40, g, mm)), 0, 1) * area; s = max(1, int(round(3 / mm))); burr = np.clip(np.roll(np.roll(M, s, 0), s // 2, 1) - M, 0, 1); return M, burr, area

# ---- fit: heights, depths and places are moved until our light and shade agree with that of the photos (the lines stay ours: few numbers are changed, none is copied)
def shades(H, mm): H = gaussian_filter(H, 2.5 / mm); n = normals(H, mm); return np.stack([n[..., 0], n[..., 1], n[..., 2], (H - gaussian_filter(H, 9 / mm)) / 8, (H - gaussian_filter(H, 28 / mm)) / 25], -1)
def moved(D, x, y, w, h):
    f = lambda it: {**it, 'parts': [[([q[0] - x, q[1] - y, *q[2:]], e) for q, e in p] for p in it['parts']], 'sub': [f(s) for s in it['sub']]}
    return dict(size=(w, h), items=[f(it) for it in D['items'] if it['all'] or touches({**it, 'parts': [[([q[0] - x, q[1] - y], e) for q, e in p] for p in it['parts']]}, (w, h))])
def fit(D, photos, mm=3.0, sweeps=2, log=print):
    global QUIET
    QUIET = True; W, HH = D['size']; T = []; high = lambda a: a - gaussian_filter(a, 45 / mm); std = lambda a: a / np.sqrt(gaussian_filter(a * a, 90 / mm) + 1e-4)
    for p in photos:
        im = np.asarray(Image.open(p).convert('RGB').crop((0, 0, W, HH)).resize((int(W / mm), int(HH / mm)), Image.BOX)).astype(float); ok = gaussian_filter((im.max(2) > 8).astype(float), 3) > .99; T.append((std(high(gaussian_filter(np.log(im.mean(2) + 12), 2.5 / mm))), ok))
    def lights():
        S = shades(bake(D, mm).H, mm); S = np.stack([high(S[..., i]) for i in range(5)], -1); out = []
        for t, ok in T: w = np.linalg.lstsq(S[ok], t[ok], rcond=None)[0]; out.append(w); log('  light and shade agree %.3f' % np.corrcoef(S[ok] @ w, t[ok])[0, 1])
        return out
    L = lights()
    def score(x, y, w, h):
        S = shades(bake(moved(D, x, y, w, h), mm).H, mm); tot = n = 0; y0, x0 = int(round(y / mm)), int(round(x / mm))
        for (t, ok), wl in zip(T, L):
            a = (S @ wl)[8:-8, 8:-8]; b = t[y0 + 8:y0 + S.shape[0] - 8, x0 + 8:x0 + S.shape[1] - 8]; o = ok[y0 + 8:y0 + S.shape[0] - 8, x0 + 8:x0 + S.shape[1] - 8]
            if o.mean() < .8: continue
            a = a - a[o].mean(); b = b - b[o].mean(); g = min(.5 / (a[o].std() + .1), 1.0); tot += ((a * g - b * .6)[o] ** 2).mean(); n += 1
        return tot / max(n, 1)
    for sw in range(sweeps):
        a0 = a1 = 0
        for it in D['items']:
            if it['kind'] != 'form': continue
            for s in [it] + [q for q in it['sub'] if q['kind'] != 'rib']:
                P = np.array([q[:2] for p in s['parts'] for q, _ in p]); lo, hi = np.maximum(P.min(0) - 55, 0), np.minimum(P.max(0) + 55, (W, HH)); lo = np.floor(lo / mm) * mm
                if (hi - lo < 60).any() or (P.max(0) - P.min(0)).max() < 110: continue      # small things: the eye is surer than a stain
                box = (lo[0], lo[1], hi[0] - lo[0], hi[1] - lo[1]); o = s['opt']; best = first = score(*box)
                def shift(dx, dy):
                    for q in [s] + s['sub']:
                        for p in q['parts']:
                            for v, _ in p: v[0] += dx; v[1] += dy
                tries = [('d', f) for f in (1.25, .85)] if s is not it else [('edge', f) for f in (1.25, .8)] + [('r', f) for f in (1.25, .8)] + [('z', f) for f in (1.1, .9)]
                start = {k: float(o.get(k, {'d': 4, 'w': 7, 'edge': 10, 'r': 30}.get(k, 1))) for k, _ in tries}; gone = np.zeros(2)
                for _ in range(2):
                    for step in ((4, 0), (-4, 0), (0, 4), (0, -4)) if s['kind'] != 'comb' and sw == 0 else ():
                        if np.abs(gone + step).max() > 8: continue
                        shift(*step); e = score(*box)
                        if e < best * .992: best = e; gone += step
                        else: shift(-step[0], -step[1])
                    for k, f in tries:
                        if k == 'z':
                            old = [(v, v[2]) for q in s['sub'] if q['kind'] == 'rib' for p in q['parts'] for v, _ in p]; ot = o.get('top'); zz = s.setdefault('zz', 1.0)
                            if not .75 < zz * f < 1.35: continue
                            for v, h in old: v[2] = h * f
                            if ot: o['top'] = ot * f
                            e = score(*box)
                            if e < best * .992: best = e; s['zz'] *= f
                            else:
                                for v, h in old: v[2] = h
                                if ot: o['top'] = ot
                            continue
                        old = float(o.get(k, start[k])); new = old * f
                        if not start[k] * (.84 if k == 'd' else .5) < new < start[k] * 2: continue
                        o[k] = new; e = score(*box)
                        if e < best * .992: best = e
                        else: o[k] = old
                a0 += first; a1 += best
        log(f'sweep {sw + 1}: difference {a0:.2f} -> {a1:.2f}'); L = lights()
    QUIET = False; return D
def write(D, src, out):                            # the same file with the new numbers: comments, names and order stay
    L = open(src, encoding='utf-8').read().split('\n'); num = lambda v: f'{v:.1f}'.rstrip('0').rstrip('.')
    for it in D['items']:
        for s in [it] + it['sub']:
            if it['kind'] == 'paint': L[s['line'] - 1] = re.sub(r'col=\S+', 'col=' + s['opt'].get('col', '#a08a6a'), L[s['line'] - 1]); continue
            if s['all'] or it['kind'] != 'form' or not s['parts']: continue
            ln = L[s['line'] - 1]; ind = ln[:len(ln) - len(ln.lstrip())]; head = ln.split('|')[0].strip(); pts = ' / '.join(' '.join(','.join(num(v) for v in q) + ('~' if e else '') for q, e in p) for p in s['parts']); ops = ' '.join(k if v is True else f'{k}={num(v) if isinstance(v, float) else v}' for k, v in s['opt'].items()); L[s['line'] - 1] = f'{ind}{head} | {pts}' + (f' | {ops}' if ops else '')
    open(out, 'w', encoding='utf-8').write('\n'.join(L))

# ---- colours: every paint line gets the mean colour its own area has on the photo, the light taken out. Few numbers (one colour a line), measured as one would with a colour chart.
def bodies(D):                                     # two paint lines for each body: its lit crest and its hollows
    out = []
    for it in D['items']:
        if it['kind'] == 'limb': it = limb(it)
        if it['kind'] != 'form': continue
        P = np.array([q[:2] for q, _ in it['parts'][0]]); w = P.max(0) - P.min(0)
        if min(w) < 45: continue
        pts = ' '.join(f'{x:.0f},{y:.0f}' for x, y in P); soft = int(np.clip(min(w) * .3, 14, 50)); out += [f'paint | {pts} | col=#a08a6a a=0.6 soft={soft} speck=.4 rag=8', f'paint | {pts} | col=#a08a6a a=0.55 soft={soft} speck=.5 rag=8 high']
    return out
def colours(D, photo, render, mm=4.0, keep=.07):
    global MASKS
    MASKS = []; F = bake(D, mm); W, H = D['size']; sh = F.shape; rd = lambda p, box=None: np.asarray((lambda im: im.crop(box) if box else im)(Image.open(p).convert('RGB')).resize((sh[1], sh[0]), Image.BOX)).astype(float) / 255; lin = lambda v: v ** 2.2; bl = lambda v: gaussian_filter(v, (12 / mm, 12 / mm, 0))
    pw, ph = Image.open(photo).size; box = (0, 0, W, H) if pw >= W and ph >= H else None      # 1 pixel a millimetre, what lies beyond the panel cut off; a smaller photo of the whole panel is scaled up
    if not box and abs(pw / ph / (W / H) - 1) > .02: sys.exit(f'colours: the photo is {pw} x {ph}, the panel {W} x {H} mm: lay it flat to the panel first (tools of the README), or its colours come out black')
    now = np.load(render + '.npz')['col'] if render.endswith('.none') else F.col; light = bl(lin(rd(render))) / np.maximum(bl(lin(now)), .004); light = light.mean(2, keepdims=True) * (light.mean((0, 1)) / light.mean()); T = np.clip(bl(lin(rd(photo, box))) / np.maximum(light, .03), 0, 1) ** (1 / 2.2)
    n = len(MASKS); left = np.ones(sh); A = [None] * n
    for k in range(n - 1, -1, -1): it, B, m = MASKS[k]; v = np.zeros(sh); v[B] = m * left[B]; left[B] *= 1 - m; A[k] = v[::3, ::3].ravel()
    A = np.array(A).T; base = left[::3, ::3].ravel(); hexc = lambda s: np.array([int(s[i:i + 2], 16) for i in (1, 3, 5)]) / 255; was = np.array([hexc(it['opt'].get('col', '#a08a6a')) for it, _, _ in MASKS]); mean = (A.T @ T[::3, ::3].reshape(-1, 3) + 1e-3 * hexc('#a08a6a')) / (A.sum(0)[:, None] + 1e-3); out = np.zeros((n, 3)); G = A.T @ A; lam = keep * np.trace(G) / n + 1e-6; y = T[::3, ::3].reshape(-1, 3) - base[:, None] * hexc('#a08a6a')
    for j in range(3): out[:, j] = np.linalg.solve(G + lam * np.eye(n), A.T @ y[:, j] + lam * mean[:, j])
    before, after = np.abs(A @ was - y).mean(), np.abs(A @ out.clip(0, 1) - y).mean(); print(f'{n} colours: mean difference from the photo {before:.3f} -> {after:.3f}')
    grey = out.mean(1, keepdims=True); dev = out - grey; out = grey + dev * np.minimum(1, .105 / np.maximum(np.abs(dev).max(1, keepdims=True), 1e-6))      # no colour stone does not have
    for (it, _, _), c in zip(MASKS, out.clip(.05, .97)): it['opt']['col'] = '#%02x%02x%02x' % tuple(int(round(v * 255)) for v in c)
    MASKS = None; return D
# ---- a quick picture
def openness(H, mm, dirs=16, far=260, tilt=0.0):       # tilt: how much more light comes from above than from below (0 even, .7 a wall under open sky)
    out = np.zeros(H.shape); bent = np.zeros((*H.shape, 2)); steps = [s for s in (2, 4, 7, 11, 17, 26, 40, 62, 95, 145, 210, 300) if s <= far and s >= mm]
    for i in range(dirs):
        a = 2 * np.pi * i / dirs; hz = np.zeros(H.shape)
        for s in steps: dx, dy = int(round(np.cos(a) * s / mm)), int(round(np.sin(a) * s / mm)); hz = np.maximum(hz, (shift(H, dx, dy) - H) / s)
        v = 1 - hz / np.sqrt(1 + hz * hz); out += v * (1 - tilt * np.sin(a)); bent += v[..., None] * np.array([np.cos(a), np.sin(a)])
    return out / dirs, bent / dirs * 2
def shift(H, dx, dy): y = np.clip(np.arange(H.shape[0]) + dy, 0, H.shape[0] - 1); x = np.clip(np.arange(H.shape[1]) + dx, 0, H.shape[1] - 1); return H[y][:, x]
def normals(H, mm): gy, gx = np.gradient(H, mm); n = np.dstack([-gx, -gy, np.ones(H.shape)]); return n / np.linalg.norm(n, axis=2, keepdims=True)
def shadow(H, mm, L):                              # 1 where the sun comes: L = (x right, y down, z out)
    a = np.array(L[:2]); q = np.hypot(*a); s = np.ones(H.shape); a = a / (q + 1e-9); tan = L[2] / (q + 1e-9); t = 3.0
    while t < 900 and t * tan < H.max() - H.min(): z = shift(H, int(round(a[0] * t / mm)), int(round(a[1] * t / mm))) - H - t * tan; s = np.minimum(s, np.clip(.5 - z / (2 + t * .02), 0, 1)); t *= 1.045; t += .4
    return s
def sun(az, el): a, e = np.radians(az), np.radians(el); return np.array([np.sin(a) * np.cos(e), -np.sin(e), np.cos(a) * np.cos(e)])       # az: from straight before the panel to the right, el: above
def look(H, col, mm, light=(-50, 45), amb=.55, key=1.0):
    n = normals(H, mm); ao, _ = openness(H, mm); L = sun(*light); d = np.clip(n @ L, 0, None) * shadow(H, mm, L); sh = amb * ao ** 1.1 * (.8 + .2 * -n[..., 1]) + key * d; im = col ** 2.2 * sh[..., None]; return np.clip(im, 0, 1) ** (1 / 2.2)

# ---- measure: do our lines lie where the photos' edges are?
def our_lines(D, mm):                              # what is seen of our outlines and strokes, as a mask
    F = bake(D, mm); M = np.zeros(F.shape, bool); near_id = lambda j, i, n: (F.id[max(j - 3, 0):j + 4, max(i - 3, 0):i + 4] == n).any()
    for n, it in enumerate([limb(q) if q['kind'] == 'limb' else q for q in D['items']], 1):
        for s in [it] + it['sub']:
            if s['kind'] in ('rib', 'paint', 'rough', 'worn', 'knob', 'curl') or s['all']: continue
            for Q in (comb(s, it['name']) if s['kind'] == 'comb' else [way([q[:2] for q, _ in p], mm, s['kind'] in ('form', 'chip', 'hole'), 'crisp' in s['opt']) for p in s['parts']]):
                for x, y in way(np.asarray(Q)[:, :2], mm):
                    i, j = int(x / mm), int(y / mm)
                    if 0 <= i < M.shape[1] and 0 <= j < M.shape[0] and (it['kind'] != 'form' or near_id(j, i, n)): M[j, i] = True
    return M
def photo_edges(paths, size, mm, votes=2):         # edges of light and dark that at least two photos of different light share
    import cv2
    E = []
    for p in paths:
        im = np.asarray(Image.open(p).convert('L').crop((0, 0, *size)).resize((int(size[0] / mm), int(size[1] / mm)), Image.BOX)); g = np.log(im.astype(np.float32) + 14); g = cv2.GaussianBlur(g, (0, 0), 7 / mm); g -= cv2.GaussianBlur(g, (0, 0), 60 / mm); gx, gy = cv2.Sobel(g, cv2.CV_32F, 1, 0), cv2.Sobel(g, cv2.CV_32F, 0, 1); q = np.hypot(gx, gy); hi = np.quantile(q, .93); u = 300 / hi; E.append(cv2.Canny((np.clip(gx * u, -9e3, 9e3)).astype(np.int16), (np.clip(gy * u, -9e3, 9e3)).astype(np.int16), 170, 300, L2gradient=True) > 0)      # only the strong ones
    near_ = [distance_transform_edt(~e) * mm < 9 for e in E]; return np.any([e & (sum(near_) >= votes) for e in E], 0)
def check(D, paths, out=None, mm=2.0):
    A, B = our_lines(D, mm), photo_edges(paths, D['size'], mm); h = D['size'][1]; dA, dB = distance_transform_edt(~A) * mm, distance_transform_edt(~B) * mm; far = np.roll(A, (int(170 / mm), int(230 / mm)), (0, 1))
    for t in (.01, .005, .0025): print(f'within {100 * t:g} % of the height ({t * h:.0f} mm): of our lines near an edge of the photos {(dB[A] <= t * h).mean():.3f} (the same lines laid 23 cm aside: {(dB[far] <= t * h).mean():.3f}); of the photos\' edges near a line of ours {(dA[B] <= t * h).mean():.3f}')
    if out: im = np.full((*A.shape, 3), 255, np.uint8); im[dB < 1.6 * mm] = (190, 200, 210); im[A] = (200, 30, 30); Image.fromarray(im).save(out)

if __name__ == '__main__':
    a = sys.argv[1:]; opt = lambda n, d: a[a.index(n) + 1] if n in a else d
    if a[0] == 'bake': F = bake(read(a[1]), float(opt('--mm', 1))); np.savez_compressed(a[2], H=F.H.astype(np.float32), col=(F.col * 255).astype(np.uint8), mm=F.mm, id=F.id, skin=F.skin.astype(np.float32), grain=(np.clip(F.grain / 1.8, 0, 1) * 255).astype(np.uint8)); print(a[2], F.H.shape, 'heights', F.H.min().round(1), F.H.max().round(1))
    elif a[0] == 'fit': i = a.index('--photos'); D = read(a[1]); write(fit(D, a[i + 1:], float(opt('--mm', 3)), int(opt('--sweeps', 2))), a[1], a[2])
    elif a[0] == 'bodies': t = open(a[1], encoding='utf-8').read(); i = t.index('paint | all') if 'paint | all' in t else len(t); open(a[2], 'w', encoding='utf-8').write(t[:i] + '\n'.join(bodies(read(a[1]))) + '\n' + t[i:])
    elif a[0] == 'colours': D = read(a[1]); write(colours(D, opt('--photo', ''), opt('--render', '')), a[1], a[2])
    elif a[0] == 'check': i = a.index('--photos'); check(read(a[1]), a[i + 1:], a[2])
    elif a[0] == 'look': Z = np.load(a[1]); Image.fromarray((look(Z['H'].astype(float), Z['col'] / 255 if '--clay' not in a else np.full((*Z['H'].shape, 3), .62), float(Z['mm']), tuple(map(float, opt('--light', '-50,45').split(','))), float(opt('--amb', .55)), float(opt('--key', 1))) * 255).astype(np.uint8)).save(a[2])
    elif a[0] == 'lines':
        im = Image.open(a[2]).convert('RGB'); D = ImageDraw.Draw(im); C = dict(form=(255, 60, 60), fold=(80, 220, 255), line=(80, 220, 255), cord=(255, 230, 60), step=(120, 255, 120), crack=(255, 120, 255), chip=(255, 160, 40), hole=(255, 160, 40))
        for it in read(a[1])['items']:
            for s in [it] + it['sub']:
                if s['kind'] in C:
                    for p in s['parts']: Q = way([q[:2] for q, _ in p], 3, s['kind'] in ('form', 'chip', 'hole'), 'crisp' in s['opt']); D.line([tuple(v) for v in Q], fill=C[s['kind']], width=3 if s['kind'] == 'form' else 2)
                elif s['kind'] == 'comb': [D.line([tuple(v[:2]) for v in q], fill=(80, 220, 255), width=1) for q in comb(s, it['name'])]
                elif s['kind'] == 'limb': Q = way([q[:2] for q, _ in s['parts'][0]]); D.line([tuple(v) for v in Q], fill=C['form'], width=3)
                elif s['kind'] in ('curl', 'knob'): [D.ellipse([q[0] - q[2], q[1] - q[2], q[0] + q[2], q[1] + q[2]], outline=(255, 230, 60)) for p in s['parts'] for q, _ in p]
        im.save(a[3])
