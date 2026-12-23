// Flat fronts, roofs and floors from outlines, for the buildings of North Shohada Street. Not a part of its own.
import { ShapeUtils, Vector2 } from 'three';
export const en = (L) => L.map(([e, n]) => [e, -n]);
// a flat front between a and b (left to right seen from outside): f(material, u0, y0, u1, y1, out, options)
export function front(B, a, b) {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]), r = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], n = [-r[1], r[0]], P = (u, y, d = 0) => [a[0] + r[0] * u + n[0] * d, y, a[1] + r[1] * u + n[1] * d], yaw = Math.atan2(n[0], n[1]);
  return { L, P, yaw, q: (m, u0, y0, u1, y1, d, o) => B.of(m).quad(P(u0, y0, d), P(u1, y0, d), P(u1, y1, d), P(u0, y1, d), o), bx: (m, u, y, w, h, d0, d1, o) => { const c = P(u, 0, (d0 + d1) / 2); B.of(m).box(c[0], y, c[2], w, h, d1 - d0, { yaw, skip: '', ...o }); } };
}
// a level sheet over an outline, seen from above (or, with down, from below)
export function sheet(B, m, P, y, col, sky = 1, lamp = 0, down = false) {
  const v = P.map((q) => new Vector2(q[0], -q[1])), b = B.of(m), i0 = b.count; for (const q of P) b.v(q[0], y, q[1], 0, down ? -1 : 1, 0, q[0], q[1], col, sky, lamp);
  for (const t of ShapeUtils.triangulateShape(v, [])) { const [a, c, d] = t.map((k) => v[k]), up = (c.x - a.x) * (d.y - a.y) - (c.y - a.y) * (d.x - a.x) > 0; b.i.push(...(up !== down ? t : [...t].reverse()).map((k) => i0 + k)); }
}
