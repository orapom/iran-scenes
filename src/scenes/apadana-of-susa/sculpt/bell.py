"""The bell of the porticoes' column bases: a drooping lotus with three tiers of round-topped leaves in pairs and a row of
palmettes over them (quarter x > 0, z > 0, five of the twenty repeats). After refs c072 and c121; y 0.24 to 1.42 in the scene."""
import numpy as np
from sdf import *
from pack import make
N = 20
def leaf(u, t, c, w, top):
    """a leaf round at its top, narrowing downward: its height over the ground, 0..1, with a raised rim"""
    k = w * (.62 + .38 * np.clip(t / top, 0, 1)); r = w * .36; dy = np.clip((t - (top - r)) / r, 0, 1); hw = k * np.sqrt(np.clip(1 - dy * dy, 0, 1))
    e = (hw - np.abs(u - c)) / w; on = (e > 0) & (t < top)
    return on, np.where(on, step(0, .22, e) * (.62 + .30 * np.sqrt(np.clip(1 - ((u - c) / np.maximum(k, 1e-3)) ** 2, 0, 1))) + .16 * np.exp(-((e - .20) / .10) ** 2), 0)
def relief(u, t):
    h = np.zeros_like(u)
    # palmettes, seven petals over each joint of the tall leaves
    dx, dy = u * .36, (t - .745) * 1.18; a = np.arctan2(dx, dy); r = np.sqrt(dx * dx + dy * dy); s = a / .40; f = np.abs(s - np.round(s)); L = .165 - .013 * np.abs(np.round(s))
    pet = (np.abs(np.round(s)) < 3.5) & (r < L * np.sqrt(np.clip(1 - (f * 2.05) ** 4, 0, 1))) & (r > .035); h = np.where(pet, .52 + .30 * (1 - 4 * f * f) * step(.03, .10, r), h)
    h = np.where((np.abs(dx) < .030 * np.clip(1 - dy / .085, 0, 1)) & (dy > -.01), .8, h)
    for c, w, top, lift in ((-.25, .245, .745, 0), (.25, .245, .745, 0), (-.13, .118, .60, .35), (.13, .118, .60, .35), (-.39, .10, .30, .55), (.39, .10, .30, .55)):
        on, g = leaf(u, t, c, w, top); h = np.where(on, np.maximum(g + lift, lift * .9), h)
    return h * step(1.0, .99, t)
def bell(p):
    x, y, z = np.abs(p[0]), p[1], np.abs(p[2]); r = length(x, z); a = np.arctan2(z, x); t = np.clip((y - .24) / 1.18, 0, 1); q = a * N / (2 * np.pi); u = q - np.floor(q) - .5
    R = 1.212 - .24 * t ** 1.25 - .05 * np.clip(.10 - t, 0, 1) / .10 + .030 * relief(u, t)
    return np.maximum((r - R) * .85, np.maximum(.24 - y, y - 1.425))
def snap(p): p = p.copy(); p[np.abs(p[:, 0]) < .006, 0] = 0; p[np.abs(p[:, 2]) < .006, 2] = 0; return p
if __name__ == '__main__':
    make('bell', bell, (-.007, .22, -.007), (1.28, 1.46, 1.28), .0085, (17000, 5000), 'a quarter of the bell of a portico column base', snap, (.022,), True)
