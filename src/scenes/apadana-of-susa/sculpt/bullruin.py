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
    d = smax(d, np.where(x < -.6, y - (1.58 + .08 * (x + 1.2) + w), -1.), .025)
    d = smax(d, np.where(x < -.9, -x - (1.60 + 1.1 * r - .10 * (y - 1.3)), -1.), .02)                       # the muzzle
    d = smax(d, np.where(x > .5, y - (1.93 - .55 * np.clip(x - 1.02, 0, 1) ** 2 * 2 - .9 * np.abs(z) ** 3 + w * .5), -1.), .05)   # the round neck
    d = smax(d, np.where((x > .9) & (y > .5), x - (1.47 + 1.3 * r - .10 * (y - 1.2)), -1.), .02)              # its split face
    foot = .30 + .10 * tri(x * 1.3 + .3) * step(.5, 1.2, np.abs(x)) + .4 * r; d = smax(d, foot - y, .02)       # the broken lower edge
    d = smax(d, np.where(y < .62, np.abs(x) - (1.46 + r * .8), -1.), .03); d = smax(d, np.where(y < .5, np.abs(z) - (.56 + r * .5), -1.), .03)
    for x0, s in ((-.12, .10), (.62, .16)):
        c = np.abs(x - x0 - s * (y - .6) - .03 * np.sin(y * 17) - .015 * np.sin(y * 41)) - .010; d = np.maximum(d, -np.maximum(c, .42 - np.abs(z)))
    return d + .004 * np.sin(x * 37 + z * 11) * np.sin(y * 41 + x * 13) * np.sin(z * 43)
if __name__ == '__main__': make('bullruin', ruin, (-1.95, .2, -.75), (1.75, 2.05, .75), .015, (30000,), 'the broken double bull on the site')
