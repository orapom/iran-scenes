// The simple solids of the 3D map, all true to their size: prisms over any plan, domes, minarets, columns, vaults and
// gables, portals (iwans), steps. Each writes triangles into a buffer and thin edges into a line buffer (./mesh.js).
// Plans are [east, north] in metres; `O` is the map's middle: x = east - O[0], z = -(north - O[1]), y up.
import { ShapeUtils, Vector2 } from 'three';
import { region, grow, areaOf } from './region.js';

const TAU = Math.PI * 2;
export function maker(O) {
  const X = (e) => e - O[0], Z = (n) => O[1] - n;

  // a flat-topped solid over a plan (one counter-clockwise ring), from y0 to y1
  function prism(b, l, P, y0, y1, { flat = false, water = false, foot = true, edge = true } = {}) {
    const n = P.length, code = water ? -2 : flat ? -1 : null, up = code ?? y1 - y0;
    for (const [i, j, k] of ShapeUtils.triangulateShape(P.map((p) => new Vector2(p[0], p[1])), [])) for (const q of [i, j, k]) b.v(X(P[q][0]), y1, Z(P[q][1]), 0, 1, 0, up);
    for (let i = 0; i < n; i++) wall(b, P[i], P[(i + 1) % n], y0, y1);
    if (l && edge) { loop(l, P, y1); if (foot && !flat && !water) loop(l, P, y0); if (!water) corners(l, P, y0, y1); }
  }
  function wall(b, p, q, y0, y1) {
    const dx = q[0] - p[0], dy = q[1] - p[1], L = Math.hypot(dx, dy); if (L < 1e-4 || y1 - y0 < 1e-3) return; const nx = dy / L, nz = dx / L, h = y1 - y0;
    const A = [X(p[0]), y0, Z(p[1])], B = [X(q[0]), y0, Z(q[1])];
    b.v(...A, nx, 0, nz, 0); b.v(...B, nx, 0, nz, 0); b.v(B[0], y1, B[2], nx, 0, nz, h); b.v(...A, nx, 0, nz, 0); b.v(B[0], y1, B[2], nx, 0, nz, h); b.v(A[0], y1, A[2], nx, 0, nz, h);
  }
  const loop = (l, P, y) => { for (let i = 0; i < P.length; i++) { const p = P[i], q = P[(i + 1) % P.length]; l.line([X(p[0]), y, Z(p[1])], [X(q[0]), y, Z(q[1])]); } };
  const corners = (l, P, y0, y1) => { for (let i = 0; i < P.length; i++) { const a = P[(i + P.length - 1) % P.length], p = P[i], q = P[(i + 1) % P.length], ux = p[0] - a[0], uy = p[1] - a[1], vx = q[0] - p[0], vy = q[1] - p[1]; if (Math.abs(ux * vy - uy * vx) > 0.4 * Math.hypot(ux, uy) * Math.hypot(vx, vy)) l.line([X(p[0]), y0, Z(p[1])], [X(p[0]), y1, Z(p[1])]); } };

  // the same over a region (./region.js), such as a building's walls with its rooms cut out
  function block(b, l, R, y0, y1, { flat = false, foot = false } = {}) {
    const c = flat ? -1 : y1 - y0;
    for (const [a0, b0, ya, a1, b1, yb] of R.quads) { const p = [X(a0), y1, Z(ya)], q = [X(b0), y1, Z(ya)], r = [X(b1), y1, Z(yb)], s = [X(a1), y1, Z(yb)]; for (const v of [p, q, r, p, r, s]) b.v(...v, 0, 1, 0, c); }
    const ends = new Map();
    for (const [ax, ay, bx, by] of R.walls) {
      wall(b, [ax, ay], [bx, by], y0, y1); if (!l) continue;
      l.line([X(ax), y1, Z(ay)], [X(bx), y1, Z(by)]); if (foot) l.line([X(ax), y0, Z(ay)], [X(bx), y0, Z(by)]);
      const t = Math.atan2(by - ay, bx - ax); for (const [x, y] of [[ax, ay], [bx, by]]) { const k = `${Math.round(x * 100)},${Math.round(y * 100)}`, e = ends.get(k); if (!e) ends.set(k, { x, y, t, no: true }); else if (Math.abs(Math.sin(e.t - t)) > 0.35) e.no = false; }
    }
    if (l && !flat) for (const e of ends.values()) if (!e.no) l.line([X(e.x), y0, Z(e.y)], [X(e.x), y1, Z(e.y)]);
  }

  // a turned solid: profile [[radius, height]...] from the foot up, round (e, n)
  function lathe(b, l, e, n, y, prof, { seg = 28, ribs = 0, rings = [0] } = {}) {
    const x = X(e), z = Z(n), top = prof[prof.length - 1][1];
    const nr = prof.map((p, i) => { const a = prof[Math.max(0, i - 1)], c = prof[Math.min(prof.length - 1, i + 1)], dr = c[0] - a[0], dy = c[1] - a[1], L = Math.hypot(dr, dy) || 1; return [dy / L, -dr / L]; });
    const at = (i, t) => [x + Math.cos(t) * prof[i][0], y + prof[i][1], z + Math.sin(t) * prof[i][0], Math.cos(t) * nr[i][0], nr[i][1], Math.sin(t) * nr[i][0], prof[i][1] + (top > 6 ? 0 : 3)];
    for (let i = 0; i + 1 < prof.length; i++) for (let s = 0; s < seg; s++) { const t0 = s / seg * TAU, t1 = (s + 1) / seg * TAU, a = at(i, t0), c = at(i + 1, t1); b.v(...a); b.v(...at(i + 1, t0)); b.v(...c); b.v(...a); b.v(...c); b.v(...at(i, t1)); }
    if (!l) return;
    for (const i of rings) for (let s = 0; s < seg; s++) l.line(at(i, s / seg * TAU).slice(0, 3), at(i, (s + 1) / seg * TAU).slice(0, 3));
    for (let r = 0; r < ribs; r++) for (let i = 0; i + 1 < prof.length; i++) l.line(at(i, r / ribs * TAU).slice(0, 3), at(i + 1, r / ribs * TAU).slice(0, 3));
  }
  // a pointed Persian dome of radius r and height h on a low drum
  function dome(b, l, e, n, y, r, h, drum = 0.12) {
    const d = h * drum, prof = [[r * 1.03, 0], [r * 1.03, d], [r, d]];
    for (let i = 1; i <= 12; i++) { const t = i / 12 * Math.PI / 2; prof.push([Math.max(0.001, r * Math.pow(Math.cos(t), 0.9)), d + (h - d) * (0.86 * Math.sin(t) + 0.14 * (i / 12) ** 3)]); }
    lathe(b, l, e, n, y, prof, { seg: r > 4 ? 36 : 18, ribs: r > 4 ? 12 : 6, rings: [0, 1] });
    if (l && r > 2.5) l.line([X(e), y + h, Z(n)], [X(e), y + h * 1.1, Z(n)]);
  }
  function minaret(b, l, e, n, y, r, h) {
    lathe(b, l, e, n, y, [[r * 1.12, 0], [r * 1.12, h * 0.04], [r, h * 0.05], [r * 0.82, h * 0.78], [r * 1.25, h * 0.81], [r * 1.25, h * 0.85], [r * 0.66, h * 0.85], [r * 0.62, h * 0.93], [r * 0.7, h * 0.935], [r * 0.4, h * 0.975], [0.001, h]], { seg: 16, rings: [0, 4, 5, 8] });
  }
  const column = (b, l, e, n, y, r, h) => lathe(b, l, e, n, y, [[r * 1.5, 0], [r * 1.5, h * 0.04], [r, h * 0.06], [r * 0.85, h * 0.88], [r * 1.6, h * 0.96], [r * 1.6, h], [0.001, h]], { seg: 12, rings: [0, 5] });
  // a round tower: battered drum, a lip and a sunk top
  function tower(b, l, e, n, y, r, h) {
    lathe(b, l, e, n, y, [[r, 0], [r * 0.88, h * 0.9], [r * 0.95, h * 0.92], [r * 0.95, h], [r * 0.8, h], [r * 0.8, h * 0.94], [0.001, h * 0.94]], { seg: 28, rings: [0, 2, 3, 4] });
  }

  // a profile [[across, up]...] pushed along a line from A to B on the plan (a vault, a gable, a portal with its arch)
  function push(b, l, R, c, u, y, t0, t1, prof) {
    const at = (a, v, t) => [X(c[0] + u[0] * t - u[1] * a), y + v, Z(c[1] + u[1] * t + u[0] * a)];
    for (const [a0, b0, ya, a1, b1, yb] of R.quads) { b.quad(at(a0, ya, t1), at(b0, ya, t1), at(b1, yb, t1), at(a1, yb, t1), [ya, ya, yb, yb]); b.quad(at(b0, ya, t0), at(a0, ya, t0), at(a1, yb, t0), at(b1, yb, t0), [ya, ya, yb, yb]); }
    for (const [ax, ay, bx, by] of R.walls) b.quad(at(ax, ay, t1), at(ax, ay, t0), at(bx, by, t0), at(bx, by, t1), [ay, ay, by, by].map((v) => v + 1));
    if (l) for (const p of prof) for (let i = 0; i < p.length; i++) { const q = p[(i + 1) % p.length]; for (const t of [t0, t1]) l.line(at(p[i][0], p[i][1], t), at(q[0], q[1], t)); }
  }
  const arch = (r, spring, top, n = 8) => { const L = [[-r, 0], [-r, spring]]; for (let i = 1; i < 2 * n; i++) { const t = i / (2 * n), a = -r + 2 * r * t, m = Math.abs(a) / r; L.push([a, spring + (top - spring) * Math.pow(1 - Math.pow(m, 1.8), 0.72)]); } L.push([r, spring], [r, 0]); return L.reverse(); };
  // a portal: a frame 2r wide and h high with a pointed arch, open toward `dir` ([east, north])
  function iwan(b, l, e, n, y, r, h, dir, depth = r * 0.7) {
    const F = [[-r, 0], [r, 0], [r, h], [-r, h]], H = arch(r * 0.68, h * 0.5, h * 0.84);
    push(b, l, region([F, H], (i) => i[0] && !i[1]), [e, n], dir, y, -depth / 2, depth / 2, [F, H]);
    push(b, null, region([H], (i) => i[0]), [e, n], dir, y, -depth / 2, -depth / 2 + 0.12, []);
  }
  // pitched and curved roofs over the box round a plan
  function roof(b, l, kind, P, box, y, rise) {
    const { c, u, L, W } = box, w = W + 0.25, f = L + 0.25;
    if (kind === 'vault' || kind === 'gable') {
      const p = kind === 'gable' ? [[-w, 0], [w, 0], [0, rise ?? w * 0.6]] : [...Array.from({ length: 13 }, (_, i) => { const t = i / 12 * Math.PI; return [Math.cos(t) * w, Math.sin(t) * (rise ?? w * 0.75)]; })];
      push(b, l, region([p], (i) => i[0]), c, u, y, -f, f, [p]);
      if (l && kind === 'gable') { const at = (t) => [X(c[0] + u[0] * t), y + p[2][1], Z(c[1] + u[1] * t)]; l.line(at(-f), at(f)); }
      return;
    }
    if (kind === 'hip') {
      const h = rise ?? w * 0.55, g = Math.max(0, f - w), at = (t, a, v) => [X(c[0] + u[0] * t - u[1] * a), y + v, Z(c[1] + u[1] * t + u[0] * a)];
      const A = at(-f, -w, 0), B = at(f, -w, 0), C = at(f, w, 0), D = at(-f, w, 0), p = at(-g, 0, h), q = at(g, 0, h), H = [2, 2, 4, 4];
      b.quad(A, B, q, p, H); b.quad(C, D, p, q, H); b.tri(B, C, q, H); b.tri(D, A, p, H);
      if (l) for (const [s, t] of [[A, B], [B, C], [C, D], [D, A], [A, p], [D, p], [B, q], [C, q], [p, q]]) l.line(s, t);
      return;
    }
    if (kind === 'cone') {
      const h = rise ?? Math.sqrt(Math.abs(areaOf(P)) / Math.PI) * 0.9, T = [X(c[0]), y + h, Z(c[1])];
      P.forEach((p, i) => { const q = P[(i + 1) % P.length]; b.tri([X(p[0]), y, Z(p[1])], [X(q[0]), y, Z(q[1])], T, [2, 2, 5]); if (l && i % Math.max(1, Math.round(P.length / 10)) === 0) l.line([X(p[0]), y, Z(p[1])], T); });
    }
  }
  // steps up along `u` inside a box
  function steps(b, l, box, u, y, h) {
    const s = Math.abs(u[0] * box.u[0] + u[1] * box.u[1]) > 0.7, L = s ? box.L : box.W, W = s ? box.W : box.L, n = Math.max(3, Math.min(16, Math.round(L * 2 / 0.6))), v = [-u[1], u[0]];
    for (let i = 0; i < n; i++) { const t0 = -L + 2 * L * i / n, t1 = -L + 2 * L * (i + 1) / n, p = (t, a) => [box.c[0] + u[0] * t + v[0] * a, box.c[1] + u[1] * t + v[1] * a]; prism(b, l, [p(t0, -W), p(t1, -W), p(t1, W), p(t0, W)], y, y + h * (i + 1) / n, { foot: false }); }
  }
  return { X, Z, prism, block, wall, loop, lathe, dome, minaret, column, tower, iwan, roof, steps, grow };
}
