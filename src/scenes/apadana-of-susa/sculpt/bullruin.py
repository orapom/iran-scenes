"""The double bull as it lies on the site today (refs c044, c042, c073): one head broken off flat above the eyes and its muzzle
gone, the other a tall round neck whose face has split away, no horns, the forelegs gone and the underside torn, cracks all over."""
import numpy as np
from sdf import *
from pack import make
from bulls import bull
tri = lambda v: np.abs(v - np.floor(v) - .5) * 2
def rough(x, y, z): return .055 * tri(y * 2.3 + z * 1.4 + .2) + .045 * tri(z * 3.1 - y * 1.7 + x) + .018 * np.sin(y * 23 + z * 9) * np.sin(z * 19 - y * 7) + .010 * np.sin(y * 51) * np.sin(z * 47 + x * 31)
def ruin(p):
    x, y, z = p; d = bull(p, False, False); r = rough(x, y, z); w = .04 * np.sin(x * 5 + 1) + .03 * np.sin(z * 8 + x * 3) + .3 * rough(y, x, z)
    cut = lambda d, on, v, k=.02: smax(d, np.where(on, v, -1.), k)
    d = cut(d, x < -.6, y - (1.40 + .05 * (x + 1.2) + w), .025)                                   # the low head, broken off above the eye
    d = cut(d, x < -.9, -x - (1.72 + .5 * r - .25 * np.clip(y - 1.1, 0, 1)))                       # its muzzle, chipped in front
    u = np.clip((y - .95) / .95, 0, 1); d = cut(d, (x > .5) & (y > .93), (.70 + .50 * u ** 1.7 + w * .5) - x, .03)   # the tall neck, its back swept outward
    d = cut(d, x > .5, y - (1.90 - 1.1 * np.clip(x - 1.38, 0, 1) ** 2 - .9 * np.abs(z) ** 3 + w * .5), .05)
    d = cut(d, (x > .9) & (y > .5), x - (1.52 + 1.2 * r - .16 * np.exp(-((y - 1.42) / .10) ** 2) + .06 * (y - 1.2)))   # its split face, a deep notch halfway
    foot = .17 + .27 * step(-.72, -1.12, x) - .10 * step(-1.3, -1.5, x) + .08 * step(1.1, 1.5, x) + .045 * tri(x * 2.7 + .3) + .03 * tri(x * 6.1 + z * 2) + .45 * r; d = smax(d, foot - y, .02)       # the broken lower edge
    d = cut(d, y < .62, np.abs(x) - (1.46 + r * .8), .03); d = cut(d, y < .5, np.abs(z) - (.56 + r * .5), .03)
    c = np.abs(x + .12 - .10 * (y - .6) - .03 * np.sin(y * 17) - .015 * np.sin(y * 41)) - .007; d = np.maximum(d, -np.maximum(c, .47 - np.abs(z)))
    # the finer cracks: thin grooves that wander, each only over its own stretch
    wob = .035 * np.sin(x * 9 + y * 4) + .02 * np.sin(y * 21 - x * 13) + .010 * np.sin(x * 47 + y * 31)
    for a, b, e, lo, hi in ((.35, 1., .52, -.1, 1.25), (-.55, 1., 1.02, -.05, 1.1), (1., -.25, .95, .3, 1.0), (1., .45, 1.35, .25, 1.2), (.15, 1., .36, .1, 1.4), (-.3, 1., .80, .3, 1.5), (1., .2, -.55, .3, 1.1)):
        u = (a * x + b * y - e + wob) / np.hypot(a, b); on = (x if abs(b) > abs(a) else y); d = d + .013 * np.exp(-(u / .008) ** 2) * step(lo, lo + .1, on) * step(hi, hi - .1, on)
    return d
if __name__ == '__main__': make('bullruin', ruin, (-1.95, .06, -.75), (1.8, 2.05, .75), .0112, (56000,), 'the broken double bull on the site')
