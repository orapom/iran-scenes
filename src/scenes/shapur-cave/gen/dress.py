# What the photos show on the rock and the survey is too coarse for: beds, blocks, scallops, the smoothed panels, streaks and stains.
# g: points relative to the statue (x east, y up from its feet, z south). All by rule and noise; nothing is taken from a picture.
import numpy as np
from noise import _h, fbm, ridge, vnoise, worley, smooth
# smoothed panels on the west wall: z from, z to, y from, y to, depth (m), measured in mouth-2016-a (camera solved)
PANELS = [(12.2, 16.6, 1.9, 5.05, .55), (6.95, 11.9, 1.2, 5.45, .24), (1.2, 6.85, 1.0, 4.75, .34), (-6.5, -1.2, .6, 3.3, .3)]
def _box(g, p, e): return smooth(p[0] - e, p[0] + e, g[..., 2]) * (1 - smooth(p[1] - e, p[1] + e, g[..., 2])) * smooth(p[2] - e, p[2] + e, g[..., 1]) * (1 - smooth(p[3] - .06, p[3] + .06, g[..., 1])) * (g[..., 0] < -8)
FRAMES = [(5.2, 6.9, 2.2, 4.75), (-4.15, -2.45, .9, 3.2), (-5.95, -4.05, 1.35, 3.05)]      # where panels.js sets its panels: quite flat
def panels_mask(g): return np.maximum(np.clip(sum(_box(g, p, .3) for p in PANELS), 0, 1) * .9, np.clip(sum(_box(g, p, .12) for p in FRAMES), 0, 1))
def panel_depth(g): return -sum(_box(g, p, .12) * p[4] for p in PANELS)
def alcove(g):      # the arched hollow high on the west wall, a sharp brow over it
    e = np.hypot((g[..., 2] - 2.3) / 2.7, np.maximum(0, g[..., 1] - 5.2) / 2.2); return .95 * (1 - smooth(.86, 1., e)) * smooth(3.2, 5.4, g[..., 1]) * (g[..., 0] < -7)
def bed(g): return g[..., 1] * .93 + g[..., 0] * .24 - g[..., 2] * .20    # height across the beds, dipping as in mouth-looking-in
def facets(q, s):      # broken faces: every cell a flat face of its own tilt, hard edges between them
    i = np.floor(q).astype(np.int64); d1 = np.full(q.shape[:-1], 9.); r = np.zeros(q.shape[:-1])
    for a in (-1, 0, 1):
        for b in (-1, 0, 1):
            for c in (-1, 0, 1):
                k = i + np.array([a, b, c]); h = [_h(k[..., 0], k[..., 1], k[..., 2], s + m) for m in range(7)]; v = q - k - np.stack(h[:3], -1); d = np.linalg.norm(v, axis=-1); t = (h[3] - .5) * .9 + (v * (np.stack(h[4:], -1) - .5)).sum(-1) * 1.7
                r = np.where(d < d1, t, r); d1 = np.minimum(d, d1)
    return r
def relief(g, n, k=1):
    q = g + .45 * np.stack([fbm(g / 1.6, 3, 11), fbm(g / 1.6, 3, 12), fbm(g / 1.6, 3, 13)], -1); b = bed(q); up = np.abs(n[..., 1])
    t = b / (1.15 * k) + .7 * fbm(q / 4.5, 2, 21); f = t - np.floor(t); step = (f ** .7 - smooth(.8, 1, f)) * (.25 + .75 * smooth(-.3, .35, fbm(q / 3.4, 2, 22)))      # ledges with a lip, shadow under it
    big = facets(np.stack([q[..., 0] / 2.4, b / 1.1, q[..., 2] / 2.4], -1) / k, 31); mid = facets(np.stack([q[..., 0] / 1.15, b / .8, q[..., 2] / 1.15], -1) / k, 41)
    hol = ridge(q / 2.2, 2, 51); pock = smooth(.35, .8, fbm(q / 1.7, 2, 71))      # (nothing finer than some 0.6 m: the points stand 0.15 m apart, the rest is the texture's)
    return k * (.24 * (step - .4) * (1 - .4 * up) + .14 * big + .08 * mid + .06 * hol - .22 * pock)
