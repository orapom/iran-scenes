// The seminary at the north end of Bazar-e Now: four two-storey wings round a court with a round pool, and a metal-clad dome
// over the hall in the south-west wing. Plan, court, pool and dome are traced on the satellite image; no photo of its walls was
// found, so the arcades and all heights are inferred and kept plain.
import { Group } from 'three';
import { Bufs } from './geo.js';
import { mats } from './mats.js';
import { seminaryHall, HALL } from './seminary-hall.js';

export const meta = {
  id: 'kazerun-bazaar/seminary', name: { fa: 'مدرسهٔ علمیه (نماها حدسی است)', en: 'Seminary (its elevations are inferred)' }, kind: 'building', place: 'kazerun-bazaar', made: 'code',
  size: { w: 50, d: 42, h: 17 }, sources: ['places/kazerun-bazaar/NOTES.md#seminary'], budget: { tris: 30000 },
};
// local frame: x along the long side (north-east), z across it (south-east)
export const SEMINARY = { x: 222.6, z: -320, yaw: Math.atan2(0.688, 0.725) };
const S = Math.sin(SEMINARY.yaw), C = Math.cos(SEMINARY.yaw), W = 25, D = 21, CX0 = -13.5, CX1 = 13.5, CZ0 = -10.5, CZ1 = 10.5, H = 7.6;
export const inSeminary = (x, z, pad = 0) => { const a = x - SEMINARY.x, b = z - SEMINARY.z; return Math.abs(a * C - b * S) < W + pad && Math.abs(a * S + b * C) < D + pad; };
const BR = [0.66, 0.54, 0.36];
export function seminary(B) {
  const h = B.of('house'), w = B.of('white');
  const wall = (a, b, c, d, n, gate) => {   // seen from its right-hand side going a,b -> c,d: two rows of arched recesses
    const L = Math.hypot(c - a, d - b), U = [(c - a) / L, (d - b) / L], N = [-U[1], U[0]], P = (u, y, k = 0) => [a + U[0] * u - N[0] * k, y, b + U[1] * u - N[1] * k], q = (m, u0, y0, u1, y1, k, col, sky = 0.9) => B.of(m).quad(P(u0, y0, k), P(u1, y0, k), P(u1, y1, k), P(u0, y1, k), { col, sky, lamp: 0.3 }), p = L / n;
    for (let i = 0; i < n; i++) for (let f = 0; f < 2; f++) {
      const u = i * p, y = f * 3.7, g = f === 0 && i === gate, hw = Math.min(1.25, p * 0.36), sp = y + 1.9, m = u + p / 2, K = 8, arch = (t) => sp + 0.95 * Math.pow(Math.max(0, 1 - t * t), 0.62);
      q('house', u, y, m - hw, y + 3.7, 0, BR); q('house', m + hw, y, u + p, y + 3.7, 0, BR);
      for (let j = 0; j < K; j++) { const t0 = j / K * 2 - 1, t1 = (j + 1) / K * 2 - 1; h.quad(P(m + t0 * hw, arch(t0)), P(m + t1 * hw, arch(t1)), P(m + t1 * hw, y + 3.7), P(m + t0 * hw, y + 3.7), { col: BR, sky: 0.9, lamp: 0.3, uv: [[u + (1 + t0) * hw, arch(t0)], [u + (1 + t1) * hw, arch(t1)], [u + (1 + t1) * hw, y + 3.7], [u + (1 + t0) * hw, y + 3.7]] }); h.quad(P(m + t0 * hw, arch(t0), 0.55), P(m + t1 * hw, arch(t1), 0.55), P(m + t1 * hw, arch(t1)), P(m + t0 * hw, arch(t0)), { col: BR, sky: 0.4, lamp: 0.3 }); }
      for (const e of [-1, 1]) { const k = [P(m + e * hw, y, 0), P(m + e * hw, y, 0.55), P(m + e * hw, sp, 0.55), P(m + e * hw, sp, 0)]; if (e > 0) k.reverse(); h.quad(...k, { col: BR, sky: 0.5, lamp: 0.3 }); }
      if (g) continue;
      q('white', m - hw, y, m + hw, y + 2.9, 0.55, [0.6, 0.55, 0.46], 0.4); const lit = (i * 7 + f * 5 + n) % 3 === 0, door = n < 9 && f === 0 && i % 2 === 0, y0 = door ? 0.02 : 0.75; B.of('paint').quad(P(m - hw * 0.55, y + y0, 0.53), P(m + hw * 0.55, y + y0, 0.53), P(m + hw * 0.55, y + 2.35, 0.53), P(m - hw * 0.55, y + 2.35, 0.53), { col: door ? [0.05, 0.13, 0.13] : lit ? [0.3, 0.27, 0.2] : [0.05, 0.06, 0.07], sky: 0.5, lamp: lit && !door ? 0.95 : 0.2 }); q('paint', m - 0.03, y + y0, m + 0.03, y + 2.35, 0.52, [0.4, 0.4, 0.38], 0.5);
    }
    q('house', 0, 7.4, L, H + 0.35, 0, BR); q('paint', 0, 3.62, L, 3.72, -0.02, [0.3, 0.42, 0.42]); q('paint', 0, 7.3, L, 7.4, -0.02, [0.3, 0.42, 0.42]);
  };
  wall(-W, D, W, D, 14, 7); wall(W, D, W, -D, 10); wall(W, -D, -W, -D, 14); wall(-W, -D, -W, D, 10);
  wall(CX1, CZ1, CX0, CZ1, 8, 3); wall(CX0, CZ1, CX0, CZ0, 5, 2); seminaryHall(B); wall(CX0, CZ0, CX1, CZ0, 8); wall(CX1, CZ0, CX1, CZ1, 5);
  {   // the way in: a vaulted passage under the south-east wing, its steel leaves folded back
    const a = 0.45, b = 3.08, z0 = D - 0.55, z1 = CZ1 + 0.55, o = { col: [0.62, 0.57, 0.48], sky: 0.35, lamp: 0.55 }, F = (x) => [x, z0, z1];
    const wl = (x, s) => { const [X, p, q] = F(x), k = [[X, 0, p], [X, 0, q], [X, 2.9, q], [X, 2.9, p]]; w.quad(...(s ? k : k.reverse()), o); }; wl(a, true); wl(b, false);
    w.quad([a, 2.88, z1], [b, 2.88, z1], [b, 2.88, z0], [a, 2.88, z0], o); B.of('paver').quad([a, 0.02, D], [b, 0.02, D], [b, 0.02, CZ1], [a, 0.02, CZ1], { sky: 0.4, lamp: 0.6 });
    for (const x of [a + 0.07, b - 0.07]) B.of('paint').box(x, 0.05, z0 - 0.65, 0.05, 2.1, 1.15, { col: [0.03, 0.14, 0.14], lamp: 0.4 }); B.of('glow').box((a + b) / 2, 2.78, (z0 + z1) / 2, 0.3, 0.08, 0.3, { col: [1, 1, 1] });
  }
  for (const [a, b, c, d] of [[-W, D, W, CZ1], [-W, CZ0, W, -D], [-W, CZ1, CX0, CZ0], [CX1, CZ1, W, CZ0]]) h.quad([a, H, b], [c, H, b], [c, H, d], [a, H, d], { col: [0.85, 0.83, 0.76] });
  B.of('paver').quad([CX0, 0.02, CZ1], [CX1, 0.02, CZ1], [CX1, 0.02, CZ0], [CX0, 0.02, CZ0], { col: [1.1, 1.05, 0.98], sky: 0.85, lamp: 0.3 });
  w.lathe(1.5, 0, 0, [[5.4, 0], [5.4, 0.45], [5, 0.45], [5, 0.3]], 40, { col: [0.75, 0.73, 0.68], lamp: 0.3 }); B.of('paint').lathe(1.5, 0.3, 0, [[5, 0], [0.01, 0.001]], 40, { col: [0.03, 0.12, 0.14], lamp: 0.3 }); for (const [x, z] of [[1.5, -7.4], [1.5, 7.4], [-7, 0], [10, 0]]) for (let i = 0; i < 14; i++) { const t = (i % 7 - 3) * 0.75, e = (i < 7 ? -0.35 : 0.35), k = 0.3 + ((i * 5) % 4) * 0.05, a = z ? [x + t, z + e] : [x + e, z + t]; B.of('leaf').lathe(a[0], 0, a[1], [[k * 0.7, 0], [k * 1.2, k * 0.6], [k, k * 1.3], [k * 0.5, k * 1.8], [0.01, k * 1.95]], 7, { col: [0.06 + (i % 3) * 0.02, 0.13 + (i % 4) * 0.015, 0.035], lamp: 0.3 }); }   // low shrubs
  const dx = -19.2, dz = -1.3, R = 5.4; h.lathe(dx, H, dz, [[R + 0.3, 0], [R + 0.3, 2.4], [R + 0.1, 2.5], [R + 0.1, 2.7]], 32, { col: BR }); const pr = []; for (let i = 0; i <= 14; i++) { const a = i / 14 * Math.PI / 2; pr.push([Math.max(0.01, Math.cos(a) * R * (1 + 0.05 * Math.sin(a * 2))), 2.7 + Math.sin(a) * 5.6]); } B.of('metal').lathe(dx, H, dz, pr, 48, { col: [0.55, 0.56, 0.55] }); B.of('metal').lathe(dx, H + 8.2, dz, [[0.12, 0], [0.22, 0.25], [0.08, 0.5], [0.15, 0.75], [0.02, 1.3]], 10, { col: [0.6, 0.45, 0.15] });
}
export function seminaryAt(M) { const B = new Bufs(), g = new Group(); seminary(B); B.meshes(M, g); g.name = 'seminary'; g.position.set(SEMINARY.x, 0, SEMINARY.z); g.rotation.y = SEMINARY.yaw; g.updateMatrixWorld(true); return g; }
export function build(ctx) { const g = seminaryAt(mats(ctx)); g.position.set(0, 0, 0); g.rotation.y = 0; const o = new Group(); o.add(g); return o; }
