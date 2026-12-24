# The body's volumes, from sections fitted to its outline in six solved photos (metres; y up from the feet's base, he faces
# +z, his left is +x). `era`: 'today' as it stands, 'complete' with arms, sword, trousers and shoes. One body for both.
import numpy as np, math
from sdfkit import Vol, fbm, facets, vnoise, hewn
def N3(x, y, z): return np.stack([np.ravel(x), np.ravel(y), np.ravel(z)], 1)
def rough(x, y, z, amp, f, seed=0, near=None):
    """broken limestone: struck faces of two sizes and grit"""
    if near is not None:        # only where the surface can be (`near`: the plain shape's distance)
        out = np.zeros(np.shape(x), np.float32); k = np.broadcast_to(np.abs(near) < amp * 1.6 + .02, out.shape); X = [np.broadcast_to(q, out.shape)[k] for q in (x, y, z)]
        if k.any(): out[k] = rough(*X, amp, f, seed)
        return out
    p = N3(x, y, z); return (amp * (.45 * facets(p * f, seed) + .22 * facets(p * f * 2.3, seed + 9) + .8 * hewn(p * f * .8, seed + 5, 4) + .35 * fbm(p * f * 2.5, 3, seed + 3))).reshape(np.shape(x))
def cut(v, c, n, r, amp=.05, f=5, seed=0, k=.0):
    """break off what lies beyond the plane through c with outward normal n, within r of c, leaving a rough face"""
    c = np.array(c, float); n = np.array(n, float); n /= np.linalg.norm(n)
    def fn(x, y, z):
        d = -((x - c[0]) * n[0] + (y - c[1]) * n[1] + (z - c[2]) * n[2]); return np.maximum(d + rough(x, y, z, amp, f, seed, d), np.sqrt((x - c[0]) ** 2 + (y - c[1]) ** 2 + (z - c[2]) ** 2) - r)
    v.field(fn, c - r, c + r, k, 'cut')

def torso(v):
    # the blouse from its hem over the belt up to the shoulders; the hips flaring under the belt
    v.tube([(.00, 3.80, .035, .628, .368), (0, 3.95, .04, .618, .372), (0, 4.15, .04, .600, .370), (-.005, 4.40, .02, .625, .395), (-.01, 4.65, .00, .69, .42), (-.02, 4.88, -.03, .73, .41), (-.02, 5.05, -.05, .66, .33)], .05, p=2.35, n=110)
    v.ell((-.24, 4.72, .20), (.36, .34, .20), .12); v.ell((.24, 4.72, .20), (.36, .34, .20), .12)      # the chest, softly
    v.tube([(-.80, 5.045, -.12, .275, .27), (-.48, 5.185, -.06, .285, .26), (0, 5.20, -.03, .27, .26), (.48, 5.185, -.04, .285, .26), (.76, 5.05, -.08, .275, .27)], .10)
    v.tube([(0, 5.05, -.02, .50, .30), (0, 5.28, .0, .43, .30), (0, 5.45, .02, .345, .30), (0, 5.75, .03, .31, .27)], .10)      # the neck
    v.clip(lambda x, y, z: y - (3.80 + .016 * np.sin(x * 19 + 2 * z) * np.sin(x * 7 + 1) + .5 * rough(x, y, z, .03, 6, 40, y - 3.80)), (-.8, 3.4, -.6), (.8, 3.95, .6))
    # under the hem: waist, belt, hips and the coat's skirt
    v.tube([(.02, 3.90, .03, .53, .29), (.02, 3.76, .03, .570, .315), (.02, 3.60, .035, .650, .370), (.02, 3.40, .025, .72, .405), (.02, 3.15, .02, .765, .425), (.01, 2.90, .02, .765, .435), (.0, 2.72, .01, .74, .42)], .012, p=2.5, n=110)

