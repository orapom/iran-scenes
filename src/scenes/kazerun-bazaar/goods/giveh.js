// The shoes of the 1920s: givehs, a knitted white cotton upper on a sole of pressed cloth or hide (NOTES.md, 1889: "shoes
// of cotton and hide"; and the 1920s). Strung in bunches over the door and laid out on the shop's ledge.
import { viewer, box, shoe, shelves, at, tip, turned } from './kit.js';
export const meta = {
  id: 'kazerun-bazaar/giveh', name: { fa: 'گیوه', en: 'Givehs (cotton shoes)' }, kind: 'prop', place: 'kazerun-bazaar', made: 'code',
  size: { w: 2.6, d: 5, h: 2.6 }, sources: ['places/kazerun-bazaar/NOTES.md#trades'], budget: { tris: 24000 },
};
const W = [[0.8, 0.73, 0.59], [0.85, 0.8, 0.69], [0.7, 0.62, 0.48]], SOLE = [0.36, 0.24, 0.15];
export function stock(B, r) {
  const pair = (x, y, z, yaw) => { const c = W[Math.floor(r() * 3)]; for (const e of [-0.055, 0.055]) shoe(B, x + (Math.abs(yaw) > 1 ? 0 : e), y, z + (Math.abs(yaw) > 1 ? e : 0), yaw, c, SOLE, 0, 'cloth'); };
  for (const s of [-1, 1, 0]) shelves(B, s, 4, (x, y, z, w, yaw) => { if (r() > 0.15) pair(x, y, z, yaw); }, { dy: 0.42, y0: 0.7, step: 0.3, col: [0.3, 0.2, 0.13] });
  for (let i = 0; i < 7; i++) { const x = -1.05 + i * 0.35, n = 4 + Math.floor(r() * 4); B.of('paint').bar([x, 2.3, -0.05], [x, 2.3 - n * 0.12, -0.05], 0.012, { col: [0.5, 0.42, 0.3], ...at(0) }); for (let k = 0; k < n; k++) { const y = 2.2 - k * 0.115, X = x + (k % 2 ? 0.045 : -0.045), Z = -0.05 + (r() - 0.5) * 0.04, a = 1.35 + (r() - 0.5) * 0.4; tip(B, 'cloth', y, Z, a, () => { shoe(B, X, y, Z + 0.13, 0, W[k % 3], SOLE, 0, 'cloth'); box(B, 'cloth', X, y + 0.02, Z + 0.001, 0.018, 0.085, 0.004, SOLE); }); } }   // strung by the heel, toes down, the strip of leather up the heel
  // the shoemaker's corner: a low block with a shoe on its last, rolls of white canvas, hides for soles, an awl and a mallet
  turned(B, 'wood', 0.62, 0.16, -1.0, [[0.01, 0], [0.19, 0], [0.18, 0.34], [0.002, 0.34]], [0.6, 0.46, 0.32], 12); shoe(B, 0.62, 0.5, -1.0, 0.5, W[1], SOLE, 0, 'cloth'); for (let i = 0; i < 4; i++) { const x = -0.72 + (i % 3) * 0.17 + (i > 2 ? 0.085 : 0), y = 0.245 + (i > 2 ? 0.145 : 0), z = -0.7 - r() * 0.12; tip(B, 'cloth', y, z, -Math.PI / 2, () => turned(B, 'cloth', x, y, z, [[0.012, 0.03], [0.05, 0], [0.083, 0], [0.085, 0.02], [0.085, 0.72], [0.02, 0.72]], W[i % 3], 14)); } for (let i = 0; i < 5; i++) box(B, 'cloth', 0.15 + r() * 0.05, 0.17 + i * 0.012, -1.45 + r() * 0.06, 0.62, 0.012, 0.45, [0.3 - i * 0.02, 0.17, 0.09], (r() - 0.5) * 0.6); B.of('wood').bar([0.85, 0.2, -0.75], [0.95, 0.2, -0.98], 0.03, { col: [0.6, 0.45, 0.3], ...at(-0.8) }); box(B, 'wood', 0.97, 0.165, -1.02, 0.1, 0.08, 0.16, [0.5, 0.36, 0.24], 0.4);
  box(B, 'wood', 0, 0, 0.3, 2.3, 0.42, 0.5, [0.8, 0.68, 0.55]); for (let i = 0; i < 7; i++) for (let j = 0; j < 2; j++) pair(-0.96 + i * 0.32, 0.42, 0.18 + j * 0.27, 0);
}
export const build = viewer(stock);
