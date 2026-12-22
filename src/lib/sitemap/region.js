// Plane regions for the 3D site map: any mix of polygons ("this building without its rooms", "all these path quads as
// one") cut into flat pieces and the walls round them. The plane is swept in strips between all corners and crossings,
// so it never fails on touching, overlapping or repeated edges, as a polygon-clipping library can.
//   region(polys, fill) → { quads: [[x0a, x0b, y0, x1a, x1b, y1]...], walls: [[ax, ay, bx, by]...] }
// `fill(inside)` says whether a point is part of the region, from inside[i] = is it within polys[i] (even-odd).
// A wall keeps the filled side on its left. Units are metres; EPS is a tenth of a millimetre.
const EPS = 1e-4;

export function region(polys, fill) {
  const E = [];   // [x at lower y, y0, x at upper y, y1, poly]
  polys.forEach((P, p) => { for (let i = 0, j = P.length - 1; i < P.length; j = i++) {
    const [a, b] = P[j][1] < P[i][1] ? [P[j], P[i]] : [P[i], P[j]];
    if (b[1] - a[1] > EPS) E.push([a[0], a[1], b[0], b[1], p]);
  } });
  let ys = []; for (const P of polys) for (const q of P) ys.push(q[1]);
  for (let i = 0; i < E.length; i++) for (let j = i + 1; j < E.length; j++) {
    const a = E[i], b = E[j]; if (a[1] >= b[3] || b[1] >= a[3]) continue;
    const ax = a[2] - a[0], ay = a[3] - a[1], bx = b[2] - b[0], by = b[3] - b[1], d = ax * by - ay * bx;
    if (Math.abs(d) < 1e-9) continue;
    const t = ((b[0] - a[0]) * by - (b[1] - a[1]) * bx) / d, u = ((b[0] - a[0]) * ay - (b[1] - a[1]) * ax) / d;
    if (t > 0 && t < 1 && u > 0 && u < 1) ys.push(a[1] + ay * t);
  }
  ys.sort((a, b) => a - b); ys = ys.filter((y, i) => !i || y - ys[i - 1] > EPS);
  const quads = [], walls = [], open = new Map(), ins = new Uint8Array(polys.length);
  const at = (e, y) => e[0] + (e[2] - e[0]) * Math.min(1, Math.max(0, (y - e[1]) / (e[3] - e[1])));
  const side = (i, s, x0, y0, x1, y1) => {   // a wall along edge i, joined to the piece of it below
    const k = i * 2 + s, w = open.get(k);
    if (w && Math.abs(w.y1 - y0) < EPS) { w.x1 = x1; w.y1 = y1; return; }
    if (w) put(w, s); open.set(k, { x0, y0, x1, y1 });
  };
  const put = (w, s) => walls.push(s ? [w.x0, w.y0, w.x1, w.y1] : [w.x1, w.y1, w.x0, w.y0]);
  let below = [];   // the filled spans at the top of the strip below
  for (let s = 0; s <= ys.length; s++) {
    const ya = ys[s], yb = ys[s + 1], here = [], top = [];
    if (yb !== undefined) {
      const ym = (ya + yb) / 2, act = [];
      for (let i = 0; i < E.length; i++) if (E[i][1] < ym && E[i][3] > ym) act.push([at(E[i], ym), i]);
      act.sort((a, b) => a[0] - b[0]); ins.fill(0);
      let on = null;
      for (let q = 0; q < act.length; q++) {
        const i = act[q][1]; ins[E[i][4]] ^= 1;
        if (q + 1 < act.length && act[q + 1][0] - act[q][0] < EPS) continue;   // edges lying on each other act as one
        const f = !!fill(ins);
        if (f && on === null) on = i;
        else if (!f && on !== null) {
          const l0 = at(E[on], ya), l1 = at(E[on], yb), r0 = at(E[i], ya), r1 = at(E[i], yb);
          quads.push([l0, r0, ya, l1, r1, yb]); here.push([l0, r0]); top.push([l1, r1]);
          side(on, 0, l0, ya, l1, yb); side(i, 1, r0, ya, r1, yb); on = null;
        }
      }
    }
    // level walls, where one strip is filled and the other is not
    if (s <= ys.length - 1) {
      const xs = [...new Set([...below, ...here].flat())].sort((a, b) => a - b), has = (L, x) => L.some(([a, b]) => a < x && x < b);
      let run = null; const flush = () => { if (run) walls.push(run.up ? [run.a, ya, run.b, ya] : [run.b, ya, run.a, ya]); run = null; };
      for (let i = 0; i + 1 < xs.length; i++) {
        const a = xs[i], b = xs[i + 1]; if (b - a < EPS) continue;
        const m = (a + b) / 2, u = has(here, m), d = has(below, m);
        if (u === d) { flush(); continue; }
        if (run && run.up === u) run.b = b; else { flush(); run = { a, b, up: u }; }
      }
      flush();
    }
    below = top;
  }
  for (const [k, w] of open) put(w, k & 1);
  return { quads, walls };
}