LEG = {-1: (-.395, .075), 1: (.36, -.03)}
def octagon(v, s, y0, y1, a0, a1, b0, b1, turn, c0, c1, yaw=0.0):
    """a faceted concrete leg: eight flat sides, tapering"""
    A = [math.radians(turn + 45 * i) for i in range(8)]
    def fn(x, y, z):
        t = np.clip((y - y0) / (y1 - y0), 0, 1); a = a0 + (a1 - a0) * t; b = b0 + (b1 - b0) * t; dx = x - c0[0] - (c1[0] - c0[0]) * t; dz = z - c0[1] - (c1[1] - c0[1]) * t; X = (dx * math.cos(yaw) + dz * math.sin(yaw)) / a; Z = (dz * math.cos(yaw) - dx * math.sin(yaw)) / b
        d = np.max([X * math.cos(q) + Z * math.sin(q) for q in A], 0) - .95; d = d * np.minimum(a, b) + .0035 * fbm(N3(x, y * .4, z) * 9, 2, 5 + s).reshape(x.shape)
        return np.maximum(d, np.maximum(y - y1, y0 - y))
    lo = (min(c0[0], c1[0]) - max(a0, a1) * 1.15, y0 - .03, min(c0[1], c1[1]) - max(b0, b1) * 1.15); hi = (max(c0[0], c1[0]) + max(a0, a1) * 1.15, y1 + .03, max(c0[1], c1[1]) + max(b0, b1) * 1.15)
    v.field(fn, lo, hi, .004)
def concrete(v):
    # (his right leg faces a little to his right, the left one to his left)
    octagon(v, -1, .55, 2.95, .262, .385, .200, .300, 22.5, (-.375, .075), (-.405, .055), .50)
    octagon(v, -1, -.04, .60, .205, .222, .140, .150, 10, (-.385, .05), (-.370, .06), .2)
    octagon(v, 1, .62, 2.34, .236, .285, .165, .225, 18, (.372, -.04), (.345, -.055), -.45)
    octagon(v, 1, -.04, .64, .196, .222, .140, .160, 18, (.393, .0), (.376, -.035), -.40)
    # the inner strip of his right leg, set back from the rest, and the cement between the legs
    v.box((-.155, 1.66, .03), (.075, 1.06, .175), rnd=.012, k=.004)
    v.box((-.03, 2.60, -.02), (.16, .13, .22), rnd=.05, k=.02)
    # lumps of plaster round both ankles
    def ring(x, y, z):
        p = N3(x, y, z); n = fbm(p * 7, 3, 4).reshape(x.shape); return np.sqrt(((x + .385) / 1.12) ** 2 + ((z - .075) / .86) ** 2) - (.246 + .020 * n) + 5 * (y - .585 - .02 * n) ** 2
    v.field(ring, (-.70, .46, -.20), (-.08, .70, .36), .02)
    def scab(x, y, z):
        p = N3(x, y, z); n = fbm(p * 6, 3, 14).reshape(x.shape); return np.sqrt((x - .39) ** 2 + ((z + .015) / .86) ** 2) - (.222 + .020 * n) + .55 * (y - .74) ** 2
    v.field(scab, (.08, .30, -.30), (.70, 1.15, .28), .02)

def skirt(v, era):
    # the coat's skirt: over his right thigh it breaks off at ~2.80, over his left the thigh's own stone goes on to 2.24
    v.tube([(-.36, 3.05, .04, .385, .37), (-.375, 2.80, .045, .375, .355), (-.385, 2.62, .05, .36, .345)], .05, p=2.4)
    v.tube([(.33, 3.05, -.01, .385, .38), (.335, 2.70, -.03, .335, .33), (.355, 2.45, -.04, .342, .29), (.362, 2.18, -.045, .340, .28), (.362, 1.90, -.045, .340, .28)], .05, p=2.5, n=60)
    if era == 'today':
        # hems: a ragged edge, lower at the back and side of his right thigh; the block of his left one cut straight
        hemR = lambda x, y, z: (2.84 - .07 * np.clip((x + .72) / .5, 0, 1) - .26 * np.clip((.16 - z) / .15, 0, 1) - .15 * np.clip((x + .20) / .04, 0, 1) + .012 * np.sin(x * 31)) - y
        v.clip(lambda x, y, z: -hemR(x, y, z) - .7 * rough(x, y, z, .04, 6, 2, hemR(x, y, z)), (-1.05, 2.2, -.65), (-.045, 3.0, .65))
        v.clip(lambda x, y, z: y - (2.235 + .012 * np.sin(x * 21) + .010 * np.sin(z * 17) + .06 * np.clip((x - .52) / .1, 0, 1)) - rough(x, y, z, .018, 9, 4, (y - 2.26) * .5), (-.045, 1.45, -.65), (1.1, 2.5, .65))
        # the gap between the legs
        v.tube([(.012, 2.15, -.7, .055, .36), (.012, 2.15, .7, .055, .42)], .03, 'cut', side=(1, 0, 0), p=3)

