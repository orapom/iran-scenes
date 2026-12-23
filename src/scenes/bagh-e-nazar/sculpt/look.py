"""A quick shaded picture of a packed mesh, to judge it by eye: python3 look.py name level out.png [yaw degrees] [x0 x1 y0 y1]"""
import sys, re, base64, numpy as np
from PIL import Image
name, lv, out = sys.argv[1], int(sys.argv[2]), sys.argv[3]; yaw = np.radians(float(sys.argv[4])) if len(sys.argv) > 4 else 0; s = open(__file__.replace('look.py', f'{name}-mesh.js')).read(); L = re.findall(r"\{ s: ([\d.]+), w: (\d), p: '([^']*)', n: '([^']*)', a: '([^']*)', (?:t: '([^']*)', )?i: '([^']*)' \}", s)[lv]
B = lambda b, t: np.frombuffer(base64.b64decode(b), t); P = B(L[2], '<i2').reshape(-1, 3) / 32767 * float(L[0]); N = B(L[3], 'i1').reshape(-1, 3) / 127; A = B(L[4], 'u1') / 255; I = B(L[6], '<u2' if L[1] == '2' else '<u4').reshape(-1, 3)
c, q = np.cos(yaw), np.sin(yaw); R = np.array([[c, 0, q], [0, 1, 0], [-q, 0, c]]); P = P @ R; N = N @ R; b = [float(v) for v in sys.argv[5:9]] or [P[:, 0].min(), P[:, 0].max(), P[:, 1].min(), P[:, 1].max()]; k = 1100 / max(b[1] - b[0], b[3] - b[2]); W, H = int((b[1] - b[0]) * k) + 1, int((b[3] - b[2]) * k) + 1
C = (np.clip(N @ np.array([-.45, .6, .66]), 0, 1) * .85 + .17) * (.25 + .75 * A); img = np.full((H, W), .1); zb = np.full((H, W), -9.); x = (P[:, 0] - b[0]) * k; y = (b[3] - P[:, 1]) * k
for t in I[np.argsort(P[I][:, :, 2].mean(1))]:
    X, Y = x[t], y[t]; d = (X[1] - X[0]) * (Y[2] - Y[0]) - (X[2] - X[0]) * (Y[1] - Y[0])
    if d >= 0: continue
    x0, x1, y0, y1 = max(0, int(X.min())), min(W, int(X.max()) + 2), max(0, int(Y.min())), min(H, int(Y.max()) + 2)
    if x0 >= x1 or y0 >= y1: continue
    yy, xx = np.mgrid[y0:y1, x0:x1]; u = ((xx - X[0]) * (Y[2] - Y[0]) - (X[2] - X[0]) * (yy - Y[0])) / d; v = ((X[1] - X[0]) * (yy - Y[0]) - (xx - X[0]) * (Y[1] - Y[0])) / d; m = (u >= -.02) & (v >= -.02) & (u + v <= 1.02); z = P[t[0], 2] + u * (P[t[1], 2] - P[t[0], 2]) + v * (P[t[2], 2] - P[t[0], 2]); m &= z > zb[y0:y1, x0:x1]; zb[y0:y1, x0:x1][m] = z[m]; img[y0:y1, x0:x1][m] = (C[t[0]] + u * (C[t[1]] - C[t[0]]) + v * (C[t[2]] - C[t[0]]))[m]
Image.fromarray((np.clip(img, 0, 1) * 255).astype('uint8')).save(out)
