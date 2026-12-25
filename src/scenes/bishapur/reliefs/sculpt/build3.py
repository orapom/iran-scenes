# python3 build3.py <out-dir>: models relief III whole, as in 270 (small.py, left3.py, right3.py, king3.py) on a panel laid flat (10.26 m along the hollow), and sets its rows where they were measured (seat3.py).
# pack.py <out-dir> 3 makes the module. Today's face is not modelled: ../measured/build3.py.
import sys, os, time
import numpy as np
from scipy import ndimage as nd
import kit
kit.RES = .004
import build; build.RES = .004
from build import shade, normal, light
from kit import *
import left3, right3, king3
from seat3 import seated

def by_hand(H):
    a, b = [(noise(H.shape, 60, s, 2) - .5) * 4 + (noise(H.shape, 160, s + 1, 2) - .5) * 5 for s in (71, 75)]; y, x = np.mgrid[:H.shape[0], :H.shape[1]]; H = nd.map_coordinates(H, [y + a, x + b], order=1, mode='nearest')
    for i in range(34):
        k = .004 * 2.8; P = np.pad(H, 1, mode='edge'); H = np.maximum.reduce([H, P[1:-1, 2:] - k, P[1:-1, :-2] - k, P[2:, 1:-1] - k, P[:-2, 1:-1] - k, P[2:, 2:] - k * 1.41, P[:-2, :-2] - k * 1.41, P[2:, :-2] - k * 1.41, P[:-2, 2:] - k * 1.41])
    return nd.gaussian_filter(H, .8)

if __name__ == '__main__':
    out = sys.argv[1]; os.makedirs(out, exist_ok=True); t = time.time(); p = Panel(king3.W, king3.HT); king3.frame(p)
    for f in (left3.left, right3.right, king3.king): f(p); print(f.__name__, round(time.time() - t, 1), 's')
    H = seated(by_hand(np.maximum(p.H, 0)), .004); s = H.shape; print('whole', s, H.max())
    # the mason's work: the plain ground and ledges finished with a flat chisel, faint strokes a few centimetres long, all a little uneven
    n = noise(s, 5, 81, 2); d = nd.gaussian_filter1d(n, 5, axis=0) - .5; H = H + (noise(s, 90, 83, 2) - .5) * .012 + d * .0035 * np.clip(noise(s, 60, 84, 2) * 2 - .5, 0, 1)
    ao = shade(H, .004, reach=.6); np.savez(f'{out}/whole.npz', H=H.astype(np.float32), ao=ao.astype(np.float32))
    from PIL import Image
    Image.fromarray((light(H, ao, -.5, .9).clip(0, 1) ** (1 / 1.6) * 255).astype(np.uint8)).save(f'{out}/whole.jpg', quality=92); print('all', round(time.time() - t, 1), 's')
