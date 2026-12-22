// The felt makers, of whom one workshop is left (local news 2016): rolls of pressed felt, cloaks, round felt hats (the hats are inferred).
import { viewer, box, turned, shelves, garment, pick, at, FLOOR } from './kit.js';
export const meta = {
  id: 'kazerun-bazaar/felt', name: { fa: 'نمدمالی', en: 'Felt maker' }, kind: 'prop', place: 'kazerun-bazaar', made: 'code',
  size: { w: 2.6, d: 5, h: 2.6 }, sources: ['places/kazerun-bazaar/NOTES.md#trades'], budget: { tris: 9000 },
};
const C = [[0.55, 0.46, 0.34], [0.36, 0.27, 0.19], [0.72, 0.67, 0.57], [0.16, 0.12, 0.1], [0.62, 0.56, 0.46]], DYE = [[0.42, 0.06, 0.05], [0.05, 0.1, 0.24], [0.5, 0.26, 0.05]];
export const hat = (B, x, y, z, c) => turned(B, 'cloth', x, y, z, [[0.09, 0], [0.105, 0.02], [0.1, 0.09], [0.075, 0.135], [0.004, 0.15]], c, 9);
export function stock(B, r) {
  for (const s of [-1, 1]) for (let i = 0; i < 8; i++) { const z = -0.9 - (i % 4) * 0.72, y = FLOOR + 0.14 + Math.floor(i / 4) * 0.27, b = B.of('cloth'), c = pick(r, C); for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3; b.bar([s * 0.95 + Math.cos(a) * 0.07, y + Math.sin(a) * 0.07, z - 0.32], [s * 0.95 + Math.cos(a) * 0.07, y + Math.sin(a) * 0.07, z + 0.32], 0.1, { col: c, ...at(z) }); } }
  for (const s of [-1, 1, 0]) shelves(B, s, 3, (x, y, z) => { const n = 1 + Math.floor(r() * 4), c = pick(r, C); for (let k = 0; k < n; k++) hat(B, x, y + k * 0.05, z, c); }, { y0: 1.05, dy: 0.5, step: 0.28, col: [0.32, 0.22, 0.14] });
  for (const x of [-0.95, 0.95]) garment(B, x, 2.35, 0.03, 0, 0.75, 1.35, pick(r, C), { flare: 1 });
  for (let i = 0; i < 3; i++) garment(B, -0.7 + i * 0.7, 2.75, -4.05, 0, 0.6, 1.0, pick(r, DYE), { sleeves: false, flare: 0.95 });
  box(B, 'cloth', 0, FLOOR, -2.3, 1.0, 0.03, 1.7, C[4]); for (let i = 0; i < 5; i++) box(B, 'cloth', (r() - 0.5) * 0.6, FLOOR + 0.03, -1.7 - i * 0.28, 0.22, 0.008, 0.16, pick(r, DYE), r());
  for (let i = 0; i < 5; i++) hat(B, 0.55 + (i % 2) * 0.24, 0.42, 0.2 + Math.floor(i / 2) * 0.24, pick(r, C)); box(B, 'wood', 0.68, 0, 0.42, 0.6, 0.42, 0.7, [0.8, 0.7, 0.6]);
}
export const build = viewer(stock);
