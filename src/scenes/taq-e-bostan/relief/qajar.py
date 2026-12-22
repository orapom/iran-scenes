"""The painted Qajar relief of the 1820s cut above the boar hunt, 4.3 x 3.3 m: the seated governor, two princes and a
chamberlain in a pointed niche. Its inscriptions are left as plain bands. Traced by eye from itto-taqe-bostan-rock-reliefs-2020."""
from kit import *
BLUE, RED, GREEN, WHITE, PINK, DARK, GOLD = (.80, .92, 1.14), (.88, .50, .48), (.50, .84, .74), (1.12, 1.14, 1.16), (1.04, .86, .80), (.42, .42, .46), (1.05, .9, .66)

def build():
    s = Relief('qajar', 4.4, 3.4, 170, 81); k = 4.0 / 690; f = lambda x, y: ((x - 400) * k, (585 - y) * k + .06); F = lambda P: [f(*p[:2]) + tuple(q * k for q in p[2:3]) + tuple(p[3:]) for p in P]; z = -.12
    field = F([(68, 580), (62, 300), (70, 150), (130, 70), (240, 30), (430, -25), (560, 40), (690, 130), (728, 230), (745, 480), (750, 580)]); s.puff(field, z, 0, op='set', smooth=False); m = s.mask(field); blot = np.clip((s.noise(1.4, 4, 3) - .42) * 5, 0, 1)[..., None]; s.c = np.where(m[..., None], s.c * (1 - blot + blot * np.array(BLUE)), s.c * .92)
    # the frame round it, with its plain inscription band, and the cartouche
    fr = field[:-1]; s.limb([p + (.035, .0) for p in fr], smooth=False); s.puff(F([(350, 60), (372, 28), (430, 34), (500, 48), (524, 100), (500, 148), (440, 158), (380, 140), (350, 110)]), z + .01, .07, .03, smooth=False, col=(.72, .84, 1.02)); s.puff(F([(425, 24), (442, 40), (425, 55), (410, 40)]), z + .03, .06, .02, smooth=False, col=RED)
    def man(x, w, top, foot, coat, turn, hat='tall', skirt=1.0, beardlen=.3, dark=False, hh=50):
        sh = top + hh * 1.9; wst = sh + (foot - sh) * .33; h = foot - 22
        s.puff(F([(x - w * .32, wst - 8), (x + w * .32, wst - 8), (x + w * .55, (wst + h) / 2), (x + w * .74 * skirt, h - 12), (x, h + 4), (x - w * .74 * skirt, h - 12), (x - w * .55, (wst + h) / 2)]), z, .15, .1, col=coat); s.folds(F([(x - w * .2, wst + 6), (x - w * .66 * skirt, h - 6)]), F([(x + w * .2, wst + 6), (x + w * .66 * skirt, h - 6)]), 13, .012, .022); s.groove(F([(x - w * .72 * skirt, h - 16), (x, h - 2), (x + w * .72 * skirt, h - 16)]), .012, -.02)
        s.puff(F([(x - w * .5, sh + 8), (x - w * .18, sh - 8), (x + w * .18, sh - 8), (x + w * .5, sh + 8), (x + w * .4, wst - 10), (x + w * .28, wst + 4), (x - w * .28, wst + 4), (x - w * .4, wst - 10)]), z + .01, .16, .1, col=coat); s.limb(F([(x - w * .28, wst, 8, z + .1), (x, wst + 4, 9, z + .13), (x + w * .28, wst, 8, z + .1)]), col=GOLD)
        s.limb(F([(x - w * .46, sh + 16, 15, z + .06), (x - w * .52, (sh + wst) / 2 + 8, 14, z + .08), (x - w * .1, wst - 6, 10, z + .15)]), col=coat); s.limb(F([(x + w * .46, sh + 16, 15, z + .06), (x + w * .52, (sh + wst) / 2 + 8, 14, z + .08), (x + w * .12, wst - 4, 10, z + .15)]), col=coat)
        s.limb(F([(x - w * .12, wst, 6, z + .16), (x + w * .1, wst + 30, 5, z + .16), (x + w * .34, wst + 95, 5, z + .13)]), col=GOLD); s.ell(*f(x - 14, foot - 8), .11, .05, z, .08, col=DARK); s.ell(*f(x + 16, foot - 6), .11, .05, z, .08, col=DARK)
        s.head(*f(x, top + hh * 1.25), hh * k * 1.1, z + .04, turn, True, beardlen)
        if hat == 'tall': s.puff(F([(x - 20, top + 46), (x + 20, top + 46), (x + 21, top + 4), (x + 8, top - 6), (x - 8, top - 6), (x - 21, top + 4)]), z + .05, .15, .06, col=GOLD); s.puff(F([(x - 4, top), (x + 6, top), (x + 10, top - 30), (x, top - 36)]), z + .06, .07, .03, col=DARK); [s.bump(*f(x - 14 + q * 7, top + 38 - 10 * (q % 2)), .015, .014) for q in range(5)]
        else: s.puff(F([(x - 20, top + 46), (x + 20, top + 46), (x + 12, top + 10), (x - 2, top - 16), (x - 14, top + 8)]), z + .05, .14, .06, col=RED)
        if dark: s.puff(F([(x - 16, top + 70), (x + 16, top + 70), (x + 14, top + 160), (x, top + 200), (x - 14, top + 160)]), z + .15, .07, .04, col=DARK)
    man(165, 112, 128, 556, PINK, .4, 'cone', 1.05); man(385, 100, 176, 584, WHITE, .4); man(680, 80, 256, 570, GREEN, -.5, hh=40, skirt=.9)
    for a, b in (((585, 420), (608, 585)), ((632, 420), (655, 575)), ((512, 500), (520, 575))): s.limb(F([a + (7, z + .03), b + (7, z + .03)]), smooth=False, col=WHITE)
    s.limb(F([(590, 540, 6, z + .02), (645, 520, 6, z + .02)]), smooth=False, col=WHITE); man(558, 124, 140, 552, RED, 0, beardlen=.6, dark=True, hh=54, skirt=.72); s.limb(F([(440, 352, 6, z + .12), (500, 366, 6, z + .16), (560, 360, 6, z + .18)]), col=GOLD)
    s.crack([f(255, 40), f(262, 200), f(200, 400), f(215, 560)], .03, .08); s.crack([f(340, 40), f(280, 230), f(225, 560)], .03, .08); s.stain([f(300, 150), f(240, 520)], .2, .75, (.6, .8, 1)); s.weather(.6, .7, .7); return s
