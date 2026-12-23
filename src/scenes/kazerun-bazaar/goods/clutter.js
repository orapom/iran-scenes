// What no shopkeeper finds a place for (ava-1, koj-3, ava-6): cartons in leaning piles along the aisle, tied sacks, plastic bags, an
// open carton with the goods still in it, a broom, a bundle of flattened boxes. By eye; which shop holds what is free.
import { pack } from '../packs.js';
import { FLOOR, at, bag, box, pick, sack, shade, shoe, viewer } from './kit.js';
export const meta = {
  id: 'kazerun-bazaar/clutter', name: { fa: 'خرت‌وپرت کف مغازه', en: 'Clutter on the shop floor' }, kind: 'prop', place: 'kazerun-bazaar', made: 'code',
  size: { w: 2.4, d: 3.4, h: 2.2 }, sources: ['places/kazerun-bazaar/SOURCES.md'], budget: { tris: 2500 },
};
const CARD = [0.4, 0.28, 0.16], TINT = [[0.62, 0.6, 0.55], [0.5, 0.42, 0.3], [0.3, 0.34, 0.42], [0.72, 0.7, 0.66]];
// a pile of cartons, none quite above the other
export function pile(B, r, x, z, top, kinds, w = 0.36) {
  let y = FLOOR, X = x, Z = z; while (y < top) { const h = 0.16 + r() * 0.18, k = w * (0.78 + r() * 0.4); pack(B, X, y, Z, k, h, k * 0.85, pick(r, kinds), { yaw: (r() - 0.5) * 0.5, ...at(Z) }); y += h; X = x + (r() - 0.5) * 0.08; Z = z + (r() - 0.5) * 0.08; }
  return y;
}
// a thin plastic bag, knotted, full of something
export function carrier(B, r, x, y, z, s, col) { const a = r() * 3; B.of('cloth').lathe(x, y, z, [[0.06, 0], [0.15 + 0.03 * Math.sin(a), 0.06], [0.16, 0.16], [0.09, 0.27], [0.025, 0.31], [0.05, 0.37]].map(([p, q]) => [p * s, q * s]), 9, { col, ...at(z) }); }
// an open carton, its flaps out
export function openBox(B, r, x, y, z, w, h, fill) {
  const o = { ...at(z) }, b = B.of('paint'), d = w * 0.8, yaw = (r() - 0.5) * 0.5; b.box(x, y, z, w, h, d, { yaw, col: CARD, ...o });
  const c = Math.cos(yaw), s = Math.sin(yaw), P = (a, q, e) => [x + a * c + e * s, y + q, z - a * s + e * c], W = w / 2, D = d / 2;
  for (const [p, q, n] of [[[-W, D], [W, D], [0, 0.14]], [[W, -D], [-W, -D], [0, -0.14]], [[W, D], [W, -D], [0.14, 0]], [[-W, -D], [-W, D], [-0.14, 0]]]) { const l = 0.02 + r() * 0.1 - 0.05, k = [P(p[0], h, p[1]), P(q[0], h, q[1]), P(q[0] + n[0], h + l, q[1] + n[1]), P(p[0] + n[0], h + l, p[1] + n[1])]; b.quad(...k, { col: shade(CARD, 1.25), ...o }); b.quad(k[3], k[2], k[1], k[0], { col: shade(CARD, 0.9), ...o }); }
  if (fill) fill(y + h);
}
// a carton of loose slippers and shoes, thrown in (com-kazerunhistoricalbazaar)
export function shoeBin(B, r, x, z, cols, n = 13) {
  openBox(B, r, x, z > -0.25 ? 0 : FLOOR, z, 0.62, 0.26, (y) => { for (let i = 0; i < n; i++) shoe(B, x + (r() - 0.5) * 0.4, y - 0.02 + Math.floor(i / 6) * 0.055, z + (r() - 0.5) * 0.26, r() * 6.28, pick(r, cols), undefined, Math.floor(r() * 5)); });
}
export function clutter(B, r, v = 0, { kinds = [0, 1, 3, 2], sacks = false } = {}) {
  const e = v % 2 ? 1 : -1;
  pile(B, r, e * 0.78, -1.25, 0.7 + r() * 0.5, kinds); pile(B, r, e * 0.74, -1.72, 1.1 + r() * 0.7, kinds, 0.42); if (v !== 1) pile(B, r, e * 0.8, -2.2, 0.5 + r() * 0.4, kinds);
  pile(B, r, -e * 0.72, -3.1, 1.2 + r() * 0.8, kinds, 0.44); pile(B, r, -e * 0.3, -3.55, 0.8 + r() * 0.8, kinds, 0.4);
  openBox(B, r, -e * 0.72, FLOOR, -2.55, 0.42, 0.28); carrier(B, r, e * 0.55, FLOOR, -2.7, 1.1, pick(r, TINT)); carrier(B, r, e * 0.82, FLOOR, -2.85, 0.9, pick(r, TINT)); carrier(B, r, e * 0.4, FLOOR, -3.0, 0.8, [0.75, 0.75, 0.76]);
  if (sacks) for (let i = 0; i < 3; i++) i < 2 ? sack(B, -e * (0.72 - i * 0.08), FLOOR, -1.9 - i * 0.42, 0.85, pick(r, TINT), i ? null : [0.4, 0.3, 0.16]) : bag(B, -e * 0.72, FLOOR + 0.4, -2.3, 0.4, 0.18, 0.55, 0.3, pick(r, TINT));
  if (v === 2) { B.of('wood').bar([e * 1.02, FLOOR + 0.12, -0.72], [e * 1.12, 1.4, -0.52], 0.028, { col: [0.75, 0.62, 0.42], ...at(-0.6) }); box(B, 'mat', e * 1.0, FLOOR, -0.74, 0.3, 0.16, 0.06, [0.55, 0.45, 0.2], 0.3); }   // the broom behind the jamb
  for (let i = 0; i < 5; i++) box(B, 'paint', -e * (1.0 - i * 0.022), FLOOR, -3.75 + i * 0.02, 0.012, 0.9 + r() * 0.35, 0.6, shade(CARD, 0.8 + r() * 0.5), 0.12);   // flattened boxes on edge
}
export const build = viewer((B, r) => clutter(B, r, 0, { sacks: true }));
