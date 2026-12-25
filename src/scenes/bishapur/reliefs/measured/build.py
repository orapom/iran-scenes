#!/usr/bin/env python3
"""Relief II from its measured face to the scene's modules.   build.py <face.npz> <out-dir> [--pack]
The face (heights in mm, 4 mm a point, 12.46 x 4.52 m) was measured in visitors' photos (survey/README.md). Here: the measured stone of today, false bulges and streaks taken out, stained by hand after the photos.
The year 270 is not made from it: gorge/relief-2-whole.js."""
import sys, subprocess
from pathlib import Path
import numpy as np, cv2
from scipy import ndimage as nd
HERE = Path(__file__).resolve().parent; sys.path.insert(0, str(HERE.parent / 'sculpt'))
import kit, damage
MM = 4.0; kit.RES = damage.RES = MM / 1000
gf = lambda a, s: cv2.GaussianBlur(a.astype(np.float32), (0, 0), s)
def frame(h, w): return np.meshgrid((np.arange(w) + .5) * MM / 1000, 4.52 - (np.arange(h) + .5) * MM / 1000)
def area(U, V, P, soft):                               # 1 inside an outline (metres), fading over `soft` metres on both sides
    m = np.zeros(U.shape, np.uint8); cv2.fillPoly(m, [np.array([[u / MM * 1000, (4.52 - v) / MM * 1000] for u, v in P], np.int32)], 1); d = cv2.distanceTransform(m, cv2.DIST_L2, 5) - cv2.distanceTransform(1 - m, cv2.DIST_L2, 5); return np.clip(d * MM / 1000 / soft * .5 + .5, 0, 1)
def fill(H, m):                                        # a gap closed from its rim: the nearest sound stone, the calmer the farther in
    g = m > .02
    if not g.any(): return H
    d, (y, x) = nd.distance_transform_edt(g, return_indices=True); S = gf(np.where(g, 0, H), 4) / np.maximum(gf((~g).astype(np.float32), 4), 1e-3); r = np.where(g, S[y, x], H).astype(np.float32)
    for s_, at in ((3, 0), (8, 6), (20, 18), (45, 50)): k = np.clip((d - at * .5) / max(at, 2), 0, 1); r = r * (1 - k) + gf(r, s_) * k
    return H * (1 - m) + r * m
def reliable(U, V):                                    # where the photos see the face itself: not the brow over it, the shelf before its foot, the raw rock at the corner
    return area(U, V, [(.06, .62), (.8, .30), (1.6, .10), (3.4, .05), (7, .02), (12.42, .02), (12.44, 3.55), (12.15, 3.95), (11.75, 4.28), (11.2, 4.46), (8.0, 4.43), (6.2, 4.42), (5.4, 4.44), (3.6, 4.50), (1.5, 4.48), (.1, 4.46)], .02)
def today(Z):
    A, B = Z['A'].astype(np.float32), Z['B'].astype(np.float32); U, V = frame(*A.shape); up = area(U, V, [(8.2, 4.6), (12.6, 4.6), (12.6, 3.3), (10.6, 3.3), (10.3, 3.62), (8.2, 3.62)], .15); low = area(U, V, [(.9, 2.1), (1.95, 1.9), (2.0, .3), (.9, .3)], .12)
    k = 1 - .45 * up - .35 * low; H = gf(A, 14) + (B - gf(B, 14)) * (1 - k) + (A - gf(A, 14)) * k      # in the dark upper right and in the streaked lower left light and shade say little: the matched heights count more there
    # under the blank slab over the king no photo sees the stone: the solver's bulge there gives way to the slab's plain edge and the ground under it
    m = area(U, V, [(3.40, 3.62), (4.27, 3.62), (4.27, 3.30), (3.40, 3.30)], .004) > .5; b = nd.binary_dilation(m & (H > 62), iterations=6) & m; edge = 3.492 + .006 * np.sin(U * 31) + .004 * np.sin(U * 83); H = np.where(b, np.where(V > edge, 42 + 3 * np.sin(U * 9), -58), H).astype(np.float32); k = gf(b, 2); H = H * (1 - k) + gf(H, 1.2) * k
    H = fill(H, 1 - reliable(U, V))
    # the plain fields: streaks and lichen there had been read as pits; the crack stays
    keep = lines(U, V, [damage.CRACK, damage.CRACK2], 3.0); S = gf(cv2.medianBlur(H.astype(np.float32), 5), 1.5); soft = gf(S, 16) + (S - gf(S, 16)) * .40
    for P in ([(.0, 2.22), (.0, 2.46), (3.22, 2.46), (3.22, 2.22)], [(3.32, .05), (3.32, .87), (7.0, .87), (7.0, .05)], [(3.36, 3.56), (3.36, 4.4), (6.76, 4.4), (6.76, 3.56)], [(10.7, 2.52), (10.9, 4.4), (12.1, 3.9), (12.4, 3.5), (12.4, 2.25), (7.2, 2.25), (7.2, 2.44), (10.7, 2.44)]):
        k = area(U, V, P, .05) * (1 - keep); H = H * (1 - k) + soft * k
    return H.astype(np.float32), U, V