// ------------------------------------------------------------------ small polygon helpers
export const areaOf = (P) => { let a = 0; for (let i = 0, j = P.length - 1; i < P.length; j = i++) a += P[j][0] * P[i][1] - P[i][0] * P[j][1]; return a / 2; };
export const inPoly = (P, x, y) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [xi, yi] = P[i], [xj, yj] = P[j]; if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c; } return c; };
export const ccw = (P) => { const Q = P.filter((p, i) => { const q = P[(i + P.length - 1) % P.length]; return Math.hypot(p[0] - q[0], p[1] - q[1]) > 1e-3; }); return areaOf(Q) < 0 ? Q.reverse() : Q; };
// a counter-clockwise polygon grown by d (shrunk when d < 0), its corners mitred up to twice d
export function grow(P, d) {
  const n = P.length, u = (a, b) => { const x = b[0] - a[0], y = b[1] - a[1], l = Math.hypot(x, y) || 1; return [y / l, -x / l]; };
  return P.map((p, i) => { const a = u(P[(i + n - 1) % n], p), b = u(p, P[(i + 1) % n]), k = Math.max(0.5, 1 + a[0] * b[0] + a[1] * b[1]); return [p[0] + (a[0] + b[0]) / k * d, p[1] + (a[1] + b[1]) / k * d]; });
}
// the box round a polygon along its longest edge: { c, u: [x, y] (the long way), L, W } (half sizes)
export function obb(P) {
  let best = null;
  for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const dx = P[i][0] - P[j][0], dy = P[i][1] - P[j][1], l = Math.hypot(dx, dy); if (l < 1e-6) continue;
    const u = [dx / l, dy / l]; let a0 = Infinity, a1 = -Infinity, b0 = Infinity, b1 = -Infinity;
    for (const [x, y] of P) { const a = x * u[0] + y * u[1], b = -x * u[1] + y * u[0]; a0 = Math.min(a0, a); a1 = Math.max(a1, a); b0 = Math.min(b0, b); b1 = Math.max(b1, b); }
    const A = (a1 - a0) * (b1 - b0); if (!best || A < best.A - 1e-6) { const a = (a0 + a1) / 2, b = (b0 + b1) / 2; best = { A, c: [a * u[0] - b * u[1], a * u[1] + b * u[0]], u, L: (a1 - a0) / 2, W: (b1 - b0) / 2 }; } }
  if (!best) return { c: P[0], u: [1, 0], L: 0, W: 0, A: 0 };
  if (best.W > best.L) best = { ...best, u: [-best.u[1], best.u[0]], L: best.W, W: best.L };
  return best;
}
// a line as one band of width w: quads along it and discs at its corners, to be filled together
export function band(L, w) {
  const out = [], h = w / 2;
  for (let i = 0; i + 1 < L.length; i++) { const [a, b] = [L[i], L[i + 1]], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy); if (l < 1e-3) continue; const x = -dy / l * h, y = dx / l * h; out.push([[a[0] - x, a[1] - y], [b[0] - x, b[1] - y], [b[0] + x, b[1] + y], [a[0] + x, a[1] + y]]); }
  for (let i = 1; i + 1 < L.length; i++) out.push(Array.from({ length: 8 }, (_, k) => [L[i][0] + Math.cos((k + 0.5) * Math.PI / 4) * h, L[i][1] + Math.sin((k + 0.5) * Math.PI / 4) * h]));
  return out;
}
// the parts of a line inside a box, cut at its sides
export function clipLine(L, [x0, y0, x1, y1]) {
  const out = []; let cur = null;
  for (let i = 0; i + 1 < L.length; i++) {
    const [a, b] = [L[i], L[i + 1]], d = [b[0] - a[0], b[1] - a[1]]; let t0 = 0, t1 = 1;
    for (const [p, q] of [[-d[0], a[0] - x0], [d[0], x1 - a[0]], [-d[1], a[1] - y0], [d[1], y1 - a[1]]]) { if (Math.abs(p) < 1e-12) { if (q < 0) t1 = -1; } else { const r = q / p; if (p < 0) t0 = Math.max(t0, r); else t1 = Math.min(t1, r); } }
    if (t0 >= t1) { cur = null; continue; }
    const p = [a[0] + d[0] * t0, a[1] + d[1] * t0], q = [a[0] + d[0] * t1, a[1] + d[1] * t1];
    if (!cur || t0 > 0) { cur = [p]; out.push(cur); } cur.push(q); if (t1 < 1) cur = null;
  }
  return out;
}
