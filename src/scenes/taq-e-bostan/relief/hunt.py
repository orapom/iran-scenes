"""Small beasts and people for the two hunting walls, each a few volumes; x, y is the ground under the middle, h its height."""
from kit import *

def person(s, x, y, h, z=0, d=1, arms='rest', hat=True, hd=.05):
    s.puff([(x - .16 * h, y), (x + .16 * h, y), (x + .13 * h, y + .42 * h), (x + .15 * h, y + .76 * h), (x - .15 * h, y + .76 * h), (x - .13 * h, y + .42 * h)], z, hd, .07 * h); s.ell(x + d * .02 * h, y + .87 * h, .085 * h, .11 * h, z + .015, hd * .9)
    if hat: s.ell(x, y + .98 * h, .08 * h, .05 * h, z + .02, hd * .8)
    s.folds([(x - .13 * h, y), (x - .1 * h, y + .4 * h)], [(x + .13 * h, y), (x + .1 * h, y + .4 * h)], 4, .012 * h + .002, .01)
    if arms == 'bow':
        s.limb([(x - d * .1 * h, y + .68 * h, .045 * h, z + .03), (x + d * .38 * h, y + .7 * h, .03 * h, z + .03)]); s.limb([(x - d * .12 * h, y + .69 * h, .045 * h, z + .03), (x - d * .3 * h, y + .66 * h, .035 * h, z + .03), (x - d * .02 * h, y + .73 * h, .03 * h, z + .04)])
        s.limb([(x + d * .2 * h, y + .97 * h, .012 * h, z + .02), (x + d * .36 * h, y + .88 * h, .016 * h, z + .02), (x + d * .4 * h, y + .7 * h, .018 * h, z + .02), (x + d * .36 * h, y + .52 * h, .016 * h, z + .02), (x + d * .2 * h, y + .43 * h, .012 * h, z + .02)])
    elif arms == 'harp': s.limb([(x + d * .1 * h, y + .3 * h, .02 * h, z + .04), (x + d * .3 * h, y + .75 * h, .025 * h, z + .03), (x + d * .2 * h, y + .95 * h, .02 * h, z + .03)]); s.limb([(x - d * .08 * h, y + .66 * h, .04 * h, z + .03), (x + d * .2 * h, y + .55 * h, .03 * h, z + .04)])
    else: s.limb([(x - d * .1 * h, y + .68 * h, .04 * h, z + .03), (x + d * .12 * h, y + .52 * h, .035 * h, z + .04), (x + d * .14 * h, y + .6 * h, .03 * h, z + .04)])

def elephant(s, x, y, h, d=1, riders=2, z=0):
    f = lambda a, b: (x + d * a * h, y + b * h)
    for a, r in ((-.36, .09), (-.2, .08), (.12, .085), (.26, .09)): s.limb([f(a, .4) + (r * h, z), f(a + .02, .02) + (r * .85 * h, z + .01)])
    s.ell(*f(-.04, .55), .46 * h, .27 * h, z + .01, .08, d * .06); s.ell(*f(.42, .6), .2 * h, .2 * h, z + .03, .08); s.ell(*f(.3, .58), .1 * h, .16 * h, z + .08, .03)
    s.limb([f(.52, .62) + (.08 * h, z + .04), f(.62, .4) + (.06 * h, z + .04), f(.62, .16) + (.045 * h, z + .03), f(.54, .06) + (.03 * h, z + .03)]); s.limb([f(.54, .45) + (.02 * h, z + .07), f(.68, .42) + (.012 * h, z + .06)]); s.limb([f(-.48, .6) + (.02 * h, z + .02), f(-.54, .3) + (.012 * h, z + .02)])
    for q in range(riders): person(s, *f(-.12 + q * .3, .72), .5 * h, z + .02, d)

