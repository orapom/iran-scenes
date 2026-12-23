"""The lower part of an Apadana capital: the drooping bell of leaves, the rising palm bell and the four double volutes
(quarter x > 0, z > 0). 3.2 m high under the bulls, after the Louvre's rebuilt capital (5.32 m in all) and refs c130, c131."""
import numpy as np
from sdf import *
from pack import make
def cap(p):
    x, y, z = np.abs(p[0]), p[1], np.abs(p[2]); q = (x, y, z); r = length(x, z); a = np.arctan2(z, x)
    # drooping leaves: 16 sepals round a bell that widens downward
    f = np.abs(np.cos(a * 8)); R = .70 + .26 * step(1.0, .12, y) ** 1.2 - .10 * step(.14, .0, y); R = R + .045 * f ** .55 * step(1.0, .6, y)
    d = np.maximum(r - R, np.abs(y - .50) - .50 - .03 * f) * .8
    d = np.minimum(d, length(r - .76, (y - 1.04) * 1.2) - .065)                              # the torus between
    f2 = np.abs(np.cos(a * 12)); R2 = .66 + .30 * step(1.15, 2.0, y) ** 1.5; R2 = R2 + .030 * f2 ** .6
    d = np.minimum(d, np.maximum(r - R2, np.abs(y - 1.56) - .50) * .8)                        # the palm bell
    d = np.minimum(d, length(r - .90, (y - 2.05)) - .06)
    # the volutes: an upright fluted slab, a roll at each corner top and bottom, their ends spirals with a rosette
    sl = box(q, (0, 2.66, 0), (.36, .60, .66), .02); fl = np.abs(np.cos(z * np.pi / .165)); sl = sl + .020 * fl ** .5 * step(.35, .37, x) * step(2.05, 2.2, y)
    sl = np.minimum(sl, box(q, (0, 2.66, 0), (.66, .60, .36), .02) + .02 * np.abs(np.cos(x * np.pi / .165)) ** .5 * step(.35, .37, z))
    d = np.minimum(d, sl)
    for cy in (2.30, 2.98):
        for u, w in ((x, z), (z, x)):
            cu = .70; rr = length(u - cu, y - cy); rib = .012 * np.abs(np.cos(w * np.pi / .13)) ** .5; roll = np.maximum(rr - .27 + rib * step(.31, .25, w), w - .37)
            an = np.arctan2(y - cy, u - cu); sp = np.cos(an + rr * 2 * np.pi / .055) ; end = step(.33, .36, w)
            roll = roll + end * np.where(rr > .10, .012 * (.5 + .5 * sp), 0) - end * .014 * (rr < .095) * np.abs(np.cos(an * 4)) ** .5
            d = np.minimum(d, roll)
    return np.maximum(d, box(q, (0, 1.62, 0), (1.3, 1.62, 1.3)))
def snap(p): p = p.copy(); p[np.abs(p[:, 0]) < .006, 0] = 0; p[np.abs(p[:, 2]) < .006, 2] = 0; return p
if __name__ == '__main__':
    make('capital', cap, (-.007, -.03, -.007), (1.1, 3.3, 1.1), .014, (16000, 6000, 1700), 'a quarter of the capital below the bulls', snap, (.036, .075), True)
