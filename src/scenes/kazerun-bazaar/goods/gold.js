// Goldsmiths near the square: glass-topped counters and a lit window of chains, bangles and coins on dark cloth.
import { viewer, box, turned, at } from './kit.js';
export const meta = {
  id: 'kazerun-bazaar/gold', name: { fa: 'طلافروشی', en: 'Goldsmith' }, kind: 'prop', place: 'kazerun-bazaar', made: 'code',
  size: { w: 2.6, d: 5, h: 2.6 }, sources: ['places/kazerun-bazaar/NOTES.md#trades'], budget: { tris: 16000 },
};
const GOLD = [0.95, 0.58, 0.1], FELT = [[0.1, 0.01, 0.02], [0.015, 0.03, 0.1], [0.75, 0.72, 0.66]];
export function stock(B, r) {
  const f = FELT[Math.floor(r() * 3)], g = B.of('metal');
  const panel = (x, y, z, w, h, side) => { const L = (a, b, d) => (side ? [x - side * d, y + b, z + side * a] : [x + a, y + b, z + d]); B.of('cloth').quad(L(-w / 2, 0, 0), L(w / 2, 0, 0), L(w / 2, h, 0), L(-w / 2, h, 0), { col: f, ...at(z), lamp: 1.6 });
    for (let j = 0; j < Math.floor(h / 0.22); j++) for (let i = 0; i < Math.floor(w / 0.15); i++) { const a = -w / 2 + 0.08 + i * 0.15, b = h - 0.05 - j * 0.22; for (let k = 0; k < 5; k++) { const p = k / 5 * Math.PI, q = (k + 1) / 5 * Math.PI, e = 0.05, d = 0.06 + (i * j % 3) * 0.02; g.bar(L(a - Math.cos(p) * e, b - Math.sin(p) * d, 0.02), L(a - Math.cos(q) * e, b - Math.sin(q) * d, 0.02), 0.009, { col: GOLD, ...at(z), lamp: 1.9 }); } } };
  for (const x of [-0.82, 0.82]) { box(B, 'paint', x, 0.16, -0.5, 0.86, 0.6, 0.3, [0.5, 0.47, 0.42]); panel(x, 0.78, -0.55, 0.8, 1.7, 0); }
  for (const s of [-1, 1]) { panel(s * 1.17, 0.95, -2.4, 2.6, 1.5, s); box(B, 'paint', s * 0.92, 0.16, -2.4, 0.42, 0.72, 2.6, [0.55, 0.52, 0.47]); for (let i = 0; i < 9; i++) turned(B, 'metal', s * 0.92, 0.89, -1.3 - i * 0.28, [[0.03, 0], [0.035, 0.012], [0.03, 0.024], [0.026, 0.012], [0.03, 0]], GOLD, 14); }
  panel(0, 0.7, -4.15, 2.2, 1.9, 0);
}
export const build = viewer(stock);
