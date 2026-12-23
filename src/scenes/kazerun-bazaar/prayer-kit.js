// What prayer halls have in common: carpets with rows of niches, ceiling fans, tube lamps, a wooden pulpit, shelves of books. Used by the Bazaar Mosque and the hosseiniyeh.
import { Group } from 'three';
import { Bufs } from './geo.js';
import { mats } from './mats.js';
export const meta = {
  id: 'kazerun-bazaar/prayer-kit', name: { fa: 'فرش سجاده‌ای، منبر، پنکه و قفسهٔ کتاب', en: 'Prayer carpets, pulpit, fans and book shelves' }, kind: 'prop', place: 'kazerun-bazaar', made: 'code',
  size: { w: 6, d: 6, h: 3 }, sources: ['places/kazerun-bazaar/NOTES.md#bazaar-mosque'], budget: { tris: 3000 },
};
export const IN = { sky: 0.3, lamp: 1 }, WOOD = { col: [0.55, 0.37, 0.24], ...IN };
// strips 1.2 m wide side by side along x, each niche pointing to -x
export function carpets(B, x0, x1, za, z1, y = 0.045, C = { red: [0.2, 0.03, 0.035], blue: [0.05, 0.075, 0.15], line: [0.55, 0.44, 0.28] }) {
  const c = B.of('cloth'), R = 1.2, L = z1 - za, rect = (a, b, s, e, h, col) => c.quad([a, h, e], [b, h, e], [b, h, s], [a, h, s], { col, ...IN, uv: [[a, e], [b, e], [b, s], [a, s]] });
  for (let i = 0; x0 + (i + 1) * R <= x1 + 0.01; i++) {
    const a = x0 + i * R, b = a + R, n = Math.floor(L / 0.62); rect(a, b, za, z1, y, C.red); rect(b - 0.1, b, za, z1, y + 0.005, C.blue.map((v) => v * 0.7)); rect(b - 0.15, b - 0.12, za, z1, y + 0.005, C.line);
    for (let j = 0; j < n; j++) { const m = za + 0.33 + j * 0.62, k = (s, h, col) => { const v = [[b - 0.2, m - 0.24 * s], [b - 0.2, m + 0.24 * s], [a + 0.42, m + 0.24 * s], [a + 0.1 + 0.1 * (1 - s), m], [a + 0.42, m - 0.24 * s]].map(([x, z]) => [x, h, z]); c.quad(v[1], v[0], v[4], v[2], { col, ...IN }); c.quad(v[2], v[4], v[3], v[3], { col, ...IN }); }; k(1, y + 0.006, C.line); k(0.9, y + 0.009, C.blue); }
  }
}
export function tube(B, x, y, z, yaw = 0) { B.of('paint').box(x, y - 0.09, z, 1.26, 0.09, 0.12, { yaw, col: [0.8, 0.8, 0.78], ...IN }); B.of('tube').box(x, y - 0.13, z, 1.2, 0.04, 0.05, { yaw, col: [1, 1, 1], skip: '' }); }
export function fan(B, x, y, z) {
  const p = B.of('paint'); p.bar([x, y, z], [x, y - 0.6, z], 0.035, { col: [0.1, 0.1, 0.1], ...IN });
  for (let k = 0; k < 3; k++) { const a = k * 2.094 + x, u = [Math.cos(a), Math.sin(a)], q = (r, s) => [x + u[0] * r - u[1] * s, y - 0.62, z + u[1] * r + u[0] * s], v = [q(0.1, -0.07), q(0.68, -0.07), q(0.68, 0.07), q(0.1, 0.07)]; for (const m of [v, [...v].reverse()]) p.quad(...m, { col: [0.72, 0.72, 0.69], ...IN }); }
}
// five steps up towards -x, its back at x
export function pulpit(B, x, z) {
  const D = B.of('wood'); for (let i = 0; i < 5; i++) D.box(x + 0.5 + (4 - i) * 0.3, 0.05, z, 0.3, 0.26 * (i + 1), 0.85, WOOD); D.box(x + 0.2, 0.05, z, 0.3, 2.4, 0.85, WOOD);
  for (const e of [-0.42, 0.42]) { D.bar([x + 1.95, 0.05, z + e], [x + 1.95, 1, z + e], 0.06, WOOD); D.bar([x + 1.95, 1, z + e], [x + 0.3, 2.35, z + e], 0.055, WOOD); }
}
// against a wall at x, open to +x
export function shelf(B, x, z) {
  const D = B.of('wood'), p = B.of('paint'); for (const y of [0.05, 0.5, 0.95, 1.4]) D.box(x + 0.18, y, z, 0.32, 0.035, 1.8, WOOD); for (const e of [-0.9, 0.9]) D.box(x + 0.18, 0.05, z + e, 0.32, 1.4, 0.035, WOOD);
  for (const y of [0.09, 0.54, 0.99]) for (let i = 0; i < 26; i++) { const t = (i * 0.618 + y) % 1; if (t < 0.9) p.box(x + 0.2, y, z - 0.82 + i * 0.065, 0.2, 0.25 + t * 0.1, 0.05, { ...IN, col: [[0.03, 0.12, 0.07], [0.2, 0.03, 0.03], [0.04, 0.06, 0.16], [0.34, 0.25, 0.11]][i % 4] }); }
}
export function build(ctx) { const B = new Bufs(); carpets(B, -3, 3, -3, 3); pulpit(B, -3, 0); shelf(B, -3, 2); fan(B, 0, 3, 1); tube(B, 0, 3, -1); return B.meshes(mats(ctx), new Group()); }
