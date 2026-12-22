"""The boar hunt on the left wall, 7.6 x 4.3 m: elephants drive the herd through the reeds from the left, the king shoots
from his boat in the middle with harpists' boats round him, then stands with a halo, the hunt over; below, elephants
gather and carry off the game. Laid out from itto-taghbostan-kermanshah and kf-7."""
from hunt import *

def build():
    s = Relief('boar', 7.6, 4.3, 134, 61); s.puff([(-3.65, .05), (3.65, .05), (3.65, 4.0), (-3.65, 4.0)], -.09, 0, op='set', smooth=False); z = -.09; R = s.r
    for q in range(520):
        x, y = R.uniform(-3.5, 3.5), R.uniform(.1, 3.4)
        if not (-3.55 < x < -2.4): reed(s, x, y, R.uniform(.25, .5))
    for q in range(26): x = -3.6 + q * .285; s.limb([(x, 3.55, .012, z), (x + .12, 3.97, .012, z)], smooth=False); reed(s, x + .15, 3.5, .4)   # the net fence along the top
    s.groove([(-3.6, 3.52), (3.6, 3.52)], .012, -.02, smooth=False); s.groove([(-2.35, .95), (3.0, .95)], .012, -.02, smooth=False); s.groove([(2.95, .1), (2.95, 3.95)], .012, -.025, smooth=False)
    for j, y in enumerate((3.02, 2.28, 1.55, .8, .12)): elephant(s, -3.05, y, .62, 1, 2, z)
    for j in range(8):   # the herd in ranks, running right
        for q in range(5 if j < 5 else 4): boar(s, -2.2 + q * .37 + (j % 2) * .13 + R.normal() * .03, 3.2 - j * .30 + R.normal() * .02, R.uniform(.25, .3), 1, z)
    boat(s, -.95, 3.15, 1.0, z); [person(s, -1.35 + q * .2, 3.3, .36, z + .02, 1) for q in range(5)]
    boat(s, -.95, 1.75, 1.0, z); [person(s, -1.35 + q * .2, 1.9, .36, z + .02, 1, 'harp') for q in range(5)]
    boat(s, .15, 1.55, 1.05, z + .02); person(s, .12, 1.68, 1.35, z + .03, 1, 'bow', hd=.14); s.hairball(.12, 3.02, .07, z + .06); person(s, -.28, 1.7, .55, z + .02, 1); person(s, .52, 1.7, .5, z + .02, -1)
    s.folds([(-.08, 1.75), (-.05, 2.3)], [(.32, 1.75), (.28, 2.3)], 6, .012, .02)
    boar(s, .98, 2.25, .5, 1, z, .9, True); boar(s, 1.05, 1.55, .55, -1, z, -.7, True)
    boat(s, 1.95, 1.5, .9, z + .02); person(s, 1.92, 1.62, 1.1, z + .03, 1, hd=.12); t = np.linspace(0, 6.283, 22); s.limb([(1.94 + .17 * math.cos(a), 2.58 + .17 * math.sin(a), .014, z + .02) for a in t]); person(s, 1.6, 1.64, .45, z + .02); person(s, 2.25, 1.64, .45, z + .02, -1, 'harp')
    boat(s, .95, 1.0, 1.0, z); [person(s, .55 + q * .2, 1.13, .34, z + .02, 1, 'harp') for q in range(5)]
    for j in range(5):
        for q in range(5): boar(s, .95 + q * .37 + (j % 2) * .13 + R.normal() * .03, 3.25 - j * .22, R.uniform(.2, .24), 1, z)
    for q in range(7): elephant(s, -1.75 + q * .68, .1, .46, 1, 1, z)
    for q in range(9): boar(s, -2.2 + q * .55, .62, .27, 1, z)
    for y in np.arange(.15, 3.4, .42): person(s, 3.2, y, .38, z, -1); person(s, 3.42, y + .1, .36, z, -1)
    s.puff([(-3.8, 4.05), (3.8, 4.05), (3.8, 4.3), (-3.8, 4.3)], 0, .1, .03, smooth=False)
    s.crack([(-1.6, 4.0), (-1.75, 2.6), (-1.4, 1.2), (-1.55, .1)], .015, .03); s.crack([(1.4, 4.0), (1.3, 2.7), (1.5, 1.2)], .012, .02); s.weather(.8, 1.0, .8); return s
