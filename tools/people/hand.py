# A hand from measured lengths (adult male 189 x 86 mm; female x .915), any bend of the fingers. Local frame, mm: x to the thumb, y to the fingertips, z out of the back; origin at the wrist.
import numpy as np, math
from sdfkit import Vol, Skin, sstep
mm = .001
FING = {'i': ((25, 92, 3), (44, 26, 21.5), (9.4, 8.6, 7.6, 6.0), 4), 'm': ((5, 96, 5), (48, 30, 22), (9.6, 8.8, 7.8, 6.2), 0), 'r': ((-14, 91, 3.5), (45, 28, 22), (9.1, 8.2, 7.4, 5.9), -4), 'l': ((-30, 82, -1), (35, 21, 19.5), (7.9, 7.1, 6.4, 5.2), -9)}
POSES = {  # bends of the three joints of each finger, spread; the thumb: directions of its three bones
  'relaxed': dict(i=(20, 24, 12), m=(27, 30, 15), r=(31, 34, 16), l=(33, 32, 16), spread=.6, th=((.52, .80, -.30), (.20, .93, -.30), (.02, .96, -.28))),
  'clasp':   dict(i=(48, 42, 22), m=(52, 46, 22), r=(54, 48, 24), l=(54, 46, 24), spread=.2, th=((.55, .74, -.38), (.02, .86, -.50), (-.25, .80, -.54))),
  'under':   dict(i=(30, 36, 18), m=(34, 40, 18), r=(38, 42, 20), l=(40, 40, 20), spread=.3, th=((.55, .76, -.34), (.15, .92, -.36), (-.02, .94, -.34))),
  'fist':    dict(i=(62, 88, 40), m=(70, 92, 42), r=(74, 92, 42), l=(76, 88, 40), spread=.0, th=((.50, .66, -.56), (-.05, .70, -.71), (-.72, .52, -.46))),
}
def rot(d, up, a):  # turn direction d toward -up by a degrees
    a = math.radians(a); return d * math.cos(a) - up * math.sin(a), up * math.cos(a) + d * math.sin(a)
