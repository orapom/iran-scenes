// Where the opened graves lie and how they are pressed into the area's field (graves.js), without three.js: the digs are worked out by a worker (../made.js).
// (A helper, not a part: no meta, no build.)
import { rng, noise2 } from '../../../noise.js';
const n = noise2(808, 64), ss = (a, b, v) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
const inside = (r, x, z) => { let c = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) if ((r[i][1] > z) !== (r[j][1] > z) && x < (r[j][0] - r[i][0]) * (z - r[i][1]) / (r[j][1] - r[i][1]) + r[i][0]) c = !c; return c; };
// the pits of a plan's dug squares: { x, z, r, k: longer than wide, a: turn, d: depth }; `solid(x, z, m)`: is there a wall within m
export function graveSpots(P, solid) {
  const r = rng(1997), out = []; for (const [k, count] of [[0, 34], [2, 14]]) {
    const ring = P.pits[k].p, xs = ring.map((p) => p[0]), zs = ring.map((p) => p[1]), a = Math.min(...xs), b = Math.max(...xs), c = Math.min(...zs), d = Math.max(...zs);
    for (let i = 0, t = 0; i < count && t < 3000; t++) { const g = { x: a + r() * (b - a), z: c + r() * (d - c), r: 0.55 + r() * 0.6, k: 1 + r() * r() * 0.9, a: r() * 3.14, d: 0.55 + r() * 0.6 }, R = g.r * g.k + 0.6; if (!inside(ring, g.x, g.z) || Math.min(g.x - a, b - g.x, g.z - c, d - g.z) < R + 0.6 || solid(g.x, g.z, R) || out.some((s) => Math.hypot(s.x - g.x, s.z - g.z) < R + s.r * s.k + 0.5)) continue; out.push(g); i++; }
  }
  return out;
}
export function digGraves(f, L) {   // pressed into the area's field, before its light is worked out
  for (const g of L) { const R = g.r * g.k + 0.5, C = Math.cos(g.a), S = Math.sin(g.a);
    for (let j = Math.floor((g.z - R - f.z0) / f.c); j <= (g.z + R - f.z0) / f.c; j++) for (let i = Math.floor((g.x - R - f.x0) / f.c); i <= (g.x + R - f.x0) / f.c; i++) {
      const x = f.x0 + i * f.c - g.x, z = f.z0 + j * f.c - g.z, u = (x * C + z * S) / g.k, v = -x * S + z * C, e = Math.hypot(u, v) + (n(x * 1.4 + g.x, z * 1.4 + g.z) - 0.5) * 0.22 - g.r, q = j * f.W + i; if (e > 0.42) continue;
      f.y[q] += 0.15 * (1 - ss(0.12, 0.42, Math.abs(e - 0.05))) - g.d * (1 - ss(-0.24, 0.03, e)); f.coat[q] = Math.max(f.coat[q], e > -0.3 ? 1 : 0); if (e < -0.35) { f.coat[q] = 0; f.kind[q] = 0.85; } } }
}
