"""Relief I whole, to the scene's modules.   python3 whole1.py <out-dir> [--pack]   (relief1.py carves it; here the mason's finish, the plain stone's colour, the outline of the panel as measured, and the packing)"""
import sys, os, subprocess
from pathlib import Path
HERE = Path(__file__).resolve().parent
import numpy as np, cv2
import relief1 as R
from kit import noise
sys.path.insert(0, str(HERE.parent / 'measured')); sys.modules.pop('build3', None)
import build1 as M          # the panel's true outline (EDGE) and the frame of the sheet
from build3 import gf
from scipy import ndimage as nd
if __name__ == '__main__':
    out = Path(sys.argv[1]); os.makedirs(out, exist_ok=True); C = np.maximum(R.carve(), 0)
    # cut by hand: lines a little uneven, edges a little rounded, no wall steeper than a chisel leaves it
    y, x = np.mgrid[:C.shape[0], :C.shape[1]]; a, b = [(noise(C.shape, 60, s, 2) - .5) * 4 + (noise(C.shape, 160, s + 1, 2) - .5) * 5 for s in (71, 75)]; C = nd.map_coordinates(C, [y + a, x + b], order=1, mode='nearest')
    for i in range(40): k = .004 * 3.2; P = np.pad(C, 1, mode='edge'); C = np.maximum.reduce([C, P[1:-1, 2:] - k, P[1:-1, :-2] - k, P[2:, 1:-1] - k, P[:-2, 1:-1] - k, P[2:, 2:] - k * 1.41, P[:-2, :-2] - k * 1.41, P[2:, :-2] - k * 1.41, P[:-2, 2:] - k * 1.41])
    C = nd.gaussian_filter(C, .7); n = noise(C.shape, 5, 81, 2); C = C + (noise(C.shape, 90, 83, 2) - .5) * .012 + (nd.gaussian_filter1d(n, 5, axis=0) - .5) * .0035 * np.clip(noise(C.shape, 60, 84, 2) * 2 - .5, 0, 1)
    # its limestone: grains and small pits between the chisel strokes
    g1, g2, g3 = (lambda q: [(a - a.mean()) / a.std() for a in q])([noise(C.shape, 3, 85, 2), noise(C.shape, 9, 86, 3), noise(C.shape, 34, 87, 3)]); C = C + .0011 * g1 + .0016 * g2 + .0022 * g3 - .008 * np.clip(g2 - 2.1, 0, 1) - .006 * np.clip(g1 - 2.4, 0, 1)
    # into the measured sheet's frame, ending where the panel ends
    U, V = M.U, M.V; H = cv2.remap(C.astype(np.float32), ((U) / .004 - .5).astype(np.float32), ((R.HT - V) / .004 - .5).astype(np.float32), cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)
    o = 1 - M.area(M.EDGE, .004); g = o > .5; d, (iy, ix) = nd.distance_transform_edt(g, return_indices=True); H = np.where(g, H[iy, ix] - .13 * np.clip(d * .004 / .05, 0, 1), H).astype(np.float32)
    z = lambda c, s, o_=3: (lambda q: (q - q.mean()) / q.std())(noise(U.shape, c, s, o_)); hollow = np.clip((gf(H, 9) - H) / .03, -1, 1.6); fine = np.clip((gf(H, 2.2) - H) / .004, -1, 2)
    L = np.log(.37) + .08 * z(160, 91) + .06 * z(40, 92) + .055 * z(7, 93) + .045 * z(3, 96) - .09 * np.clip(hollow, 0, 2) + .04 * np.clip(-hollow, 0, 1) - .05 * np.clip(fine, 0, 2) - .30 * np.clip(z(8, 94) - 1.7, 0, 1); warm = .03 * z(120, 95); rim = gf(o, 5); g_ = np.exp(L) * (1 - .8 * rim)
    col = (np.clip(np.dstack([g_ * (1.09 + warm), g_, g_ * (.735 - warm)]), 0, 1) ** (1 / 2.2) * 255).astype(np.uint8); A = np.clip(H * 1000, -170, 760).astype(np.float32); f = out / 'relief-1-complete.npz'
    np.savez_compressed(f, H=A, col=col, mm=4.0, id='relief-1', skin=np.zeros_like(A), grain=np.full(A.shape, 84, np.uint8)); s = gf(H, .8); gy, gx = np.gradient(s, .004); q = 1 / np.sqrt(1 + gx * gx + gy * gy); s = np.clip((-gx * -.45 + gy * .62 + .64) * q, 0, 1); cv2.imwrite(str(out / 'relief-1-whole.jpg'), (s * 220 + 20).astype(np.uint8)); print('heights', A.min(), A.max())
    if '--pack' in sys.argv:
        for d_, mm, k in (('near', '4', '70'), ('far', '14', '60')): subprocess.run([sys.executable, HERE.parents[3] / 'lib/relief/bake/pack.py', f, HERE.parent / f'relief-1-complete-{d_}.js', '--mm', mm, '--q', k], check=True)
