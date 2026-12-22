// Cloth by the metre: bolts standing on shelves, lengths let down over a rail at the front, a counter with a yard stick.
import { cell } from '../fabrics.js';
import { viewer, box, shelves, pick, cols, garment, FLOOR, at } from './kit.js';
export const meta = {
  id: 'kazerun-bazaar/cloth', name: { fa: 'پارچه‌فروشی', en: 'Cloth seller' }, kind: 'prop', place: 'kazerun-bazaar', made: 'code',
  size: { w: 2.6, d: 5, h: 2.6 }, sources: ['places/kazerun-bazaar/NOTES.md#trades'], budget: { tris: 9000 },
};
const C = cols('#7a1f3d', '#22406e', '#1c5a4a', '#c79a3a', '#8b3f8f', '#b4483a', '#20222a', '#e6dcc8', '#4f7f9a', '#d98a9a', '#5a3a2a', '#2f6f3c'), OLD = cols('#7a2a22', '#24385c', '#8a6a34', '#d9ccb0', '#4a3a2c', '#5c6a3a', '#a2683c', '#1f2126');
export const boxes = () => [[0.58, -1.5, 0.64, 0.55]];
export function stock(B, r, old = false) {
  const K = old ? OLD : C;
  for (const s of [-1, 1, 0]) shelves(B, s, 5, (x, y, z, w, yaw) => { const n = 3; for (let i = 0; i < n; i++) { const d = (i - 1) * w / n; const h = 0.3 + r() * 0.08, c = pick(r, K), pat = r() < 0.5 ? 1 + Math.floor(r() * 12) : 0; box(B, 'cloth', x + (s ? 0 : d), y, z + (s ? d : 0), w / n * 0.86, h, 0.26, c, yaw); if (pat && !old) { const e = w / n * 0.42, f = 0.134, q = s ? [[x - s * f, z + s * (d * s - e)], [x - s * f, z + s * (d * s + e)]] : [[x + d - e, z + f], [x + d + e, z + f]]; B.of('print').quad([q[0][0], y, q[0][1]], [q[1][0], y, q[1][1]], [q[1][0], y + h, q[1][1]], [q[0][0], y + h, q[0][1]], { col: c, uv: [cell(pat, 0, 0.8), cell(pat, 0.3, 0.8), cell(pat, 0.3, 0), cell(pat, 0, 0)], ...at(z) }); } } }, { dy: 0.44, col: [0.32, 0.22, 0.14] });
  for (let i = 0; i < 10; i++) { const x = -1.12 + i * 0.25; garment(B, x, 2.45, -0.12 + (i % 2) * 0.07, (r() - 0.5) * 0.2, 0.34, Math.abs(x) < 0.5 ? 0.5 + r() * 0.1 : 1.3 + r() * 0.55, pick(r, K), { sleeves: false, flare: 0.95, pat: old ? [0, 1, 3, 9][Math.floor(r() * 4)] : Math.floor(r() * 13) }); }
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const x = s * (0.62 + i * 0.17), k = old ? [1, 9, 3, 4][i] : 1 + Math.floor(r() * 12); B.of('print').lathe(x, 0.02, 0.34 + (i % 2) * 0.1, [[0.002, 1.25], [0.075, 1.25], [0.08, 1.2], [0.08, 0]].reverse(), 12, { col: pick(r, K), ...at(0.4) }); void k; }   // bolts standing on end before the shop
  box(B, 'wood', 0.58, FLOOR, -1.5, 0.64, 0.8, 0.55, [0.9, 0.8, 0.7]); for (let i = 0; i < 5; i++) box(B, 'cloth', 0.34 + i * 0.12, 0.96, -1.5 + (r() - 0.5) * 0.1, 0.115, 0.09 + r() * 0.1, 0.42, pick(r, K), 0.1);
  for (let i = 0; i < 4; i++) box(B, 'cloth', -1.0 + (i % 2) * 0.24, i > 1 ? 0.16 : 0, 0.33, 0.22, 0.16, 0.5, pick(r, K));
}
export const build = viewer(stock);
