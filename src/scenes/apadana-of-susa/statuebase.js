// The carved base of the king's statue: along each long side a row of kneeling men with raised hands, each on the oval of a
// walled town (the peoples of the empire); on the short sides two men binding the plants of the two Egypts round a stem.
// The names in the ovals and the other inscriptions are left out (README.md). Origin: middle of the foot, long axis x.
import { Group, Mesh } from 'three';
import { Geo } from './geo.js';
import { surf } from './materials.js';
import { standalone } from './env.js';
export const meta = { id: 'apadana-of-susa/statue-base', name: { fa: 'پایهٔ کنده‌کاری‌شدهٔ پیکرهٔ داریوش', en: 'Carved base of the statue of Darius' }, kind: 'relief', place: 'apadana-of-susa', made: 'code', size: { w: 1.06, d: 0.64, h: 0.51 }, sources: ['NOTES.md#statue-base'], budget: { tris: 16000 } };
const L = 0.53, D = 0.32, H = 0.51; let geo = null;
function carve() {
  const g = new Geo(); g.tint(1, 1, 1); g.taper(-L, 0, -D, L, H, D, 0); g.tint(1.75, 1.72, 1.6);   // the cuts are paler than the polished stone
  // u along a face, v up; each face has its own frame; round bars half sunk in the stone make the low relief
  const face = (f0, k = 1) => { const f = (u, v) => f0(u * k, 0.195 + (v - 0.03) * 0.655);   // the pictures fill the upper three fifths
    const bar = (a, b, r) => g.rod(f(...a), f(...b), r * 0.62, 5), ring = (u, v, a, b, r) => { for (let k = 0; k < 12; k++) { const p = (t) => { const c = Math.cos(t), s = Math.sin(t); return [u + a * Math.sign(c) * Math.abs(c) ** 0.7, v + b * Math.sign(s) * Math.abs(s) ** 0.7]; }; bar(p(k / 12 * 6.2832), p((k + 1) / 12 * 6.2832), r); } }, head = (u, v, r) => { bar([u - r * 0.2, v], [u + r * 0.35, v + r * 0.2], r); }; return { bar, ring, head }; };
  const kneel = (F, u, k) => { const s = 1, b = 0.245, h = (k * 7 % 5) * 0.003;   // looking the way the king looks (+u), both hands lifted palm up
    F.bar([u - 0.030 * s, b + 0.014], [u + 0.030 * s, b + 0.012], 0.010); F.bar([u - 0.026 * s, b + 0.034], [u + 0.024 * s, b + 0.036], 0.014); F.bar([u - 0.020 * s, b + 0.045], [u - 0.004 * s, b + 0.112], 0.0165); F.head(u + 0.002 * s, b + 0.146 + h, 0.0135); if (k % 3 === 0) F.bar([u, b + 0.160 + h], [u - 0.006, b + 0.178 + h], 0.007); if (k % 3 === 1) F.bar([u + 0.010, b + 0.133], [u + 0.012, b + 0.120], 0.007);
    for (const e of [0, 0.014]) { F.bar([u, b + 0.106 - e], [u + 0.024 * s, b + 0.088 - e], 0.0062); F.bar([u + 0.024 * s, b + 0.088 - e], [u + 0.034 * s, b + 0.128 - e], 0.0052); } };
  for (const s of [-1, 1]) {
    const F = face((u, v) => [-u, v, s * D]), e0 = L - 0.022; for (const v of [0.012, 0.478]) F.bar([-e0, v], [e0, v], 0.0045); for (const m of [-1, 1]) F.bar([m * e0, 0.012], [m * e0, 0.478], 0.0045);
    for (let k = 0; k < 12; k++) { const u = -L + 0.062 + k * (2 * L - 0.124) / 11; F.ring(u, 0.130, 0.029, 0.100, 0.0052); for (let q = 0; q < 14; q++) { const t = q / 14 * 6.2832, c = Math.cos(t), n = Math.sin(t), a = Math.sign(c) * Math.abs(c) ** 0.7, b = Math.sign(n) * Math.abs(n) ** 0.7; F.bar([u + 0.030 * a, 0.130 + 0.102 * b], [u + 0.034 * a, 0.130 + 0.108 * b], 0.0042); } kneel(F, u - 0.004, k); }
    const E = face((u, v) => [s * L, v, -u * s], 0.61); for (const v of [0.012, 0.478]) E.bar([-0.485, v], [0.485, v], 0.0045); for (const m of [-1, 1]) for (const u of [0.285, 0.350, 0.418, 0.485]) E.bar([m * u, 0.012], [m * u, 0.478], 0.0035);   // the lines of the text columns, their signs left out
    E.bar([0, 0.045], [0, 0.40], 0.016); E.ring(0, 0.10, 0.03, 0.045, 0.012); E.bar([-0.04, 0.405], [0.04, 0.405], 0.012);
    for (const m of [-1, 1]) { const p = (u, v) => [m * u, v]; E.bar(p(0.17, 0.05), p(0.20, 0.17), 0.018); E.bar(p(0.27, 0.05), p(0.215, 0.17), 0.018); E.bar(p(0.205, 0.17), p(0.215, 0.30), 0.034); E.head(m * 0.205, 0.365, 0.028); E.bar(p(0.225, 0.385), p(0.235, 0.33), 0.014); E.bar(p(0.20, 0.295), p(0.12, 0.27), 0.012); E.bar(p(0.12, 0.27), p(0.05, 0.31), 0.011); E.bar(p(0.21, 0.26), p(0.13, 0.21), 0.012); E.bar(p(0.13, 0.21), p(0.02, 0.22), 0.011); E.bar(p(0.02, 0.215), p(0.09, 0.12), 0.007); E.bar(p(0.09, 0.12), p(0.13, 0.05), 0.007); }
  }
  return g.build();
}
export function build(env) { env = standalone(env, 'complete'); geo ||= carve(); const G = new Group(), m = new Mesh(geo, surf(env.u, { tex: 'limestone', tile: [1.2, 1.2], tri: true, color: 0xa3a79c, stain: 0.1, rough: 0.7, bump: 0.35 })); m.castShadow = m.receiveShadow = true; m.name = 'statue-base'; G.add(m); return G; }
