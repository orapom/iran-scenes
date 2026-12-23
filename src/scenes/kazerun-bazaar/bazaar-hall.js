// The large hall beside the Bazaar Mosque: on the satellite image a pale pink flat roof, about 21 x 26 m, higher than the mosque's (it throws a broader
// shadow), with a white ring in its middle. What it is used for is not known. Built from outside only; its walls and doors are INFERRED and its doors shut.
import { Group } from 'three';
import { Bufs } from './geo.js';
import { mats } from './mats.js';
export const meta = {
  id: 'kazerun-bazaar/bazaar-hall', name: { fa: 'تالار بزرگ کنار مسجد بازار (فقط بیرون، نما حدسی)', en: 'Large hall beside the Bazaar Mosque (outside only, elevations inferred)' }, kind: 'building', place: 'kazerun-bazaar', made: 'code',
  size: { w: 21.4, d: 25.2, h: 9.5 }, sources: ['places/kazerun-bazaar/NOTES.md#bazaar-mosque'], budget: { tris: 5000 },
};
export const BH = { x0: 19.6, x1: 41, z0: -11.2, z1: 14, h: 7.4 };   // in the mosque's frame
export function bazaarHall(B) {
  const { x0, x1, z0, z1, h } = BH, W = B.of('white'), F = B.of('house'), p = B.of('paint'), w = B.of('white'), PL = { col: [0.86, 0.77, 0.65] }, ST = { col: [0.72, 0.68, 0.6], lamp: 0.3 };
  for (const [a, b, c, d] of [[x1, z0, x0, z0], [x0, z0, x0, z1], [x0, z1, x1, z1], [x1, z1, x1, z0]]) {   // left to right as seen from outside
    const L = Math.hypot(c - a, d - b), r = [(c - a) / L, (d - b) / L], N = [-r[1], r[0]], P = (u, y, k = 0) => [a + r[0] * u + N[0] * k, y, b + r[1] * u + N[1] * k], yaw = Math.atan2(N[0], N[1]), bx = (m, u, y, l, q, t, o) => { const c0 = P(u, 0, t / 2); B.of(m).box(c0[0], y, c0[2], l, q, t, { yaw, skip: '', ...o }); };
    W.quad(P(0, 0), P(L, 0), P(L, h), P(0, h), { ...PL, sky: [0.7, 0.7, 1, 1] }); W.quad(P(L, h - 0.6, -0.3), P(0, h - 0.6, -0.3), P(0, h, -0.3), P(L, h, -0.3), PL); W.quad(P(0, h), P(L, h), P(L, h, -0.3), P(0, h, -0.3), PL);
    bx('white', L / 2, 0, L, 0.9, 0.03, ST); bx('white', L / 2, h - 0.12, L + 0.1, 0.12, 0.08, ST); const n = Math.round(L / 4.2); for (let i = 0; i <= n; i++) bx('white', Math.min(L - 0.25, Math.max(0.25, i * L / n)), 0, 0.5, h - 0.12, 0.14, PL);
    for (let i = 0; i < n; i++) { const u = (i + 0.5) * L / n; if (b === z0 && d === z0 && i === Math.floor(n / 2)) { bx('paint', u, 0, 2.5, 2.7, 0.06, { col: [0.02, 0.1, 0.12], lamp: 0.3 }); bx('paint', u, 0, 0.04, 2.7, 0.09, { col: [0.01, 0.02, 0.02] }); for (const e of [-0.62, 0.62]) for (const y of [0.25, 1.45]) bx('paint', u + e, y, 0.9, 1.05, 0.09, { col: [0.03, 0.17, 0.19], lamp: 0.3 }); continue; }
      bx('body', u, 4.3, 2, 1.5, 0.03, { col: [0.03, 0.045, 0.05] }); for (const e of [-1.02, -0.34, 0.34, 1.02]) bx('paint', u + e, 4.26, 0.06, 1.58, 0.07, { col: [0.6, 0.6, 0.56] }); for (const y of [4.24, 5.8]) bx('paint', u, y, 2.1, 0.06, 0.07, { col: [0.6, 0.6, 0.56] }); }
  }
  F.quad([x0 + 0.3, h - 0.6, z1 - 0.3], [x1 - 0.3, h - 0.6, z1 - 0.3], [x1 - 0.3, h - 0.6, z0 + 0.3], [x0 + 0.3, h - 0.6, z0 + 0.3], { col: [1.02, 0.84, 0.66] });
  w.lathe(29.7, h - 0.6, 4.8, [[3, 0], [3, 0.55], [2.7, 0.62], [2.1, 0.62], [2, 0.7], [1.95, 1.3], [1.6, 1.85], [0.9, 2.2], [0.004, 2.35]], 32, { col: [1.05, 1.05, 1.02], lamp: 0.1 }); for (let i = 0; i < 8; i++) { const a = i * 0.7854; p.box(29.7 + Math.cos(a) * 1.96, h + 0.12, 4.8 + Math.sin(a) * 1.96, 0.5, 0.4, 0.06, { yaw: Math.PI / 2 - a, col: [0.05, 0.08, 0.09], skip: '' }); }
}
export function build(ctx) { const B = new Bufs(), g = new Group(), o = new Group(); bazaarHall(B); B.meshes(mats(ctx), g); g.position.set(-30.3, 0, -1.4); o.add(g); return o; }
