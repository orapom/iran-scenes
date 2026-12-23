# The one net of lines a building is raised from. Every spot of the plan has one label (wall of a floor height, low wall, roofed room, doorway, open
# court, outside); the borders between labels are traced once, straightened once, and shared by whatever meets there. So walls, wall tops,
# roof edges, floors and doorway heads have the same corners: no slit, and no wall with one side only. Used by whole.py.
import math
import numpy as np, cv2
def dp(p, eps):                                       # straighten a line between its two ends
    if len(p) < 3: return p
    a, b = p[0], p[-1]; d = b - a; L = np.hypot(*d); q = p[1:-1] - a; e = np.abs(q[:, 0] * d[1] - q[:, 1] * d[0]) / L if L > 1e-6 else np.hypot(*q.T); k = int(np.argmax(e))
    return np.vstack([dp(p[:k + 2], eps)[:-1], dp(p[k + 1:], eps)]) if e[k] > eps else np.array([a, b])
def trace(G, eps):                                    # G: labels, 0 round the edge -> segments (x0, y0, x1, y1, label on the left as seen on the sheet, on the right)
    H, W = G.shape; nb = {}
    def add(p, q): nb.setdefault(p, []).append(q); nb.setdefault(q, []).append(p)
    ys, xs = np.nonzero(G[:, 1:] != G[:, :-1])
    for y, x in zip(ys.tolist(), xs.tolist()): add((x + 1, y), (x + 1, y + 1))
    ys, xs = np.nonzero(G[1:, :] != G[:-1, :])
    for y, x in zip(ys.tolist(), xs.tolist()): add((x, y + 1), (x + 1, y + 1))
    seen, out = set(), []; key = lambda p, q: (p, q) if p < q else (q, p)
    def sides(p, q):                                  # labels left and right of a unit step (y down)
        (x, y), (X, Y) = p, q
        if x == X: y0 = min(y, Y); l, r = G[y0, x], G[y0, x - 1]; return (int(l), int(r)) if Y > y else (int(r), int(l))
        x0 = min(x, X); u, d = G[y - 1, x0], G[y, x0]; return (int(u), int(d)) if X > x else (int(d), int(u))
    def walk(p, q):
        path = [p, q]; seen.add(key(p, q))
        while len(nb[path[-1]]) == 2 and path[-1] != path[0]:
            a, b = nb[path[-1]]; n = b if a == path[-2] else a
            if key(path[-1], n) in seen: break
            seen.add(key(path[-1], n)); path.append(n)
        return path
    def emit(path):
        s = sides(path[0], path[1]); P = np.array(path, float)
        M = P.copy(); M[1:-1] = (P[:-2] + 2 * P[1:-1] + P[2:]) / 4   # the pixel steps taken off
        if path[0] == path[-1]:
            k = int(np.argmax(np.hypot(*(M - M.mean(0)).T))); M = np.vstack([M[k:-1], M[:k + 1]]); j = int(np.argmax(np.hypot(*(M - M[0]).T))); Q = np.vstack([dp(M[:j + 1], eps)[:-1], dp(M[j:], eps)])
        else: Q = dp(M, max(eps, 7.0) if max(s) >= 1000 else eps)       # (the four sides of a doorway are straight)
        for a, b in zip(Q[:-1], Q[1:]): out.append((*a.tolist(), *b.tolist(), *s))
    for p in [p for p in nb if len(nb[p]) != 2]:
        for q in nb[p]:
            if key(p, q) not in seen: emit(walk(p, q))
    for p in list(nb):
        for q in nb[p]:
            if key(p, q) not in seen: emit(walk(p, q))
    return out
def loops(segs, inside):                              # rings round the labels in `inside`: [[outer, hole...]...]
    nxt = {}
    k = lambda x, y: (round(x, 3), round(y, 3))
    for x0, y0, x1, y1, l, r in segs:
        a, b = l in inside, r in inside
        if a == b: continue
        p, q = k(x0, y0), k(x1, y1)
        if a: p, q = q, p                             # inside on the right hand
        nxt.setdefault(p, []).append(q)
    R = []
    while nxt:
        s = next(iter(nxt)); ring, p, prev = [s], s, None
        while True:
            c = nxt[p]
            if len(c) > 1 and prev is not None:       # where two corners touch: the sharpest turn to the right keeps them apart
                d0 = math.atan2(p[1] - prev[1], p[0] - prev[0]); c.sort(key=lambda q: -(((math.atan2(q[1] - p[1], q[0] - p[0]) - d0 + math.pi) % (2 * math.pi))))
            q = c.pop(0)
            if not c: del nxt[p]
            prev, p = p, q
            if p == s: break
            ring.append(p)
        if len(ring) > 2: R.append(np.array(ring))
    return nest(R)
def area(r): x, y = np.asarray(r, float).T; return float(np.sum(x * np.roll(y, -1) - np.roll(x, -1) * y)) / 2
def within(r, p):
    x, y = r[:, 0], r[:, 1]; X, Y = np.roll(x, -1), np.roll(y, -1); c = (y > p[1]) != (Y > p[1])
    return bool(np.sum(p[0] < x[c] + (X[c] - x[c]) * (p[1] - y[c]) / (Y[c] - y[c])) % 2)
def nest(R):                                          # rings of any turn -> outer rings (turning one way) with their holes (the other way), by how deep they lie
    P = []
    for r in R:                                       # a point just inside
        a, b = r[0], r[1]; d = b - a; n = np.array([-d[1], d[0]]) / (np.hypot(*d) or 1) * .02; m = (a + b) / 2; P.append(m + n if within(r, m + n) else m - n)
    dep = [sum(within(q, P[i]) for j, q in enumerate(R) if j != i and abs(area(q)) > abs(area(R[i]))) for i in range(len(R))]; out = []
    turn = lambda r, up: r if (area(r) > 0) == up else r[::-1]
    for i, r in enumerate(R):
        if dep[i] % 2: continue
        out.append([turn(r, True)] + [turn(q, False) for j, q in enumerate(R) if dep[j] == dep[i] + 1 and abs(area(q)) < abs(area(r)) and within(r, P[j])])
    return out
def fill(shape, groups): m = np.zeros(shape, np.uint8); [cv2.fillPoly(m, [np.round(np.asarray(r) - .5).astype(np.int32) for r in g], 255) for g in groups]; return m
