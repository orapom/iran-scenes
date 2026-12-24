"""Round bodies for the drawn reliefs. src/lib/relief gives a body a level face with rounded shoulders, right for shallow carving; relief V stands 30 cm out of its
wall and its horses, arms and thighs are full and round. Here a body is blown up inside its outline like a skin held along its edge (Poisson's equation), then
its ribs pull it to the heights read off the photos. Same drawing, same strokes. use(): from then on relief.py makes every body so, but those marked `crisp` or
`plain`.  Options of a form: top, edge, k as before; p: how full (0.5 an ellipse, less: fuller); r: from this far in the body no longer rises; on: lies on what is there, that many mm over it."""
import numpy as np
from scipy.ndimage import distance_transform_edt, gaussian_filter, zoom
from scipy.sparse import coo_matrix
from scipy.sparse.linalg import spsolve
import relief as R
old = R.form
def skin(M, mm, coarse=8.0):                            # height of a skin over the mask, its edge held at 0, in mm
    s = max(1, int(round(coarse / mm))); h, w = M.shape; hh, ww = -(-h // s), -(-w // s); pad = np.zeros((hh * s, ww * s)); pad[:h, :w] = M; m = pad.reshape(hh, s, ww, s).mean((1, 3)); I = np.pad(m > .5, 1); n = I.sum()
    if n < 9: return np.sqrt(np.maximum(distance_transform_edt(M) * mm, 0))
    no = -np.ones(I.shape, int); no[I] = np.arange(n); y, x = np.nonzero(I); rows, cols = [], []
    for dy, dx in ((0, 1), (0, -1), (1, 0), (-1, 0)): q = no[y + dy, x + dx]; k = q >= 0; rows.append(np.flatnonzero(k)); cols.append(q[k])
    r, c = np.concatenate(rows), np.concatenate(cols); A = coo_matrix((np.r_[-np.ones(len(r)), 4 * np.ones(n)], (np.r_[r, np.arange(n)], np.r_[c, np.arange(n)])), shape=(n, n)).tocsr(); u = np.zeros(I.shape); u[I] = spsolve(A, np.full(n, (s * mm) ** 2)); u = u[1:-1, 1:-1]
    U = zoom(np.pad(u, 1, mode='edge'), s, order=1, grid_mode=True, mode='nearest')[s:s + h, s:s + w]; return np.maximum(U, 0) * M
def body(F, it, idx):
    o = it['opt']
    if 'crisp' in o or 'plain' in o or 'over' in o or 'flat' in o or any(f for _, f in it['parts'][0]): return old(F, it, idx)
    P = [[*q[:2]] for q, _ in it['parts'][0]]; Q = R.way(P, 3, True); B = F.box(Q, 60)
    if B[0].start >= B[0].stop or B[1].start >= B[1].stop: return
    X, Y = R.coords(F, B); M = R.fill(Q, X.shape, F.mm, (B[1].start * F.mm, B[0].start * F.mm))
    if not M.any(): return
    e, T, r = o.get('edge', 10.0), o.get('top', 60.0), o.get('r', 30.0); din = distance_transform_edt(M) * F.mm; dout = distance_transform_edt(~M) * F.mm; U = skin(M, F.mm); ref = min(U.max(), (r * 1.25) ** 2 / 2) + 1e-6; t = np.clip(U / ref, 0, 1.6); t = np.where(t < .8, t, .8 + .2 * np.tanh((t - .8) / .2)) if U.max() > ref * 1.01 else np.minimum(t, 1); full = t ** o.get('p', .44)
    near = np.clip(din / 9, 0, 1) ** .5; full = gaussian_filter(full, 6 / F.mm) * near * M; ribs = [q for s in it['sub'] if s['kind'] == 'rib' for p in s['parts'] for q, _ in p]
    h = e + (T - e) * full
    if ribs:                                            # what the ribs say over what the skin gives, spread smoothly between them, nothing at the edge
        D = []
        for x, y, z in (q[:3] for q in ribs): j, i = int((x - X[0, 0]) / F.mm), int((y - Y[0, 0]) / F.mm); D.append((x, y, z - h[i, j])) if 0 <= i < M.shape[0] and 0 <= j < M.shape[1] and M[i, j] else None
        if D: xs = np.array(D); s2 = (o.get('spread', max(90.0, .55 * np.sqrt(M.sum()) * F.mm / max(len(D), 1) ** .5))) ** 2; W = [np.exp(-((X - x) ** 2 + (Y - y) ** 2) / 2 / s2) for x, y, _ in xs]; h = h + np.clip(sum(w * d for w, (_, _, d) in zip(W, xs)) / (sum(W) + .15), -90, 90) * np.clip(full * 1.5, 0, 1) ** 2
    for q in it['sub']:
        if q['kind'] != 'rib': h = h + R.strokes(q, X, Y, it['name']) * np.clip(din / 5 + .15, 0, 1)
    H = F.H[B]
    if 'on' in o:                                       # a strap, a lock, a cord: it lies on whatever body is there, so high over it
        g = o['on']; lift = np.sqrt(np.clip(t, 0, 1)) * near; base = gaussian_filter(H, 14 / F.mm); n = base + g * (.25 + .75 * lift) + sum((R.strokes(q, X, Y, it['name']) * np.clip(din / 5 + .15, 0, 1) for q in it['sub'] if q['kind'] != 'rib'), np.zeros(X.shape)); w = np.clip(din / 7, 0, 1); F.H[B] = np.where(M, H + (n - H) * w, H); F.id[B] = np.where(M, idx, F.id[B]); return
    c = o.get('cut', 0.0); k = o.get('k', 11.0)
    if c: H = H - np.where(~M, c * np.exp(-(dout / 8.0) ** 2), 0) * np.clip((e + 12 - H) / 12 + .4, 0, 1)
    x = np.clip(.5 + .5 * (h - H) / k, 0, 1); F.id[B] = np.where(M & (h > H - 1), idx, F.id[B]); F.H[B] = np.where(M, H + (h - H) * x + k * x * (1 - x), H)
def profile(kind, D, side, at, st, L, w, d, l, taper=.18):      # the library's strokes end bluntly; here a fold rises out of the stone and dies away again, one end sooner than the other
    if kind not in ('fold', 'line', 'step'): return prof(kind, D, side, at, st, L, w, d, l, taper)
    k = .22 + .18 * np.sin(L * .37) ** 2; e = np.clip(np.minimum(at / k, (1 - at) / (.62 - k)), 0, 1); e = e * e * (3 - 2 * e) * st; q = D / (w * (.55 + .45 * e))
    if kind == 'fold': return e * d * (-np.exp(-q ** 1.5 * 1.1) + np.where(side > 0, .42, .2) * np.exp(-((q - 1.7) / .9) ** 2))
    if kind == 'line': return -e * d * np.exp(-q ** 2)
    return e * d * np.where(side > 0, np.exp(-D / l) * np.clip(D / 2.5, 0, 1) ** .5, -.35 * np.exp(-(D / w) ** 2))
prof = R.profile
def use(): R.form = body; R.profile = profile
def shade(F):                                           # what little sky a place sees dulls its stone: under the brow, between body and wall, in the folds
    n = max(1, int(16 / F.mm)); h, w = F.H.shape; H = F.H[:h // n * n, :w // n * n].reshape(h // n, n, w // n, n).mean((1, 3)); ao, _ = R.openness(H, F.mm * n, dirs=16, tilt=.45); a = zoom(ao, (h / ao.shape[0], w / ao.shape[1]), order=1)[:h, :w]; q = np.clip((gaussian_filter(F.H, 42 / F.mm) - F.H) / 90, 0, 1); F.col = F.col * (np.clip(a, .25, 1) ** .42 * (1 - .22 * q))[..., None]; return F
