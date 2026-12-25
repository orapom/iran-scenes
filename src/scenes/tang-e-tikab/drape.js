// A paved or planted area laid over uneven ground: the plan polygon (crooked as it is) cut along a grid and every corner set at the
// height asked for; and the kerbs painted turquoise and white in turn along its edge.
import { ShapeUtils, Vector2 } from 'three';
import { offset } from './kit.js';
const clip = (P, f) => { const o = []; for (let i = 0; i < P.length; i++) { const p = P[i], q = P[(i + 1) % P.length], u = f(p), v = f(q); if (u >= 0) o.push(p); if ((u >= 0) !== (v >= 0)) { const t = u / (u - v); o.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]); } } return o; };
export function drape(...a) { for (const _ of drapeSteps(...a)); }
// the same with a pause after each strip of the grid, for a part made in slices (nearPart in src/parts.js)
export function* drapeSteps(k, poly, Y, cell = 3, skirt = 0) {
  const X = poly.map((p) => p[0]), Z = poly.map((p) => p[1]), x0 = Math.floor(Math.min(...X) / cell), x1 = Math.max(...X) / cell, z0 = Math.floor(Math.min(...Z) / cell), z1 = Math.max(...Z) / cell, n = [0, 1, 0];
  for (let i = x0; i < x1; i++) {
    const col = clip(clip(poly, (p) => p[0] - i * cell), (p) => (i + 1) * cell - p[0]); if (col.length < 3) continue;
    for (let j = z0; j < z1; j++) {
      const c = clip(clip(col, (p) => p[1] - j * cell), (p) => (j + 1) * cell - p[1]).filter((p, a, A) => { const q = A[(a + 1) % A.length]; return Math.hypot(p[0] - q[0], p[1] - q[1]) > 1e-4; }); if (c.length < 3) continue;
      const V = c.map((p) => new Vector2(...p)); if (Math.abs(ShapeUtils.area(V)) < 1e-4) continue; const H = c.map((p) => Y(p[0], p[1]));
      for (const t of ShapeUtils.triangulateShape(V, [])) k.tri(...t.map((a) => [c[a][0], H[a], c[a][1]]), n, ...t.map((a) => c[a]));
    }
    yield;
  }
  if (skirt) poly.forEach((a, i) => { const b = poly[(i + 1) % poly.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]), m = Math.ceil(L / cell), e = (t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; for (let j = 0; j < m; j++) { const p = e(j / m), q = e((j + 1) / m), y = Y(...p), v = Y(...q), u0 = L * j / m, u1 = L * (j + 1) / m; k.quad([p[0], y - skirt, p[1]], [q[0], v - skirt, q[1]], [q[0], v, q[1]], [p[0], y, p[1]], [u0, 0], [u1, skirt]); k.quad([q[0], v - skirt, q[1]], [p[0], y - skirt, p[1]], [p[0], y, p[1]], [q[0], v, q[1]], [u0, 0], [u1, skirt]); } });
}
// line: open or closed (first point repeated); Y: height of the road beside it. plain: bare concrete instead of paint
export function kerb(k, line, Y, { plain = false, w = 0.24, h = 0.2, step = 1.05, seed = 0 } = {}) {
  let i = 0;
  for (let n = 1; n < line.length; n++) {   // piece by piece, so that the corners stay sharp
    const p = line[n - 1], q = line[n], T = Math.hypot(q[0] - p[0], q[1] - p[1]); if (T < 0.05) continue; const N = Math.max(1, Math.round(T / step));
    for (let m = 0; m < N; m++, i++) { const a = [p[0] + (q[0] - p[0]) * m / N, p[1] + (q[1] - p[1]) * m / N], b = [p[0] + (q[0] - p[0]) * (m + 1) / N, p[1] + (q[1] - p[1]) * (m + 1) / N], L = T / N, x = (a[0] + b[0]) / 2, z = (a[1] + b[1]) / 2, v = Math.sin(i * 12.9 + seed) * 0.5 + 0.5; k.of(2).color(plain ? (v > 0.5 ? '#b9b3a4' : '#aaa496') : i % 2 ? (v > 0.8 ? '#6fa9a2' : '#3f9a95') : (v > 0.8 ? '#c4c0b2' : '#dedcd2')); k.box(x, Y(x, z) + h / 2 - 0.12, z, L * 0.985, h + 0.24, w, Math.atan2(-(b[1] - a[1]), b[0] - a[0])); }
  }
}
export const closed = (P) => [...P, P[0]];
// a low edging of bare concrete in one piece round a closed outline (first point repeated): its corners mitred, its top following the ground; a joint every few metres
export function edging(k, line, Y, { w = 0.14, h = 0.15, step = 1.2 } = {}) {
  const P = [], N = line.length - 1; for (let i = 0; i < N; i++) { const a = line[i], b = line[i + 1], m = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / step)); for (let j = 0; j < m; j++) P.push([a[0] + (b[0] - a[0]) * j / m, a[1] + (b[1] - a[1]) * j / m]); }
  const n = P.length, ring = [P[n - 1], ...P, P[0], P[1]], A = offset(ring, w / 2).slice(1, -1), B = offset(ring, -w / 2).slice(1, -1), y = [...P, P[0]].map((p) => Y(p[0], p[1])); k.of(2);
  for (let i = 0; i < n; i++) { const [a, b, c, d] = [A[i], A[i + 1], B[i + 1], B[i]], y0 = y[i], y1 = y[i + 1], v = (p, q) => [p[0], q, p[1]]; k.color(i % 3 ? '#b6b0a1' : '#aca698'); k.quad(v(a, y0 - 0.12), v(b, y1 - 0.12), v(b, y1 + h), v(a, y0 + h)); k.quad(v(b, y1 - 0.12), v(a, y0 - 0.12), v(a, y0 + h), v(b, y1 + h)); k.quad(v(d, y0 - 0.12), v(c, y1 - 0.12), v(c, y1 + h), v(d, y0 + h)); k.quad(v(c, y1 - 0.12), v(d, y0 - 0.12), v(d, y0 + h), v(c, y1 + h)); const u = [0, 1, 0]; k.tri(v(a, y0 + h), v(b, y1 + h), v(c, y1 + h), u); k.tri(v(a, y0 + h), v(c, y1 + h), v(d, y0 + h), u); }
}
