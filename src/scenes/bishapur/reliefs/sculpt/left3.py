# Relief III, left: five rows of horsemen, each at the place read off the unrolled photos (w02, w03, w07, w08).
from small import *
HEADS4 = [.32, .67, 1.02, 1.34, 1.64, 2.02, 2.36, 2.69, 3.03, 3.37, 3.68, 4.04, 4.38, 4.70, 5.00]
NECKS4 = [.42, .78, 1.15, 1.47, 1.80, 2.12, 2.47, 2.80, 3.13, 3.49, 3.84, 4.18, 4.50, 4.81, 5.13]
NECKS5 = [.42, .78, 1.14, 1.47, 1.81, 2.12, 2.46, 2.79, 3.13, 3.48, 3.83, 4.16, 4.50, 4.84, 5.19]
HEADS2 = [.15, .50, .84, 1.19, 1.51, 1.86, 2.20, 2.54, 2.88, 3.20, 3.58, 3.97, 4.32, 4.66, 5.00]
NECKS2 = [.29, .65, 1.02, 1.34, 1.68, 2.02, 2.34, 2.67, 3.00, 3.33, 3.70, 4.08, 4.46, 4.80, 5.14]
HEADS1 = [.20, .55, .92, 1.27, 1.64, 2.00, 2.36, 2.72, 3.10, 3.46, 3.83, 4.18, 4.55, 4.92]
NECKS1 = [.30, .62, .98, 1.32, 1.67, 2.05, 2.41, 2.80, 3.20, 3.56, 3.95, 4.29, 4.68, 5.08]
HEADS3 = [.14, .50, .88, 1.25, 1.62, 2.00, 2.38, 2.72, 3.12, 3.50, 3.86, 4.25, 4.64, 5.00]
NECKS3 = [.28, .63, .98, 1.37, 1.75, 2.12, 2.50, 2.87, 3.24, 3.62, 4.00, 4.36, 4.72, 5.12]

def first(p, X, y, k=1.0, z=.05):
    """the hindmost horse, seen whole: its rump at the panel's edge, the shaggy trouser leg of its rider hanging before it"""
    c = lambda *P: X(*[(a[0], y + a[1] * k, *a[2:]) for a in P])
    leg(p, c((.06, .30, .075), (.03, .20, .045), (.05, .10, .026), (.04, .04, .024)), c((.09, .015))[0], z, 0, .8, True); leg(p, c((.17, .28, .06), (.19, .18, .036), (.165, .08, .025), (.175, .04, .022)), c((.22, .015))[0], z - .01, 0, .8, True)
    B = Body(p, z + .06, .05).tube(c((.05, .34, .125), (.20, .34, .125), (.40, .33, .12)), .75).put(); stroke(p, c((.0, .46), (.10, .43), (.22, .45), (.34, .47)), .022, .02, B.mask)
    for i in range(4): stroke(p, c((.03 + .055 * i, .475), (.05 + .055 * i, .435), (.075 + .055 * i, .46)), .020, .014, B.mask)
    B = Body(p, z + .16, .04).tube(c((.27, .52, .055), (.315, .40, .068), (.335, .26, .062), (.315, .13, .046), (.325, .05, .030)), .85).put()
    for i in range(12): v = .47 - .030 * i; stroke(p, c((.370 - .003 * i, v + .02), (.325, v), (.285, v - .03), (.262 + .003 * i, v - .055)), -.026, .013, B.mask); stroke(p, c((.370 - .003 * i, v + .034), (.325, v + .014), (.285, v - .016), (.262 + .003 * i, v - .041)), .018, .012, B.mask)
    Body(p, z + .14, .01).tube(c((.325, .05, .026), (.37, .02, .024), (.41, .015, .014)), .8).put()

def row(main, heads, necks, y, k=1.0, z=0.0, hats=('tall', 'bare', 'bun', 'tall', 'bare', 'tall', 'tall'), first_on=True, last=None, u1=5.5, deep=.70, **kw):
    y = y if callable(y) else (lambda u, _=y: _)
    if first_on:
        with at(main, 0, .6, y(.2) - .02, y(.2) + 1.0, z=z, deep=deep) as (p, X): first(p, X, y(.2), k)
    for i, (h, n) in enumerate(zip(heads, necks)):
        # from the front of the column backwards each horse lies over the rider's lap behind it
        with at(main, h - .40, h + .30, y(h) + .45, y(h) + 1.25 * k, z=z, deep=deep) as (p, X):
            o = dict(kw); f = o.pop('special', {}).get(i, {}); o.update(f); rider(p, X, h, y(h), k, hat=hats[(i * 3 + int(y(0) * 2)) % len(hats)], seed=i + int(y(0) * 10), beard=(.5, .3, .6, .25)[(i * 5 + int(y(0))) % 4], fist=i % 3 != 1, **o)
    for i, n in enumerate(necks):
        with at(main, n - .06, min(n + .42, u1), y(n) - .02, y(n) + .82 * k, z=z, deep=deep) as (p, X): horse(p, X, n, y(n), k, seed=i + int(y(0) * 7), bend=(.0, .13, -.09, .05, .17, -.05, .09, -.12, .02)[(i * 4 + int(y(0) * 3)) % 9])

FLOOR = {1: lambda u: 6.02 + .018 * u, 2: lambda u: 4.585 + .016 * u, 3: lambda u: 2.655 + .020 * u, 4: lambda u: 1.36 + .004 * u, 5: lambda u: 0.0}
def left(main):
    row(main, HEADS1, NECKS1, FLOOR[1], 1.02); row(main, HEADS2, NECKS2, FLOOR[2], 1.00)
    row(main, HEADS3, NECKS3, FLOOR[3], 1.16, special={i: dict(ribbon=True) for i in (3, 4, 5, 6, 7, 8, 9)} | {i: dict(curl=True) for i in (8, 9, 10, 11, 12, 13)})
    row(main, HEADS4, NECKS4, FLOOR[4], .985); row(main, [n - .11 for n in NECKS5], NECKS5, FLOOR[5], .99)
