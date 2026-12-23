"""The statue of Darius from the Gate, after the photographs of what is left of it (refs c160-c163): Egyptian pose (left foot
forward, right arm down, left forearm high across the chest, back pillar) and Persian robe: U-shaped folds down the middle
between two bundles of upright pleats, broad flat sleeves that fall to the hip, a knotted belt with hanging ends, a dagger.
Preserved 2.46 m with its 0.51 m base, about 3 m when whole. The head and crown are lost; those of the complete era are inferred."""
import numpy as np
from sdf import *
from pack import make
def statue(p, head=True):
    x, y, z = p; q = (x, y, z); a = np.abs(x)      # +z the way he faces, +x his left
    w = .212 + .030 * step(.2, 1.3, y); dz = .150 + .025 * step(.3, 1.4, y)
    r = (np.abs(x / w) ** 2.7 + np.abs(z / dz) ** 2.7) ** (1 / 2.7); skirt = (r - 1) * .165
    front = step(-.02, .06, z); mid = step(.112, .098, a); side = step(.098, .106, a) * step(.212, .200, a)
    t = np.maximum(1.45 - (y - 11 * a ** 2 * (1 + 2 * a)), 0); u = 10 * np.log1p(2.2 * t); u = u - np.floor(u)
    skirt = skirt + front * mid * (.014 - .017 * np.sin(np.pi * u ** 1.6))                                    # the hanging folds
    lay = (a - .100) / .0265; lay = lay - np.floor(lay); skirt = skirt - front * side * (.016 - .016 * lay ** 1.4 + .004 * (lay < .12))   # the upright pleats, one lapping the next
    hem = .235 - .105 * mid * front - .012 * front * side * np.sign(np.sin(a * 2 * np.pi / .053)) + .02 * step(0, -.12, z)
    skirt = smax(np.maximum(skirt, y - 1.50), hem - y, .012)
    torso = smin(box(q, (0, 1.66, -.01), (.27, .30, .165), .10), ellipsoid(q, (0, 1.875, -.02), (.385, .085, .150)), .06)
    v = (y - 5 * a ** 2 - 1.50) / .055; v = v - np.floor(v); torso = torso - .005 * front * step(.17, .13, a) * step(1.72, 1.66, y) * np.sin(np.pi * v ** 1.5)
    d = smin(skirt, torso, .03)
    # his right sleeve: a broad flat fall of cloth from the shoulder to the hip, its front edge in folds
    rs = box(q, (-.300, 1.575, -.01), (.108, .345, .150), .065); rl = (x + .32) / .034; rl = rl - np.floor(rl); rs = rs - .010 * front * step(-.33, -.30, x) * rl ** 1.4
    # his left sleeve: from the raised forearm down to the hip, its front edge slanting outward
    edge = .115 + .30 * np.maximum(1.70 - y, 0); ls = box(q, (.250, 1.52, .035), (.165, .41, .185), .07); low = 1.26 - .9 * np.maximum(.36 - x, 0) * 0 - .55 * (.41 - x)
    ls = smax(smax(ls, edge - x, .02), low - y, .03); ls = ls + .008 * step(.02, .10, z) * np.cos((x - edge) * 2 * np.pi / .050) * step(.12, .05, x - edge) * step(1.70, 1.60, y)
    d = smin(d, rs, .012); d = smin(d, ls, .012)
    d = smin(d, path(q, [((.345, 1.775, .07), .088), ((.18, 1.765, .205), .080), ((.02, 1.770, .235), .062)], .06), .02)          # the forearm in its sleeve
    d = np.minimum(d, path(q, [((.02, 1.770, .235), .043), ((-.055, 1.778, .245), .036)], .02))                                    # the wrist
    fist = box(q, (-.105, 1.785, .245), (.050, .046, .040), .028) - .0055 * np.cos((y - 1.785) * 2 * np.pi / .0235) * step(.255, .275, z); d = np.minimum(d, smin(fist, path(q, [((-.075, 1.825, .262), .015), ((-.120, 1.832, .272), .013)], .01), .006))
    d = np.minimum(d, np.maximum(length(x + .115, z - .252) - .014, np.abs(y - 1.79) - .10))                                       # the stem he holds, broken off
    # his right arm below the sleeve, the fist round a short staff
    d = np.minimum(d, path(q, [((-.325, 1.40, .0), .058), ((-.325, 1.170, .02), .044)], .02))
    fr = box(q, (-.325, 1.105, .030), (.040, .052, .058), .030) - .0055 * np.cos((y - 1.105) * 2 * np.pi / .0265) * step(.055, .075, z); d = np.minimum(d, smin(fr, path(q, [((-.300, 1.142, .070), .016), ((-.318, 1.098, .092), .014)], .01), .006)); d = np.minimum(d, np.maximum(length(x + .325, y - 1.105) - .020, np.abs(z - .03) - .092))
    # the belt, its knot and the two hanging loops; the dagger stuck through it
    d = np.minimum(d, np.maximum((r - 1) * .165 - .016, np.abs(y - 1.468) - .030) + .002 * np.cos((y - 1.468) * 2 * np.pi / .020))
    d = np.minimum(d, box(q, (0, 1.468, .190), (.030, .034, .018), .014))
    for sx in (-1, 1): e = path(q, [((sx * .020, 1.470, .196), .017), ((sx * .068, 1.438, .196), .021), ((sx * .082, 1.300, .190), .029), ((sx * .080, 1.272, .188), .024)], .02); d = np.minimum(d, np.maximum(e, np.abs(z - .188) - .020))
    d = np.minimum(d, path(q, [((-.225, 1.655, .172), .019), ((-.120, 1.520, .186), .017)], .01)); d = np.minimum(d, path(q, [((-.262, 1.640, .165), .017), ((-.190, 1.682, .172), .017)], .01)); d = np.minimum(d, path(q, [((-.150, 1.512, .182), .020), ((-.100, 1.558, .184), .020)], .01)); d = np.minimum(d, path(q, [((.060, 1.452, .188), .030), ((.170, 1.388, .176), .024)], .01))
    for sx, fz in ((-1, -.02), (1, .23)):          # smooth shoes that close at the ankle
        d = np.minimum(d, path(q, [((sx * .112, .30, fz * .35 - .02), .060), ((sx * .112, .085, fz - .06), .060)], .02)); f = path(q, [((sx * .112, .050, fz - .085), .052), ((sx * .118, .052, fz + .06), .062), ((sx * .124, .034, fz + .205), .040)], .05)
        d = smin(d, smax(f, y - .125 + .32 * np.maximum(z - fz + .02, 0), .03), .045); d = np.minimum(d, np.maximum(length(x - sx * .112, z - fz + .064) - .068, np.abs(y - .150) - .006))
    d = np.minimum(d, box(q, (0, .965, -.235), (.165, .965, .115), .008)); d = np.minimum(d, box(q, (0, .13, -.02), (.055, .13, .14), .02))        # the back pillar, and the stone left between the legs
    if head:
        body = (x, y, z); k = .95; q = (x / k, (y - 1.865) / k + 2.055, (z + .01) / k); x, y, z = q
        ma = (np.abs(x), y, z)
        h = smin(ellipsoid(q, (0, 2.46, .03), (.135, .185, .16)), cone(q, (0, 2.10, -.01), (0, 2.34, 0), .125, .105), .06)
        h = smin(h, ellipsoid(q, (0, 2.44, .190), (.021, .058, .050)), .010); h = smin(h, box(q, (0, 2.53, .165), (.092, .009, .026), .007), .008); h = np.minimum(h, path(q, [((-.040, 2.352, .185), .011), ((.040, 2.352, .185), .011)], .01)); h = smax(h, -ellipsoid(q, (np.where(x > 0, .058, -.058), 2.495, .185), (.036, .020, .03)), .015)
        h = np.minimum(h, ellipsoid(q, (np.where(x > 0, .058, -.058), 2.493, .150), (.028, .014, .026)))
        h = smin(h, ellipsoid(q, (np.where(x > 0, .066, -.066), 2.43, .135), (.040, .042, .036)), .03)     # the cheeks
        for up, r in ((.013, .0065), (-.013, .005)): h = np.minimum(h, path(ma, [((.026, 2.493, .172), r), ((.058, 2.493 + up, .176), r), ((.092, 2.492, .155), r)], .004))   # the rims of the lids
        h = smin(h, path(ma, [((.020, 2.535, .178), .009), ((.060, 2.545, .176), .009), ((.105, 2.525, .140), .007)], .01), .006); h = np.minimum(h, path(q, [((-.034, 2.337, .184), .012), ((.034, 2.337, .184), .012)], .01)); h = np.minimum(h, ellipsoid(q, (0, 2.408, .205), (.034, .017, .026)))   # brows, lower lip, the wings of the nose
        h = np.minimum(h, path(q, [((-.075, 2.365, .165), .010), ((0, 2.378, .197), .012), ((.075, 2.365, .165), .010)], .006))   # the moustache
        beard = box(q, (0, 2.205, .125), (.102, .20, .060), .035) - .007 * np.cos(x * 2 * np.pi / .032) * np.cos((y + .008 * np.sin(x * 90)) * 2 * np.pi / .036); h = smin(h, beard, .03)
        hair = smax(ellipsoid(q, (0, 2.42, -.10), (.185, .16, .14)), -(z + .04) * 0 - (2.27 - y) * 0 + (z - .06), .02) - .008 * np.cos(x * 2 * np.pi / .04) * np.cos(y * 2 * np.pi / .04); h = np.minimum(h, hair)
        cr = np.maximum(length(x, z - .02) - (.158 + .014 * step(2.56, 2.82, y)), np.abs(y - 2.68) - .125); a = np.arctan2(z - .02, x); cr = np.maximum(cr, y - 2.762 - .030 * np.sign(np.cos(a * 14))); cr = np.minimum(cr, np.maximum(length(x, z - .02) - .168, np.abs(y - 2.585) - .020)); h = np.minimum(h, cr)
        d = smin(d, h * k, .03); x, y, z = body
    else: d = smax(d, y - (1.92 + .04 * np.sin(x * 9 + 1) + .03 * np.sin(z * 14) - .05 * x), .01)
    return np.maximum(d, -y)
if __name__ == '__main__':
    make('darius', statue, (-.55, -.01, -.42), (.55, 2.75, .52), .0085, (60000, 5000), 'the statue of Darius, whole (head and crown inferred)', coarse=(.022,))
