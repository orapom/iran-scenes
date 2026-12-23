# What the figure had when it was whole, added to the same body: arms, sword, trousers, shoes (the crown, nose, beard and
# tresses are in head.py). After the king's own reliefs: right hand on the hip, left hand on the hilt, long straight sword at
# his left side, wide trousers falling to the ground in many folds, laces in S curves over the shoes.
import numpy as np, math
from sdfkit import vnoise, fbm, sstep
from figure import N3
def hand(v, w, d, up, r=.10, curl=.0, thumb=1):
    """a hand from the wrist w along d, its back facing `up`"""
    w, d, up = (np.array(q, float) for q in (w, d, up)); d /= np.linalg.norm(d); up -= d * (up @ d); up /= np.linalg.norm(up); s = np.cross(up, d)
    v.tube([tuple(w) + (r * .62, r * .5), tuple(w + d * r * 1.2) + (r * .95, r * .42), tuple(w + d * r * 2.1) + (r * .98, r * .36)], .03, side=tuple(s))
    for i, (o, L) in enumerate(((-.72, 1.55), (-.24, 1.85), (.24, 1.75), (.70, 1.4))):
        b = w + d * r * 2.0 + s * o * r; m = b + d * r * L * .55 - up * r * curl * .5; e = m + d * r * L * .45 * (1 - curl * .6) - up * r * (curl * 1.1 + .15); v.tube([tuple(b) + (r * .25,), tuple(m) + (r * .24,), tuple(e) + (r * .19,)], .012)
    b = w + d * r * .8 + s * thumb * r * .8; v.tube([tuple(b) + (r * .30,), tuple(b + (d * .7 + s * thumb * .6) * r) + (r * .27,), tuple(b + (d * 1.5 + s * thumb * .55 - up * curl * .6) * r) + (r * .20,)], .015)
def trousers(v):
    # each leg a wide tube of cloth, its folds hanging in curved swags and spreading over the shoe
    for s, cx, cz, yaw in ((-1, -.40, .06, -.35), (1, .37, -.03, .38)):
        def fn(x, y, z, s=s, cx=cx, cz=cz, yaw=yaw):
            t = np.clip((2.9 - y) / 2.75, 0, 1); a = .375 - .075 * np.sin(np.pi * np.clip(t * 1.05, 0, 1)) + .10 * t ** 3; b = .335 - .05 * np.sin(np.pi * t) + .10 * t ** 3
            X = x - cx - s * .05 * t; Z = z - cz; an = np.arctan2(X, Z) - yaw; r = np.sqrt(X * X + Z * Z)
            w = vnoise(np.stack([np.ravel(np.cos(an) * 2), np.ravel(y * 1.3), np.ravel(np.sin(an) * 2 + s * 7)], 1), 3).reshape(x.shape)
            ph = y * 5.2 + 1.15 * np.cos(an) * (1.2 - t) - 2.6 * t * np.abs(np.sin(an)) + .8 * w; q = ph - np.floor(ph); swag = np.where(q < .3, sstep(0, .3, q), 1 - sstep(.3, 1, q)) - .5
            v2 = an * 4.2 + .45 * np.sin(y * 5 + 3 * w) + .8 * w; q2 = v2 - np.floor(v2); hang = np.where(q2 < .35, sstep(0, .35, q2), 1 - sstep(.35, 1, q2)) - .5; m = sstep(.75, .95, np.abs(np.sin(an))) * .6 + sstep(.72, .97, t)
            R = 1 / np.sqrt((np.sin(an) / a) ** 2 + (np.cos(an) / b) ** 2) + .055 * swag * np.clip(1 - m, .15, 1) + .06 * hang * np.clip(m, .1, 1)
            hem = .13 + .10 * np.clip(np.cos(an), 0, 1) + .03 * hang; return np.maximum((r - R) * .72, np.maximum(hem - y, y - 2.98))
        v.field(fn, (cx - .62, .05, -.68), (cx + .62, 3.0, .68), .03)
        # the shoe
        shoe(v, (cx + s * .06, 0, cz + .02), yaw * 1.0)
def shoe(v, at, yaw, k=.02, broken=False):
    """1.1 m long, 0.36 broad, 0.25 high, with a round toe cap and S-shaped laces hanging from the instep"""
    c, s_ = math.cos(yaw), math.sin(yaw); at = np.array(at, float); W = lambda x, y, z: tuple(at + np.array([x * c + z * s_, y, z * c - x * s_])); sd = (c, 0, -s_)
    v.tube([W(0, .11, -.34) + (.135, .11), W(0, .13, -.05) + (.15, .135), W(0, .125, .22) + (.170, .125), W(0, .115, .45) + (.180, .115), W(0, .10, .62) + (.150, .10), W(0, .09, .69) + (.09, .075)], .03, side=sd, p=2.4)
    v.tube([W(0, .22, -.10) + (.13, .12), W(0, .27, -.16) + (.14, .14)], .05, side=sd)
    v.tube([W(.182 * math.cos(q), .105 + .105 * math.sin(q), .47) + (.012,) for q in np.linspace(0, math.pi, 16)], .012)      # the toe cap's edge
    for e in (-1, 1): v.tube([W(e * .035, .262, .16) + (.014, .012), W(e * .10, .245, .25) + (.026, .012), W(e * .045, .238, .34) + (.028, .012), W(e * .095, .226, .43) + (.026, .012), W(e * .06, .214, .53) + (.016, .010)], .008, side=sd)
    v.ell(W(0, .265, .15), (.035, .022, .035), .01)