def _mix(a, b, t): return a + (np.asarray(b) - a) * t[..., None]
def colour(g, n, sm):
    c = np.ones(g.shape) * [.53, .455, .375]                                                  # brown-ochre limestone of the vault
    c = _mix(c, [.62, .50, .37], .75 * smooth(-.1, .5, fbm(g / 3.6, 3, 101))); c = _mix(c, [.36, .335, .31], .75 * smooth(-.05, .5, fbm(g / 2.8, 3, 102)))
    c = _mix(c, [.64, .60, .53], smooth(.0, .55, fbm(g / 5., 3, 103)) * .8)
    # runs of water: along the fall line; on the east side the folds run down to the right, in the middle they fan from the vault's crest
    x, y, z = g[..., 0], g[..., 1], g[..., 2]; a = np.arctan2(y - 1, x) * 6
    fan = np.stack([a * 2.1 + .5 * fbm(g / 1.6, 2, 5), z * .9, 0 * x], -1); fall = np.stack([z * 1.2 + x * .3, y * .16, x * .3], -1)
    e = smooth(1, 5, x); st = fbm(np.where(e[..., None] > .5, np.stack([(y * .75 + x * .55 - z * .35) * 1.25, (x - y) * .14, z * .1], -1), fall), 2, 111)
    zone = smooth(-.45, .25, fbm(g / 4.5, 3, 112)) * np.clip(.35 + .9 * smooth(3, -5, z) + .5 * smooth(1, 6, x), 0, 1)
    stain = np.clip(st * 1.9, -1, 1) * zone
    lime = smooth(1.9, .4, np.hypot(x - .2, (y - 7.6) * 1.0)) * smooth(6, 1, np.abs(z)); c = _mix(c, [.66, .63, .57], lime * .9)      # the pale fan over the statue
    # the foot of the walls: worn, grey, with black and white drips under a ragged edge about 3 m up on the west
    lvl = np.where(x < 0, 3.1, 1.9) + .5 * fbm(np.stack([z / 1.3, z * 0 + 3, x * 0], -1), 3, 121); foot = 1 - smooth(-.25, .25, y - lvl)
    c = _mix(c, [.52, .515, .495], foot * .85); dr = fbm(np.stack([z * 1.3, y * .14, x * 1.1], -1), 2, 131)
    stain = stain * (1 - foot) - foot * np.clip(dr * 2.1, -1, 1); c = _mix(c, [.33, .36, .41], foot * .35 * smooth(0, .5, fbm(g / 1.4, 3, 132)))
    c = _mix(c, c * [1.12, 1.08, 1.0] + .05, sm * .7)
    c = _mix(c, [.40, .26, .17], .4 * smooth(.35, .7, fbm(g / 1.8, 3, 141)))                                                        # rust
    c = c * (1 - .25 * smooth(-10, -24, z))[..., None]                                                                              # soot and damp further in
    for z0, y1, w in ((9.35, 5.5, .28), (-2.0, 3.4, .30), (12.0, 8.4, .2)): stain = stain - (1.05 + .6 * vnoise(g / .9, 12)) * smooth(w * 1.8, w * .3, np.abs(z - z0 + .12 * vnoise(np.stack([y, 0 * y, 0 * y], -1) / 1.3, 9))) * smooth(y1 + .2, y1 - .3, y) * (x < -8)      # the black runs of mouth-2016-a and st-hk8
    stain = np.clip(stain, -1, 1); edge = smooth(20, 28, z); c = _mix(c, [.50, .43, .345], edge * .8); stain = stain * (1 - edge) * (1 - .3 * sm)
    return np.clip(c, .03, .95), stain
def cave_colour(g, n, fl):
    c = np.ones(g.shape) * [.30, .235, .185]; c = _mix(c, [.46, .40, .345], smooth(-.1, .5, fbm(g / 3.5, 4, 201))); c = _mix(c, [.62, .58, .52], .8 * smooth(.25, .6, fl) * smooth(-.2, .4, fbm(g / 4, 3, 202)))
    c = _mix(c, [.47, .26, .12], .7 * smooth(.1, .55, fbm(g / 2.4, 4, 203))); c = _mix(c, [.14, .12, .11], .7 * smooth(.1, .6, fbm(g / 5, 4, 204)))
    return np.clip(c * 1.0, .03, .95)
