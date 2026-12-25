# A head from measured proportions (adult means of anthropometric surveys), nobody's likeness. Millimetres here, metres in the volume.
# Frame: x to the person's left, y up, z out of the face; y = 0 at the pupils, z = 0 at the front of the eyeballs.
import numpy as np, math
from sdfkit import Vol, Skin, sstep, fbm, vnoise
mm = .001
class S:
    """sculpting in millimetres, both sides at once where x is not 0"""
    def __init__(s, v): s.v = v
    def e(s, c, r, k=8, op='add', rot=None, two=None):
        for g in ((1, -1) if (two if two is not None else c[0] != 0) else (1,)):
            R = None if rot is None else np.array(rot, float) * np.array([[1, g, g], [g, 1, 1], [g, 1, 1]])
            s.v.ell((g * c[0] * mm, c[1] * mm, c[2] * mm), np.array(r) * mm, k * mm, op, R)
    def t(s, pts, k=6, op='add', side=(1, 0, 0), two=None, p=2.0):
        for g in ((1, -1) if (two if two is not None else any(q[0] != 0 for q in pts)) else (1,)):
            s.v.tube([(g * q[0] * mm, *(np.array(q[1:]) * mm)) for q in pts], k * mm, op, side, p)
def rx(a): c, s = math.cos(math.radians(a)), math.sin(math.radians(a)); return np.array([[1, 0, 0], [0, c, -s], [0, s, c]])
def ry(a): c, s = math.cos(math.radians(a)), math.sin(math.radians(a)); return np.array([[c, 0, s], [0, 1, 0], [-s, 0, c]])
def rz(a): c, s = math.cos(math.radians(a)), math.sin(math.radians(a)); return np.array([[c, -s, 0], [s, c, 0], [0, 0, 1]])

EYE = dict(m=(31.8, 0, -12.6), f=(31.0, 0, -12.4)); RE = 12.0
# the opening of the lids: upper and lower edge over x (mm), from the inner to the outer corner
LID = dict(m=([15.6, 18, 22, 27, 31.5, 36, 41, 45, 47.4], [-2.4, -.4, 1.9, 3.2, 3.3, 2.8, 1.5, .1, -.9], [-2.9, -3.4, -4.0, -4.5, -4.8, -4.8, -4.0, -2.4, -1.2]),
           f=([15.0, 17.5, 21.5, 26.5, 31, 35.5, 40.5, 45, 47.6], [-2.5, .0, 2.7, 4.0, 4.2, 3.8, 2.7, 1.2, .2], [-3.0, -3.5, -4.1, -4.6, -4.9, -4.8, -3.8, -1.6, -.1]))
def lid(sex, x):
    X, U, L = LID[sex]; return np.interp(x, X, U), np.interp(x, X, L)

def ear(v, sex):
    """62 x 35 mm, built in its own frame (u to the face, w up, o out) and set on at 22 degrees"""
    k0 = 1.0 if sex == 'm' else .93
    for g in (1, -1):
        A = ry(19) @ rx(-9); B = np.array([72.5 if sex == 'm' else 67.5, -7, -92.])
        # u axis = forward and slightly in; o axis = out
        U = A @ np.array([0, 0, 1.]); W = A @ np.array([0, 1., 0]); O = A @ np.array([1., 0, 0]); U = np.array([-math.sin(math.radians(19)), 0, math.cos(math.radians(19))]); O = np.array([math.cos(math.radians(19)), 0, math.sin(math.radians(19))])
        W = rx(-10) @ np.array([0, 1., 0]); U = U - W * (U @ W); U /= np.linalg.norm(U); O = np.cross(W, U); O = O if O[0] > 0 else -O
        P = lambda q: (B + k0 * (U * q[0] + W * q[1] + O * q[2])) * np.array([g, 1, 1])
        def T(pts, k, op='add'): v.tube([(*(P(q) * mm), *(np.array(q[3:]) * k0 * mm)) for q in pts], k * mm, op, side=O * np.array([g, 1, 1]))
        def E(c, r, k, op='add'): v.ell(P(c) * mm, np.array(r) * k0 * mm, k * mm, op, np.stack([O * np.array([g, 1, 1]), W * np.array([g, 1, 1]), U * np.array([g, 1, 1])]))
        E((-3, 4, 2.5), (3.0, 25, 14), 4); E((2, 0, -6), (9, 21, 9), 6)                                             # the plate and its root
        T([(6, 0, 1.5, 2.0), (11, 9, 2.5, 2.4), (13, 19, 4, 2.8), (8, 28, 6, 3.1), (-1, 32.5, 7.5, 3.3), (-11, 29, 8.5, 3.3), (-17, 19, 9, 3.2), (-18.5, 6, 8.5, 3.0), (-16, -7, 7.5, 2.7), (-11, -17, 6, 2.6), (-5, -24, 4.5, 3.0)], 1.8)
        T([(-3, -14, 5.0, 2.4), (-8, -8, 6.5, 2.6), (-10, 2, 7.5, 2.9), (-8, 11, 7, 2.9), (-3, 18, 5.5, 2.4), (2, 22, 4.0, 1.7)], 2.5)       # antihelix, upper branch
        T([(-8, 11, 6.8, 2.6), (0, 13, 5.0, 1.9), (6, 14.5, 3, 1.4)], 2.2)
        E((1.5, -1, 5.5), (6.0, 9.5, 7.5), 2.5, 'cut'); E((3, 8.5, 5.0), (3.6, 3.6, 6), 2, 'cut'); E((9, 0, 4.5), (6, 4.5, 4), 2.5, 'cut')
        E((11.5, -5, 4.0), (3.2, 5.6, 4.2), 2.5); E((-1, -14.5, 4.6), (2.8, 3.0, 5.0), 2)                                    # tragus, antitragus
        E((1, -23.5, 2.6), (3.3, 8.8, 8.2), 4)                                                                                 # lobe