def build(pose='relaxed', cell=.9):
    K = POSES[pose]; v = Vol((-.075, -.085, -.10), (.09, .215, .045), cell * mm, .02); T = lambda pts, k, op='add', side=(1, 0, 0), p=2.0: v.tube([tuple(np.array(q) * mm) for q in pts], k * mm, op, side, p); E = lambda c, r, k, op='add', R=None: v.ell(np.array(c) * mm, np.array(r) * mm, k * mm, op, R)
    joints = {}
    T([(0, -85, -2, 34, 28), (0, -50, -2, 31, 24), (0, -20, -1, 28.5, 19.5), (0, 0, 0, 28, 18.5), (0, 14, 0, 30, 17)], 0, p=2.3)
    for f in 'imrl':
        b, L, R, sp = FING[f]; b = np.array(b, float); a = math.radians(-sp * K['spread']); d = np.array([-math.sin(a), math.cos(a), 0]); u = np.array([0, 0, 1.]); J = [b]; D = []; U = []
        T([(b[0] * .55, 8, 0, 11, 13), (b[0] * .85, 50, b[2] * .5 + .5, 11.5, 12), (*b, 10.5, 10.5)], 9)                                 # its bone in the palm
        for i, l in enumerate(L): d, u = rot(d, u, K[f][i]); D.append(d); U.append(u); J.append(J[-1] + d * l)
        joints[f] = (J, D, U); mid = lambda i, t: J[i] * (1 - t) + J[i + 1] * t
        s = np.cross(D[0], U[0]); w = 1.03
        pts = [(*J[0], R[0] * 1.02, R[0] * 1.05), (*(mid(0, .5) - U[0] * .8), R[0] * .97, R[0] * .97), (*J[1], R[1] * 1.08, R[1] * 1.02), (*(mid(1, .5) - U[1] * .6), R[1] * .95, R[1] * .95), (*J[2], R[2] * 1.05, R[2] * .98)]
        T(pts, 5, side=s); tip = J[3] - D[2] * R[3] * .9
        T([(*J[2], R[2] * 1.05, R[2] * .98), (*(mid(2, .45) - U[2] * .7), R[2] * 1.0, R[2] * .93), (*(tip - U[2] * .4), R[3] * 1.0, R[3] * .85)], 2, side=s)
        E(J[0] + U[0] * 5 + [0, 0, 1], (8, 8, 5.5), 7)                                                                          # knuckle
        for i in (1, 2):
            o = J[i] - (U[i - 1] + U[i]) / 2 * R[i] * 1.12; T([(*(o - s * R[i]), .7), (*(o + s * 0), .8), (*(o + s * R[i]), .7)], 1.6, 'cut')         # creases inside
            for t in (-1.6, 1.6): c = J[i] + (U[i - 1] + U[i]) / 2 * R[i] * 1.07 + D[i] * t; T([(*(c - s * R[i] * .6), .35), (*(c + s * R[i] * .6), .35)], 1.0, 'cut')
        c = mid(2, .66) + U[2] * R[2] * .62; E(c, (R[3] * .86, R[3] * 1.05, 2.6), 1.0, R=np.stack([s, D[2], U[2]])); joints[f + 'n'] = (c, s, D[2], U[2], R[3])                                             # nail
    # palm between the bones, ball of the thumb and of the hand
    T([(-24, 34, -1, 13, 11), (0, 40, 0, 15, 12), (22, 44, 0, 13, 11)], 12, side=(0, 1, 0)); T([(-27, 74, -1, 11, 9), (0, 82, 2, 13, 10), (22, 80, 1, 11, 9)], 10, side=(0, 1, 0))
    E((-23, 36, -8), (11, 30, 12), 10)
    c0 = np.array([17., 12, -7]); th = [np.array(q, float) / np.linalg.norm(q) for q in K['th']]; J = [c0]; [J.append(J[-1] + q * l) for q, l in zip(th, (45, 33, 29))]
    side = np.cross(th[1], np.cross([0, 0, 1.], th[1])); side /= np.linalg.norm(side); n = np.cross(th[2], [-.35, 0, -1.]); n /= np.linalg.norm(n); ub = np.cross(n, th[2]); ub = ub if ub @ [1, 0, .4] > 0 else -ub
    T([(*J[0], 13, 13), (*((J[0] + J[1]) / 2 - [3, 0, 3]), 14.5, 14), (*J[1], 11, 11), (*((J[1] + J[2]) / 2), 9.2, 9.0), (*J[2], 10, 9.2)], 9, side=n); T([(*J[2], 10, 9.2), (*(J[2] * .5 + J[3] * .5), 10.3, 8.4), (*(J[3] - th[2] * 7), 7.8, 6.6)], 2, side=n)
    E((J[0] + J[1]) / 2 + [-7, 2, -4], (14, 25, 12), 10); T([(*J[1], 5, 8), (26, 70, 0, 4, 8)], 9)                                      # ball, web
    c = J[2] * .36 + J[3] * .64 + ub * 5.4; E(c, (7.2, 8.6, 2.8), 1.0, R=np.stack([n, th[2], ub])); joints['tn'] = (c, n, th[2], ub, 7.6); joints['t'] = (J, th, [ub] * 3)
    for f in 'imrl': b = np.array(FING[f][0], float); T([(b[0] * .35, 6, 16.0, 1.2), (b[0] * .75, 50, 13.0, 1.3), (b[0], b[1] - 8, b[2] + 9.5, 1.3)], 3.5)                              # tendons
    v.smooth(1); P, Q = v.polys(); k = Skin(P, Q); k.relax(np.full(len(P), .3), 3); return k, joints
def paint(k, joints):
    """0..1 masks per corner: nail, redness (knuckles, tips), crease"""
    p = k.P * 1e3; nail = np.zeros(len(p)); red = np.zeros(len(p))
    for f in 'imrlt':
        c, s, d, u, r = joints[f + 'n']; q = p - c; a, b, h = q @ s, q @ d, q @ u; r1 = 1.0 if f == 't' else .86 * r / 1; ra = 7.0 if f == 't' else .84 * r; rb = 8.6 if f == 't' else 1.05 * r
        nail = np.maximum(nail, (1 - sstep(.86, 1.0, np.hypot(a / ra, b / rb))) * sstep(-1.0, .2, h + (a / ra) ** 2 * 2)); J = joints[f][0]
        for j, m in ((0, .5), (1, .8), (2, .5), (3, .9)): red = np.maximum(red, m * np.exp(-(np.linalg.norm(p - J[j], axis=1) / 11) ** 2))
    return nail, red
