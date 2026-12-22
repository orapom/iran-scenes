// Shoes on white racks either side and in rows before the door (ava-1, com-kazerunhistoricalbazaar).
import { pack } from '../packs.js';
import { viewer, box, shoe, shelves, pick, cols, attic, at } from './kit.js';
export const meta = {
  id: 'kazerun-bazaar/shoes', name: { fa: 'کفش', en: 'Shoes' }, kind: 'prop', place: 'kazerun-bazaar', made: 'code',
  size: { w: 2.6, d: 5, h: 2.6 }, sources: ['places/kazerun-bazaar/NOTES.md#trades'], budget: { tris: 24000 },
};
const C = cols('#121214', '#1b1a1a', '#5a3622', '#8a5a34', '#e6e4de', '#7d1f26', '#23365a', '#c9b48e', '#d9708a', '#3a3a40');
export function stock(B, r) {
  const put = (x, y, z, w, yaw) => { const c = pick(r, C); for (const e of [-0.055, 0.055]) shoe(B, x + (yaw ? 0 : e), y, z + (yaw ? e : 0), yaw, c); };
  for (const s of [-1, 1]) shelves(B, s, 6, put, { dy: 0.34, y0: 0.4, step: 0.29, depth: 0.32, col: [0.8, 0.8, 0.78] });
  shelves(B, 0, 6, put, { dy: 0.34, step: 0.29, col: [0.8, 0.8, 0.78] });
  for (const x of [-0.98, 0.98]) for (let l = 0; l < 3; l++) { box(B, 'paint', x, 0, 0.18 + (2 - l) * 0.24, 0.6, 0.16 + l * 0.2, 0.24, [0.75, 0.75, 0.73]); for (const e of [-0.17, 0.12]) { const c = pick(r, C); shoe(B, x + e - 0.05, 0.16 + l * 0.2, 0.18 + (2 - l) * 0.24, 0, c); shoe(B, x + e + 0.05, 0.16 + l * 0.2, 0.18 + (2 - l) * 0.24, 0, c); } }
  for (let i = 0; i < 5; i++) for (let j = 0; j < 7 - (i * 3) % 4; j++) pack(B, -0.6 + i * 0.3, 0.16 + j * 0.12, -3.6, 0.28, 0.115, 0.17, 4 + Math.floor(r() * 12));
  for (const s of [-1, 1]) {   // slippers and sandals hung on white boards at the jambs (ava-1)
    box(B, 'paint', s * 1.4, 0.75, 0.1, 0.62, 1.7, 0.03, [0.82, 0.82, 0.8]); for (let j = 0; j < 5; j++) for (let i = 0; i < 3; i++) { const c = pick(r, C), x = s * 1.4 + (i - 1) * 0.2, y = 0.84 + j * 0.33; for (const e of [-0.045, 0.045]) { B.of('paint').box(x + e, y, 0.135, 0.078, 0.24, 0.022, { col: [0.06, 0.055, 0.05], ...at(0.1) }); B.of('paint').box(x + e, y + 0.03, 0.165, 0.082, 0.07, 0.04, { col: c, ...at(0.1) }); } }
  }
  for (let i = 0; i < 9; i++) { const c = pick(r, C), x = -0.96 + i * 0.24; for (const e of [-0.045, 0.045]) { B.of('paint').box(x + e, 2.1 - (i % 3) * 0.05, -0.02, 0.078, 0.24, 0.022, { col: c, ...at(-0.1) }); } B.of('paint').bar([x, 2.6, -0.02], [x, 2.3, -0.02], 0.006, { col: [0.1, 0.1, 0.1], ...at(-0.1) }); }
  attic(B, r, { y: 2.42, k: [4, 7, 12, 1, 15] });
}
export const build = viewer(stock);
