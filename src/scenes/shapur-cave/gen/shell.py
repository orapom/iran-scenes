# The cave's rock, inside: python3 shell.py <work dir>. Writes front.npz and hall.npz (vertices, faces, colours) for bake.py and pack.py.
# The front hall is a tube of rings round an axis from the mouth to the passage: its radius is fitted through survey.csv (6 000 points
# measured from photos, NOTES.md "survey") and, where no photo reaches, through the hand-set points below (graded D there). The dome hall
# has no plan or measured photo: it is a rough dome of the sizes the travellers paced. Bedding, blocks and streaks are added by rule.
import sys, os, numpy as np
from scipy.interpolate import RBFInterpolator, PchipInterpolator
from noise import fbm, ridge, vnoise, worley, smooth
W = sys.argv[1]; os.makedirs(W, exist_ok=True); D = os.path.dirname(os.path.abspath(__file__))
Y0, Z0 = -3.9, -32.   # the statue's feet
# axis of the rings (relative to the statue: z, centre x, centre y)
AX = np.array([[-26, .2, -1.6], [-20, -1.5, -.6], [-12, -2, .5], [0, 0, .5], [10, .8, 1.6], [18, 3.5, 2.6], [22, 6, 3.6], [28, 8.5, 4.4]])
cx = PchipInterpolator(AX[:, 0], AX[:, 1]); cy = PchipInterpolator(AX[:, 0], AX[:, 2])
def tocyl(p): z = p[:, 2]; dx, dy = p[:, 0] - cx(z), p[:, 1] - cy(z); return np.arctan2(dy, dx), np.hypot(dx, dy), z
S = np.loadtxt(D + '/survey.csv', delimiter=','); S = S - [0, Y0, Z0]; S = S[~((S[:, 0] > 2) & (S[:, 0] < 6.2) & (S[:, 2] > -1) & (S[:, 2] < 6) & (S[:, 1] < 6.2 - .25 * (S[:, 0] - 2)))]   # false matches beside the statue
A = []
def ring(z, pts): A.extend([(x, y, z) for x, y in pts])
# mouth and the vault before the photos' reach (panorama, star-trail photo): relative x, y
ARCH = [(-10.6, 2.2), (-10.7, 4.3), (-10, 6.6), (-8, 9.2), (-4, 11.8), (0, 13.9), (5, 15.3), (11, 15.2), (18, 13.6), (23, 10.8), (26.6, 6.4), (27.6, 4.2), (27.8, 2.4)]
ring(28.5, ARCH)
ring(23, [(-11.4, 1), (-11.6, 4), (-10.8, 7.2), (-8, 9.8), (-3, 11.9), (2, 13.3), (7, 13.7), (12, 13.1), (17, 11.2), (21, 8.2), (24, 4.6), (24.7, 2.6), (24.9, 1)])
ring(18.5, [(-13.2, 0), (-13.3, 4), (-12.2, 7.4), (-8.5, 9.9), (-3, 11.3), (2, 12.3), (6, 12.4), (10.5, 11.2), (14.5, 8.8), (17.5, 5.8), (19.7, 2.6), (20.3, .8)])
ring(14, [(-13.9, 0), (-13.9, 3), (-13.2, 6.5), (13.3, 7.0), (15.4, 4.2), (17, 1.8), (17.5, 0)])
for z, xw, xe in ((10, -13.9, 16), (7, -13.8, 15.2), (4, -13.8, 14.9), (1, -13.7, 14.2), (-2, -13.6, 13), (-5, -13.4, 11.6)): ring(z, [(xw, 0), (xw, 1), (xe, -.2), (xe - .4, .8), (xe - 1.2, 1.9)])
LIP = [(-11.6, 2.6), (-10.1, 4.6), (-8.4, 5.1), (-6.6, 5.05), (-4.65, 4.87), (-3.4, 4.35), (-1.6, 4.7), (1.15, 5.1), (3.1, 5.45), (5.5, 5), (7, 3.1), (8.3, 1.6)]   # the front vault's lower edge, seen in mouth-looking-in
ring(-7.6, LIP); ring(-8.3, [(x * 1.03, y + 1.25 if y > 3 else y) for x, y in LIP]); ring(-10, [(x * 1.03, y + 1.1 if y > 3 else y) for x, y in LIP[1:-2]])                    # behind the edge the roof rises again: a sharp lip
ring(-12, [(-13, -.2), (-12.8, 1.5), (-9.3, 5), (-5.4, 5.4), (-3, 5.2), (0, 5.2), (3.3, 5.4), (6, 4.3), (7.8, 2.2), (8.7, .3)])
ring(-16, [(-12.3, -.8), (-11.9, 1.2), (-9.4, 3.6), (-5.5, 4.4), (-1.5, 4.4), (2.5, 4.3), (5.2, 3.1), (6.8, 1), (7.4, -1.2)])
ring(-20, [(-10.4, -1.4), (-9.8, .8), (-7.4, 2.9), (-4, 4), (0, 4.1), (3, 3.4), (5.6, 1.3), (6.5, -1.6)])
ring(-22, [(-9.2, -1.6), (-8.7, .6), (-6.5, 2.6)]); ring(-24, [(-7.8, -2), (-7.4, .4), (-5.3, 2.7)])
ring(-26, [(-6.4, -3.4), (-6.2, 0), (-4.2, 2.8), (-1.2, 4), (2, 3.6), (4.6, 1.8), (6.3, -1), (6.6, -3.4)])
A = np.array(A); P = np.vstack([S, A]); th, r, z = tocyl(P); U = np.stack([th * 11, z], 1)
from scipy.spatial import cKDTree
n = len(S); d, i = cKDTree(U).query(U, 14); med = np.median(r[i], 1); keep = (np.abs(r - med) < .8); keep[n:] = True; U, rr, w = U[keep], r[keep], np.where(np.arange(len(r)) < n, .06, .002)[keep]
_, k = np.unique(np.round(U / .12), axis=0, return_index=True); U, rr, w = U[k], rr[k], w[k]; print('points', len(U))
for _ in range(3):      # fit, drop what stands far off the fit, fit again
    f = RBFInterpolator(U, rr, neighbors=260, smoothing=w * 6, kernel='thin_plate_spline'); e = np.abs(f(U) - rr); ok = (e < .28) | (w < .01); print('dropped', (~ok).sum()); U, rr, w = U[ok], rr[ok], w[ok]
