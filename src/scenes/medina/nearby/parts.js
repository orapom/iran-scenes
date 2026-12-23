// What the small mosques west of the courts share: ribbed plaster domes on low drums, a wall with merlons, an old round minaret with one balcony.
import { K } from '../../prophets-mosque/surface.js';
import { at, box, drum, fluted, lathe, finial, merlonRow, rail, merge } from '../../prophets-mosque/kit.js';
export const meta = {
  id: 'medina/nearby-parts', name: { fa: 'گنبد و منارهٔ مسجدهای کوچک', en: 'Domes and minaret of the small mosques' }, kind: 'building-part', place: 'prophets-mosque', made: 'code', size: { w: 10, d: 10, h: 22 },
  sources: ['places/prophets-mosque/NOTES.md#small-mosques'], budget: { tris: 6000 },
};
// a pointed ribbed dome of radius r on a drum d high, its foot at y; ribs 0: smooth
export function dome(x, y, z, r, d = 0.6, ribs = 16, rise = 0.78) {
  const P = [[r * 1.0, d]]; for (let i = 1; i <= 8; i++) { const t = i / 8 * Math.PI / 2; P.push([r * Math.cos(t) ** 0.92, d + r * rise * (Math.sin(t) * 0.92 + 0.08 * (i / 8) ** 3)]); } P[8][0] = 0.02;
  const G = [drum(r * 1.05, r * 1.02, 0, d, 24, K.WHITE), ribs ? fluted(P, ribs, 0.05, K.WHITE, 3) : lathe(P, 24, K.WHITE), at(finial(0.9, K.BRONZE), 0, d + r * rise - 0.02, 0)]; return G.map((g) => at(g, x, y, z));
}
// walls round a rectangle [x0, x1, z0, z1] with a white coping and merlons
export function parapet(x0, x1, z0, z1, h, k = K.WHITE) {
  const G = []; for (const [a, b, c, d] of [[x0, z1, x1, z1], [x1, z1, x1, z0], [x1, z0, x0, z0], [x0, z0, x0, z1]]) { const L = Math.hypot(c - a, d - b), v = a === c; G.push(box(v ? 0.6 : L + 0.6, 0.5, v ? L + 0.6 : 0.6, (a + c) / 2, h - 0.1, (b + d) / 2, k), merlonRow(a, b, c, d, h + 0.15, k, 0.62, 0.7, 0.95)); } return G;
}
export function minaret(x, z, h, k = K.WHITE) {   // square foot, eight-sided shaft, balcony on a flared ring, round shaft and ribbed cap (the photograph of 2013)
  const a = h * 0.36, b = h * 0.60, c = h * 0.83, G = [box(3.4, a, 3.4, 0, a / 2, 0, k), drum(1.75, 1.5, a, a + 1.4, 8, k, Math.PI / 8), drum(1.5, 1.4, a + 1.4, b, 8, k, Math.PI / 8), drum(1.42, 2.0, b, b + 0.8, 16, k), drum(2.05, 2.05, b + 0.8, b + 1.0, 16, k), ...rail(1.95, b + 1.0, 0.95, 20, 16), drum(1.12, 1.08, b + 1.0, c, 16, k), drum(1.08, 1.3, c, c + 0.25, 16, k), at(fluted([[1.28, 0], [1.2, h * 0.035], [0.9, h * 0.065], [0.45, h * 0.085], [0.42, h * 0.12], [0.05, h * 0.145]], 12, 0.08, k, 2), 0, c + 0.25, 0), at(finial(h * 0.075, K.BRONZE), 0, c + 0.2 + h * 0.145, 0)];
  for (let i = 0; i < 4; i++) G.push(at(box(0.3, 0.7, 0.1, 0, c - 1.6, 1.1, K.HOLE), 0, 0, 0, i * Math.PI / 2 + 0.4)); return G.map((g) => at(g, x, 0, z));
}
import { Mesh } from 'three';
import { partU, partRoot } from '../../prophets-mosque/surface.js';
export function build() { const U = partU(); return partRoot(U, new Mesh(merge([dome(-6, 0, 0, 4), minaret(4, 0, 22)]), U.mat)); }
