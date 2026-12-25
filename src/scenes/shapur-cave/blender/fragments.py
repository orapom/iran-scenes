# What lies round the statue: its two first feet on their rock (the left shoe whole, the right one a ruin) and six broken
# pieces of limbs and dress with deep pleats (after statue-with-man, st-hk1, st-hk3, st-hadi6, st-pan44).
#   blender -b -P fragments.py -- <outdir> [--fast]
# Each is made at x = 4 i, standing on y = 0; ../models/pack.py takes them apart again.
import bpy, sys, os, math, time, numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from sdfkit import Vol, Skin, fbm, vnoise, facets, sstep
from figure import N3, rough, cut
import whole, paint, look, bake
NAMES = ['foot_left', 'foot_right', 'limb_pleated', 'cloth_round', 'cloth_pointed', 'block', 'sleeve', 'cloth_small']
def saw(q, a=.3): q = q - np.floor(q); return np.where(q < a, sstep(0, a, q), 1 - sstep(a, 1, q)) - .5
def limb(v, L, ry, rz, pl, depth, lean, seed, y0, taper=.0, yaw=0.0, round_=.15):
    """a length of a clothed limb lying down: an oval bar along its axis with pleats running round it"""
    def fn(x, y, z):
        X, Z = x * math.cos(yaw) + z * math.sin(yaw), z * math.cos(yaw) - x * math.sin(yaw); t = X / L; an = np.arctan2(y - y0, Z); w = fbm(N3(x, y, z) * 1.7, 2, seed).reshape(x.shape)
        k = (1 - taper * t) * (1 - round_ * np.clip(np.abs(t) * 2, 0, 1) ** 3) * (1 + .10 * w); r = np.sqrt((y - y0) ** 2 + Z ** 2); R = k / np.sqrt((np.sin(an) / ry) ** 2 + (np.cos(an) / rz) ** 2); s = saw(X * pl + lean * np.sin(an + seed) + 1.3 * w + .18 * np.sin(an * 3 + seed)); s2 = saw(X * pl * 2.1 + lean * 1.6 * np.cos(an) + 2 * w + .3)
        R = R + depth * s * (.65 + .5 * w) + depth * .35 * s2 * sstep(-.2, .4, w); return np.maximum((r - R) * .75, np.abs(X) - L / 2 + rough(x, y, z, .07, 4, seed, np.abs(X) - L / 2))
    m = max(L / 2, rz) * 1.25; v.field(fn, (-m, -.02, -m), (m, y0 + ry * 1.4, m), .02)
def lump(v, r, y0, seed, amp, p=2.6, f=2.6):
    """a broken block"""
    def fn(x, y, z):
        d = ((np.abs(x) / r[0]) ** p + (np.abs(y - y0) / r[1]) ** p + (np.abs(z) / r[2]) ** p) ** (1 / p); return (d - 1) * min(r) * .8 + 1.2 * rough(x, y, z, amp, f, seed, (d - 1) * min(r) * .8)
    m = [a * 1.35 for a in r]; v.field(fn, (-m[0], -.02, -m[2]), (m[0], y0 + m[1], m[2]), .01)
def rock(v, w, d, h, seed): v.field(lambda x, y, z: np.maximum((np.sqrt((x / w) ** 2 + (z / d) ** 2) - 1) * min(w, d) * .8 + .7 * rough(x, y, z, .06, 4, seed), y - h - .5 * rough(x, y, z, .03, 5, seed + 1)), (-w * 1.3, -.02, -d * 1.3), (w * 1.3, h + .08, d * 1.3), .02)
def swept(v, L, ry, rz, y0, n, depth, lean, seed, mask, taper=0.):
    """a limb lying along x: an oval bar, its folds only where mask(angle, t) says (0 = towards +z, pi/2 = up), crested, with hollows between them"""
    def fn(x, y, z):
        t = x / L + .5; an = np.arctan2(y - y0, z); w = fbm(N3(x, y, z) * 1.5, 2, seed).reshape(x.shape); w2 = fbm(N3(x, y, z) * 4, 2, seed + 3).reshape(x.shape); r = np.sqrt((y - y0) ** 2 + z ** 2); k = (1 - taper * t) * (1 + .09 * w)
        ph = t * n + lean * np.sin(an - .6) + .60 * w + .30 * w2; q = np.abs(np.sin(math.pi * ph)); fold = 1 - q ** .75        # sharp crests, round hollows
        R = k / np.sqrt((np.sin(an) / ry) ** 2 + (np.cos(an) / rz) ** 2) + mask(an, t) * depth * (fold * (.75 + .6 * w2) - .45); return np.maximum((r - R) * .7, np.abs(x) - L / 2 + rough(x, y, z, .04, 4, seed, np.abs(x) - L / 2))
    m = max(L / 2, rz, ry) * 1.3; v.field(fn, (-m, -.02, -m), (m, y0 + ry * 1.5, m), .01)
