// The twin-mouthed cave in use as a coffee house: a cement floor with a band of river stones, wooden tables and chairs, carpeted
// benches with bolsters, a stone trough by the steps (tangetikabkazerun2.jpg, -3.jpg, mount-tange-tikab-of-kazerun.jpg). The
// rock itself is in field.js; what lies behind the photographed half of the hall is our inference.
import { Group } from 'three';
import { Kit, plain, groundY } from './kit.js';
import { stone } from './stone-material.js';
import { strip } from './plaza.js';
import { TWIN, CAFE_Y, TERRACE_Y } from './site.js';
import { twinCave } from './field.js';
export const meta = {
  id: 'tang-e-tikab/twin-cave', name: { fa: 'قهوه‌خانهٔ غار دودهانه', en: 'Coffee house of the twin cave' }, kind: 'building-part', place: 'tang-e-tikab', made: 'code',
  size: { w: 26.9, d: 27.3, h: 1.9 }, sources: ['places/tang-e-tikab/NOTES.md#twin-cave'], budget: { tris: 16000 },
};
const P = (a, q) => [TWIN.c[0] + a * TWIN.u[0] + q * TWIN.n[0], TWIN.c[2] + a * TWIN.u[1] + q * TWIN.n[1]], T0 = Math.atan2(-TWIN.u[1], TWIN.u[0]);
export const TABLES = [[-4.8, 8.6, 0.4], [-1.4, 10.4, 1.2], [2.4, 9.2, 0.2], [5.2, 12.6, 0.9]], BENCHES = [[-7.6, 11.8, 1.45], [-4, 15.9, 0.1], [0.5, 16.6, 0], [4.6, 15.6, -0.2]];
export function build(ctx) {
  const g = new Group(), f = new Kit(), k = new Kit(), y = CAFE_Y;
  // one cement floor to the hall's real outline, a little into the rock all round, and the apron and two steps before the mouths
  f.of(5).color('#c9bda6'); const inside = (a, q) => (q < 2.2 && Math.abs(a + 0.5) < 7.6) || [[0, 0.3], [0, 1], [0.6, 0.3], [-0.6, 0.3]].some(([e, h]) => { const [x, z] = P(a + e, q); return twinCave(x, y + h, z) > -0.9; });
  for (let q = -4.6; q < 23; q += 0.4) for (let a = -15, s = null; a <= 15.01; a += 0.4) { const on = a < 14.9 && inside(a, q + 0.2); if (on && s === null) s = a; if (!on && s !== null) { f.floor([P(s - 0.2, q), P(a - 0.2, q), P(a - 0.2, q + 0.4), P(s - 0.2, q + 0.4)], y + 0.02); s = null; } }
  f.floor([P(-8, -5.4), P(-2.2, -5.4), P(-2.2, -4.5), P(-8, -4.5)], y + 0.026, 2); f.floor([P(-8, -6.1), P(-2.2, -6.1), P(-2.2, -5.3), P(-8, -5.3)], y - 0.24, 1.75); f.of(7).color('#ffffff'); strip(f, [[...P(-2.9, -4.4), y + 0.034], [...P(-2.4, 3), y + 0.034], [...P(-0.8, 9), y + 0.034], [...P(2.5, 14), y + 0.034]], 0.9); g.add(f.mesh(stone(ctx), 'cafe-floor'));
  // the floor's body before the mouths: a low wall of squared stone from the terrace's ground up to the floor
  { const B = new Kit(), C = [P(-8.4, 3), P(-8.4, -4.6), P(7.2, -4.6), P(7.2, 3)], lo = (p) => Math.min(TERRACE_Y, groundY(p[0], p[1])) - 0.7; B.of(0); for (let i = 0; i < 3; i++) { const a = C[i], b = C[i + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.ceil(L / 1.2); for (let j = 0; j < n; j++) { const e = (t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], p = e(j / n), q = e((j + 1) / n), yl = Math.min(lo(p), lo(q)); B.quad([p[0], yl, p[1]], [q[0], yl, q[1]], [q[0], y + 0.02, q[1]], [p[0], y + 0.02, p[1]], [L * j / n, yl], [L * (j + 1) / n, y]); B.quad([q[0], yl, q[1]], [p[0], yl, p[1]], [p[0], y + 0.02, p[1]], [q[0], y + 0.02, q[1]], [L * j / n, yl], [L * (j + 1) / n, y]); } } g.add(B.mesh(stone(ctx), 'cafe-base')); }
  const chair = (a, q, t) => { const [x, z] = P(a, q); k.at(x, y, z, t).of(1).color('#6b3f24'); for (const u of [-0.19, 0.19]) { k.tube([[u, 0, -0.19, 0.022], [u, 0.45, -0.19, 0.022]], 5); k.tube([[u, 0, 0.19, 0.022], [u, 0.45, 0.19, 0.022], [u, 1.0, 0.25, 0.02]], 5); } k.box(0, 0.46, 0, 0.44, 0.045, 0.44); for (const h of [0.62, 0.8, 0.96]) k.box(0, h, 0.22, 0.4, 0.05, 0.025); };
  for (const [a, q, t] of TABLES) { const [x, z] = P(a, q); k.at(x, y, z, T0 + t).of(1).color('#7a4a2c').box(0, 0.74, 0, 1.0, 0.05, 0.8); k.color('#5b361f'); for (const u of [-0.42, 0.42]) for (const v of [-0.32, 0.32]) k.box(u, 0.36, v, 0.06, 0.72, 0.06); k.of(0).color('#e6e0d2').tube([[0.1, 0.77, 0.05, 0.03], [0.1, 0.84, 0.05, 0.04]], 7); for (const [e, r] of [[-0.85, 0], [0.85, Math.PI]]) { const w = T0 + t, cx = Math.sin(w) * -e, cz = Math.cos(w) * -e, da = cx * TWIN.u[0] + cz * TWIN.u[1], dq = cx * TWIN.n[0] + cz * TWIN.n[1]; chair(a + da, q + dq, w + r); } }
  for (const [a, q, t] of BENCHES) { const [x, z] = P(a, q); if (twinCave(x, y + 0.8, z) < 0.6) continue; k.at(x, y, z, T0 + t).of(1).color('#5f3820'); for (const u of [-0.95, 0.95]) for (const v of [-0.6, 0.6]) k.box(u, 0.22, v, 0.09, 0.44, 0.09); k.box(0, 0.42, 0, 2.05, 0.07, 1.35); k.of(3).color('#ffffff').box(0, 0.47, 0, 2.0, 0.05, 1.3); k.box(0, 0.28, -0.67, 1.98, 0.36, 0.02); k.of(3); for (const v of [-0.45, 0.45]) k.tube([[v - 0.4, 0.6, 0.52, 0.11], [v + 0.4, 0.6, 0.52, 0.11]], 10); k.of(1).color('#5f3820').box(0, 0.78, 0.66, 2.05, 0.06, 0.06); }
  { const [x, z] = P(-6.4, -3.6); k.at(x, y - 0.02, z, 0).of(2).color('#a89a82').tube([[0, 0, 0, 0.36], [0, 0.22, 0, 0.55], [0, 0.55, 0, 0.62], [0, 0.6, 0, 0.56], [0, 0.44, 0, 0.42]], 16); k.color('#141210').tube([[0, 0.45, 0, 0.44], [0, 0.46, 0, 0.44]], 14); }
  g.add(k.mesh(plain(ctx), 'cafe')); return g;
}
