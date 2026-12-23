// The stone stair from the boulevard down to Salman Park: twelve rough steps of yellow stone between stepped side walls, and the low wall along the
// boulevard on both sides of it (salman-park-of-kazerun-4.jpg, -5.jpg, -6.jpg).
import { Kit } from './kit.js';
import { stone } from './stone-material.js';
import { wallLine } from './walls.js';
import { groundY } from './field.js';
import { PSTAIR } from './salman-plan.js';
import { STAIR_LEN as L, STAIR_DIR as U } from './salman-field.js';
export const meta = {
  id: 'tang-e-tikab/salman-stair', name: { fa: 'پلهٔ سنگی پارک سلمان', en: 'Stone stair of Salman Park' }, kind: 'building-part', place: 'tang-e-tikab', made: 'code',
  size: { w: 7, d: 5.1, h: 2.6 }, sources: ['places/tang-e-tikab/NOTES.md#salman-park'], budget: { tris: 4000 },
};
const P = (s, d) => [PSTAIR.a[0] + U[0] * s + U[1] * d, PSTAIR.a[1] + U[1] * s - U[0] * d];
export const STREET_WALLS = [[[-141.4, 213], [-137, 209.6], P(-0.2, -3.4)], [P(-0.2, 3.4), [-125.4, 200.6], [-123.6, 198.4]]].map((pts) => ({ pts, top: (x, z) => groundY(x, z) + 0.72, t: 0.34, base: groundY, color: '#e3d8c2' }));
export function build(ctx) {
  const k = new Kit(), { n, w, y0, y1 } = PSTAIR, r = (y0 - y1) / n, d = L / n, turn = Math.atan2(U[0], U[1]);
  for (let i = 0; i < n; i++) { const [x, z] = P((i + 0.5) * d, 0), top = y0 - (i + 1) * r; k.of(0).color('#e6dac2').box(x, top - 0.3, z, w, 0.6, d + 0.03, turn); k.of(5).color('#efe4cb').box(...((q) => [q[0], top + 0.005, q[1]])(P((i + 0.5) * d + 0.01, 0)), w, 0.03, d + 0.05, turn); }
  for (const e of [-1, 1]) for (let i = 0; i < 5; i++) { const [x, z] = P((i + 0.5) * L / 5, e * (w / 2 + 0.2)), top = y0 + 0.42 - i * (y0 - y1) / 5; k.of(0).color('#e3d8c2').box(x, top - 1.3, z, 0.42, 2.6, L / 5, turn); k.of(5).color('#e6dfcf').box(x, top + 0.04, z, 0.5, 0.09, L / 5 + 0.05, turn); }
  for (const W of STREET_WALLS) wallLine(k, W); return k.mesh(stone(ctx), 'salman-stair');
}