def hewnblock(v, c, planes, seed, amp=.035):
    """an angular block: what lies behind all of its planes (nx, ny, nz, distance from c)"""
    def fn(x, y, z):
        d = np.max([((x - c[0]) * a + (y - c[1]) * b + (z - c[2]) * e) / math.sqrt(a * a + b * b + e * e) - q for a, b, e, q in planes], 0); return d + rough(x, y, z, amp, 2.6, seed, d) + .008 * fbm(N3(x, y, z) * 9, 2, seed + 7).reshape(x.shape)
    v.field(fn, (-1.08, -.02, -.95), (1.08, 1.24, .95), .01)
def tent(v, top, base, seed, n, amp):
    """cloth drawn up to a point: folds running down from it"""
    def fn(x, y, z):
        t = np.clip(y / top[1], 0, 1.2); X, Z = x - top[0] * t, z - top[2] * t; an = np.arctan2(X, Z); w = fbm(N3(x, y, z) * 2.2, 2, seed).reshape(x.shape); k = np.maximum(1 - t, 0) ** .62 * .93 + .07
        R = k / np.sqrt((np.sin(an) / base[0]) ** 2 + (np.cos(an) / base[1]) ** 2) + amp * (np.abs(np.cos(an * n / 2 + 1.4 * w + .5 * t)) ** 1.6 - .5) * np.sin(math.pi * np.clip(t * .9 + .05, 0, 1)); return np.maximum((np.sqrt(X * X + Z * Z) - R) * .6, y - top[1])
    v.field(fn, (-.75, -.02, -.75), (.75, top[1] + .05, .75), .03)
def make(i, cell):
    n = NAMES[i]; m = 1.0 if n != 'block' else 1.1; v = Vol((-m, -.03, -m), (m, 1.25, m), cell, .08); up = lambda an: np.sin(an)
    if n == 'foot_left':        # the shoe grown from the rock, whole; the trouser's end broken off over the instep, a pleated ribbon at its outer side (excavator's plate XXXII, st-hk1)
        whole.shoe(v, (0, -.02, 0), 0); v.tube([(-.02, .12, -.34, .17, .14), (0, .25, -.27, .18, .18), (0, .33, -.20, .16, .13)], .04); cut(v, (0, .37, -.22), (0, 1, -.30), .4, .05, 6, 5)
        for k in range(6): v.tube([(.13 + .012 * k, .21 - .03 * k, -.24 + .035 * k, .024), (.17 + .022 * k, .09 - .004 * k, -.10 + .040 * k, .026), (.24 + .030 * k, .035, -.02 + .034 * k, .026), (.36 + .020 * k, .025, -.08 + .030 * k, .024)], .014)
    elif n == 'foot_right':     # a ruin: the toe gone, lumps of cloth round the ankle
        whole.shoe(v, (0, -.02, 0), 0); cut(v, (.02, .15, .36), (.15, .45, .85), .75, .08, 4.5, 15)
        v.ell((-.06, .06, -.05), (.36, .16, .34), .05)
        for k in range(6):      # the trouser's folds, broken off low, running down over the foot to the ground (st-hk1)
            u = k / 5; v.tube([(-.20 + .34 * u, .24 + .05 * math.sin(k * 2.3), -.22 + .05 * u, .040, .055), (-.27 + .36 * u, .20 + .03 * math.sin(k * 1.7), -.03, .034, .060), (-.36 + .40 * u, .10, .14 + .05 * math.sin(k * 3.1), .036, .055), (-.42 + .42 * u, .02, .26 + .06 * math.sin(k * 2.1), .040, .050)], .025)
        cut(v, (.0, .30, -.10), (-.1, 1, .15), .5, .10, 5, 17); cut(v, (-.30, .16, .0), (-.7, .7, .3), .35, .07, 5, 18)
    elif n == 'limb_pleated':   # 1.5 m of a leg: great slanting folds over the top and the far side, lower ones on the near side, the underside smooth, the front end broken off aslant (st-hk1, st-hk3)
        swept(v, 1.62, .40, .43, .40, 6.6, .125, .40, 2, lambda an, t: (.55 + .45 * sstep(.80, .15, np.cos(an - .35))) * sstep(-.75, -.2, np.sin(an) + .25) * sstep(-.02, .10, t), -.02); cut(v, (-.62, .42, .05), (-1, .50, .25), .95, .055, 3.2, 27); cut(v, (.76, .5, 0), (1, .35, .1), .7, .06, 4, 28)
    elif n == 'cloth_round':    # a barrel of cloth, broken open at the top (st-hk4)
        swept(v, .74, .36, .36, .33, 4.2, .035, .9, 5, lambda an, t: sstep(.2, .7, np.cos(an) * .6 + .5), .22); cut(v, (.05, .62, .0), (.15, 1, .1), .5, .06, 5, 21); cut(v, (.33, .4, .1), (1, .4, .2), .4, .05, 5, 22)
    elif n == 'cloth_pointed': tent(v, (.04, .66, -.04), (.50, .36), 8, 9, .050); cut(v, (.02, .68, 0), (.2, 1, .1), .2, .03, 8, 19)
    elif n == 'block': hewnblock(v, (0, .52, 0), ((.22, .06, 1, .46), (-.85, .10, .62, .52), (1, .25, .30, .74), (-.45, 1, .10, .46), (.55, 1, .05, .52), (.10, -.80, .62, .40), (.85, -.70, .10, .60), (0, .25, -1, .50), (-1, .2, -.2, .80), (-.5, -1, -.2, .50)), 4)
    elif n == 'sleeve':         # a smooth egg-shaped piece, its cloth gathering in fine folds towards the ragged thin end (st-hk3)
        swept(v, 1.02, .28, .29, .28, 7.5, .050, 1.3, 11, lambda an, t: sstep(.42, .85, t) * sstep(-.5, .1, np.sin(an) + .4), .52); cut(v, (.46, .30, 0), (1, .5, .2), .3, .05, 6, 24); cut(v, (-.40, .40, .05), (-.8, .75, .25), .6, .06, 4, 25)
    else:                       # a small wedge like a shell: four or five strong folds fanning from its top (st-hk3)
        def fan(x, y, z):
            an = np.arctan2(x - .04, np.maximum(.72 - y, .02)); d = (np.sqrt((x / .34) ** 2 + ((y - .27) / .33) ** 2 + (z / .20) ** 2) - 1) * .22; return d - .085 * (np.abs(np.cos(an * 4.4 + .5)) ** 1.3 - .5) * sstep(-.1, .12, np.abs(z)) * sstep(.62, .45, y)
        v.field(fan, (-.55, -.02, -.5), (.55, .75, .5), .01); cut(v, (.05, .06, .2), (.2, -.5, .85), .3, .03, 6, 29)
    v.clip(lambda x, y, z: y, (-m, -.03, -m), (m, .05, m)); return Skin(*v.polys())
