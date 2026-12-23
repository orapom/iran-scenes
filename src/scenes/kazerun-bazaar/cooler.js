// An evaporative cooler on its iron brackets over a shop, as in the metal-roofed lanes (ava-1): a sheet-metal box painted
// turquoise or grey, a louvred pad in each side, the elbow of its duct going down into the shop, a water pipe.
import { Group } from 'three';
import { Bufs } from './geo.js';
import { mats } from './mats.js';

export const meta = {
  id: 'kazerun-bazaar/cooler', name: { fa: 'کولر آبی', en: 'Evaporative cooler' }, kind: 'prop', place: 'kazerun-bazaar', made: 'code',
  size: { w: 0.85, d: 0.8, h: 0.95 }, sources: ['places/kazerun-bazaar/NOTES.md#sheds'], budget: { tris: 520 },
};
const COL = [[0.12, 0.3, 0.32], [0.3, 0.33, 0.32], [0.16, 0.36, 0.4], [0.42, 0.4, 0.34], [0.36, 0.38, 0.4]], KIND = [[0.84, 0.86, 0.74, 7], [0.95, 1.05, 0.85, 9], [0.7, 0.62, 0.6, 5]];   // width, height, depth, louvres
// P(a, y, b): a along the wall, b into it (negative: over the lane); yaw of the shop; a0, y0 where its foot stands
export function cooler(B, P, yaw, a0, y0, k, sky = 0.4) {
  const p = B.of('paint'), [W, H, D, N] = KIND[Math.floor(k / 4) % 3], z = -0.5, o = { yaw: yaw + ((k * 3) % 5 - 2) * 0.035, sky, lamp: 0.32 }, rust = ((k * 7) % 5) / 9, c = COL[(k * 3 + Math.floor(k / 4)) % 5].map((v, i) => (v * (1 - rust) + [0.2, 0.1, 0.055][i] * rust) * (0.62 + ((k * 5) % 4) * 0.1)), at = (a, y, b) => P(a0 + a, y0 + y, z + b), box = (a, y, b, w, h, d, col) => { const q = at(a, y, b); p.box(q[0], q[1], q[2], w, h, d, { ...o, col, skip: '' }); };
  box(0, 0, 0, W, 0.12, D, c); box(0, H - 0.06, 0, W + 0.03, 0.07, D + 0.03, c); for (const e of [-1, 1]) for (const f of [-1, 1]) box(e * (W / 2 - 0.03), 0.1, f * (D / 2 - 0.03), 0.07, H - 0.14, 0.07, c);
  box(0, 0.1, 0, W - 0.1, H - 0.15, D - 0.1, [0.07, 0.055, 0.04]);   // the wet straw behind the louvres
  for (let i = 0; i < N; i++) { const y = 0.15 + i * (H - 0.2) / N; box(0, y, -D / 2 + 0.035, W - 0.12, 0.05, 0.02, c); for (const e of [-1, 1]) box(e * (W / 2 - 0.035), y, 0, 0.02, 0.05, D - 0.12, c); }
  const G = [0.34, 0.35, 0.34]; box(0, -0.34, 0.16, 0.42, 0.36, 0.42, G); box(0, -0.36, 0.42, 0.44, 0.3, 0.3, G);   // the duct
  for (const e of [-0.36, 0.36]) { p.bar(at(e, -0.02, -D / 2), at(e, -0.02, 0.5), 0.045, { ...o, col: [0.11, 0.06, 0.04] }); p.bar(at(e, -0.02, -D / 2 + 0.06), at(e, -0.62, 0.48), 0.035, { ...o, col: [0.11, 0.06, 0.04] }); }
  p.bar(at(0.44, 0.1, 0.2), at(0.44, -0.9, 0.47), 0.014, { ...o, col: [0.05, 0.05, 0.05] });
}
export function build(ctx) { const B = new Bufs(); cooler(B, (a, y, b) => [a, y, -b], 0, 0, 1, 0, 0.9); return B.meshes(mats(ctx), new Group()); }