def forearm(v, era, cuffs=True):
    # the right hand on the hip: forearm along the waist, the elbow's stump standing out to his right
    v.tube([(-.93, 3.86, -.13, .165, .165), (-.86, 3.76, -.04, .178, .172), (-.72, 3.66, .10, .170, .165), (-.58, 3.56, .25, .135, .145), (-.46, 3.49, .325, .10, .12)], .035, side=(0, 1, 0))
    v.tube([(-.50, 3.52, .31, .085, .10), (-.36, 3.44, .375, .07, .055), (-.26, 3.40, .395, .05, .035)], .03, side=(0, 1, 0))
    v.tube([(-.52, 3.42, .31, .05, .05), (-.44, 3.35, .355, .035, .03)], .02)
    for i, t in enumerate((0, .28, .52, .8) if cuffs else ()):        # the sleeve gathered at the elbow
        a = np.array([-.93, 3.86, -.13]) * (1 - t) + np.array([-.80, 3.715, .02]) * t; r = .172 + .004 * i; d = np.array([.40, -.46, .50]); d /= np.linalg.norm(d); e = np.cross(d, [0, 1., 0]); e /= np.linalg.norm(e); g = np.cross(d, e)
        v.tube([tuple(a + e * r * math.cos(q) + g * r * math.sin(q)) + (.014,) for q in np.linspace(0, 2 * math.pi, 14)], .02)
def arms(v, era):
    # both upper arms: shoulder balls and the sleeves' stumps; his right one was held out to reach the hip
    if era == 'complete': v.tube([(-.80, 4.98, -.12, .285, .275), (-1.00, 4.86, -.16, .27, .26)], .09, side=(0, 0, 1))
    else: v.tube([(-.80, 4.98, -.12, .285, .275), (-1.00, 4.86, -.16, .275, .265), (-1.22, 4.66, -.20, .265, .26), (-1.45, 4.42, -.23, .26, .25)], .09, side=(0, 0, 1))
    v.tube([(.76, 5.00, -.08, .285, .275), (.85, 4.84, -.10, .265, .255), (.89, 4.64, -.115, .235, .23), (.91, 4.38, -.12, .225, .22)], .09, side=(0, 0, 1))
    if era == 'complete': return
    cut(v, (-1.155, 4.65, -.20), (-.70, -.58, .42), .75, .115, 4.6, 3); cut(v, (-1.0, 4.44, -.26), (-.05, -.97, .2), .40, .06, 5, 7)
    cut(v, (.93, 4.545, -.12), (.18, -1, .02), .50, .055, 4.5, 11); cut(v, (1.14, 4.62, -.16), (.9, -.45, -.1), .3, .05, 5, 12)

