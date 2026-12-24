#!/usr/bin/env python3
"""Bakes relief V (relief_5.py, relief_5_today.py) and packs it for the scene.   build_5.py <work-dir> [today] [complete] [--mm 4] [--look] [--photo flat.png] [--pack]
`complete` is the relief as it was cut under Bahram I (273-276): for the part viewer only, as in the scene's year 270 the rock is still bare."""
import sys, subprocess
from pathlib import Path
import numpy as np
from PIL import Image
a = sys.argv[1:]; W = Path(a[0]); eras = [e for e in a[1:3] if e in ('today', 'complete')] or ['today', 'complete']; opt = lambda n, d: type(d)(a[a.index(n) + 1]) if n in a else d
import stone as K; K.MM = MM = opt('--mm', 4.0)
import relief as R, relief_5 as M, relief_5_today as N
from sheet import Sheet
import mass; mass.use()
HERE = Path(__file__).resolve().parent
def whole():
    S = Sheet(M.W, M.H, 1.0); N.rockwork(S, True)
    for f in (M.god_horse, M.ring, M.god, M.saddle_cloth, M.god_leg, M.king_horse, M.king, M.king_leg): f(S, True)
    S.end(); S.raw('worn', 'all', 'a=0.03'); S.raw('rough', 'all', 'a=0.5'); S.raw('paint', 'all', 'col=#d8c9ac a=0.75 cloud=0.35'); S.raw('paint', 'all', 'col=#8d7a5e a=0.34 low'); S.raw('paint', 'all', 'col=#efe5cf a=0.3 high'); [S.raw('paint', q, 'col=#ab9878 a=0.6 soft=50 speck=.7') for q in N.RAW[1:]]; return S
smooth = lambda a, b, v: (lambda t: t * t * (3 - 2 * t))(np.clip((v - a) / (b - a), 0, 1))
def brow(F):                                           # under a roof more than a metre deep the wall's upper part sees little sky
    h, w = F.shape; X, Y = np.meshgrid((np.arange(w) + .5) * MM, (np.arange(h) + .5) * MM); F.col = F.col * (.78 + .22 * smooth(820, 2200, Y))[..., None] * (.82 + .18 * smooth(380, 1100, X))[..., None]; return F
def foot(F, today):                                     # below the riders the wall comes forward: worn to a slope today, as cut a plain ledge; under its edge the front on which the dead man lies
    h, w = F.shape; X, Y = np.meshgrid((np.arange(w) + .5) * MM, (np.arange(h) + .5) * MM); wob = R.noise(F.shape, 700, np.random.default_rng(3), MM) * 26
    F.H = F.H + (300 * smooth(5030, 5450, Y + wob) ** 1.15 + 130 * smooth(5470, 5570, Y + wob * .3) if today else 430 * smooth(5330, 5480, Y)) + 60 * smooth(6040, 6160, Y + wob)
    q = K.cover(F.shape, K.poly(N.FRONT), np.random.default_rng(8), 10, 30); F.H = F.H * (1 - q) + np.minimum(F.H, 330) * q; return F      # what is rough there is done by gorge/relief-5-rock.js, whose sheet lies over it
for e in eras:
    src = W / f'relief-5-{e}.relief'; today = e == 'today'; (N.today() if today else whole()).save(src)
    K.RAW, K.HIDE, K.HOLES = N.RAW[:] if today else N.RAW[1:], N.HIDE if today else (), N.HOLES if today else (); K.BANDS = N.BANDS if today else ()
    if today:
        t = src.read_text(); fig, col = t.split('# BODIES'); col, spots = col.split('# SPOTS'); src.write_text(fig + '\n'.join(R.bodies(R.read(src))) + col)
        if '--photo' in a:                              # one colour a line, measured as with a colour chart
            F0 = K.bake(src, True); L = R.look(F0.H.astype(float), F0.col, MM, (0, 70), 1.0, .12); Image.fromarray((L * 255).astype(np.uint8)).save(W / 'render.png'); keep = R.bake; R.bake = lambda D, mm=1.0, log=False: keep(D, mm)
            D = R.colours(R.read(src), opt('--photo', ''), str(W / 'render.png'), 8.0, keep=.2); R.bake = keep
            import re; hand = [np.array([int(c[i:i + 2], 16) for i in (0, 2, 4)], float) for c in re.findall(r'^paint .*?col=#(\w{6})', col, re.M)]; C = [it for it in D['items'] if it['kind'] == 'paint'][-len(hand):]      # half as measured, half as read by eye: the measure alone dulls the stripes
            for it, h in zip(C, hand): q = np.array([int(it['opt']['col'][i:i + 2], 16) for i in (1, 3, 5)], float); it['opt']['col'] = '#%02x%02x%02x' % tuple(int(x) for x in (lambda v: np.array([v[0], v[1], min(v[2], .87 * v[1])]))((.5 * q + .5 * h).clip(20, 245)))
            R.write(D, src, src)
        src.write_text(src.read_text() + '\n' + spots)
    F = (brow if today else (lambda q: q))(mass.shade(K.ease(foot(K.bake(src, today), today)))); K.save(F, W / f'{e}.npz'); print(e, F.H.shape, F.H.min().round(), F.H.max().round(), flush=True)
    if '--look' in a:
        for k, c in (('clay', np.full((*F.shape, 3), .62)), ('col', F.col)): Image.fromarray((R.look(F.H.astype(float), c, MM, (-14, 58)) * 255).astype(np.uint8)).save(W / f'{e}-{k}-full.png')
    if '--pack' in a:
        for d, mm, q in (('near', '4.4', '50'), ('far', '14', '60')) if today else (('near', '6', '46'), ('far', '14', '56')): subprocess.run([sys.executable, K.LIB / 'pack.py', W / f'{e}.npz', HERE / f'relief-5-{e}-{d}.js', '--mm', mm, '--q', q], check=True)
