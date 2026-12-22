"""The stag hunt on the right wall, 7.6 x 4.3 m, lower in relief and never finished: the king on horseback under a parasol
with his ranks of attendants, musicians on their stand, the deer driven through the nets, riders after them, camels
carrying the game away. Laid out from pb-155456755, kf-4 and the wide photos of the wall."""
from hunt import *

def build():
    s = Relief('stag', 7.6, 4.3, 134, 71); s.puff([(-3.65, .05), (3.65, .05), (3.65, 4.0), (-3.65, 4.0)], -.07, 0, op='set', smooth=False); z = -.07
    for x in (-2.2, 2.35): s.groove([(x, .1), (x, 3.95)], .012, -.025, smooth=False)
    for x0, x1 in ((-3.6, -2.25), (2.4, 3.6)):   # the netted pens on both sides
        for q in range(9): s.groove([(x0, .1 + q * .45), (x1, .55 + q * .45)], .005, -.008, smooth=False); s.groove([(x0, .55 + q * .45), (x1, .1 + q * .45)], .005, -.008, smooth=False)
    # the king and his umbrella, his men in ranks, the stand of musicians
    horse(s, .1, 2.75, .95, 1, z, True, gallop=False, k=1.5); s.limb([(-.15, 3.4, .014, z + .03), (-.12, 3.9, .014, z + .03)]); s.puff([(-.5, 3.82), (.28, 3.82), (.1, 3.96), (-.1, 4.0), (-.32, 3.96)], z + .03, .07, .06); person(s, -.45, 2.78, .75, z + .01, 1)
    for j in range(3):
        for q in range(5): person(s, 1.0 + q * .24, 3.42 - j * .42, .4, z, -1)
    s.puff([(-2.05, 2.8), (-1.0, 2.8), (-1.0, 2.88), (-2.05, 2.88)], z, .05, .03, smooth=False); [person(s, -1.95 + q * .2, 2.9, .4, z, 1, 'harp') for q in range(5)]; [person(s, -1.95 + q * .2, 3.4, .4, z, 1) for q in range(5)]; s.limb([(-2.1, 2.3, .02, z + .01), (-2.0, 3.8, .02, z + .01)], smooth=False)
    horse(s, -.1, 1.55, .8, 1, z, True, 'bow', True, 1.3); horse(s, -1.3, 1.6, .55, 1, z); horse(s, -1.5, .95, .55, 1, z)
    for j in range(6):
        for q in range(4): deer(s, .85 + q * .42 + (j % 2) * .14, 2.15 - j * .37 + s.r.normal() * .03, .37, 1, z, q % 2 == 0)
    for q in range(5): deer(s, -1.7 + q * .5, .2, .38, 1, z)
    for y in (.3, 1.1, 1.9, 2.7): horse(s, 3.0, y, .42, -1, z); 
    for y in (.3, 1.0, 1.7, 2.4, 3.1): elephant(s, -2.95, y, .48, 1, 1, z)
    horse(s, .4, .75, .5, 1, z); horse(s, -.4, .75, .5, 1, z)
    s.puff([(-3.8, 4.05), (3.8, 4.05), (3.8, 4.3), (-3.8, 4.3)], 0, .1, .03, smooth=False)
    s.crack([(-2.6, 4.0), (-2.3, 2.4), (-2.6, .3)], .012, .03); s.weather(1, 1.2, .9); return s