def lines(U, V, L, wide):                              # 1 along drawn lines (u, v, half width)
    m = np.zeros(U.shape, np.float32)
    for P in L:
        for (u0, v0, a), (u1, v1, b) in zip(P, P[1:]): t = np.clip(((U - u0) * (u1 - u0) + (V - v0) * (v1 - v0)) / ((u1 - u0) ** 2 + (v1 - v0) ** 2), 0, 1); m = np.maximum(m, np.clip(1.6 - np.hypot(U - u0 - t * (u1 - u0), V - v0 - t * (v1 - v0)) / (wide * (a + (b - a) * t)), 0, 1))
    return m
def colour(H, U, V):
    """stains by hand after the photos (places, breadths and hues in ../sculpt/damage.py and below), dust and shade in the hollows"""
    q = dict(loss=lines(U, V, [damage.CRACK, damage.CRACK2], 1.0) * .8, low=damage.spot(U, V, [(-.2, 2.1), (.4, 1.95), (1.1, 1.75), (1.6, 1.65), (2.2, 1.45), (2.7, 1.0), (2.9, .3), (2.8, -.2), (-.2, -.2)], .18), left=damage.spot(U, V, [(-.2, 4.7), (1.25, 4.7), (1.3, 3.6), (1.1, 2.4), (-.2, 2.4)], .2))
    r = nd.gaussian_filter1d(kit.noise(H.shape, 16, 51, 3), 42, axis=0); q['rill'] = np.clip((r - r.mean()) / r.std(), -2, 2); T = cv2.resize(damage.tint(H / 1000, q), (H.shape[1], H.shape[0])); T = T @ np.array([.3, .59, .11]); n, n2 = kit.noise(H.shape, 60, 83, 2) - .5, kit.noise(H.shape, 14, 84, 2) - .5
    # light green of the stone, red to green, blue to green, zone by zone: the mean of seven photos in different light, the shade of the brow taken out by half
    C = np.ones(H.shape + (3,), np.float32) * [1, 1.35, .73]
    for P, soft, g in (([(3.2, .0), (3.2, .9), (7.1, .9), (7.1, 0)], .12, (1.36, 1.2, .85)), ([(7.1, 2.2), (7.1, 0), (8.8, 0), (8.8, 2.2)], .3, (1.18, 1.3, .75)), ([(8.8, 2.2), (8.8, .7), (12.5, .7), (12.5, 2.2)], .3, (.92, 1.36, .71)), ([(8.8, .7), (8.8, -.1), (12.5, -.1), (12.5, .7)], .35, (1.25, 1.2, .84)),
                      ([(6.9, 4.6), (6.9, 2.4), (12.6, 2.4), (12.6, 4.6)], .4, (.72, 1.46, .61)), ([(1, 4.6), (1, 2.2), (3.3, 2.2), (3.3, 4.6)], .3, (.85, 1.35, .70)), ([(-.1, 4.6), (-.1, 2.3), (.85, 2.3), (.85, 4.6)], .25, (.86, 1.2, .78)), ([(-.1, 2.2), (.9, 2.1), (2.6, 1.3), (3.2, .5), (3.2, -.1), (-.1, -.1)], .2, (1.12, 1.27, .78))):
        a_ = area(U, V, P, soft * 1.8); k = np.clip(a_ + (n * 1.5 + n2 * .8) * a_ * 4 * (1 - a_), 0, 1)[..., None]; C = C * (1 - k) + np.array(g) * k
    g = LIGHT * C[..., 0] * np.clip(T / .93, .45, 1.5) ** 1.25; deep = np.clip((gf(H, 9) - H) / 22, -1, 1.5); g = g * (1 - .22 * np.clip(deep, 0, 2) + .12 * np.clip(-deep, 0, 1))
    fine = np.clip((gf(H, 2.2) - H) / 3.0, -1, 1.6) + .6 * np.clip((gf(H, 4.5) - H) / 7, -1, 1.6); g = g * np.clip(1 - .17 * np.clip(fine, 0, 2.4) + .09 * np.clip(-fine, 0, 1.5), .5, 1.2)      # dirt in folds and joints, worn pale edges
    rgb = np.dstack([g * C[..., 1] * RED, g, g * C[..., 2] * BLUE]); return (np.clip(rgb, 0, 1) ** (1 / 2.2) * 255).astype(np.uint8)       # (RED, BLUE: what the gorge's light does to red and blue, measured on a frame)
LIGHT, RED, BLUE = .33, 1.07, .80
if __name__ == '__main__':
    Z = np.load(sys.argv[1]); out = Path(sys.argv[2]); H, U, V = today(Z); LIB = HERE.parents[3] / 'lib/relief/bake'; A = np.clip(H, -150, 170); f = out / 'relief-2-today.npz'
    np.savez_compressed(f, H=A.astype(np.float32), col=colour(A, U, V), mm=MM, id='relief-2', skin=np.zeros_like(A, np.float32), grain=np.full(A.shape, 96, np.uint8)); print(A.min().round(), A.max().round(), flush=True)
    if '--pack' in sys.argv:
        for d, mm, q in (('near', '4', '74'), ('far', '14', '60')): subprocess.run([sys.executable, LIB / 'pack.py', f, HERE / f'relief-2-today-{d}.js', '--mm', mm, '--q', q], check=True)
