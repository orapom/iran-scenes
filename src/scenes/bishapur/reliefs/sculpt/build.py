# python3 build.py <out-dir> [preview]: models relief II (kit.py, men.py, relief2.py, sides2.py), once whole (as cut under Shapur I)
# and once with the damage of today, and writes for each state a picture of its height, slopes and shade. pack.py makes the module.
import sys, os, time
import numpy as np
from scipy import ndimage as nd
from kit import *
import relief2 as R, sides2 as S
from damage import today, tint

def shade(H, res, dirs=16, reach=.9):
    """how much of the open sky each spot sees: horizons in 16 directions"""
    f = 2; h = H[::f, ::f]; r = res * f; out = np.zeros_like(h); steps = np.unique(np.round(np.geomspace(1, reach / r, 16)).astype(int))
    for i in range(dirs):
        a = 2 * np.pi * i / dirs; m = np.zeros_like(h)
        for s in steps:
            dy, dx = int(round(np.sin(a) * s)), int(round(np.cos(a) * s)); q = np.roll(h, (dy, dx), (0, 1)); d = np.hypot(dx, dy) * r
            if dy > 0: q[:dy] = 0.13
            if dy < 0: q[dy:] = 0
            if dx > 0: q[:, :dx] = 0
            if dx < 0: q[:, dx:] = 0
            m = np.maximum(m, (q - h) / d)
        out += 1 - m / np.sqrt(1 + m * m)
    return nd.zoom(out / dirs, f, order=1)[:H.shape[0], :H.shape[1]]

def normal(H, res):
    gy, gx = np.gradient(H, res); k = 1 / np.sqrt(1 + gx * gx + gy * gy); return -gx * k, gy * k, k

def light(H, ao, a, b, col=(.80, .66, .50)):
    x, y, z = normal(H, RES); L = np.array([a, b, 1.0]); L /= np.hypot(np.hypot(*L[:2]), L[2]); d = np.clip(x * L[0] + y * L[1] + z * L[2], 0, 1); return np.clip((d * .85 + .35 * ao)[..., None] * np.array(col), 0, 1)

def by_hand(H):
    """no two men alike and no edge ruled: the whole drifts by a centimetre or so; its sides lean a little instead of falling plumb"""
    a, b = [(noise(H.shape, 46, s, 2) - .5) * 7 + (noise(H.shape, 110, s + 1, 2) - .5) * 6 for s in (71, 75)]; y, x = np.mgrid[:H.shape[0], :H.shape[1]]
    H = nd.map_coordinates(H, [y + a, x + b], order=1, mode='nearest')
    for i in range(48):
        k = RES * 2.6; P = np.pad(H, 1, mode='edge'); H = np.maximum.reduce([H, P[1:-1, 2:] - k, P[1:-1, :-2] - k, P[2:, 1:-1] - k, P[:-2, 1:-1] - k, P[2:, 2:] - k * 1.41, P[:-2, :-2] - k * 1.41, P[2:, :-2] - k * 1.41, P[:-2, 2:] - k * 1.41])
    return nd.gaussian_filter(H, 1.0)

if __name__ == '__main__':
    out = sys.argv[1]; os.makedirs(out, exist_ok=True); t = time.time(); p = Panel(R.W, R.HT)
    R.frame(p, True); S.riders(p); R.king_horse(p); R.gordian(p); R.courtiers(p); R.putto(p); R.king(p); R.valerian(p); R.philip(p); S.standards(p); S.swordsmen(p); S.hooded(p); S.ring_bearers(p); S.stave_bearers(p)
    whole = by_hand(np.maximum(p.H, 0)); print('whole', round(time.time() - t, 1), 's', whole.max())
    now, loss = today(whole); print('today', round(time.time() - t, 1), 's')
    from PIL import Image
    C = tint(now, loss); np.savez(f'{out}/tint.npz', c=C); C4 = nd.zoom(C, (4, 4, 1), order=1)
    for n, H in (('whole', whole), ('today', now)):
        ao = shade(H, RES); x, y, z = normal(H, RES); np.savez(f'{out}/{n}.npz', H=H.astype(np.float32), ao=ao.astype(np.float32)); Image.fromarray(((light(H, ao, -.5, .9) * (C4[:H.shape[0], :H.shape[1]] if n == 'today' else 1)).clip(0, 1) ** (1 / 1.6) * 255).astype(np.uint8)).save(f'{out}/{n}.jpg', quality=92)
    print('all', round(time.time() - t, 1), 's')