# the back's board of two pleated ribbons, read off night-startrail with its solved camera: edges by height (his left edge, the
# line between the two, his right edge), 19 pleats a side from y 4.07 to 5.65, each standing out at its top; plain hem below, two flat strips above
RB = dict(y=[3.80, 4.08, 4.60, 5.10, 5.62, 6.05], l=[.40, .385, .330, .275, .222, .200], m=[.155, .145, .115, .085, .055, .015], r=[-.47, -.450, -.395, -.345, -.292, -.270], z=[-.405, -.412, -.455, -.485, -.510, -.475])
PLEAT = (4.075, 5.655, 19)
def board(x, y, z):
    e = {k: np.interp(y, RB['y'], RB[k]) for k in 'lmrz'}; y0, y1, n = PLEAT; h = (y1 - y0) / n; left = x > e['m']
    w = .10 * np.sin(y * 9.1) + .06 * np.sin(y * 23 + 1); ph = (y - y0) / h + np.where(left, .22, 0) + .10 * w + .10 * np.where(left, (x - e['m']), (x - e['m']) * .8) ; t = ph - np.floor(ph)
    k = .62 + .38 * np.sin(np.floor(ph) * 2.4 + 3.1 * left) * np.sin(x * 7 + np.floor(ph) * 1.7); saw = np.where(t < .82, (t / .82) ** 1.35, (1 - t) / .18) * k; mid = (y > y0 - .3 * h) & (y < y1 + .2 * h)
    out = np.where(mid, .044 * saw - .010, np.where(y < y0, .012, -.012 + .006 * np.where(left, 1, 0))) - .030 * np.exp(-((x - e['m']) / .009) ** 2) - np.where(left, .006, 0)
    side = np.maximum(x - e['l'], e['r'] - x) + .020 * np.where(mid, 1 - saw, 0) + .006 * np.sin(y * 41); d = np.maximum(e['z'] - out - z, z + .20); return np.maximum(np.maximum(d * .80, side), np.maximum(3.945 - y, y - 6.05))
def ribbons_back(v): v.field(board, (-.56, 3.90, -.72), (.48, 5.79, -.18), .010)
def sword_remains(v):
    # what is left of the scabbard and hilt with the coat's torn edge on his left hip: rough lumps down to the thigh
    v.tube([(.64, 3.62, -.04, .06, .12), (.72, 3.45, -.04, .09, .16), (.765, 3.25, -.05, .105, .17), (.755, 3.00, -.07, .105, .17), (.70, 2.75, -.09, .10, .16), (.62, 2.45, -.11, .085, .15), (.57, 2.27, -.12, .06, .13)], .05, p=2.6)

def knot(v):
    # the slanting strap's knot in front of his left hip, one loop lying out to his left
    v.ell((.525, 3.345, .400), (.045, .042, .045), .015); v.tube([(.55, 3.35, .395, .022, .03), (.63, 3.35, .365, .036, .04), (.70, 3.335, .325, .034, .04), (.735, 3.325, .30, .02)], .012, side=(0, 1, 0)); v.tube([(.51, 3.36, .40, .02), (.47, 3.40, .41, .026), (.45, 3.42, .405, .014)], .012)
    # beads round the neck
    for t in np.linspace(-1, 1, 31):
        a = t * 2.0; y = 5.185 + .27 * abs(math.sin(min(abs(a), 1.5708))) ** 1.6; r = np.linspace(.75, .25, 200); X = np.stack([r * math.sin(a), 0 * r + y, .02 + r * math.cos(a)], 1)
        f = v.f[tuple(np.clip(np.rint((X - v.lo) / v.cell).astype(int), 0, v.n - 1).T)]; k = int(np.argmax(f < 0)); p = X[k]; worn = .012 if -.7 < t < .12 else .0; q = .025
        v.ell((p[0] - worn * math.sin(a), y, p[2] - worn * math.cos(a)), (q, q, q), .008)
def build(cell, era='today'):
    v = Vol((-1.65, -.06, -.80), (1.45 if era == 'today' else 1.65, 5.80, .85 if era == 'today' else 1.0), cell, .19)
    torso(v); skirt(v, era); sword_remains(v); arms(v, era); forearm(v, era); ribbons_back(v); knot(v)
    if era == 'today':
        # the hip's torn side
        lim = lambda x, y, z: x - (.865 - .26 * np.abs(y - 3.25) ** 1.5 + rough(x, y, z, .06, 6, 6, x - .865 + .26 * np.abs(y - 3.25) ** 1.5))
        v.clip(lambda x, y, z: -lim(x, y, z), (.50, 2.15, -.50), (1.15, 3.78, .30))
        cut(v, (-.97, 3.98, -.15), (-.62, .75, -.2), .3, .05, 6, 21)
        concrete(v)
    else:
        import whole; whole.build(v)
    return v
