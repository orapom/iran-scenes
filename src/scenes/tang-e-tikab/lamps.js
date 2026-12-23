// The small lamps: tree-like posts of brown cement with two lanterns, red and yellow, by the steps before the cabins; black posts with a
// hanging white shade along the walk and the court (tikab-cave-of-kazerun-2.jpg, nc-teahouse-steps-winter.webp).
import { Group } from 'three';
import { Kit, plain, groundY, along, lengthOf, offset } from './kit.js';
import { WALK, WALK_W, TERRACE_Y, RED_Y } from './site.js';
export const meta = {
  id: 'tang-e-tikab/lamps', name: { fa: 'چراغ‌های پارک', en: 'Park lamps' }, kind: 'prop', place: 'tang-e-tikab', made: 'code',
  size: { w: 156.2, d: 89, h: 23.1 }, sources: ['places/tang-e-tikab/NOTES.md#built-things'], budget: { tris: 16000 },
};
export const LANTERNS = [[47.4, 12.8, TERRACE_Y], [43.2, 15.6, RED_Y], [57.6, 9.4, TERRACE_Y], [35.4, 14.8, RED_Y], [40.0, 13.2, RED_Y], [60.4, 11.4, TERRACE_Y], [63.2, 6.6, TERRACE_Y]];
const side = offset(WALK, WALK_W / 2 + 1.1), side2 = offset(WALK, -WALK_W / 2 - 1.1), L1 = lengthOf(side);
export const POSTS = [0.08, 0.2, 0.32, 0.46, 0.6, 0.74, 0.88].map((t, i) => along(i % 2 ? side : side2, L1 * t)).map((q) => [q[0], q[1]]).concat([[-33, 8], [-34, 31], [-66, 24], [-40, 47], [-62, 52]]);
export function build(ctx) {
  const k = new Kit();
  for (const [x, z, y] of LANTERNS) {
    k.at(x, y, z, x * 1.7); k.of(1).color('#5d3b28').tube([[0, -0.1, 0, 0.12], [0.02, 1.2, 0, 0.095], [0, 2.3, 0, 0.1], [0, 2.42, 0, 0.06]], 9); k.tube([[-0.85, 2.18, 0, 0.05], [-0.55, 2.38, 0, 0.075], [0, 2.44, 0, 0.1], [0.55, 2.38, 0, 0.075], [0.85, 2.18, 0, 0.05]], 8);
    for (const s of [-1, 1]) { k.of(0).color('#3a2a1c').tube([[s * 0.72, 2.24, 0, 0.01], [s * 0.72, 2.08, 0, 0.01]], 4); k.tube([[s * 0.72, 2.1, 0, 0.02], [s * 0.72, 2.0, 0, 0.12]], 6); k.of(9).color(s < 0 ? '#ff4a2a' : '#ffc64a').tube([[s * 0.72, 1.99, 0, 0.1], [s * 0.72, 1.74, 0, 0.065]], 6); k.of(0).color('#3a2a1c').tube([[s * 0.72, 1.74, 0, 0.075], [s * 0.72, 1.69, 0, 0.03]], 6); }
  }
  for (const [x, z] of POSTS) { const y = groundY(x, z); k.at(x, y, z, x); k.of(0).color('#1c1e20').tube([[0, -0.3, 0, 0.055], [0, 3.6, 0, 0.045]], 7); k.tube([[0, 3.58, 0, 0.035], [0.75, 3.6, 0, 0.03]], 5); k.tube([[0.7, 3.6, 0, 0.008], [0.7, 3.15, 0, 0.008]], 4); k.color('#d9d9d4').tube([[0.7, 3.16, 0, 0.03], [0.7, 3.06, 0, 0.17]], 10); k.of(9).color('#ffffff').tube([[0.7, 3.06, 0, 0.09], [0.7, 2.96, 0, 0.04]], 8); }
  const g = new Group(); g.add(k.mesh(plain(ctx), 'lamps')); return g;
}
