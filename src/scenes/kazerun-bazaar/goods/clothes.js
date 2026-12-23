// Ready-made clothes: dresses, manteaus, shirts and children's things hung in rows before the door and along the walls.
import { viewer, box, garment, dummy, pick, cols, at, attic, FLOOR } from './kit.js';
export const meta = {
  id: 'kazerun-bazaar/clothes', name: { fa: 'پوشاک', en: 'Clothes' }, kind: 'prop', place: 'kazerun-bazaar', made: 'code',
  size: { w: 2.6, d: 5, h: 2.6 }, sources: ['places/kazerun-bazaar/NOTES.md#trades'], budget: { tris: 9000 },
};
const C = cols('#1a1a1f', '#2c3a52', '#6d323a', '#c3b59a', '#4d5b4c', '#e8e2d6', '#d9a5ae', '#566b82', '#2d2d33', '#8d8f94', '#6f86a0', '#7c2630', '#cfd8e2', '#101014', '#b9bcc0', '#efeae2')   // black, denim, greys and pale pink more than bright colours (com-kazerunhistoricalbazaar, ava-7);
export function stock(B, r) {
  const P = () => (r() < 0.6 ? 0 : 1 + Math.floor(r() * 14)), rail = (a, b) => B.of('paint').bar(a, b, 0.03, { col: [0.45, 0.45, 0.45], ...at(a[2]) });
  rail([-1.2, 2.5, 0.12], [1.2, 2.5, 0.12]); for (let i = 0; i < 11; i++) { const x = -1.15 + i * 0.23 + (r() - 0.5) * 0.07; garment(B, x, 2.44 - r() * 0.05, 0.1 + (i % 2) * 0.08 + r() * 0.03, 0.1 + (r() - 0.5) * 0.55, 0.4, Math.abs(x) < 0.55 ? 0.42 + r() * 0.12 : 0.8 + r() * 0.5, pick(r, C), { pat: P() }); }
  for (const s of [-1, 1]) for (let l = 0; l < 3; l++) garment(B, s * 1.4 + (r() - 0.5) * 0.06, 2.5 - l * 0.55, 0.16 + l * 0.05, (r() - 0.5) * 0.5, 0.42, 0.62 + r() * 0.2, pick(r, C), { pat: P() });   // up the pier, one below the other
  for (const s of [-1, 1]) { for (const y of [2.55, 1.35]) { rail([s * 0.95, y, -0.5], [s * 0.95, y, -3.9]); for (let z = -0.6; z > -3.9; z -= 0.17) garment(B, s * 0.95, y - 0.05, z, (r() - 0.5) * 0.7, 0.36 + r() * 0.1, 0.62 + r() * 0.46, pick(r, C), { pat: P() }); } }
  for (let i = 0; i < 5; i++) garment(B, -0.9 + i * 0.45, 2.5, -4.08, 0, 0.42, 0.9, pick(r, C)); for (let i = 0; i < 5; i++) garment(B, -0.9 + i * 0.45, 1.4, -4.08, 0, 0.42, 0.9, pick(r, C));
  // a rack standing outside and a table of folded things
  rail([-1.2, 1.35, 0.75], [-0.45, 1.35, 0.75]); for (const x of [-1.2, -0.45]) rail([x, 0, 0.75], [x, 1.35, 0.75]); for (let i = 0; i < 7; i++) garment(B, -1.13 + i * 0.1, 1.31, 0.75, 1.15 + r() * 0.35, 0.36 + r() * 0.08, 0.66 + r() * 0.25, pick(r, C), { pat: P() });
  box(B, 'paint', 0.85, 0, 0.5, 0.75, 0.6, 0.55, [0.55, 0.53, 0.5]); for (let i = 0; i < 15; i++) box(B, 'cloth', 0.6 + (i % 3) * 0.25, 0.6 + Math.floor(i / 3) * 0.045, 0.5, 0.22, 0.045, 0.32, pick(r, C), (r() - 0.5) * 0.15);
  for (const [s, y] of [[-0.9, 2.5], [-0.45, 2.5], [0, 2.5], [0.45, 2.5], [0.9, 2.5], [-0.65, 1.4], [0.65, 1.4]]) garment(B, s, y, -3.9, 0, 0.44, 0.9, pick(r, C), { pat: P() });
  for (const s of [-1, 1]) dummy(B, s * 0.62, FLOOR, -0.62 - (s > 0 ? 0.25 : 0), s * -0.25, pick(r, C), r() < 0.5 ? 1.0 : 0.62);   // two dressed dummies inside the door
  attic(B, r, { y: 2.62 });
}
export const build = viewer(stock);
