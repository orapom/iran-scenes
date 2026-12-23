// What stands about in the two halls of Berlian: rails of clothes, tables of folded cloth, glass counters, dummies and steel benches down the middle, clad feet of the
// columns, frames, fire boxes, coolers and pipes on the walls, and the visitors' places. No photo of the inside was found: all of it is INFERRED from arcades of its kind. No lettering.
import { Group } from 'three';
import { Bufs } from './geo.js';
import { mats } from './mats.js';
import { rng } from '../../tex.js';
import { garment, dummy } from './goods/kit.js';
import { under, edge } from './soft.js';
import { BE, beWorld, path } from './layout.js';
export const meta = {
  id: 'kazerun-bazaar/berlian-life', name: { fa: 'بساط و نیمکت‌های تالارهای برلیان (حدسی)', en: 'Stalls and benches in the halls of Berlian (inferred)' }, kind: 'prop', place: 'kazerun-bazaar', made: 'code',
  size: { w: 22, d: 20, h: 3 }, sources: ['places/kazerun-bazaar/NOTES.md#berlian'], budget: { tris: 60000 },
};
const { U, S, C, G } = BE, M = (S + C) / 2, LT = { sky: 0.4, lamp: 0.95 }, STEEL = { col: [0.6, 0.6, 0.6], ...LT };
const CLOTHS = [[0.03, 0.04, 0.09], [0.28, 0.04, 0.07], [0.5, 0.46, 0.38], [0.04, 0.13, 0.12], [0.02, 0.02, 0.022], [0.33, 0.2, 0.09], [0.14, 0.05, 0.16], [0.5, 0.2, 0.18], [0.12, 0.2, 0.34]];
function rail(L, x, z, seed) {   // a steel rail on wheels, hung full
  const p = L.of('paint'), r = rng(seed), H = 1.62; for (const e of [-0.85, 0.85]) { p.bar([x + e, 0.08, z], [x + e, H, z], 0.032, STEEL); p.bar([x + e, 0.1, z - 0.24], [x + e, 0.1, z + 0.24], 0.032, STEEL); for (const f of [-0.24, 0.24]) p.box(x + e, 0.02, z + f, 0.03, 0.07, 0.07, { col: [0.03, 0.03, 0.03], ...LT }); } p.bar([x - 0.85, H, z], [x + 0.85, H, z], 0.032, STEEL);
  let c = Math.floor(r() * 9); for (let i = 0; i < 17; i++) { if (r() < 0.3) c = Math.floor(r() * 9); garment(L, x - 0.76 + i * 0.095, H - 0.07, z, Math.PI / 2 + (r() - 0.5) * 0.12, 0.44, 0.82 + (seed % 3) * 0.16, CLOTHS[c].map((v) => v * (0.8 + r() * 0.4)), { near: false, light: LT }); } under(L, x, 0.032, z, 2.4, 1.1);
}
function table(L, x, z, seed) {   // a cloth-covered table with folded clothes in piles
  const r = rng(seed), cl = [[0.05, 0.1, 0.2], [0.3, 0.05, 0.06], [0.42, 0.4, 0.34]][seed % 3]; L.of('cloth').box(x, 0.03, z, 1.7, 0.75, 0.9, { col: cl, ...LT }); under(L, x, 0.032, z, 2.6, 1.7);
  for (let i = 0; i < 5; i++) for (let j = 0; j < 3; j++) { const n = 2 + Math.floor(r() * 5), t = (r() - 0.5) * 0.12, col = CLOTHS[Math.floor(r() * 9)]; for (let k = 0; k < n; k++) L.of('cloth').box(x - 0.66 + i * 0.33, 0.78 + k * 0.036, z - 0.28 + j * 0.28, 0.27, 0.031, 0.23, { yaw: t + (r() - 0.5) * 0.08, col: (r() < 0.4 ? CLOTHS[Math.floor(r() * 9)] : col).map((v) => v * (0.85 + r() * 0.3)), ...LT }); }
}
function counter(L, x, z, seed) {   // a glass counter with small boxes on two shelves
  const p = L.of('paint'), r = rng(seed), FR = { col: [0.72, 0.72, 0.7], ...LT }; p.box(x, 0.03, z, 1.6, 0.34, 0.5, { col: [0.86, 0.85, 0.82], ...LT }); for (const y of [0.37, 0.66, 0.95]) p.box(x, y, z, 1.6, 0.018, 0.5, FR); for (const e of [-0.79, 0.79]) for (const f of [-0.24, 0.24]) p.box(x + e, 0.37, z + f, 0.025, 0.6, 0.025, FR);
  for (const y of [0.388, 0.678]) for (const f of [-0.12, 0.1]) for (let i = 0; i < 11; i++) if (r() > 0.1) p.box(x - 0.68 + i * 0.136, y, z + f, 0.09, 0.08 + r() * 0.1, 0.05, { yaw: (r() - 0.5) * 0.4, col: [[0.55, 0.42, 0.12], [0.6, 0.6, 0.62], [0.04, 0.05, 0.12], [0.4, 0.05, 0.12], [0.75, 0.72, 0.66], [0.05, 0.2, 0.24]][Math.floor(r() * 6)], ...LT });
  for (let i = 0; i < 4; i++) { const a = x - 0.55 + i * 0.36; p.bar([a, 0.965, z], [a, 1.28, z], 0.018, STEEL); for (const e of [-1, 1]) for (let k = 0; k < 4; k++) p.box(a + e * (0.05 + k * 0.012), 1.24 - k * 0.075, z, 0.012, 0.07, 0.03, { col: CLOTHS[(i * 2 + k) % 9].map((v) => v * 1.4), ...LT }); p.bar([a - 0.11, 1.28, z], [a + 0.11, 1.28, z], 0.014, STEEL); } under(L, x, 0.032, z, 2.4, 1.2);
}
function bench(L, x, z) {   // four steel seats on a beam
  const p = L.of('metal'), O = { col: [0.55, 0.56, 0.57], ...LT }; for (let i = 0; i < 4; i++) { const a = x - 0.84 + i * 0.56; p.box(a, 0.42, z, 0.5, 0.03, 0.42, { ...O, skip: '' }); p.sheet(6, 4, (u, v) => ({ p: [a - 0.25 + u * 0.5, 0.45 + v * 0.42, z - 0.2 - v * 0.09 - 0.03 * Math.sin(v * 3.1)], uv: [u, v], ...LT }), { col: O.col }); p.sheet(6, 4, (u, v) => ({ p: [a - 0.25 + u * 0.5, 0.45 + v * 0.42, z - 0.21 - v * 0.09 - 0.03 * Math.sin(v * 3.1)], uv: [u, v], ...LT }), { col: O.col, flip: true }); }
  p.bar([x - 1.1, 0.38, z], [x + 1.1, 0.38, z], 0.05, O); for (const e of [-0.8, 0.8]) { p.bar([x + e, 0.06, z], [x + e, 0.38, z], 0.05, O); p.bar([x + e, 0.05, z - 0.28], [x + e, 0.05, z + 0.28], 0.045, O); } under(L, x, 0.032, z, 2.8, 1);
}
const frame = (L, u, y, z, w, h, col) => { L.of('metal').box(u, y, z, 0.04, h + 0.1, w + 0.1, { col: [0.5, 0.5, 0.5], ...LT, skip: '' }); L.of('paint').box(u - 0.01, y + 0.05, z, 0.04, h, w, { col, ...LT, skip: '' }); L.of('paint').box(u - 0.02, y + 0.05 + h * 0.16, z + w * 0.12, 0.04, h * 0.42, w * 0.4, { col: col.map((v) => 0.3 + v * 0.6), ...LT, skip: '' }); };
// in the halls' own frame: x = u along them, z = w across
export function berlianLife(L) {
  const p = L.of('paint'), W = L.of('white');
  for (const e of [-1, 1]) {
    rail(L, -8.6, e * M - 0.7, 11 + e); rail(L, -8.6, e * M + 0.7, 14 + e); table(L, -4.9, e * M, 21 + e); bench(L, -1.2, e * M); counter(L, 2.5, e * M - 0.45, 31 + e); counter(L, 2.5, e * M + 0.45, 35 + e); rail(L, 6.2, e * M, 18 + e); for (const [i, u] of [[0, 8.4], [1, 9.2]]) dummy(L, u, 0.03, e * M + (i - 0.5) * 0.5, e * 1.2, CLOTHS[(i * 4 + e + 1) % 9], 1.05);
    // the end wall: frames, a cooler with its pipe, a fire box, a skirting of stone
    frame(L, U - 0.03, 1.1, e * 9.9, 1.3, 1.7, [[0.05, 0.16, 0.22], [0.26, 0.05, 0.08]][(e + 1) / 2]); frame(L, U - 0.03, 1.1, e * 2.9, 1.1, 1.5, [[0.36, 0.28, 0.12], [0.05, 0.12, 0.08]][(e + 1) / 2]); p.box(U - 0.09, 0.9, e * 9, 0.18, 0.7, 0.5, { col: [0.45, 0.03, 0.03], ...LT, skip: '' }); p.box(U - 0.19, 0.96, e * 9, 0.01, 0.58, 0.38, { col: [0.55, 0.55, 0.53], ...LT, skip: '' });
    p.box(U - 0.14, 3.15, e * 6.4, 0.24, 0.32, 1, { col: [0.82, 0.82, 0.8], ...LT, skip: '' }); p.box(U - 0.27, 3.17, e * 6.4, 0.01, 0.06, 0.86, { col: [0.08, 0.08, 0.08], ...LT, skip: '' }); p.bar([U - 0.05, 3.3, e * 5.9], [U - 0.05, 3.3, e * 4.2], 0.05, { col: [0.7, 0.7, 0.67], ...LT }); p.bar([U - 0.05, 3.3, e * 4.2], [U - 0.05, 0, e * 4.2], 0.05, { col: [0.7, 0.7, 0.67], ...LT });
    for (const [z0, z1] of [[S, 4.3], [8.5, C]]) p.box(U - 0.02, 0.02, e * (z0 + z1) / 2, 0.05, 0.16, z1 - z0, { col: [0.2, 0.15, 0.12], ...LT, skip: '' }); edge(L, [U - 0.02, 0.034, e > 0 ? S : -C], [U - 0.02, 0.034, e > 0 ? C : -S], [-0.8, 0, 0]);
    // light cable trunks under the gallery, its shade on the wall below
    const g = e * (C - 0.03); edge(L, [-U, G - 0.31, g], [U, G - 0.31, g], [0, -0.7, 0]); for (const y of [G - 0.36]) p.bar([-U, y, e * (C - 1.3)], [U, y, e * (C - 1.3)], 0.05, { col: [0.75, 0.75, 0.72], ...LT });
  }
  // the columns: a foot clad in dark granite to 1.15 m with a steel band, a plain cap under the bridge, soft dark where they stand
  for (let i = 0; i < 6; i++) { const x = -U + 1.2 + i * (2 * U - 2.4) / 5; for (const e of [-1, 1]) { const z = e * (S - 0.22); p.box(x, 0.02, z, 0.5, 1.13, 0.5, { col: [0.12, 0.09, 0.085], ...LT, skip: '' }); L.of('metal').box(x, 1.15, z, 0.51, 0.04, 0.51, { col: [0.62, 0.55, 0.38], ...LT, skip: '' }); W.box(x, G - 0.52, z, 0.56, 0.22, 0.56, { col: [0.72, 0.66, 0.55], ...LT, skip: '' }); under(L, x, 0.031, z, 1.5, 1.5); } }
  for (const e of [-1, 1]) p.lathe(-2.9, 0.02, e * (M + 0.1), [[0.17, 0], [0.2, 0.6], [0.21, 0.62], [0.12, 0.66], [0.01, 0.66]], 14, { col: [0.32, 0.33, 0.33], ...LT });
}
// the visitors: where they stand (u, w, facing in the halls' frame, pose, outfit), and two ways to walk up and down
export function berlianFolk() {
  const a = Math.atan2(beWorld(1, 0)[0] - beWorld(0, 0)[0], beWorld(1, 0)[1] - beWorld(0, 0)[1]) - Math.PI / 2, L = [];
  for (const e of [-1, 1]) for (const [u, w, f, pose, outfit] of [[-8.3, M + 1.6, Math.PI, 'stand', 'chador'], [-7.6, M + 1.65, Math.PI + 0.5, 'stand', 'manteau'], [-5.2, M - 0.95, 0.1, 'stand', 'manteau'], [-4.4, M + 0.95, Math.PI, 'holdBag', 'shirt'], [2.2, M + 1.2, Math.PI, 'stand', 'chador'], [2.6, M, Math.PI / 2 * e, 'stand', 'shirt'], [6.5, M - 0.95, 0.2, 'talk', 'chador'], [7.2, M - 1.2, -0.9, 'talk', 'manteau'], [10.6, M + 1.5, -1.4, 'phone', 'tshirt']]) { const p = beWorld(u, e > 0 ? w : w - 2 * M); L.push({ x: p[0], y: 0.02, z: p[1], rot: a + f, pose, outfit }); }
  for (const e of [-1, 1]) for (const [k, outfit] of [[-1, 'chador'], [0, 'shirt']]) { const p = beWorld(-1.2 + k * 0.56 + 0.28, e * M + 0.02); L.push({ x: p[0], y: 0.47, z: p[1], rot: a, pose: 'sitLedge', outfit }); }
  return L;
}
export const berlianWays = () => [-1, 1].map((e) => path([beWorld(-U - 1, e * 3.6), beWorld(-U + 2, e * 3.75), beWorld(U - 1.2, e * 3.75)]));
export function build(ctx) { const L = new Bufs(); berlianLife(L); return L.meshes(mats(ctx), new Group()); }