f = RBFInterpolator(U, rr, neighbors=260, smoothing=w * 5, kernel='thin_plate_spline')

NT, NZ = 305, 360
TH = np.linspace(np.radians(-32), np.radians(212), NT); zr = np.linspace(28.5, -26, NZ); T, Z = np.meshgrid(TH, zr)
lo, hi = np.radians(-4), np.radians(184); Tc = np.clip(T, lo, hi)
r = f(np.stack([Tc.ravel() * 11, Z.ravel()], 1)).reshape(T.shape); r = np.clip(r, 2, 26)
up = smooth(2.2, 3.6, cy(Z) + r * np.sin(T)) * (np.sin(T) > 0); r = r + 1.0 * up * smooth(-7.2, -8.4, Z) * smooth(-17, -10, Z)      # the front vault ends in an edge, the roof behind it is higher
r = np.where(T < lo, r * np.cos(lo) / np.cos(T), np.where(T > hi, r * np.cos(np.pi - hi) / np.cos(np.pi - T), r))   # below the floor the walls go straight down
X = cx(Z) + r * np.cos(T); Y = cy(Z) + r * np.sin(T); G = np.stack([X, Y, Z], -1)
def normals(G):
    a, b = np.gradient(G, axis=0), np.gradient(G, axis=1); N = np.cross(a, b); return N / np.maximum(np.linalg.norm(N, axis=-1, keepdims=True), 1e-6)
N = normals(G); inward = np.stack([cx(Z) - X, cy(Z) - Y, 0 * Z], -1)
if (N * inward).sum() < 0: N = -N
import dress
sm = np.maximum(dress.panels_mask(G), .5 * (dress.alcove(G) > .2))                                   # the smoothed panels of the west wall
G = G + N * (dress.relief(G, N, 1) * (1 - sm) + dress.panel_depth(G))[..., None]
G[..., 0] -= dress.alcove(G)
for p_ in dress.FRAMES:      # where a panel is set the wall is dressed to a true face
    w_ = dress._box(G, p_, .1); G[..., 0] += w_ * (np.average(G[..., 0], weights=w_ + 1e-9) - .05 - G[..., 0])
