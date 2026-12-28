# The dome hall behind the front hall: python3 shell.py <work dir>. Writes hall.npz (points, faces, colours) for bake.py and pack.py. (The front hall itself: skin.py.)
# It has no plan or measured photo: a rough dome of the sizes the travellers paced; bedding, blocks and curtains are added by rule.
import sys, os, numpy as np
import dress
from noise import fbm, ridge, smooth
W = sys.argv[1]; os.makedirs(W, exist_ok=True)
Y0, Z0 = -3.9, -32.   # the statue's feet
def normals(G):
    a, b = np.gradient(G, axis=0), np.gradient(G, axis=1); N = np.cross(a, b); return N / np.maximum(np.linalg.norm(N, axis=-1, keepdims=True), 1e-6)
def faces(a, b, flip):
    q = np.arange(a * b).reshape(a, b); A_, B, C_, D_ = q[:-1, :-1].ravel(), q[:-1, 1:].ravel(), q[1:, 1:].ravel(), q[1:, :-1].ravel()
    t = np.concatenate([np.stack([A_, B, C_], 1), np.stack([A_, C_, D_], 1)]); return t[:, ::-1] if flip else t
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
F2 = F2[~hole]; np.savez(W + '/hall.npz', v=v2, f=F2, c=C2.reshape(-1, 3), shape=(NE, NA)); print('hall', len(v2))
