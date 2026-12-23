"""A bull's head broken from its capital, lying in the grass today (ref c025): horns and ears gone, split along the neck."""
import numpy as np
from sdf import *
from pack import make
from bulls import bull
from bullruin import rough
def head(p):
    x, y, z = p; d = bull(p, False); r = rough(x, y, z); d = smax(d, .98 + .25 * (y - 1.2) + r - x, .02); d = smax(d, .84 + .7 * r - y, .02); d = smax(d, y - (1.78 + .5 * r), .03)
    c = np.abs(x - 1.24 - .22 * (y - 1.3) - .03 * np.sin(y * 13) - .02 * np.sin(z * 17) - .02 * np.sin(y * 37 + z * 9)) - .005 - .008 * np.clip(y - 1.1, 0, .6); return np.maximum(d, -np.maximum(c, .2 - np.abs(z)))
if __name__ == '__main__': make('bullhead', head, (.75, .7, -.75), (2.0, 1.95, .75), .0125, (15000,), "a bull's head lying on the site")
