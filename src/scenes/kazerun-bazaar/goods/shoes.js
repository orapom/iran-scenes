// Shoes on white racks either side and in rows before the door (ava-1, com-kazerunhistoricalbazaar).
import { viewer, box, shoe, shelves, pick, cols } from './kit.js';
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
  for (let i = 0; i < 5; i++) for (let j = 0; j < 3; j++) box(B, 'paint', -0.6 + i * 0.3, 0.16 + j * 0.12, -3.6, 0.28, 0.115, 0.17, pick(r, cols('#d9d2c2', '#b0483a', '#3f6fa3', '#f2efe8')));
}
export const build = viewer(stock);
