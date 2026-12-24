#!/usr/bin/env python3
"""Bakes relief IV (relief_4.py, relief_4_today.py) and packs it for the scene.   build_4.py <work-dir> [today] [complete] [limestone] [--mm 4] [--look] [--photo flat.png] [--pack]
`complete` is the relief as it was cut under Bahram II (after 274): for the part viewer only, as in the scene's year 270 the rock is still bare."""
import sys, subprocess
from pathlib import Path
import numpy as np
from PIL import Image
a = sys.argv[1:]; W = Path(a[0]); eras = [e for e in a[1:3] if e in ('today', 'complete')] or ['today', 'complete']; opt = lambda n, d: type(d)(a[a.index(n) + 1]) if n in a else d
import stone as K; K.MM = MM = opt('--mm', 4.0)
import relief as R, relief_4 as M, relief_4_today as N
from sheet import Sheet
HERE = Path(__file__).resolve().parent
def whole():
    S = Sheet(M.W, M.H, .74); N.rockwork(S); M.horse(S, True); M.leg(S, True); M.king(S, True); M.officer(S, True); M.envoys(S, True); S.end(); S.raw('worn', 'all', 'a=0.04'); S.raw('rough', 'all', 'a=0.7')
    S.raw('paint', 'all', 'col=#d8c9ac a=0.75 cloud=0.35'); S.raw('paint', 'all', 'col=#8d7a5e a=0.34 low'); S.raw('paint', 'all', 'col=#efe5cf a=0.3 high'); [S.raw('paint', q, 'col=#ab9878 a=0.6 soft=50 speck=.7') for q in N.RAW[:6]]; return S
if 'limestone' in a:                                    # the cliff's own stone for gorge/relief-4-rock.js: 4.8 x 4.8 m, laid again and again
    w, o = 4800, 600; src = W / 'limestone.relief'; src.write_text(f'''panel {w + o} {w + o}
form all-rock | -90,-90 {w + o + 90},-90 {w + o + 90},{w + o + 90} -90,{w + o + 90} | top=120 edge=120 plain
rough | all | a=0.7
paint | all | col=#c4b59c a=0.9 cloud=0.9
spots | all | col=#d8ccb6 a=0.55 n=0.34 r=120
spots | all | col=#8e8272 a=0.5 n=0.30 r=85
spots | all | col=#b7936a a=0.35 n=0.22 r=150
spots | all | col=#5c5650 a=0.55 n=0.20 r=14
spots | all | col=#6a635b a=0.45 n=0.16 r=34
spots | all | col=#ece5d6 a=0.45 n=0.14 r=20
paint | all | col=#5f5140 a=0.4 low
paint | all | col=#e6dbc6 a=0.2 high
'''); F = K.ease(K.bake(src, True, face=True)); n = int(o / MM); F.H, F.col, F.skin, F.grain = (K.meet(v, n) for v in (F.H - 120, F.col, F.skin, F.grain)); F.id = np.zeros(F.H.shape, np.int16); K.save(F, W / 'limestone.npz'); Image.fromarray((R.look(F.H.astype(float), F.col, MM, (30, 50)) * 255).astype(np.uint8)).save(W / 'limestone.jpg')
    subprocess.run([sys.executable, K.LIB / 'pack.py', W / 'limestone.npz', HERE / 'limestone.js', '--mm', '6', '--q', '44'], check=True); raise SystemExit
for e in eras:
    src = W / f'relief-4-{e}.relief'; today = e == 'today'; (N.today() if today else whole()).save(src)
    K.RAW, K.HIDE, K.HOLES = N.RAW[:None if today else 6], N.HIDE if today else (), N.HOLES if today else (); K.BANDS = N.BANDS if today else ()
    if today:
        t = src.read_text(); fig, col = t.split('# BODIES'); col, spots = col.split('# SPOTS'); src.write_text(fig + '\n'.join(R.bodies(R.read(src))) + col)
        if '--photo' in a:                              # one colour a line, measured as with a colour chart
            F0 = K.bake(src, True); L = R.look(F0.H.astype(float), F0.col, MM, (0, 70), 1.0, .12); Image.fromarray((L * 255).astype(np.uint8)).save(W / 'render.png'); keep = R.bake; R.bake = lambda D, mm=1.0, log=False: keep(D, mm)
            D = R.colours(R.read(src), opt('--photo', ''), str(W / 'render.png'), 8.0, keep=.2); R.bake = keep
            import re; hand = [np.array([int(c[i:i + 2], 16) for i in (0, 2, 4)], float) for c in re.findall(r'^paint .*?col=#(\w{6})', col, re.M)]; C = [it for it in D['items'] if it['kind'] == 'paint'][-len(hand):]      # half as measured, half as read by eye: the measure alone dulls the stripes
            for it, h in zip(C, hand): q = np.array([int(it['opt']['col'][i:i + 2], 16) for i in (1, 3, 5)], float); it['opt']['col'] = '#%02x%02x%02x' % tuple(int(x) for x in (.5 * q + .5 * h).clip(20, 245))
            R.write(D, src, src)
        src.write_text(src.read_text() + '\n' + spots)
    F = K.ease(K.bake(src, True)); K.save(F, W / f'{e}.npz'); print(e, F.H.shape, F.H.min().round(), F.H.max().round(), flush=True)
    if '--look' in a:
        for k, c in (('clay', np.full((*F.shape, 3), .62)), ('col', F.col)): Image.fromarray((R.look(F.H.astype(float), c, MM, (30, 50)) * 255).astype(np.uint8)).resize((2112, 1200)).save(W / f'{e}-{k}.jpg', quality=88)
    if '--pack' in a:
        for d, mm, q in (('near', '4', '50'), ('far', '14', '60')) if today else (('near', '6', '46'), ('far', '14', '56')): subprocess.run([sys.executable, K.LIB / 'pack.py', W / f'{e}.npz', HERE / f'relief-4-{e}-{d}.js', '--mm', mm, '--q', q], check=True)
