# python3 build3.py <out-dir> [damage]: models relief III (small.py, left3.py, right3.py, king3.py) on its panel laid flat (10.26 m along the hollow, 7.30 m
# high), whole and with the damage of today (damage3.py). pack.py <out-dir> 3 makes the modules.
import sys, os, time
import numpy as np
from scipy import ndimage as nd
import kit
kit.RES = .004
import build; build.RES = .004
from build import shade, normal, light
from kit import *
import left3, right3, king3
from damage3 import today, tint

def by_hand(H):
    a, b = [(noise(H.shape, 60, s, 2) - .5) * 4 + (noise(H.shape, 160, s + 1, 2) - .5) * 5 for s in (71, 75)]; y, x = np.mgrid[:H.shape[0], :H.shape[1]]; H = nd.map_coordinates(H, [y + a, x + b], order=1, mode='nearest')
    for i in range(34):
        k = .004 * 2.8; P = np.pad(H, 1, mode='edge'); H = np.maximum.reduce([H, P[1:-1, 2:] - k, P[1:-1, :-2] - k, P[2:, 1:-1] - k, P[:-2, 1:-1] - k, P[2:, 2:] - k * 1.41, P[:-2, :-2] - k * 1.41, P[2:, :-2] - k * 1.41, P[:-2, 2:] - k * 1.41])
    return nd.gaussian_filter(H, .8)

if __name__ == '__main__':
    out = sys.argv[1]; os.makedirs(out, exist_ok=True); t = time.time(); p = Panel(king3.W, king3.HT); king3.frame(p); kept = f'{out}/whole.npz'
    if 'damage' in sys.argv: whole = np.load(kept)['H0']     # (only the damage again)
    else:
        for f in (left3.left, right3.right, king3.king): f(p); print(f.__name__, round(time.time() - t, 1), 's')
        whole = by_hand(np.maximum(p.H, 0))
    print('whole', whole.shape, whole.max()); keep = whole.astype(np.float32); now, info = today(whole); C = tint(now, info); np.savez(f'{out}/tint.npz', c=C); C4 = nd.zoom(C, (4, 4, 1), order=1)
    n = noise(whole.shape, 5, 81, 2); d = nd.gaussian_filter1d(n, 5, axis=0) - .5; e = nd.gaussian_filter1d(noise(whole.shape, 6, 82, 2), 6, axis=1) - .5; fr = Panel(king3.W, king3.HT); king3.frame(fr); flat = nd.gaussian_filter((np.abs(whole - fr.H) < .02).astype(np.float32), 2); whole = whole + (d * .009 + (noise(whole.shape, 40, 83, 2) - .5) * .012) * flat + e * .003 * (1 - flat)      # freshly cut: the flat grounds picked upright, the figures scraped smooth
    from PIL import Image
    for n, H in (('whole', whole), ('today', now)):
        ao = shade(H, .004, reach=.6); np.savez(f'{out}/{n}.npz', H0=(keep if n == 'whole' else 0), H=H.astype(np.float32), ao=ao.astype(np.float32)); s = H.shape; c = np.ones((*s, 3)); c[:min(s[0], C4.shape[0]), :min(s[1], C4.shape[1])] = C4[:s[0], :s[1]]
        Image.fromarray(((light(H, ao, -.5, .9) * (c if n == 'today' else 1)).clip(0, 1) ** (1 / 1.6) * 255).astype(np.uint8)).save(f'{out}/{n}.jpg', quality=92)
    print('all', round(time.time() - t, 1), 's')
