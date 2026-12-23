# What the photos show of the damage to relief II, spot by spot (r01-r13, f159, f163): nothing broken at random.
import numpy as np
from scipy import ndimage as nd
from kit import RES, noise, line_dist, spline, inside

def grid(H): ny, nx = H.shape; return np.meshgrid((np.arange(nx) + .5) * RES, ny * RES - (np.arange(ny) + .5) * RES)
def spot(U, V, P, soft):   # 1 inside the outline, falling to 0 over `soft` metres outside it
    m = inside(U, V, spline(P, closed=True)); return np.exp(-(nd.distance_transform_edt(~m) * RES / soft) ** 2)
CRACK = [(.0, 2.50, .012), (.25, 2.44, .012), (.55, 2.36, .012), (.95, 2.29, .016), (1.16, 2.20, .014), (1.42, 1.90, .016), (1.62, 1.75, .018), (1.95, 1.66, .020), (2.15, 1.58, .022), (2.38, 1.44, .022), (2.62, 1.40, .018), (2.90, 1.20, .020), (3.15, 1.04, .018), (3.35, .86, .018), (3.62, .62, .014), (3.95, .43, .014), (4.32, .28, .018), (4.56, .20, .016)]
CRACK2 = [(.0, .53, .018), (.2, .47, .016), (.45, .28, .016), (.7, .08, .016), (.85, .0, .012)]
HOLES = [((3.875, 3.32), .052, .058, .22), ((5.80, 3.27), .075, .045, .22), ((6.02, 3.12), .06, .05, .22), ((6.18, 3.20), .10, .05, .20), ((6.36, 3.31), .10, .045, .22), ((6.52, 3.22), .05, .13, .24), ((10.205, 1.70), .07, .075, .24), ((9.18, 2.545), .045, .055, .2), ((10.40, 2.08), .035, .022, .15), ((1.345, 3.82), .045, .035, .18), ((8.47, 3.36), .012, .012, .1)]
SLITS = [[(2.20, 3.29, .010), (2.17, 3.16, .012), (2.10, 3.06, .008)], [(2.70, 3.24, .008), (2.66, 3.12, .010), (2.60, 3.02, .006)], [(1.55, 3.46, .006), (1.46, 3.28, .010), (1.38, 3.10, .007)], [(7.92, 3.55, .018), (7.88, 3.46, .024), (7.80, 3.34, .016), (7.72, 3.23, .010)], [(4.12, 2.86, .006), (4.20, 2.855, .009), (4.28, 2.86, .006)]]