def build(sex='m', cell=1.0, ears=True):
    f = sex == 'f'; v = Vol((-.112, -.30, -.215), (.112, .128, .046), cell * mm, .03); s = S(v)
    # ---- skull
    s.e((0, 32, -88), (75, 85, 95), 0); s.e((0, 44, -44), (60, 52, 50 if not f else 50), 14); s.e((0, 20, -118), (72, 68, 66), 14)
    # ---- the face's block: upper jaw, cheekbones, arches
    s.e((0, -38, -40), (47, 44, 45), 16); s.e((44, -21, -25.5), (19, 12.5, 17.5), 12); s.t([(51, -17, -24, 9, 8), (63, -11, -46, 6, 7), (68, -7, -70, 5, 7)], 12)
    s.e((33, -44, -21), (23, 25, 23), 12)
    # ---- jaw
    if not f:
        s.t([(63, -12, -80, 9, 13), (59, -45, -78, 9, 14), (53, -73, -68, 10, 13), (42, -89, -44, 11, 13), (26, -100, -20, 12, 12), (10, -104, -7, 12, 12)], 14)
        s.e((0, -101, -8.5), (18, 14.5, 15), 10); s.e((9, -104, -4.5), (9, 9, 10), 8)
    else:
        s.t([(59, -12, -80, 9, 13), (54, -42, -78, 8, 13), (47, -68, -66, 9, 12), (36, -83, -42, 10, 12), (21, -93, -19, 11, 11), (8, -97, -8, 11, 11)], 15)
        s.e((0, -95, -8.0), (14, 13, 14), 10)
    s.e((0, -66, -46), (46, 34, 46), 14); s.e((40, -52, -52), (20, 30, 28), 12); s.e((52 - 3 * f, -48, -52), (12, 34, 26), 18); s.e((44 - 2 * f, -40, -32), (18, 24, 20), 18)
    # ---- neck
    R = (57, 62) if not f else (48, 54); q = 0 if not f else 5
    s.t([(0, -40, -98, R[0], R[1] - 8), (0, -110, -101, R[0] - 2, R[1] - 9), (0, -165, -112, R[0], R[1] - 8), (0, -215, -124, R[0] + 10, R[1] - 4)], 16)
    s.t([(58 - q, -30, -104, 9), (45 - q, -90, -88, 9, 8), (28 - q, -150, -76, 8.5, 7.5), (13, -198, -70 - q, 7, 6)], 11)              # sternomastoid
    s.t([(18, -40, -146, 18, 14), (28, -110, -142, 20, 15), (62, -170, -146, 26, 20), (115, -205, -132, 26, 24), (170, -228, -128, 24, 24)], 20)   # trapezius
    s.t([(10, -204, -73, 7), (45, -205, -78, 6), (90, -206, -98, 6.5), (140, -212, -118, 7)], 9)                                    # collar bones
    s.e((0, -285, -128), (165, 85, 62), 20)
    if not f: s.e((0, -139, -53), (10, 12, 9), 9); s.e((0, -152, -58), (13, 8, 9), 8)
    else: s.e((0, -138, -62), (10, 12, 8), 9)
    s.e((0, -205, -62), (9, 8, 9), 8, 'cut')                                                                                       # the notch
    # ---- brow
    if not f: s.t([(5, 14.5, 3.0, 8), (17, 18.5, 1.8, 8.2, 8), (32, 21.5, -3, 7.8, 7.6), (46, 17.5, -13.5, 7.2, 7), (54, 6, -24, 6)], 9)
    else: s.t([(6, 15, 1.0, 7), (17, 19, -.4, 7), (31, 22.5, -4.5, 6.8, 6.6), (45, 18.5, -14.5, 6.4, 6), (52, 7, -24, 5.5)], 10)
    # ---- sockets, eyeballs' lids
    s.e((31, -1, 6.5), (18.5, 12.5, 14.5), 9, 'cut'); s.e((19.5, -1, 4), (6.5, 8, 9.5), 6, 'cut')
    ex, ey, ez = EYE[sex]
    s.e((ex, ey, ez), (RE + 2.1, RE + 1.6, RE + 1.7), 5); s.e((ex - 12.5, -2.0, -6.8), (6, 5, 5.2), 4); s.e((ex + 13.5, .6, -13.5), (5.5, 6.5, 6.5), 5)
    # upper lid's fold: skin of the brow coming down over it; bag below
    up = 0 if not f else 1.4
    s.t([(ex - 14, 5.5 + up, -4.5, 2.6), (ex - 7, 10.9 + up, -1.5, 3.7), (ex + 1, 12.4 + up, -1.4, 4.0), (ex + 9, 10.8 + up, -5.2, 3.8), (ex + 16.5, 4.6 + up, -14.0, 3.0)], 4.5)
    s.t([(ex - 13, -9.0, -4.6, 2.6), (ex - 4, -12.6, -5.0, 3.6), (ex + 6, -12.2, -8.4, 3.4), (ex + 15, -6.6, -15.0, 2.6)], 9)
    for g in (1, -1):
        def cut(x, y, z):
            X = np.abs(x) * 1000 if True else x; U, L = lid(sex, X); Y = y * 1000; d = np.maximum(Y - U, L - Y); d = np.maximum(d, np.maximum(LID[sex][0][0] - X, X - LID[sex][0][-1]))
            return (np.maximum(d * .8, (-15.5 - z * 1000)) * mm).astype(np.float32)
        lo, hi = sorted((g * 13 * mm, g * 50 * mm)); sl, X = v.win((lo, -.011, -.017), (hi, .011, .02), 0); v.put(sl, cut(*X), .0009, 'cut')
    s.e((ex, ey, ez), (RE + .15,) * 3, 0, 'cut')
    s.e((16.6, -2.6, -7.2), (2.6, 1.9, 2.8), 1.2)                                                                                 # caruncle
    # ---- nose
    if not f:
        s.t([(0, 14, -1.0, 8.5, 9), (0, 5, .4, 7.0, 8), (0, -8, 7.8, 7.6, 8.4), (0, -22, 14.8, 7.9, 8.4), (0, -33, 20.8, 7.4, 8.0)], 8, p=2.2)
        s.e((0, -36.5, 23.6), (8.8, 7.6, 9.2), 5); s.e((3.8, -36.0, 25.6), (5.2, 5.0, 5.8), 4); s.e((11.8, -39.6, 13.6), (6.4, 6.4, 9.4), 5.5, rot=ry(-14))
        s.t([(8, -10, -1.5, 7), (12, -26, 2.5, 8.5)], 14); s.t([(0, -43.6, 25, 3.0), (0, -46.0, 14.5, 3.8)], 3.5); nx, ny, nz = 6.7, -45.6, 17.4
    else:
        s.t([(0, 14, -2.4, 8, 8), (0, 5, -2.2, 6.0, 7.2), (0, -8, 3.6, 6.2, 7.6), (0, -20, 10.2, 6.4, 7.6), (0, -30, 17.0, 6.4, 7.2)], 8, p=2.1)
        s.e((0, -32.8, 20.2), (7.8, 6.8, 8.2), 5); s.e((3.2, -32.4, 21.8), (4.6, 4.5, 5.2), 4); s.e((10.4, -36.0, 12.0), (5.4, 5.7, 8.4), 5, rot=ry(-14))
        s.t([(7, -10, -3.5, 6), (11, -24, 1.0, 7.5)], 14); s.t([(0, -39.6, 22, 2.6), (0, -42.0, 12.6, 3.4)], 3.5); nx, ny, nz = 5.8, -41.6, 15.2
    s.e((nx, ny, nz), (2.7, 4.2, 5.2), 1.6, 'cut', rot=ry(-22) @ rx(12))
    s.e((nx + 14, ny + 2, 1.0), (8, 12, 6), 9); s.t([(nx + 12.2, ny + 11, 3.5, .8), (nx + 12.4, ny + 6, 5.6, 1.1), (nx + 11, ny + 1, 7.2, .9)], 3, 'cut')                                    # the wing's furrow
    # ---- mouth
    y0 = -67.5 if not f else -61.5; d = 0 if not f else -1.6
    s.e((0, y0 + 3, -13 + d), (29, 23, 26), 12); s.e((0, y0 - 17, -4 + d), (16, 9, 11), 9)
    w = 25.5 if not f else 23.5; h = 1.0 if not f else 1.22
    s.t([(w, y0 - 1, .5 + d, 1.4, 1.6), (w * .62, y0 + 2.8 * h, 9.0 + d, 3.4 * h, 3.6), (w * .24, y0 + 4.4 * h, 12.9 + d, 3.9 * h, 3.9), (0, y0 + 3.6 * h, 13.6 + d, 3.6 * h, 4.0)], 2.2)
    s.t([(w, y0 - 1.6, .4 + d, 1.4, 1.6), (w * .6, y0 - 4.2 * h, 8.2 + d, 4.0 * h, 4.2), (w * .25, y0 - 5.4 * h, 11.8 + d, 4.6 * h, 4.7), (0, y0 - 5.3 * h, 12.3 + d, 4.5 * h, 4.7)], 2.4)
    s.t([(w + 1.5, y0 - .9, 1.0 + d, .5, 2.5), (w * .6, y0 - .5, 12 + d, .5, 4.2), (w * .22, y0 - 1.2, 16.5 + d, .5, 4.4), (0, y0 - .4, 17.2 + d, .5, 4.4)], 1.5, 'cut', side=(0, 1, 0))
    s.e((w + 3.5, y0 - 2, 1.5 + d), (3.6, 4.6, 3.2), 5, 'cut')                                                                                               # corners sunk
    s.t([(0, y0 + 20, 15.6 + d, 2.8), (0, y0 + 10.5, 18.6 + d, 3.2)], 2.6, 'cut'); s.t([(4.2, y0 + 19, 11.0 + d, 2.4), (5.0, y0 + 9, 12.6 + d, 2.2)], 3)      # philtrum
    s.e((0, y0 - 14.5, 17.5 + d), (17, 4.2, 9), 7, 'cut')                                                                                                     # under the lower lip
    # ---- cheeks: the fold from the nose, a hollow under the cheekbone
    if not f: s.e((38, -76, -20), (17, 21, 13.5), 12)                                     # flesh between mouth and jaw
    else: s.e((33, -70, -21), (15, 19, 11.5), 12)
    a = 1.4 if not f else 1.0
    s.t([(nx + 15, ny + 6, 6.0, a), (nx + 21, ny - 8, 4.0, a * 1.2), (w + 7.5, y0 + 1, 1.5, a)], 8, 'cut'); s.e((72, 14, -22), (14, 26, 24), 14, 'cut')                                                                                                                # temple
    v.smooth(1)
    if ears: ear(v, sex)
    return v

