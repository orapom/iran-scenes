#!/usr/bin/env python3
"""The rock round relief II, measured in ten wide photos from one spot before it (survey/surround.py), to a small module.   rock.py <surround.npz> <out.js>
Where at least three photos agree the depth is measured; farther out it runs over 0.9 m into a plain profile (brow, pier, shelf), which is ours."""
import sys, base64
import numpy as np, cv2
from scipy import ndimage as nd
Z = np.load(sys.argv[1]); K = .981; E = np.array([6.2, 1.35, 10.7]); X0, X1, Y0, Y1 = -1.05, 1.08, -.42, .80; q, cf, P = Z['q'].astype(np.float32), Z['cf'], Z['P']; h, w = q.shape
m = (cv2.blur(cf.astype(np.float32), (9, 9)) > .22) & (P[..., 2] > -.35) & (P[..., 2] < 3.4) & (P[..., 1] < 6.4) & (P[..., 1] > -.75) & (P[..., 0] > -1.3) & (P[..., 0] < 13.35)
rough = np.abs(cv2.medianBlur(q, 5) - cv2.GaussianBlur(cv2.medianBlur(q, 5), (0, 0), 6)); m &= rough < .010; m = nd.binary_opening(m, iterations=2); L, n = nd.label(m); m = L == L[h // 2, w // 2]; m = nd.binary_fill_holes(m); m = nd.binary_erosion(m, iterations=4); print('measured share', m.mean().round(2))
gx, gy = np.meshgrid(np.linspace(X0, X1, w), np.linspace(Y1, Y0, h)); ray = np.stack([gx, gy, -np.ones_like(gx)], -1)
def ours(u, v):                                        # the plain profile round it, metres out of the panel's plane
    up = np.interp(v, [4.4, 4.7, 5.1, 5.6, 6.4, 7.6, 9, 11], [0, .7, 1.45, 2.0, 2.35, 2.2, 1.6, .6]); low = np.interp(v, [-1.6, -1.1, -.75, -.45, -.2, 0, .1], [6.5, 3.4, 2.5, 1.9, 1.1, .3, 0]); left = np.interp(u, [-6, -3, -1.2, -.5, 0], [.6, 1.3, 1.3, .95, 0]); right = np.interp(u, [12.4, 12.7, 13.1, 14.5, 17, 19], [0, .7, 1.5, 1.9, 1.5, .6]); return np.maximum(np.maximum(up, low), np.maximum(left, right))
t = np.full((h, w), 9.7)
for _ in range(60): Q = E + ray * t[..., None]; t = t * .7 + .3 * (E[2] - ours(Q[..., 0], Q[..., 1]))
d, (iy, ix) = nd.distance_transform_edt(~m, return_indices=True); s = cv2.medianBlur(q, 5); big = nd.median_filter(s[::4, ::4], 13); big = cv2.resize(big, (w, h)); s = np.where(np.abs(1 / s - 1 / big) > .45, big, s).astype(np.float32); s = cv2.bilateralFilter(cv2.GaussianBlur(s, (0, 0), 2.6), 7, .004, 2); near = cv2.GaussianBlur((1 / s)[iy, ix].astype(np.float32), (0, 0), 3); D = np.where(m, 1 / s, near); k = np.clip(1 - d * .02 / .9, 0, 1); k = k * k * (3 - 2 * k); T = D * k + t * (1 - k); Q = E + ray * T[..., None]
u, v, o = Q[..., 0] * K, Q[..., 1] * K, Q[..., 2] * K
in_ = np.clip(np.minimum.reduce([(u - .06) / .10, (12.40 - u) / .10, (v - .06) / .10, (4.42 - v) / .10]), 0, 1); hide = in_ * np.clip((.17 - o) / .05, 0, 1); T = T + hide * .30    # behind the carved face it steps back, unless it stands before it (shelf, brow, corner)
S = 3.5; W, H = int(w / S), int(h / S); T = cv2.resize(cv2.GaussianBlur(T.astype(np.float32), (0, 0), 1.2), (W, H), interpolation=cv2.INTER_AREA); M = (cv2.resize(k.astype(np.float32), (W, H)) * 255).astype(np.uint8); lo, hi = float(T.min()), float(T.max()); B = np.round((T - lo) / (hi - lo) * 65535).astype('<u2').tobytes()
open(sys.argv[2], 'w').write(f"// made by measured/rock.py from the survey of relief II: how far the rock lies from one eye before it along {W} x {H} lines of sight. Do not edit.\nexport const size = [{W}, {H}], eye = {E.tolist()}, view = {[X0, X1, Y0, Y1]}, range = [{lo:.4f}, {hi:.4f}], scale = {K};\nexport const depth = '{base64.b64encode(B).decode()}';\n"); print(W, H, len(B) * 4 // 3 // 1024, 'KB')
gyy = np.gradient(Q, axis=0); gxx = np.gradient(Q, axis=1); N = np.cross(gxx, -gyy); N /= np.linalg.norm(N, axis=-1, keepdims=True) + 1e-9; cv2.imwrite('rock.jpg', np.vstack([np.clip(np.abs(N @ (np.array([-.4, .6, .7]) / 1.0)), 0, 1) * 255, m * 120 + np.clip(o / 4, 0, 1) * 130]).astype(np.uint8))
