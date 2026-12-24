#!/usr/bin/env python3
"""Bakes relief VI (relief_6.py, relief_6_today.py) and packs it for the scene.   build_6.py <work-dir> [today] [complete] [--mm 4] [--look] [--photo flat.png] [--pack]
`complete` is the relief as it was left when the work stopped, some hundred years after the scene's year 270: for the part viewer only, as in 270 the rock is still bare."""
import sys, subprocess
from pathlib import Path
import numpy as np
from PIL import Image
a = sys.argv[1:]; W = Path(a[0]); eras = [e for e in a[1:3] if e in ('today', 'complete')] or ['today', 'complete']; opt = lambda n, d: type(d)(a[a.index(n) + 1]) if n in a else d
import stone as K; K.MM = MM = opt('--mm', 4.0)
import relief as R, relief_6 as M, relief_6_today as N, mass
mass.use()                                              # bodies like a skin blown up inside its outline, low as they are here; folds that die away at their ends
HERE = Path(__file__).resolve().parent
spline = R.way
def way(P, step=3.0, closed=False, crisp=False):        # a curve through every point swells between them, and legs and hems come out like gingerbread: closed outlines keep to the straight way from point to point, their corners rounded off
    if not closed or crisp: return spline(P, step, closed, crisp)
    Q = np.asarray(P, float); Q = Q[np.r_[True, np.hypot(*np.diff(Q[:, :2], axis=0).T) > 1e-6]] if len(Q) > 1 else Q
    for k in (.22, .25, .25): N = np.roll(Q, -1, 0); Q = np.stack([Q + (N - Q) * k, N + (Q - N) * k], 1).reshape(-1, Q.shape[1])
    V = np.vstack([Q, Q[:1]]); at = np.r_[0, np.cumsum(np.hypot(*np.diff(V[:, :2], axis=0).T))]; u = np.arange(0, at[-1], step); return np.column_stack([np.interp(u, at, V[:, i]) for i in range(V.shape[1])])
R.way = way
def shade(F): c = F.col.copy(); mass.shade(F); F.col = c * .5 + F.col * .5; return F      # flat carving: its hollows are not half as dark as those of relief V
for e in eras:
    src = W / f'relief-6-{e}.relief'; today = e == 'today'; (N.today() if today else N.whole()).save(src)
    K.RAW, K.HIDE, K.HOLES, K.BANDS = (N.RAW, N.HIDE, N.HOLES, N.BANDS) if today else ([], (), (), ())
    if today:
        t = src.read_text(); fig, col = t.split('# BODIES'); col, spots = col.split('# SPOTS'); src.write_text(fig + '\n'.join(R.bodies(R.read(src))) + col)
        if '--photo' in a:                              # one colour a line, measured as with a colour chart
            F0 = K.bake(src, True); L = R.look(F0.H.astype(float), F0.col, MM, (0, 70), 1.0, .12); Image.fromarray((L * 255).astype(np.uint8)).save(W / 'render.png'); keep = R.bake; R.bake = lambda D, mm=1.0, log=False: keep(D, mm)
            D = R.colours(R.read(src), opt('--photo', ''), str(W / 'render.png'), 8.0, keep=.2); R.bake = keep; import re
            hand = [np.array([int(c[i:i + 2], 16) for i in (0, 2, 4)], float) for c in re.findall(r'^paint .*?col=#(\w{6})', col, re.M)]; C = [it for it in D['items'] if it['kind'] == 'paint'][-len(hand):]
            for it, h in zip(C, hand): q = np.array([int(it['opt']['col'][i:i + 2], 16) for i in (1, 3, 5)], float); it['opt']['col'] = '#%02x%02x%02x' % tuple(int(x) for x in (N.SHARE * q + (1 - N.SHARE) * h).clip(20, 245))
            R.write(D, src, src)
        src.write_text(src.read_text() + '\n' + spots)
    F = shade(K.ease(K.bake(src, today))); K.save(F, W / f'{e}.npz'); print(e, F.H.shape, F.H.min().round(), F.H.max().round(), flush=True)
    if '--look' in a:
        for k, c in (('clay', np.full((*F.shape, 3), .62)), ('col', F.col)): Image.fromarray((R.look(F.H.astype(float), c, MM, (-38, 40)) * 255).astype(np.uint8)).save(W / f'{e}-{k}-full.png')
    if '--pack' in a:
        for d, mm, q in (('near', '4.4', '50'), ('far', '14', '60')) if today else (('near', '6', '46'), ('far', '14', '56')): subprocess.run([sys.executable, K.LIB / 'pack.py', W / f'{e}.npz', HERE / f'relief-6-{e}-{d}.js', '--mm', mm, '--q', q], check=True)