def soft(P, Q, sex, cell):
    """the flesh over the bones: wide planes relaxed, eyes, nose, mouth and ears kept"""
    k = Skin(P, Q); x, y, z = np.abs(k.P[:, 0]) * 1e3, k.P[:, 1] * 1e3, k.P[:, 2] * 1e3; y0 = -67.5 if sex == 'm' else -61.5
    g = lambda cx, cy, rx_, ry_: 1 - sstep(.75, 1.35, np.sqrt(((x - cx) / rx_) ** 2 + ((y - cy) / ry_) ** 2))
    front = sstep(-34, -24, z); keep = np.maximum.reduce([g(31, 1, 20, 14) * front, g(0, -30, 19, 24) * front, g(0, y0, 28, 13) * front, (1 - sstep(24, 34, np.hypot(y + 5, z + 97))) * sstep(66, 70, x)])
    n = int(70 / cell ** 2 / 1); k.relax((1 - keep) * .6, n); k.relax(np.full(len(x), .25), max(1, int(2 / cell)))
    P = k.P; X, Y, Z = P.T * 1e3
    if sex == 'f': P[:, 0] *= 1 - .15 * sstep(-5, -72, Y) * sstep(-125, -60, Z) * sstep(-150, -100, Y) - .03
    else: P[:, 0] *= 1 - .05 * sstep(-20, -80, Y) * sstep(-115, -60, Z) * sstep(-150, -110, Y)
    P[:, 0] += .0011 * sstep(-20, -90, Y) * sstep(-60, 0, Z) * (1 if sex == 'm' else -1); P[:, 1] += .0007 * np.clip(X / 45, -1, 1) * sstep(-30, 0, Z); k.normals(); return k