def today(H):
    U, V = grid(H); n1 = noise(H.shape, 90, 1); n2 = noise(H.shape, 24, 2); n3 = noise(H.shape, 7, 3, 3); n0 = noise(H.shape, 260, 4)
    # how worn: the lower left washed almost away, the feet of the men on the right, the heads of the upper right; the middle best kept
    low = spot(U, V, [(-.2, 2.1), (.4, 1.95), (1.1, 1.75), (1.6, 1.65), (2.2, 1.45), (2.7, 1.0), (2.9, .3), (2.8, -.2), (-.2, -.2)], .18); feet = spot(U, V, [(9.95, .62), (10.5, .55), (10.75, .7), (10.9, .5), (11.4, .22), (12.0, .45), (12.4, .55), (12.5, -.2), (9.9, -.2)], .14); left = spot(U, V, [(-.2, 4.7), (1.25, 4.7), (1.3, 3.6), (1.1, 2.4), (-.2, 2.4)], .2)
    top = spot(U, V, [(6.9, 4.7), (12.6, 4.7), (12.6, 3.2), (10.8, 3.4), (8.6, 3.7), (7.0, 4.1)], .25)
    wear = np.clip(.10 + .62 * low + .55 * feet + .30 * left + .42 * top + .35 * (n0 - .5), 0, 1)
    G = [H] + [nd.gaussian_filter(H, s) for s in (1.6, 3.2, 6.5, 13)]; k = np.clip(np.minimum(wear, .52 + .2 * n1) * 4.6, 0, 3.999); i = k.astype(int); f = k - i; q = np.stack(G); W = np.take_along_axis(q, i[None], 0)[0] * (1 - f) + np.take_along_axis(q, i[None] + 1, 0)[0] * f
    # what stands out went first: worn down towards a middling level
    mid = nd.gaussian_filter(H, 34); W = W - np.clip(W - mid, 0, None) * np.clip(.50 * low + .75 * feet + .22 * left + .34 * top, 0, .8)
    conv = np.clip(nd.gaussian_filter(H, 3) - nd.gaussian_filter(H, 14), 0, .06); W -= conv * np.clip(1.3 * (n1 * .5 + n2 * .5 - .28), 0, 1)      # every edge that stands out is rounded and chipped
    # flakes off: hard-edged shallow scales, thick in the lower left
    fl = np.clip((n1 * .6 + n2 * .4 - (.66 - .15 * low - .15 * feet - .07 * left)) / np.where(low + feet > .3, .075, .10), 0, 1); W -= fl * (.004 + .024 * (low + feet)) * (.5 + n1)
    rill = nd.gaussian_filter1d(noise(H.shape, 16, 51, 3), 42, axis=0); rill = (rill - rill.mean()) / rill.std(); rag = nd.gaussian_filter1d(noise(H.shape, 9, 52, 2), 9, axis=0); W += low * (np.clip(rill, -1.6, 1.6) * .011 + (rag - .5) * .035 * np.clip(rill + .6, 0, 1.4))      # water has run over the lower left for ages: upright rills and ragged crusts
    cavity = np.clip((nd.gaussian_filter(H, 5) - H) * 40, 0, 1)
    W += (n2 - .5) * (.007 + .016 * low + .016 * feet) + (n3 - .5) * .003
    pits = np.clip((noise(H.shape, 3.2, 9, 2) - .70) / .12, 0, 1); W -= pits * .0022 * (1 - .4 * cavity)
    loss = np.zeros_like(H)
    for P, d in ((CRACK, .13), (CRACK2, .11)):
        e, r, _ = line_dist(U + (n2 - .5) * .07, V + (n1 - .5) * .09 + (n2 - .5) * .03, spline(P, 6)); g = np.exp(-np.abs(e / 1.1) ** 2.2); W = np.minimum(W, W * (1 - g) + (-d) * g); loss = np.maximum(loss, g); lip = np.exp(-(((e - 2.6) / 1.6) ** 2)); W -= lip * .014 * (n2 > .45)
    for L in SLITS: e, r, _ = line_dist(U + (n3 - .5) * .012, V, spline(L, 6)); g = np.exp(-np.abs(e) ** 3); W -= g * .10; loss = np.maximum(loss, g)
    for (u, v), a, b, d in HOLES: e = np.hypot((U - u) / a, (V - v) / b) + (n2 - .5) * 1.7 + (n3 - .5) * .7; g = np.clip((1.05 - e) / .16, 0, 1); W = W * (1 - g) + (W - d) * g; loss = np.maximum(loss, g); W -= np.exp(-(np.clip(e - 1, 0, None) / .55) ** 2) * (1 - g) * .02 * n2 * 2
    hollow = spot(U + (n1 - .5) * .22 + (n2 - .5) * .1, V + (n1 - .5) * .10 + (n2 - .5) * .09, [(5.72, 3.36), (5.95, 3.42), (6.3, 3.42), (6.58, 3.40), (6.62, 3.08), (6.30, 3.04), (5.98, 3.06)], .03); W -= hollow * (.05 + .16 * np.clip(noise(H.shape, 34, 21, 3) - .45, 0, 1) * 2)      # the rotted hollow beside the winged child
    # broken off: the middle man's shin (r08), the faces of the king and of the man at 10.4, hat tops, the horse's lifted hoof
    for P, d in ([[(10.0, .62), (10.22, .64), (10.24, .30), (10.0, .28)], .075], [[(10.28, 1.98), (10.44, 2.02), (10.44, 1.72), (10.30, 1.70)], .05], [[(4.62, 3.30), (4.70, 3.22), (4.70, 3.0), (4.63, 3.02)], .008], [[(7.62, 1.06), (7.95, .98), (8.2, .92), (8.2, .76), (7.9, .72), (7.62, .92)], .028], [[(9.38, .40), (9.60, .52), (9.56, .22), (9.36, .12)], .05], [[(4.12, 2.95), (4.5, 2.95), (4.55, 2.75), (4.3, 2.72)], .012]): g = spot(U + (n1 - .5) * .16, V + (n1 - .5) * .12 + (n2 - .5) * .05, P, .045) * (.2 + 1.5 * n2); W -= g * d
    # the blocks and ledges are only pick-dressed: short slanting strokes
    rough = np.clip((np.where((V < .90) & (U > 3.28) & (U < 7.2), 1, 0) + ((V > 2.2) & (V < 2.47) & (U > 7.1)) + ((U > 10.95) & (V > 2.5))), 0, 1); W += rough * (nd.gaussian_filter1d(noise(H.shape, 6, 31, 2), 5, axis=0) - .5) * .011 + rough * (n1 - .5) * .022
    W -= .05 * np.clip(.10 - V + (n1 - .5) * .22, 0, .2) * 5
    return W.astype(np.float32), dict(rill=np.clip(rill, -2, 2), loss=loss, low=low, feet=feet, left=left, flake=fl)

