// Shoes on white racks either side and in rows before the door (ava-1, com-kazerunhistoricalbazaar).
import { pack } from '../packs.js';
import { shoeBin } from './clutter.js';
import { viewer, box, shoe, shelves, pick, cols, attic, at } from './kit.js';
export const meta = {
  id: 'kazerun-bazaar/shoes', name: { fa: 'کفش', en: 'Shoes' }, kind: 'prop', place: 'kazerun-bazaar', made: 'code',
  size: { w: 2.6, d: 5, h: 2.6 }, sources: ['places/kazerun-bazaar/NOTES.md#trades'], budget: { tris: 34000 },
};
const C = cols('#121214', '#1b1a1a', '#5a3622', '#8a5a34', '#e6e4de', '#6d2229', '#23365a', '#c9b48e', '#d8a3ae', '#3a3a40', '#141416', '#efeeea', '#77797d');
// a slipper hung up by its heel, sole to the wall: a shaped footbed, straps bowed over it (0 one broad, 1 two narrow, 2 crossed)
function slipper(B, x, y, z, e, col, kind) {
  const b = B.of('paint'), o = at(0), W = [0.03, 0.032, 0.033, 0.03, 0.034, 0.042, 0.043, 0.041, 0.038], H = (v) => { const t = v * 8, i = Math.min(7, Math.floor(t)), f = t - i, g = (k) => W[Math.max(0, Math.min(8, k))], a = g(i - 1), b2 = g(i), c = g(i + 1), d = g(i + 2); return Math.sqrt(Math.min(1, Math.max(0.004, v) / 0.12, Math.max(0.004, 1 - v) / 0.16)) * (b2 + 0.5 * f * (c - a + f * (2 * a - 5 * b2 + 4 * c - d + f * (3 * (b2 - c) + d - a)))); }, off = (v) => e * -0.006 * Math.sin(v * 3.1);
  for (const [d, k, c] of [[0, 1.08, [0.05, 0.045, 0.04]], [0.016, 1, col.map((q) => 0.25 * q + 0.05)]]) b.sheet(1, 24, (u, v0) => { const v = 0.5 - 0.5 * Math.cos(v0 * Math.PI); return { p: [x + off(v) + (u * 2 - 1) * H(v) * k, y + 0.25 * (1 - v), z + d], uv: [u * 0.08, v * 0.25], ...o }; }, { col: c, flip: true });
  for (const [v0, v1, q0, q1, up] of [[[0.5, 0.78, 0, 0]], [[0.48, 0.57, 0, 0], [0.68, 0.79, 0, 0]], [[0.45, 0.58, 0, 0.2], [0.45, 0.58, 0.2, 0]]][kind].map((q, n) => [n, q]).map(([n, q]) => [...q, n * 0.007])) b.sheet(5, 1, (u, v) => { const a = u * 2 - 1, t = v0 + (v1 - v0) * v + q0 * (1 - u) + q1 * u, w = H(Math.min(1, t)) * 1.08; return { p: [x + off(t) + a * w, y + 0.25 * (1 - t), z + 0.02 + up + 0.034 * Math.sqrt(1 - a * a * 0.98)], uv: [u * 0.1, v * 0.07], ...o }; }, { col, flip: true });
}
export function stock(B, r) {
  const put = (x, y, z, w, yaw) => { const q = r(); if (q < 0.05) return; if (q < 0.17) { for (let i = 0; i < 2; i++) pack(B, x, y + i * 0.105, z, 0.28, 0.1, 0.18, 4 + Math.floor(r() * 12), { yaw: yaw + 1.57 + (r() - 0.5) * 0.3 }); return; } const c = pick(r, C), k = Math.floor(r() * 5), t = r() < 0.18 ? 0.35 : 0.06, side = Math.abs(yaw) > 0.8; for (const e of [-0.055, 0.055]) shoe(B, x + (side ? 0 : e), y, z + (side ? e : 0), yaw + (r() - 0.5) * t, c, undefined, k); };   // five kinds, some askew, a gap now and then
  for (const s of [-1, 1]) shelves(B, s, 6, put, { dy: 0.34, y0: 0.4, step: 0.215, depth: 0.32, col: [0.8, 0.8, 0.78] });
  shelves(B, 0, 6, put, { dy: 0.34, step: 0.215, col: [0.8, 0.8, 0.78] });
  for (const x of [-0.98, 0.98]) for (let l = 0; l < 3; l++) { box(B, 'paint', x, 0, 0.18 + (2 - l) * 0.24, 0.6, 0.16 + l * 0.2, 0.24, [0.75, 0.75, 0.73]); for (const e of [-0.17, 0.12]) { const c = pick(r, C), k = Math.floor(r() * 5), t = (r() - 0.5) * 0.3; for (const q of [-0.05, 0.05]) shoe(B, x + e + q, 0.16 + l * 0.2, 0.18 + (2 - l) * 0.24, t, c, undefined, k); } }
  for (let i = 0; i < 5; i++) for (let j = 0; j < 7 - (i * 3) % 4; j++) pack(B, -0.6 + i * 0.3, 0.16 + j * 0.12, -3.6, 0.28, 0.115, 0.17, 4 + Math.floor(r() * 12));
  for (const s of [-1, 1]) {   // slippers and sandals hung on white boards at the jambs (ava-1)
    box(B, 'paint', s * 1.19, 0.75, 0.1, 0.4, 1.7, 0.03, [0.82, 0.82, 0.8]); for (let j = 0; j < 6; j++) for (let i = 0; i < 2; i++) { if (r() < 0.06) continue; const c = r() < 0.55 ? C[r() < 0.5 ? 0 : 1] : pick(r, C), x = s * 1.19 + (i - 0.5) * 0.19 + (r() - 0.5) * 0.012, y = 0.8 + j * 0.275 + (r() - 0.5) * 0.012; for (const e of [-1, 1]) slipper(B, x + e * 0.047, y, 0.13, e, c, (i + j) % 3); }
  }
  for (let i = 0; i < 9; i++) { const c = pick(r, C), x = -0.96 + i * 0.24; for (const e of [-1, 1]) slipper(B, x + e * 0.045, 2.08 - (i % 3) * 0.05, -0.02, e, c, i % 3); B.of('paint').bar([x, 2.6, -0.02], [x, 2.3, -0.02], 0.006, { col: [0.1, 0.1, 0.1], ...at(-0.1) }); }
  shoeBin(B, r, 0.32, -0.75, C); shoeBin(B, r, -0.3, 0.42, C, 15);
  attic(B, r, { y: 2.42, k: [4, 7, 12, 1, 15] });
}
export const build = viewer(stock);
