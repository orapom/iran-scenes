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
def make(i, cell):
    n = NAMES[i]; m = 1.0 if n != 'block' else 1.1; v = Vol((-m, -.03, -m), (m, 1.25, m), cell, .08)
    if n == 'foot_left':
        rock(v, .34, .74, .05, 3); whole.shoe(v, (0, .03, -.10), 0)
        # the trouser's end over the instep, broken off above
        v.tube([(-.02, .16, -.44, .16, .15), (0, .27, -.36, .17, .17), (0, .34, -.28, .15, .12)], .04); v.tube([(.14, .10, -.42, .07, .12), (.17, .13, -.15, .045, .06), (.17, .08, .10, .03, .04)], .03)
        cut(v, (0, .36, -.34), (0, 1, -.35), .4, .05, 6, 5)
    elif n == 'foot_right':
        rock(v, .46, .62, .07, 13); whole.shoe(v, (0, .0, -.02), -.25)
        for k in range(5): a = -.9 + .42 * k; v.tube([(.05 * k - .10, .30 - .03 * k, -.30, .05), (.05 + .20 * math.sin(a), .22, -.12 + .05 * k, .055), (.34 * math.sin(a), .10, .10 + .06 * k, .05)], .03)
        cut(v, (.05, .20, .30), (.2, .85, .5), .62, .07, 5, 15); cut(v, (.0, .30, -.25), (-.1, 1, -.1), .5, .07, 5, 17)
    elif n == 'limb_pleated': limb(v, 1.50, .38, .43, 4.3, .115, .75, 2, .39, .30, 0, .35)
    elif n == 'cloth_round': limb(v, .62, .27, .27, 6.5, .06, .9, 5, .27, .35)
    elif n == 'cloth_pointed': limb(v, .60, .26, .24, 5.0, .05, 1.2, 8, .25, .1); cut(v, (.10, .40, .05), (.75, .60, .2), .45, .05, 5, 19); cut(v, (-.10, .42, .05), (-.8, .55, .1), .45, .05, 5, 20)
    elif n == 'block':
        lump(v, (.80, .52, .55), .52, 4, .10); cut(v, (.10, .55, .42), (.25, .15, .95), .8, .05, 2.2, 23); cut(v, (.55, .75, .1), (.7, .7, .2), .6, .07, 3, 24)
    elif n == 'sleeve': limb(v, .98, .27, .30, 4.6, .055, 1.5, 11, .28, .30)
    else: limb(v, .52, .25, .26, 7.0, .06, 1.1, 14, .25, .2)
    v.clip(lambda x, y, z: y, (-m, -.03, -m), (m, .05, m)); return Skin(*v.polys())
def colour(s, i):
    c = paint.paint(s, 'today', 'piece'); y = s.P[:, 1]; n = fbm(s.P * 5, 3, 95 + i); c = paint.mix(c, paint.lin(150, 134, 116), .8 * sstep(.16, .0, y + .06 * n) + .25 * sstep(.4, .9, s.N[:, 1]))
    if NAMES[i] in ('block', 'limb_pleated'): c = paint.mix(c, paint.DARK, .5 * sstep(.15, .5, fbm(s.P * 2.6, 3, 97)))
    return c
if __name__ == '__main__':
    argv = sys.argv[sys.argv.index('--') + 1:]; OUT = argv[0]; FAST = '--fast' in argv; os.makedirs(OUT, exist_ok=True); T0 = time.time(); log = lambda *a: print(f'[fragments {time.time() - T0:6.1f}s]', *a, flush=True)
    bpy.ops.wm.read_factory_settings(use_empty=True); O = []
    for i in range(len(NAMES)):
        s = make(i, .016 if FAST else .0075); s.relax(.45, 12 if i == 5 else 4); P = s.P; s.D += .006 * fbm(P * 9, 3, 30 + i) + .004 * fbm(P * 28, 3, 31 + i) - .006 * sstep(.5, .8, vnoise(P * 15, 32)) + (.012 * facets(P * 12, 33 + i) if i in (1, 5) else 0); s.apply()
        c = colour(s, i); s.P = s.P + [4.0 * i, 0, 0]; O.append(look.mesh(NAMES[i], s.P, s.Q, c)); log(NAMES[i], len(s.P), (s.P.max(0) - s.P.min(0)).round(2))
    if '--look' in argv:
        look.setup(look.clay(True)); 
        for k in range(2): look.shoot(dict(W=2000, H=560, o=[8 * k + 6 * (1 - k) + 2 * k + (2 if k else 0) + (4 if k else 0), 2.6, 9.0], yaw=0, pitch=-.24, roll=0, f=1100), (0, 0, 2000, 560), os.path.join(OUT, 'frag%d.png' % k), 560)
    else:
        for i, o in enumerate(O): pass
        bake.ship('fragments', [(o, .013, t, 1.0) for o, t in zip(O, (2600, 2200, 3200, 1500, 1200, 1800, 2000, 1300))], 4200, OUT, 1024 if FAST else 2048, log, .4)