RUNS = [(.36, .10, 4.5, 2.9, 'k'), (.62, .10, 4.5, 2.3, 'k'), (.98, .07, 4.5, 2.5, 'w'), (1.07, .06, 4.5, 2.6, 'w'), (1.24, .06, 4.3, 3.0, 'k'), (1.74, .10, 4.5, 2.8, 'w'), (2.04, .05, 4.5, 4.0, 'w'), (2.32, .07, 4.5, 4.25, 'k'), (2.85, .06, 4.5, 4.25, 'k'), (.12, .10, 4.4, 1.2, 'k'), (.80, .05, 2.2, .9, 'k'), (1.10, .04, 1.7, .75, 'k'), (1.32, .07, 2.0, .7, 'w'), (1.72, .06, 1.7, .8, 'w'), (1.92, .05, 1.65, 1.0, 'k'), (2.22, .06, 1.5, .5, 'w'), (2.55, .10, 1.42, .38, 'b'), (2.75, .04, 1.35, .3, 'w'), (2.82, .03, 1.1, .5, 'k')]
def tint(H, q):
    """the stone's colour over the panel, multiplied onto it: honey, orange to the right, grey under the drip on the left, white and brown runs"""
    U, V = grid(H); f = 4; U, V = U[::f, ::f], V[::f, ::f]; a = noise(U.shape, 60, 41); b = noise(U.shape, 16, 42); c = noise(U.shape, 5, 43, 2); q = {k: v[::f, ::f] for k, v in q.items()}; mix = lambda A, B, k: A * (1 - k[..., None]) + np.array(B) * k[..., None]
    C = np.ones(U.shape + (3,)) * [1.0, .955, .875]; C = mix(C, [1.02, .90, .75], np.clip((U - 6.4) / 3.5, 0, 1) * np.clip(.65 + (a - .5) * 1.4, 0, 1)); C = mix(C, [1.02, .84, .72], np.clip((a - .52) * 4, 0, 1) * .35)
    C = mix(C, [.50, .38, .29], np.clip((V - 3.45 + (a - .5) * .9) / .8, 0, 1) * np.clip((U - 6.7) / .6, 0, 1) * .75); C = mix(C, [1.12, 1.07, 1.0], np.clip(1 - V / 1.0 + (a - .5), 0, 1) * .55)
    C = mix(C, [.40, .39, .40], np.clip(q['left'] * .9 * np.clip((1.05 - U) / .35 + (b - .5) * 1.2, 0, 1), 0, 1)); C = mix(C, [1.06, 1.05, 1.02], q['low'] * .5 * np.clip(.5 + (b - .5) * 2, 0, 1))
    C = mix(C, [1.24, 1.21, 1.15], q['low'] * np.clip(q['rill'] * .9 - .1 + (b - .5) * 2, 0, 1) * .6); C = mix(C, [.42, .40, .40], q['low'] * np.clip(-q['rill'] * .9 - .35 + (b - .5) * 2.4, 0, 1) * .75)
    for u, w, v1, v0, k in RUNS:
        x = np.abs(U - u - (a - .5) * .10 - (b - .5) * .05) / (w * (.55 + .8 * np.clip((V - v0) / (v1 - v0), 0, 1))); g = np.clip((1.15 - x) * 2.2, 0, 1) * np.clip((V - v0) / .25 + (b - .5) * 1.5, 0, 1) * np.clip((v1 - V) / .08, 0, 1) * (.75 + .5 * (c - .5)); C = mix(C, dict(k=[.27, .26, .27], w=[1.30, 1.28, 1.22], b=[.66, .50, .30])[k], np.clip(g, 0, 1) * (.9 if k != 'k' else .8))
    for u, v, r in ((5.60, 2.36, .13), (5.06, 1.47, .10), (5.92, 1.38, .14)): C = mix(C, [.42, .42, .42], np.clip((1.1 - np.hypot(U - u, (V - v) * 1.1) / r) * 2 + (b - .5) * 3, 0, 1) * np.clip((c - .42) * 4, 0, 1) * .55)     # soot-dark lichen spots by the kneeling man (r10, r13)
    C *= (1 + (b - .5) * .22 + (c - .5) * .10)[..., None]; C = mix(C, [.16, .14, .13], np.clip(q['loss'], 0, 1) * .75); return np.clip(C, 0, 1.3).astype(np.float32)
