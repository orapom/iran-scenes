// The shoes of the 1920s: givehs, a knitted white cotton upper on a sole of pressed cloth or hide (NOTES.md, 1889: "shoes
// of cotton and hide"; and the 1920s). Strung in bunches over the door and laid out on the shop's ledge.
import { viewer, box, shoe, shelves, at } from './kit.js';
export const meta = {
  id: 'kazerun-bazaar/giveh', name: { fa: 'گیوه', en: 'Givehs (cotton shoes)' }, kind: 'prop', place: 'kazerun-bazaar', made: 'code',
  size: { w: 2.6, d: 5, h: 2.6 }, sources: ['places/kazerun-bazaar/NOTES.md#trades'], budget: { tris: 24000 },
};
const W = [[0.8, 0.77, 0.68], [0.86, 0.84, 0.78], [0.7, 0.65, 0.54]], SOLE = [0.36, 0.24, 0.15];
export function stock(B, r) {
  const pair = (x, y, z, yaw) => { const c = W[Math.floor(r() * 3)]; for (const e of [-0.055, 0.055]) shoe(B, x + (Math.abs(yaw) > 1 ? 0 : e), y, z + (Math.abs(yaw) > 1 ? e : 0), yaw, c, SOLE); };
  for (const s of [-1, 1, 0]) shelves(B, s, 4, (x, y, z, w, yaw) => { if (r() > 0.15) pair(x, y, z, yaw); }, { dy: 0.42, y0: 0.7, step: 0.3, col: [0.3, 0.2, 0.13] });
  for (let i = 0; i < 7; i++) { const x = -1.05 + i * 0.35, n = 4 + Math.floor(r() * 4); B.of('paint').bar([x, 2.3, -0.05], [x, 2.3 - n * 0.12, -0.05], 0.012, { col: [0.5, 0.42, 0.3], ...at(0) }); for (let k = 0; k < n; k++) shoe(B, x + (k % 2 ? 0.05 : -0.05), 2.1 - k * 0.12, -0.05, r() * 3, W[k % 3], SOLE); }
  box(B, 'wood', 0, 0, 0.3, 2.3, 0.42, 0.5, [0.8, 0.68, 0.55]); for (let i = 0; i < 7; i++) for (let j = 0; j < 2; j++) pair(-0.96 + i * 0.32, 0.42, 0.18 + j * 0.27, 0);
}
export const build = viewer(stock);
