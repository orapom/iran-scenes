// The butchers' row of the 1920s account (NOTES.md), carcasses hung in the shade of green branches. 1920s only.
import { viewer, box, at } from './kit.js';
export const meta = {
  id: 'kazerun-bazaar/butcher', name: { fa: 'قصابی', en: "Butcher's stall" }, kind: 'prop', place: 'kazerun-bazaar', made: 'code',
  size: { w: 2.6, d: 5, h: 2.6 }, sources: ['places/kazerun-bazaar/NOTES.md#trades'], budget: { tris: 9000 },
};
const FLESH = [0.52, 0.16, 0.12], FAT = [0.74, 0.55, 0.44];
export function stock(B, r) {
  const rail = B.of('wood'); rail.bar([-1.25, 2.15, 0.05], [1.25, 2.15, 0.05], 0.08, { col: [0.6, 0.45, 0.32], ...at(0) });
  for (let i = 0; i < 4; i++) { const x = -0.9 + i * 0.6, z = 0.05, len = 1.05 + r() * 0.2; B.of('paint').bar([x, 2.15, z], [x, 2.02, z], 0.02, { col: [0.1, 0.1, 0.1], ...at(0) }); B.of('cloth').lathe(x, 2.02 - len, z, [[0.005, 0], [0.06, 0.05], [0.1, 0.2], [0.13, 0.45], [0.1, 0.72], [0.08, 0.88], [0.03, 1]].map(([a, b]) => [a, b * len]), 10, { col: i % 2 ? FLESH : FAT, ...at(0) }); }
  for (let i = 0; i < 260; i++) { const x = -1.35 + r() * 2.7, y = 2.25 + r() * 0.45, z = 0.05 + r() * 0.75, a = r() * 6.3, l = 0.1 + r() * 0.08, c = 0.5 + r() * 0.6; B.of('leaf').quad([x, y, z], [x + Math.cos(a) * l, y - 0.05, z + Math.sin(a) * l], [x + Math.cos(a) * l * 1.6, y - 0.1, z + Math.sin(a) * l * 1.2], [x + Math.cos(a + 0.7) * l, y - 0.03, z + Math.sin(a + 0.7) * l], { col: [0.09 * c, 0.2 * c, 0.05 * c], sky: 0.9, lamp: 0.4 }); }
  box(B, 'wood', 0.5, 0.16, -1.1, 1.1, 0.72, 0.6, [0.7, 0.55, 0.42]); box(B, 'cloth', 0.4, 0.88, -1.1, 0.35, 0.09, 0.24, FLESH, 0.4);
}
export const build = viewer(stock);