def colour(s, i):
    c = paint.paint(s, 'today', 'piece'); y = s.P[:, 1]; n = fbm(s.P * 5, 3, 95 + i); c = paint.mix(c, paint.lin(146, 140, 132), .8 * sstep(.16, .0, y + .06 * n) + .25 * sstep(.4, .9, s.N[:, 1]))
    c = paint.mix(c, paint.lin(186, 181, 173), np.full(len(y), .45))
    if NAMES[i] in ('block', 'limb_pleated'): c = paint.mix(c, paint.DARK, .5 * sstep(.15, .5, fbm(s.P * 2.6, 3, 97)))
    return c
if __name__ == '__main__':
    argv = sys.argv[sys.argv.index('--') + 1:]; OUT = argv[0]; FAST = '--fast' in argv; os.makedirs(OUT, exist_ok=True); T0 = time.time(); log = lambda *a: print(f'[fragments {time.time() - T0:6.1f}s]', *a, flush=True)
    bpy.ops.wm.read_factory_settings(use_empty=True); O = []
    for i in range(len(NAMES)):
        s = make(i, .016 if FAST else .0075); s.relax(.45, 5 if i == 5 else 3); P = s.P; s.D += .006 * fbm(P * 9, 3, 30 + i) + .004 * fbm(P * 28, 3, 31 + i) - .006 * sstep(.5, .8, vnoise(P * 15, 32)) + (.012 * facets(P * 12, 33 + i) if i in (1, 5) else 0); s.apply()
        c = colour(s, i); s.P = s.P + [4.0 * i, 0, 0]; O.append(look.mesh(NAMES[i], s.P, s.Q, c)); log(NAMES[i], len(s.P), (s.P.max(0) - s.P.min(0)).round(2))
    if '--look' in argv:
        look.setup(look.clay(True)); 
        for k in range(2): look.shoot(dict(W=2000, H=560, o=[8 * k + 6 * (1 - k) + 2 * k + (2 if k else 0) + (4 if k else 0), 2.6, 9.0], yaw=0, pitch=-.24, roll=0, f=1100), (0, 0, 2000, 560), os.path.join(OUT, 'frag%d.png' % k), 560)
    else:
        for i, o in enumerate(O): pass
        bake.ship('fragments', [(o, .013, t, 1.0) for o, t in zip(O, (2600, 2200, 3200, 1500, 1200, 1800, 2000, 1300))], 4200, OUT, 1024 if FAST else 2048, log, .4)
