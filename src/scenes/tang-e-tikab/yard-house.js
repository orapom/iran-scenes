// The house in the walled yard south-west of the car park: two flat-roofed blocks set off against each other with a small white-roofed link between them and a blue
// tin roof at the north corner. Outline off the satellite picture (5 m grid, about 1 m); walls, doors, windows and the height are inference, the inside is not built.
import { Group } from 'three';
import { ShapeUtils, Vector2 } from 'three';
import { Kit, plain } from './kit.js';
import { stone } from './stone-material.js';
import { floorY } from './field.js';
export const meta = {
  id: 'tang-e-tikab/yard-house', name: { fa: 'خانهٔ حیاط‌دار کنار پارکینگ', en: 'House in the yard by the car park' }, kind: 'building', place: 'tang-e-tikab', made: 'code',
  size: { w: 40, d: 42, h: 4.4 }, sources: ['places/tang-e-tikab/NOTES.md#west-and-south'], budget: { tris: 3000 },
};
// outline, height, colour of the roof
export const BLOCKS = [
  [[[-182.4, 149.4], [-180, 147.4], [-168.6, 158.8], [-175.4, 165.8], [-180, 168], [-183.8, 163.6], [-185.6, 161.4], [-189.4, 156.2]], 4.1, '#b9c4b8'],
  [[[-206.4, 172.4], [-198.6, 164.2], [-195.4, 164.6], [-191.4, 169.6], [-190, 172.4], [-185.6, 177.6], [-194.6, 185.2]], 4.1, '#bcc6ba'],
  [[[-191.4, 169.6], [-190.4, 166.2], [-184.6, 163.2], [-180, 168], [-182.6, 171.2], [-188, 173.6], [-190, 172.4]], 3.3, '#e2e4de'],
  [[[-186.4, 147.4], [-182.6, 143.6], [-180.2, 145.6], [-181.8, 148.4], [-184.2, 150.2]], 2.6, '#3f7fb4'],
];
export function build(ctx) {
  const g = new Group(), s = new Kit(), k = new Kit(); BLOCKS.forEach(([P, h, roof], n) => {
    const y = Math.min(...P.map((p) => floorY(p[0], p[1]))) - 0.2, V = P.map((p) => new Vector2(...p)), cw = ShapeUtils.area(V) > 0; for (const t of ShapeUtils.triangulateShape(V, [])) { k.of(2).color(roof); k.tri(...t.map((i) => [P[i][0], y + h - (n < 2 ? 0.3 : 0), P[i][1]]), [0, 1, 0]); }
    P.forEach((a, i) => { const b = P[(i + 1) % P.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]), dx = (b[0] - a[0]) / l, dz = (b[1] - a[1]) / l, o = cw ? 1 : -1, nx = dz * o, nz = -dx * o, wall = (u0, u1, y0, y1, d, K) => { const A = [a[0] + dx * u0 + nx * d, a[1] + dz * u0 + nz * d], B = [a[0] + dx * u1 + nx * d, a[1] + dz * u1 + nz * d], N = [nx, 0, nz]; K.tri([A[0], y + y0, A[1]], [B[0], y + y0, B[1]], [B[0], y + y1, B[1]], N, [u0, y0], [u1, y0], [u1, y1]); K.tri([A[0], y + y0, A[1]], [B[0], y + y1, B[1]], [A[0], y + y1, A[1]], N, [u0, y0], [u1, y1], [u0, y1]); };
      if (n === 3) { k.of(0).color('#8a8f92'); k.tube([[a[0], y, a[1], 0.05], [a[0], y + h, a[1], 0.05]], 6); wall(0, l, h - 0.2, h, 0, k); return; }
      s.of(5).color(['#e9dcc3', '#e4d6bc', '#efe7d6'][n]); wall(0, l, -0.8, h, 0, s); s.color('#cbbd9f'); wall(0, l, -0.8, 0.5, 0.03, s);
      if (n < 2) { const c = [P[i], b]; s.color('#e9dcc3'); s.tri([a[0], y + h, a[1]], [b[0], y + h, b[1]], [b[0] - nx * 0.25, y + h, b[1] - nz * 0.25], [0, 1, 0]); s.tri([a[0], y + h, a[1]], [b[0] - nx * 0.25, y + h, b[1] - nz * 0.25], [a[0] - nx * 0.25, y + h, a[1] - nz * 0.25], [0, 1, 0]); }
      const m = Math.floor(l / 3.6); for (let q = 0; q < m; q++) { const c = (q + 0.5) * l / m, door = n === 0 && i === 3 && q === 0; k.of(0).color('#d8d2c6'); wall(c - 0.75, c + 0.75, door ? 0.2 : 1.1, door ? 2.5 : 2.5, 0.04, k); k.color(door ? '#5a666c' : '#1d2529'); wall(c - 0.66, c + 0.66, door ? 0.2 : 1.2, 2.4, 0.06, k); k.color('#c9c4b8'); if (!door) wall(c - 0.03, c + 0.03, 1.2, 2.4, 0.08, k); } }); });
  g.add(s.mesh(stone(ctx), 'yard-house'), k.mesh(plain(ctx), 'yard-house-roofs')); return g;
}
