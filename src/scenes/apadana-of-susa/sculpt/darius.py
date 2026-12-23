"""The statue of Darius from the Gate: Egyptian pose (left foot forward, right arm down, left forearm across the chest,
back pillar), Persian robe with falling folds. Body as found (2.36 m without the head, on a 0.51 m base): refs c-none, NOTES.md.
The head and crown are lost; those of the complete era are inferred."""
import numpy as np
from sdf import *
from pack import make
def statue(p, head=True):
    x, y, z = p; q = (x, y, z)      # +z the way he faces, +x his left
    hem = .155
    skirt = path(q, [((0, hem + .22, .02), .30), ((0, .95, .0), .285), ((0, 1.42, -.01), .255)], .1); skirt = length(x / 1.18, z - .02) * 1 - (.300 - .045 * step(.35, 1.45, y)) ; skirt = smax(np.maximum(skirt, y - 1.52), hem - y + .06 * step(-.1, .3, z), .02)
    fold = step(1.42, 1.25, y) * step(.04, .16, z + .1)
    cen = np.abs(x) - .062; skirt = skirt + .012 * fold * np.exp(-(cen / .012) ** 2) * step(-.05, .1, z)
    ax = np.maximum(np.abs(x) - .06, 0); swag = (y - 1.9 * ax - 1.2 * ax ** 2) / .115; saw = swag - np.floor(swag); soft = np.clip(ax / .05, 0, 1)      # few broad folds, hanging in curves from the hips to the pleats, each lapping over the next
    skirt = skirt - .0105 * fold * soft * np.sin(np.pi * saw ** 1.5)  * step(.30, .22, np.abs(x) - .02 * 0)
    skirt = skirt - .006 * fold * (np.abs(x) < .06) * np.cos(x * 2 * np.pi / .030)
    torso = path(q, [((0, 1.50, 0), .245), ((0, 1.78, .02), .27), ((0, 2.02, .0), .25)], .12); torso = smin(ellipsoid(q, (0, 1.80, 0), (.35, .46, .235)), ellipsoid(q, (0, 2.05, -.01), (.37, .125, .17)), .13)
    ch = step(1.52, 1.62, y) * step(2.12, 2.0, y) * step(-.02, .10, z); u = (y - 1.15 * np.abs(x) - .4 * x ** 2) / .125; u = u - np.floor(u); torso = torso - .009 * ch * np.sin(np.pi * u ** 1.5) * step(.02, .08, np.abs(x))   # the shirt's folds, falling from the shoulders
    d = smin(skirt, torso, .06); d = np.minimum(d, np.maximum(length(x / 1.12, z) - .292, np.abs(y - 1.50) - .045))      # the belt
    d = np.minimum(d, box(q, (.0, 1.42, .292), (.035, .14, .018), .01, ('z', .12)))                                       # the dagger
    # wide sleeves: they hang from the shoulder as folded cloth and open at the wrist; the arm shows below
    def sleeve(a0, a1, w0, w1): return path(q, [(a0, w0), (tuple((np.array(a0) + a1) / 2), (w0 + w1) / 2 + .012), (a1, w1)], .05)
    rs = smin(sleeve((-.345, 2.02, -.01), (-.425, 1.40, .01), .100, .138), path(q, [((-.405, 1.56, .01), .062), ((-.41, 1.27, .05), .05)], .03), .015)
    ls = smin(sleeve((.345, 2.02, -.01), (.40, 1.66, .06), .098, .112), path(q, [((.40, 1.66, .08), .095), ((.24, 1.69, .235), .085)], .05), .05)
    ls = np.minimum(ls, path(q, [((.26, 1.69, .23), .056), ((.02, 1.75, .30), .046)], .03))
    pl = .007 * np.cos((np.abs(x) * .8 + z * .75 + .12 * (y - 1.6)) * 2 * np.pi / .105) * step(2.02, 1.75, y); d = smin(d, np.minimum(rs, ls) + pl * step(.33, .4, np.abs(x)), .03)
    d = np.minimum(d, box(q, (-.03, 1.76, .335), (.065, .055, .045), .03)); d = np.minimum(d, smin(ellipsoid(q, (-.41, 1.185, .07), (.060, .082, .078)) - .010 * np.cos((y - 1.185) * 2 * np.pi / .034) * step(.09, .11, z), path(q, [((-.385, 1.22, .115), .019), ((-.40, 1.165, .137), .016)], .01), .008)); d = np.minimum(d, np.maximum(length(x + .41, y - 1.185) - .024, np.abs(z - .07) - .125))
    for sx, fz in ((-1, .02), (1, .24)):          # the legs under the hem, laced shoes
        d = smin(d, path(q, [((sx * .13, .40, fz - .05), .11), ((sx * .13, .10, fz - .04), .085)], .02), .03); d = smin(d, ellipsoid(q, (sx * .13, .05, fz + .10), (.085, .085, .21)), .03)
    d = np.minimum(d, box(q, (0, 1.12, -.33), (.17, 1.12, .12), .01))                                                    # the back pillar
    if head:
        ma = (np.abs(x), y, z)
        h = smin(ellipsoid(q, (0, 2.46, .03), (.135, .185, .16)), cone(q, (0, 2.10, -.01), (0, 2.34, 0), .125, .105), .06)
        h = smin(h, ellipsoid(q, (0, 2.44, .190), (.021, .058, .050)), .010); h = smin(h, box(q, (0, 2.53, .165), (.092, .009, .026), .007), .008); h = np.minimum(h, path(q, [((-.040, 2.352, .185), .011), ((.040, 2.352, .185), .011)], .01)); h = smax(h, -ellipsoid(q, (np.where(x > 0, .058, -.058), 2.495, .185), (.036, .020, .03)), .015)
        h = np.minimum(h, ellipsoid(q, (np.where(x > 0, .058, -.058), 2.493, .150), (.028, .014, .026)))
        h = smin(h, ellipsoid(q, (np.where(x > 0, .066, -.066), 2.43, .135), (.040, .042, .036)), .03)     # the cheeks
        for up, r in ((.013, .0065), (-.013, .005)): h = np.minimum(h, path(ma, [((.026, 2.493, .172), r), ((.058, 2.493 + up, .176), r), ((.092, 2.492, .155), r)], .004))   # the rims of the lids
        h = smin(h, path(ma, [((.020, 2.535, .178), .009), ((.060, 2.545, .176), .009), ((.105, 2.525, .140), .007)], .01), .006); h = np.minimum(h, path(q, [((-.034, 2.337, .184), .012), ((.034, 2.337, .184), .012)], .01)); h = np.minimum(h, ellipsoid(q, (0, 2.408, .205), (.034, .017, .026)))   # brows, lower lip, the wings of the nose
        h = np.minimum(h, path(q, [((-.075, 2.365, .165), .010), ((0, 2.378, .197), .012), ((.075, 2.365, .165), .010)], .006))   # the moustache
        beard = box(q, (0, 2.205, .125), (.088, .20, .055), .035) - .007 * np.cos(x * 2 * np.pi / .032) * np.cos((y + .008 * np.sin(x * 90)) * 2 * np.pi / .036); h = smin(h, beard, .03)
        hair = smax(ellipsoid(q, (0, 2.42, -.10), (.185, .16, .14)), -(z + .04) * 0 - (2.27 - y) * 0 + (z - .06), .02) - .008 * np.cos(x * 2 * np.pi / .04) * np.cos(y * 2 * np.pi / .04); h = np.minimum(h, hair)
        cr = np.maximum(length(x, z - .02) - (.158 + .014 * step(2.56, 2.82, y)), np.abs(y - 2.68) - .125); a = np.arctan2(z - .02, x); cr = np.maximum(cr, y - 2.762 - .030 * np.sign(np.cos(a * 14))); cr = np.minimum(cr, np.maximum(length(x, z - .02) - .168, np.abs(y - 2.585) - .020)); h = np.minimum(h, cr)
        d = smin(d, h, .03)
    else: d = smax(d, y - (2.17 + .05 * np.sin(x * 9 + 1) + .05 * np.sin(z * 14) + .06 * x), .01)
    return np.maximum(d, -y)
if __name__ == '__main__':
    make('darius', statue, (-.75, -.01, -.55), (.75, 2.95, .60), .0105, (46000, 5000), 'the statue of Darius, whole (head and crown inferred)', coarse=(.026,))
