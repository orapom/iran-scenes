"""The bell of the porticoes' column bases: a drooping lotus with long hanging leaves, a dart in the upper end of each, and a row of
small tongues over them (quarter x > 0, z > 0, five of the twenty repeats). After refs c072 and c121; y 0.24 to 1.42 in the scene."""
import numpy as np
from sdf import *
from pack import make
N = 20
def tongue(u, t, hw, low, top, ry):
    """a leaf hanging down, round at its lower end: how far a spot lies inside its edge, in the leaf's own units (< 0 outside)"""
    k = np.clip((low + ry - t) / ry, 0, 1); return np.where((t > low) & (t < top), hw * np.sqrt(1 - k * k) - np.abs(u), -1)
def relief(u, t):
    h = np.zeros_like(u)
    e = tongue(u, t, .45, .085, .865, .15); rim = lambda c, w: np.exp(-((e - c) / w) ** 2)       # the long leaf: a rounded border, a second bead inside, a hollow face
    h = np.where(e > 0, .42 * step(0, .03, e) + .50 * rim(.045, .030) + .30 * rim(.135, .022) - .16 * step(.17, .24, e), h)
    tip = .30 * np.clip((t - .60) / .25, 0, 1) - np.abs(u); h = np.where((e > .17) & (tip > 0), h - .30 * step(0, .03, tip), h)       # the pointed dart cut into its upper end
    h = np.where(e > .17, h + .22 * np.exp(-(u / .016) ** 2) * step(.84, .60, t) * step(.14, .22, t), h)       # the mid rib
    v = u * 2; v = v - np.floor(v) - .5; g = tongue(v, t, .47, .865, .985, .062); h = np.where(g > 0, .35 * step(0, .05, g) + .60 * np.exp(-((g - .07) / .045) ** 2) + .55 * step(.20, .30, g), h)       # the row of small tongues under the ring
    return h
def bell(p):
    x, y, z = np.abs(p[0]), p[1], np.abs(p[2]); r = length(x, z); a = np.arctan2(z, x); t = np.clip((y - .24) / 1.18, 0, 1); q = a * N / (2 * np.pi); u = q - np.floor(q) - .5
    R = 1.212 - .24 * t ** 1.25 - .05 * np.clip(.10 - t, 0, 1) / .10 + .035 * step(.075, .055, t) + .032 * relief(u, t)
    return np.maximum((r - R) * .85, np.maximum(.24 - y, y - 1.425))
def snap(p): p = p.copy(); p[np.abs(p[:, 0]) < .006, 0] = 0; p[np.abs(p[:, 2]) < .006, 2] = 0; return p
if __name__ == '__main__':
    make('bell', bell, (-.007, .22, -.007), (1.28, 1.46, 1.28), .0085, (17000, 5000), 'a quarter of the bell of a portico column base', snap, (.022,), True)
