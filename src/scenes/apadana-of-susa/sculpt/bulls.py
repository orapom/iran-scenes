"""The double bull protome of the Apadana's capitals: one quarter (x > 0, z > 0), mirrored by the scene.
Proportions from the Louvre's rebuilt capital (3.74 m long) and the one on the site: refs c127, c044, c003, c042."""
import numpy as np
from sdf import *
from pack import make
def curls(u, v, s):
    """rows of snail curls, height 0..1"""
    r = np.floor(v / s); uu = u / s + 0.5 * (r % 2); fu, fv = uu - np.floor(uu) - .5, v / s - r - .5
    d = np.sqrt(fu * fu + fv * fv); a = np.arctan2(fv, fu); return np.clip(1.15 - d * 2.1, 0, 1) * (0.62 + 0.38 * np.cos(a + d * 17))
def rosette(u, v, r):
    d = np.sqrt(u * u + v * v) / r; a = np.arctan2(v, u); pet = np.clip(1 - np.abs(d - .62) / .4, 0, 1) * (0.45 + 0.55 * np.abs(np.cos(a * 6)) ** .6)
    return np.where(d < 1.02, np.maximum(pet, np.clip(1 - d / .24, 0, 1) ** .5), 0)
def bull(p, whole=True, legs=True):
    x, y, z = p; z = np.abs(z); x = np.abs(x); q = (x, y, z)
    body = smin(box(q, (0, .50, 0), (1.30, .44, .50), .30), ellipsoid(q, (0, .52, 0), (1.5, .43, .56)), .1)                                   # the barrel, its flat saddle
    body = smin(body, ellipsoid(q, (1.10, .62, 0), (.46, .60, .56)), .16)               # the chest
    neck = box(q, (1.10, 1.22, 0), (.40, .62, .36), .20, ('z', -.10)); neck = smin(neck, ellipsoid(q, (1.06, 1.62, 0), (.40, .30, .31)), .14)
    d = smin(body, neck, .16); d = np.maximum(d, -box(q, (0, 1.75, 0), (.70, .815, 1.), .03))   # the saddle's upright back edge
    head = path(q, [((1.34, 1.62, 0), .275), ((1.51, 1.41, 0), .25), ((1.64, 1.13, 0), .195), ((1.68, .99, 0), .18)], .1)
    head = smin(head, ellipsoid(q, (1.38, 1.40, .10), (.20, .25, .15)), .08); head = smin(head, ellipsoid(q, (1.42, 1.66, 0), (.17, .16, .235)), .08); head = smax(head, z - .245, .08)
    head = smin(head, ellipsoid(q, (1.515, 1.60, .185), (.085, .075, .055)), .05)        # the brow over the eye
    head = np.minimum(head, ellipsoid(q, (1.535, 1.535, .212), (.060, .044, .044)))      # the eye
    head = smax(head, -ellipsoid(q, (1.835, 1.04, .098), (.035, .030, .034)), .02)       # the nostril
    head = smax(head, -box(q, (1.80, .925, 0), (.14, .008, .3), .004, ('z', .35)), .015)  # the mouth
    for k in range(3): head = head + .016 * np.exp(-((length((x - 1.55) / 1.1, y - 1.50) - .135 - .036 * k) / .010) ** 2) * step(.10, .16, z)
    d = smin(d, head, .06)
    if whole:                                                                          # horns and ears
        d = np.minimum(d, path(q, [((1.34, 1.70, .12), .11), ((1.38, 1.80, .29), .092), ((1.47, 1.89, .39), .072), ((1.58, 2.00, .42), .046), ((1.69, 2.11, .40), .024)], .05))   # horn
        ear = ellipsoid(q, (1.20, 1.80, .42), (.075, .115, .20), (('x', -.55), ('y', .2))); ear = smax(ear, -ellipsoid(q, (1.26, 1.83, .45), (.05, .075, .15), ('x', -.55)), .03)
        d = smin(d, ear, .03)
    # the forelegs folded under the chest: the forearm reaching forward, the cannon bone bent back beneath it, the hoof
    leg = path(q, [((.98, .42, .44), .24), ((1.24, .33, .43), .19), ((1.50, .25, .41), .145)], .06)
    leg = smin(leg, path(q, [((1.53, .20, .40), .130), ((1.26, .07, .41), .085), ((.98, .06, .42), .10)], .04), .03); leg = smin(leg, ellipsoid(q, (.86, .07, .42), (.15, .085, .10)), .02)
    leg = leg - .012 * np.exp(-((y - .27 - .18 * (1.50 - x)) / .016) ** 2) * step(.44, .5, z) * step(1.05, 1.15, x)
    leg = smax(leg, -box(q, (.80, .07, .42), (.10, .2, .007), .004), .01)
    d = smin(d, leg, .045) if legs else d
    d = d - .014 * np.exp(-((y - (.62 - .55 * (x - .5))) / .022) ** 2) * step(.42, .5, z) * step(.45, .6, x) * step(1.25, 1.05, x)   # the shoulder's edge
    # ornament: the rosette band across the neck, the tress of the chest under it, the curls along the back, crown and dewlap
    s = (x - .72) * .80 + (y - .95) * -.60; t = (x - .72) * .60 + (y - .95) * .80           # t up the neck, s along the band
    side = step(.20, .30, z); band = side * step(.02, .05, t - .23) * step(.45, .42, t); ks = np.round(s / .20) * .20
    d = d - .020 * side * (np.exp(-((t - .24) / .012) ** 2) + np.exp(-((t - .44) / .012) ** 2)) * step(-.75, -.6, s) - .024 * band * rosette(s - ks, t - .34, .082)
    tr = side * step(.215, .20, t) * step(-.30, -.27, t) * step(-.02, 0, s + .10) * step(.62, .58, s + .10)
    wave = .5 + .5 * np.cos((t + .018 * np.sin(s * 34)) * 2 * np.pi / .062); lock = np.floor((s + .1) / .26) * .26; f = (s + .1 - lock) / .26
    d = d - .028 * tr * np.where(f < .44, curls(s, t, .068), wave * .8)
    sp = step(.80, .84, y) * step(.97, .94, y) * step(.78, .72, x) * step(.34, .4, z); d = d - .036 * sp * curls(x, y, .076)
    cr = step(1.60, 1.64, y) * step(1.18, 1.24, x) * step(1.62, 1.58, x); d = d - .036 * cr * curls(x * 1.1, z, .076)
    jw = np.abs(length(x - 1.50, y - 1.42) - .335); d = d - .034 * step(.075, .06, jw) * step(1.36, 1.28, x) * step(.10, .14, z) * curls(np.arctan2(y - 1.42, x - 1.5) * .335, jw, .05)
    dl = step(.30, .24, z) * step(1.30, 1.36, x) * step(1.0, .94, y) * step(.45, .5, y); d = d - .034 * dl * curls(z, y, .076)
    return np.maximum(d, -y)
if __name__ == '__main__':
    q = lambda p: np.maximum(np.maximum(bull(p), -p[0]), -p[2])
    def snap(p): p = p.copy(); p[np.abs(p[:, 0]) < .005, 0] = 0; p[np.abs(p[:, 2]) < .005, 2] = 0; return p
    # an open quarter: mesh past the mirror planes and cut there, so no cap is left inside
    make('bulls', bull, (-.006, -.02, -.006), (1.95, 2.2, .80), .0105, (44000, 14000, 1900), 'a quarter of the double bull capital', snap, (.019, .07), True)
