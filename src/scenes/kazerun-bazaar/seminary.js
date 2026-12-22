// The seminary at the north end of Bazar-e Now: four two-storey wings round a court with a round pool, and a metal-clad dome
// over the hall in the south-west wing. Plan, court, pool and dome are traced on the satellite image; no photo of its walls was
// found, so the arcades and all heights are inferred and kept plain.
import { Group } from 'three';
import { Bufs } from './geo.js';
import { mats } from './mats.js';
import { rng } from '../../tex.js';
import { seminaryHall, HALL } from './seminary-hall.js';

export const meta = {
  id: 'kazerun-bazaar/seminary', name: { fa: 'مدرسهٔ علمیه (نماها حدسی است)', en: 'Seminary (its elevations are inferred)' }, kind: 'building', place: 'kazerun-bazaar', made: 'code',
  size: { w: 50, d: 42, h: 17 }, sources: ['places/kazerun-bazaar/NOTES.md#seminary'], budget: { tris: 30000 },
};
// local frame: x along the long side (north-east), z across it (south-east)
export const SEMINARY = { x: 222.6, z: -320, yaw: Math.atan2(0.688, 0.725) };
const S = Math.sin(SEMINARY.yaw), C = Math.cos(SEMINARY.yaw), W = 25, D = 21, CX0 = -13.5, CX1 = 13.5, CZ0 = -10.5, CZ1 = 10.5, H = 7.6;
export const inSeminary = (x, z, pad = 0) => { const a = x - SEMINARY.x, b = z - SEMINARY.z; return Math.abs(a * C - b * S) < W + pad && Math.abs(a * S + b * C) < D + pad; };
const BR = [1, 0.97, 0.92];
export function seminary(B) {
  const h = B.of('brick'), w = B.of('white'), roof = B.of('house');
  const wall = (a, b, c, d, n, gate) => {   // seen from its right-hand side going a,b -> c,d: two rows of arched recesses
    const L = Math.hypot(c - a, d - b), U = [(c - a) / L, (d - b) / L], N = [-U[1], U[0]], P = (u, y, k = 0) => [a + U[0] * u - N[0] * k, y, b + U[1] * u - N[1] * k], q = (m, u0, y0, u1, y1, k, col, sky = 0.9) => B.of(m).quad(P(u0, y0, k), P(u1, y0, k), P(u1, y1, k), P(u0, y1, k), { col, sky, lamp: 0.3, uv: [[u0, y0], [u1, y0], [u1, y1], [u0, y1]] }), p = L / n;
    for (let i = 0; i < n; i++) for (let f = 0; f < 2; f++) {
      const u = i * p, y = f * 3.7, g = f === 0 && i === gate, hw = Math.min(1.25, p * 0.36), sp = y + 1.9, m = u + p / 2, K = 16, arch = (t) => sp + 0.95 * Math.pow(Math.max(0, 1 - t * t), 0.62);
      q('brick', u, y, m - hw, y + 3.7, 0, BR); q('brick', m + hw, y, u + p, y + 3.7, 0, BR);
      for (let j = 0; j < K; j++) { const t0 = j / K * 2 - 1, t1 = (j + 1) / K * 2 - 1; h.quad(P(m + t0 * hw, arch(t0)), P(m + t1 * hw, arch(t1)), P(m + t1 * hw, y + 3.7), P(m + t0 * hw, y + 3.7), { col: BR, sky: 0.9, lamp: 0.3, uv: [[u + (1 + t0) * hw, arch(t0)], [u + (1 + t1) * hw, arch(t1)], [u + (1 + t1) * hw, y + 3.7], [u + (1 + t0) * hw, y + 3.7]] }); h.quad(P(m + t0 * hw, arch(t0), 0.55), P(m + t1 * hw, arch(t1), 0.55), P(m + t1 * hw, arch(t1)), P(m + t0 * hw, arch(t0)), { col: BR, sky: 0.4, lamp: 0.3 }); }
      for (const e of [-1, 1]) { const k = [P(m + e * hw, y, 0), P(m + e * hw, y, 0.55), P(m + e * hw, sp, 0.55), P(m + e * hw, sp, 0)]; if (e > 0) k.reverse(); h.quad(...k, { col: BR, sky: 0.5, lamp: 0.3 }); }
      if (!f) for (const [a0, a1] of [[u, m - hw], [m + hw, u + p]]) q('white', a0, 0, a1, 0.55, -0.015, [0.62, 0.59, 0.53]);
      if (g) continue;
      q('white', m - hw, y, m + hw, y + 2.9, 0.55, [0.6, 0.55, 0.46], 0.4); const lit = (i * 7 + f * 5 + n) % 3 === 0, door = n < 9 && f === 0 && i % 2 === 0, ww = hw * 0.62, y0 = y + (door ? 0.03 : 0.72), y1 = y + 2.3, tone = [[0.05, 0.13, 0.13], [0.42, 0.38, 0.28], [0.3, 0.33, 0.3], [0.36, 0.24, 0.2]][(i * 5 + f * 3 + n) % 4], WH = [0.66, 0.65, 0.6];
      if (door) { q('paint', m - ww, y0, m + ww, y1 - 0.45, 0.52, [0.05, 0.14, 0.14], 0.5); for (const e of [-0.5, 0.5]) for (const [a, b] of [[0.12, 0.75], [0.87, 1.7]]) q('paint', m + e * ww - ww * 0.36, y0 + a, m + e * ww + ww * 0.36, y0 + b, 0.505, b > 1 ? [0.03, 0.045, 0.05] : [0.04, 0.11, 0.11], 0.5); }
      q('body', m - ww, door ? y1 - 0.42 : y0, m + ww, y1, 0.525, [0.03, 0.04, 0.045], 0.6); if (!door) for (const e of [-1, 1]) for (let j = 0; j < 5; j++) { const a = m + e * ww * (1 - j * 0.13), b = m + e * ww * (1 - (j + 1) * 0.13); B.of('cloth').quad(P(Math.min(a, b), y0, 0.523), P(Math.max(a, b), y0, 0.523), P(Math.max(a, b), y1, 0.523), P(Math.min(a, b), y1, 0.523), { col: tone.map((v) => v * (j % 2 ? 0.8 : 1)), sky: 0.45, lamp: lit ? 0.95 : 0.2 }); }   // glass, curtains
      for (const [a, b, c, d] of [[-ww - 0.05, y0, -ww, y1], [ww, y0, ww + 0.05, y1], [-0.03, y0, 0.03, y1], [-ww - 0.05, y1, ww + 0.05, y1 + 0.05], [-ww, y1 - 0.45, ww, y1 - 0.41]]) q('paint', m + a, b, m + c, d, 0.5, WH, 0.6);
      if (!door) { const c = P(m, 0, 0.5); B.of('white').box(c[0], y0 - 0.07, c[2], ww * 2 + 0.24, 0.07, 0.2, { yaw: Math.atan2(N[0], N[1]), col: [0.8, 0.78, 0.72], sky: 0.7, lamp: 0.3 }); }
    }
    q('brick', 0, 7.4, L, H + 0.35, 0, BR); q('paint', 0, 3.62, L, 3.72, -0.02, [0.3, 0.42, 0.42]); q('paint', 0, 7.3, L, 7.4, -0.02, [0.3, 0.42, 0.42]); for (let i = 0; i <= n; i += 2) { const t = Math.min(L - 0.1, Math.max(0.1, i * p)); B.of('paint').bar(P(t, 0.1, -0.06), P(t, H, -0.06), 0.09, { col: [0.55, 0.54, 0.5], lamp: 0.3 }); }   // rainwater pipes
    { const c = P(L / 2, 0, 0.12); B.of('white').box(c[0], H + 0.35, c[2], L, 0.08, 0.34, { yaw: Math.atan2(N[0], N[1]), col: [0.78, 0.76, 0.7], lamp: 0.3, skip: '' }); q('brick', 0, 0, L, 0.02, -0.01, BR); }
  };
  wall(-W, D, W, D, 14, 7); wall(W, D, W, -D, 10); wall(W, -D, -W, -D, 14); wall(-W, -D, -W, D, 10);
  wall(CX1, CZ1, CX0, CZ1, 8, 3); wall(CX0, CZ1, CX0, CZ0, 5, 2); seminaryHall(B); wall(CX0, CZ0, CX1, CZ0, 8); wall(CX1, CZ0, CX1, CZ1, 5);
  {   // the way in: a vaulted passage under the south-east wing, its steel leaves folded back
    const a = 0.45, b = 3.08, z0 = D - 0.55, z1 = CZ1 + 0.55, o = { col: [0.62, 0.57, 0.48], sky: 0.35, lamp: 0.55 }, F = (x) => [x, z0, z1];
    const wl = (x, s) => { const [X, p, q] = F(x), k = [[X, 0, p], [X, 0, q], [X, 2.9, q], [X, 2.9, p]]; w.quad(...(s ? k : k.reverse()), o); }; wl(a, true); wl(b, false);
    w.quad([a, 2.88, z1], [b, 2.88, z1], [b, 2.88, z0], [a, 2.88, z0], o); B.of('paver').quad([a, 0.02, D], [b, 0.02, D], [b, 0.02, CZ1], [a, 0.02, CZ1], { sky: 0.4, lamp: 0.6 });
    for (const x of [a + 0.07, b - 0.07]) B.of('paint').box(x, 0.05, z0 - 0.65, 0.05, 2.1, 1.15, { col: [0.03, 0.14, 0.14], lamp: 0.4 }); B.of('glow').box((a + b) / 2, 2.78, (z0 + z1) / 2, 0.3, 0.08, 0.3, { col: [1, 1, 1] });
  }
  for (const [a, b, c, d] of [[-W, D, W, CZ1], [-W, CZ0, W, -D], [-W, CZ1, CX0, CZ0], [CX1, CZ1, W, CZ0]]) roof.quad([a, H, b], [c, H, b], [c, H, d], [a, H, d], { col: [0.85, 0.83, 0.76] });
  B.of('paver').quad([CX0, 0.02, CZ1], [CX1, 0.02, CZ1], [CX1, 0.02, CZ0], [CX0, 0.02, CZ0], { col: [1.1, 1.05, 0.98], sky: 0.85, lamp: 0.3 });
  w.lathe(1.5, 0, 0, [[5.42, 0], [5.42, 0.4], [5.42, 0.4], [5.38, 0.45], [5.38, 0.45], [5, 0.45], [5, 0.45], [5, 0.3]], 64, { col: [0.75, 0.73, 0.68], lamp: 0.3 }); B.of('paint').lathe(1.5, 0.3, 0, [[5, 0], [0.01, 0.001]], 40, { col: [0.03, 0.12, 0.14], lamp: 0.3 }); const q2 = rng(4); for (const [x, z] of [[1.5, -7.4], [1.5, 7.4], [-7, 0], [10, 0]]) for (let i = 0; i < 620; i++) { const t = (Math.floor(q2() * 7) - 3) * 0.75, a = q2() * 6.28, e = Math.acos(2 * q2() - 1), k = 0.42 * (0.5 + 0.55 * Math.sqrt(q2())), c = [(z ? x + t : x) + Math.sin(e) * Math.cos(a) * k, 0.42 + Math.cos(e) * k * 0.95, (z ? z : z + t) + Math.sin(e) * Math.sin(a) * k], b = q2() * 6.28, s = 0.13, u = [Math.cos(b) * s, Math.sin(b) * s], g = 0.5 + c[1] * 0.7, y = c[1]; if (y < 0.06) continue; B.of('spray').quad([c[0] - u[0], y - 0.08, c[2] - u[1]], [c[0] + u[0], y - 0.05, c[2] + u[1]], [c[0] + u[0] * 0.8 + Math.sin(e) * Math.cos(a) * 0.1, y + 0.19, c[2] + u[1] * 0.8 + Math.sin(e) * Math.sin(a) * 0.1], [c[0] - u[0] * 0.8, y + 0.17, c[2] - u[1] * 0.8], { uv: [[0, 0], [1, 0], [1, 1], [0, 1]], col: i % 19 ? [0.09 * g, 0.17 * g, 0.05 * g] : [0.5, 0.06, 0.1] }); }   // low shrubs
  const dx = -19.2, dz = -1.3, R = 5.4; h.lathe(dx, H, dz, [[R + 0.3, 0], [R + 0.3, 2.4], [R + 0.1, 2.5], [R + 0.1, 2.7]], 32, { col: BR }); const pr = []; for (let i = 0; i <= 14; i++) { const a = i / 14 * Math.PI / 2; pr.push([Math.max(0.01, Math.cos(a) * R * (1 + 0.05 * Math.sin(a * 2))), 2.7 + Math.sin(a) * 5.6]); } B.of('metal').lathe(dx, H, dz, pr, 48, { col: [0.55, 0.56, 0.55] }); B.of('metal').lathe(dx, H + 8.2, dz, [[0.12, 0], [0.22, 0.25], [0.08, 0.5], [0.15, 0.75], [0.02, 1.3]], 10, { col: [0.6, 0.45, 0.15] });
}
export function seminaryAt(M) { const B = new Bufs(), g = new Group(); seminary(B); B.meshes(M, g); g.name = 'seminary'; g.position.set(SEMINARY.x, 0, SEMINARY.z); g.rotation.y = SEMINARY.yaw; g.updateMatrixWorld(true); return g; }
export function build(ctx) { const g = seminaryAt(mats(ctx)); g.position.set(0, 0, 0); g.rotation.y = 0; const o = new Group(); o.add(g); return o; }