G[-3:] += (-inward / np.linalg.norm(inward, axis=-1, keepdims=True))[-3:] * np.array([.6, 1.8, 3.6])[:, None, None]   # the last rings hide behind the hall's wall
G[0:4] += (-inward / np.linalg.norm(inward, axis=-1, keepdims=True))[0:4] * np.array([.55, .3, .12, .03])[:, None, None]
lip = smooth(13.7, 28.5, Z); G[..., 2] -= lip * .16 * (G[..., 0] - 9)      # the mouth's line runs a little askew
N = normals(G); N = N if (N * inward).sum() > 0 else -N
C, stain = dress.colour(G, N, sm)
def faces(a, b, flip):
    q = np.arange(a * b).reshape(a, b); A_, B, C_, D_ = q[:-1, :-1].ravel(), q[:-1, 1:].ravel(), q[1:, 1:].ravel(), q[1:, :-1].ravel()
    t = np.concatenate([np.stack([A_, B, C_], 1), np.stack([A_, C_, D_], 1)]); return t[:, ::-1] if flip else t
F = faces(NZ, NT, False); v = (G + [0, Y0, Z0]).reshape(-1, 3); fn = np.cross(v[F[:, 1]] - v[F[:, 0]], v[F[:, 2]] - v[F[:, 0]]); 
if (fn * N.reshape(-1, 3)[F[:, 0]]).sum() < 0: F = F[:, ::-1]
np.savez(W + '/front.npz', v=v, f=F, c=C.reshape(-1, 3), stain=stain.ravel(), shape=(NZ, NT)); np.save(W + '/lip.npy', v.reshape(NZ, NT, 3)[0])

# ------------------------------------------------ the great dome hall and the start of its two ways on (sizes from the travellers, shape ours)
HC = np.array([-1., -4., -73.]); NA, NE = 241, 121
AZ, EL = np.meshgrid(np.linspace(0, 2 * np.pi, NA), np.linspace(np.radians(-38), np.radians(90), NE))
dr = np.stack([np.cos(EL) * np.sin(AZ), np.sin(EL), -np.cos(EL) * np.cos(AZ)], -1)   # azimuth 0 = north
R0 = 1 / np.sqrt((np.cos(np.clip(EL, 0, 2)) / 18.) ** 2 + (np.sin(np.clip(EL, 0, 2)) / 22.) ** 2); R0 = np.where(EL < 0, 18 / np.cos(EL), R0)
p1 = np.stack([np.cos(AZ), np.sin(AZ), EL * 1.4], -1); R0 = R0 * (1 + .10 * fbm(p1 * 1.3, 3, 71)) * np.where(EL > np.radians(80), 1, 1)
for az, w, h, d in ((-52, .30, .26, 5.5), (14, .16, .30, 6), (95, .4, .4, 2.6), (-120, .35, .5, 2.2)):   # the cisterns' bay (left), the way north, two hollows
    a = (AZ - np.radians(az) + np.pi) % (2 * np.pi) - np.pi; R0 = R0 + d * np.exp(-(a / w) ** 4 - ((np.maximum(EL, -.4) + .28) / h) ** 4)
G2 = HC + dr * R0[..., None]; g = G2 - [0, Y0, Z0]; N2 = -dr
fl = ridge(np.stack([AZ * 5, EL * .9, 0 * AZ], -1), 2, 5) * smooth(1.35, .2, EL)   # curtains of flowstone down the walls
G2 = G2 + N2 * (dress.relief(g, N2, 1.5) * 1.1 + .55 * fl)[..., None]; G2[:, -1] = G2[:, 0]
N2 = normals(G2); N2 = N2 if (N2 * -dr).sum() > 0 else -N2
C2 = dress.cave_colour(G2, N2, fl)
F2 = faces(NE, NA, False); v2 = G2.reshape(-1, 3); fn = np.cross(v2[F2[:, 1]] - v2[F2[:, 0]], v2[F2[:, 2]] - v2[F2[:, 0]])
if (fn * -dr.reshape(-1, 3)[F2[:, 0]]).sum() < 0: F2 = F2[:, ::-1]
m = v2[F2].mean(1); hole = (np.abs(m[:, 0] - .1) < 6.0 - .18 * np.abs(m[:, 1] + 4)) & (m[:, 1] < .0) & (m[:, 1] > -14) & (m[:, 2] > -66)
F2 = F2[~hole]; np.savez(W + '/hall.npz', v=v2, f=F2, c=C2.reshape(-1, 3), shape=(NE, NA)); print('front', len(v), 'hall', len(v2), v.min(0), v.max(0))
