"""The double bull as it lies on the site today (refs c044, c042, c073): one head broken off flat above the eyes and its muzzle
gone, the other a tall round neck whose face has split away, no horns, the legs worn down to the block, a crack through the back."""
import numpy as np
from sdf import *
from pack import make
from bulls import bull
tri = lambda v: np.abs(v - np.floor(v) - .5) * 2
def rough(x, y, z): return .055 * tri(y * 2.3 + z * 1.4 + .2) + .045 * tri(z * 3.1 - y * 1.7 + x) + .018 * np.sin(y * 23 + z * 9) * np.sin(z * 19 - y * 7) + .010 * np.sin(y * 51) * np.sin(z * 47 + x * 31)
def ruin(p):
    x, y, z = p; d = bull(p, False); r = rough(x, y, z); w = .04 * np.sin(x * 5 + 1) + .03 * np.sin(z * 8 + x * 3) + .3 * rough(y, x, z)
    cut = lambda d, on, v, k=.02: smax(d, np.where(on, v, -1.), k)
    d = cut(d, x < -.6, y - (1.40 + .05 * (x + 1.2) + w), .025)                                   # the low head, broken off above the eye
    d = cut(d, x < -.9, -x - (1.72 + .5 * r - .25 * np.clip(y - 1.1, 0, 1)))                       # its muzzle, chipped in front
    u = np.clip((y - .95) / .95, 0, 1); d = cut(d, (x > .5) & (y > .93), (.70 + .50 * u ** 1.7 + w * .5) - x, .03)   # the tall neck, its back swept outward
    d = cut(d, x > .5, y - (1.90 - 1.1 * np.clip(x - 1.38, 0, 1) ** 2 - .9 * np.abs(z) ** 3 + w * .5), .05)
    d = cut(d, (x > .9) & (y > .5), x - (1.52 + 1.2 * r - .16 * np.exp(-((y - 1.42) / .10) ** 2) + .06 * (y - 1.2)))   # its split face, a deep notch halfway
    foot = .16 + .08 * tri(x * 1.3 + .3) * step(.5, 1.2, np.abs(x)) + .4 * r; d = smax(d, foot - y, .02)       # the broken lower edge
    d = cut(d, y < .62, np.abs(x) - (1.46 + r * .8), .03); d = cut(d, y < .5, np.abs(z) - (.56 + r * .5), .03)
    c = np.abs(x + .12 - .10 * (y - .6) - .03 * np.sin(y * 17) - .015 * np.sin(y * 41)) - .007; return np.maximum(d, -np.maximum(c, .47 - np.abs(z)))
if __name__ == '__main__': make('bullruin', ruin, (-1.95, .06, -.75), (1.8, 2.05, .75), .0125, (42000,), 'the broken double bull on the site')
