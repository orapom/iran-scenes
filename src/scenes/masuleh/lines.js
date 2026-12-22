// Distance to a set of polylines (lanes, roads, the river), fast: the segments are kept in a coarse grid.
// near(x, n, max) -> { d, item, s } | null : the nearest one within max metres; s is metres along it.
export function lineIndex(items, reach = 20, cell = 24) {
  const grid = new Map(), key = (i, j) => (i + 2048) * 4096 + j + 2048;
  items.forEach((item) => {
    let s = 0;
    for (let k = 0; k < item.p.length - 1; k++) {
      const [ax, ay] = item.p[k], [bx, by] = item.p[k + 1], l = Math.hypot(bx - ax, by - ay) || 1e-6, seg = { item, ax, ay, dx: (bx - ax) / l, dy: (by - ay) / l, l, s };
      s += l;
      const i0 = Math.floor((Math.min(ax, bx) - reach) / cell), i1 = Math.floor((Math.max(ax, bx) + reach) / cell), j0 = Math.floor((Math.min(ay, by) - reach) / cell), j1 = Math.floor((Math.max(ay, by) + reach) / cell);
      for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) {   // only the cells the widened segment really touches
        const cx = (i + 0.5) * cell - ax, cy = (j + 0.5) * cell - ay, t = Math.max(0, Math.min(l, cx * seg.dx + cy * seg.dy));
        if (Math.hypot(cx - seg.dx * t, cy - seg.dy * t) > reach + cell * 0.71) continue;
        const q = key(i, j); let a = grid.get(q); if (!a) grid.set(q, a = []); a.push(seg);
      }
    }
    item.len = s;
  });
  return (x, n, max = reach) => {
    const a = grid.get(key(Math.floor(x / cell), Math.floor(n / cell))); if (!a) return null;
    let bd = max * max, best = null, bs = 0;
    for (const g of a) { const px = x - g.ax, py = n - g.ay, t = Math.max(0, Math.min(g.l, px * g.dx + py * g.dy)), ex = px - g.dx * t, ey = py - g.dy * t, d = ex * ex + ey * ey; if (d < bd) { bd = d; best = g; bs = g.s + t; } }
    return best && { d: Math.sqrt(bd), item: best.item, s: bs };
  };
}
// a polyline sampled every `step` metres: [x, n, dx, dy] (point and direction)
export function sample(p, step) {
  const out = [];
  for (let k = 0; k < p.length - 1; k++) { const [ax, ay] = p[k], [bx, by] = p[k + 1], l = Math.hypot(bx - ax, by - ay), m = Math.max(1, Math.round(l / step)); for (let i = 0; i < m; i++) out.push([ax + (bx - ax) * i / m, ay + (by - ay) * i / m, (bx - ax) / l, (by - ay) / l]); }
  const e = p[p.length - 1], b = out[out.length - 1]; out.push([e[0], e[1], b[2], b[3]]); return out;
}
export const inPoly = (P, x, y) => { let c = false; for (let a = 0, b = P.length - 1; a < P.length; b = a++) if ((P[a][1] > y) !== (P[b][1] > y) && x < P[b][0] + (P[a][0] - P[b][0]) * (y - P[b][1]) / (P[a][1] - P[b][1])) c = !c; return c; };