def coat(v):
    # the coat's skirt, whole: falling over the thighs in soft pleats to a waving hem
    def fn(x, y, z):
        t = np.clip((3.2 - y) / .8, 0, 1); an = np.arctan2(x, z); r = np.sqrt(x * x + (z - .01) ** 2); w = vnoise(np.stack([np.ravel(np.cos(an) * 2.2), np.ravel(y * 1.2), np.ravel(np.sin(an) * 2.2)], 1), 23).reshape(x.shape)
        q = an * 3.2 + .28 * np.sin(y * 6 + 3 * w) + .9 * w; q = q - np.floor(q); p = np.where(q < .35, sstep(0, .35, q), 1 - sstep(.35, 1, q)) - .5; a, b = .742 + .080 * t, .405 + .100 * t
        R = 1 / (np.abs(np.sin(an) / a) ** 2.4 + np.abs(np.cos(an) / b) ** 2.4) ** (1 / 2.4) + .05 * p * t; return np.maximum((r - R) * .8, np.maximum(2.42 + .06 * p + .03 * np.sin(an * 5) - y, y - 3.15))
    v.field(fn, (-1.0, 2.25, -.75), (1.0, 3.2, .75), .03)
def build(v):
    trousers(v); coat(v)
    # his right arm down to the hand on the hip
    v.tube([(-1.00, 4.86, -.16, .270, .26), (-1.22, 4.55, -.22, .245, .24), (-1.36, 4.22, -.26, .225, .22), (-1.34, 3.98, -.26, .205, .20), (-1.18, 3.90, -.22, .185, .18), (-.93, 3.86, -.13, .165, .165)], .05, side=(0, 0, 1)); hand(v, (-.56, 3.545, .26), (.85, -.25, .45), (-.3, .45, .85), .115, .25, -1)
    # his left arm bent to the hilt
    v.tube([(.85, 4.84, -.10, .265, .255), (1.02, 4.50, -.13, .24, .235), (1.13, 4.15, -.12, .22, .215), (1.12, 3.92, -.02, .20, .195), (1.03, 3.80, .16, .165, .165), (.88, 3.72, .33, .125, .13), (.80, 3.69, .40, .10, .105)], .05, side=(1, 0, 0))
    for t in np.linspace(.06, .9, 9):       # gathered sleeves
        for P in ([(1.02, 4.50, -.13), (1.13, 4.15, -.12), .245], [(-1.22, 4.55, -.22), (-1.36, 4.22, -.26), .245]):
            a, b = np.array(P[0]), np.array(P[1]); c = a + (b - a) * t; d = (b - a) / np.linalg.norm(b - a); e = np.cross(d, [0, 0, 1.]); e /= np.linalg.norm(e); g = np.cross(d, e); q0 = t * 9; r = P[2] - .03 * t
            v.tube([tuple(c + e * r * math.cos(q) + g * r * math.sin(q) + d * .035 * math.sin(2 * q + q0)) + (.018,) for q in np.linspace(q0, q0 + 4.2, 14)], .02)
    # the sword: grip, disc pommel, guard, and the long scabbard hanging down his left side
    top, end = np.array([.70, 3.93, .47]), np.array([1.02, 1.10, .30]); d = (end - top) / np.linalg.norm(end - top); at = lambda t: top + d * t
    v.tube([tuple(at(.0)) + (.045,), tuple(at(.36)) + (.05,)], .01); v.ell(at(-.04), (.085, .06, .06), .01); v.tube([tuple(at(.38) + [-.16, 0, .0]) + (.035, .04), tuple(at(.38) + [.16, 0, 0]) + (.035, .04)], .01)
    v.tube([tuple(at(.42)) + (.095, .05), tuple(at(1.6)) + (.088, .045), tuple(at(2.80)) + (.080, .04)], .008, p=3.5); v.tube([tuple(at(2.80)) + (.095, .055), tuple(at(2.92)) + (.075, .05)], .01, p=2.5)
    v.tube([tuple(at(.62)) + (.10, .075), tuple(at(.80)) + (.10, .075)], .01, p=3)
    hand(v, (.85, 3.705, .37), (-.75, .02, .45), (.35, .75, .55), .115, .75, 1)