def boar(s, x, y, h, d=1, z=0, rot=0, big=False):
    c, n = math.cos(rot), math.sin(rot); f = lambda a, b: (x + d * (a * c - b * n) * h, y + (a * n + b * c) * h)
    for a, e in ((-.55, -.75), (-.4, -.3), (.3, .15), (.42, .62)): s.limb([f(a, .42) + (.09 * h, z), f((a + e) / 2, .22) + (.06 * h, z), f(e, .02) + (.04 * h, z)])
    s.ell(*f(-.08, .58), .68 * h, .3 * h, z + .005, .05 + .06 * big, d * (rot + .05)); s.ell(*f(.4, .62), .3 * h, .3 * h, z + .01, .06 + .06 * big, d * rot)
    s.limb([f(.6, .6) + (.17 * h, z + .02), f(.92, .44) + (.08 * h, z + .02)]); s.ell(*f(.56, .84), .07 * h, .11 * h, z + .02, .04, d * (rot - .4)); s.limb([f(-.7, .68) + (.02 * h, z + .01), f(-.86, .56) + (.015 * h, z + .01)])
    for q in range(7): s.groove([f(-.6 + q * .16, .86), f(-.55 + q * .16, .96 - abs(q - 3) * .02)], .02 * h + .002, -.012)
    if big: s.folds([f(-.6, .4), f(.5, .42)], [f(-.55, .84), f(.45, .88)], 5, .012, .012)

def deer(s, x, y, h, d=1, z=0, horns=True):
    f = lambda a, b: (x + d * a * h, y + b * h)
    for a, e in ((-.38, -.62), (-.28, -.4), (.2, .42), (.28, .62)): s.limb([f(a, .48) + (.055 * h, z), f((a + e) / 2, .25) + (.03 * h, z), f(e, .04) + (.022 * h, z)])
    s.ell(*f(-.05, .55), .42 * h, .16 * h, z + .005, .05, d * .08); s.limb([f(.28, .6) + (.1 * h, z + .01), f(.46, .84) + (.055 * h, z + .015), f(.62, .84) + (.035 * h, z + .015)])
    if horns:
        for q in (0, 1): s.limb([f(.44, .9) + (.016 * h, z + .01), f(.3 - q * .1, 1.02) + (.014 * h, z + .01), f(.16 - q * .14, 1.2) + (.008 * h, z + .01)]); s.limb([f(.3 - q * .1, 1.02) + (.012 * h, z + .01), f(.36 - q * .1, 1.18) + (.007 * h, z + .01)])

def horse(s, x, y, h, d=1, z=0, rider=True, arms='rest', gallop=True, k=1.0):
    f = lambda a, b: (x + d * a * h, y + b * h); st = .22 if gallop else .02
    for a, e in ((-.4, -.42 - st), (-.3, -.26 - st), (.24, .26 + st), (.32, .36 + st)): s.limb([f(a, .4) + (.07 * h, z), f((a + e) / 2 + .03, .22) + (.036 * h, z), f(e, .03) + (.03 * h, z)])
    s.ell(*f(-.04, .5), .44 * h, .19 * h, z + .005, .07 * k, d * .05); s.limb([f(.28, .55) + (.14 * h, z + .02), f(.46, .82) + (.09 * h, z + .02), f(.66, .74) + (.05 * h, z + .02)]); s.limb([f(-.46, .56) + (.05 * h, z + .01), f(-.62, .4) + (.05 * h, z + .01), f(-.6, .18) + (.02 * h, z + .01)])
    if rider: person(s, *f(.0, .55), .72 * h, z + .035, d, arms, hd=.06 * k); s.limb([f(.0, .6) + (.06 * h, z + .07), f(.1, .3) + (.04 * h, z + .06)])

def reed(s, x, y, h):
    b = s.r.normal() * .06; P = [(x, y), (x + b * .4, y + h * .5), (x + b, y + h)]; s.groove(P, .007, -.014)
    for q in range(5): t = .35 + q * .14; sd = 1 if q % 2 else -1; s.groove([(x + b * t, y + h * t), (x + b * t + sd * .05, y + h * t + .06)], .006, -.012)

def boat(s, x, y, w, z=0):
    s.puff([(x - w / 2 - .06, y + .3), (x - w / 2, y + .05), (x - w * .3, y), (x + w * .3, y), (x + w / 2, y + .05), (x + w / 2 + .06, y + .3), (x + w * .4, y + .2), (x - w * .4, y + .2)], z + .02, .08, .06); s.groove([(x - w * .45, y + .12), (x + w * .45, y + .12)], .01, .02, smooth=False)
