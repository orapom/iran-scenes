// The promenade on Salman Park's south-east side: two broad ways of pale broken slabs with bands of grey cobbles, between them a long planted median with
// date palms, a half-round of cobbles at each end, blocks of grey stone to sit on, trees on both sides (salman-park-of-kazerun-1.jpg, -2.jpg, -3.jpg, -7.jpg,
// -8.jpg, -16.jpg, salman-park-1.jpg, -2.jpg; its line from the satellite picture). Number and places of the palms are inference: the picture shows their
// shadows only.
import { Group } from 'three';
import { Kit, plain } from './kit.js';
import { stone } from './stone-material.js';
import { strip } from './plaza.js';
import { drape, closed } from './drape.js';
import { groundY } from './field.js';
import { PROM_STONE, AX } from './salman-plan.js';
import { MEDIAN_P, AXIS_LEN, axisAt, AXIS_U } from './salman-field.js';
import { kerbWall, soil } from './salman-ground.js';
import { palms } from './tree-palm.js';
export const meta = {
  id: 'tang-e-tikab/salman-promenade', name: { fa: 'گردشگاه نخل‌ها', en: 'Promenade of the palms' }, kind: 'building-part', place: 'tang-e-tikab', made: 'code',
  size: { w: 142, d: 125, h: 6.8 }, sources: ['places/tang-e-tikab/NOTES.md#salman-park'], budget: { tris: 120000 },
};
export const PALMS = MEDIAN_P.flatMap(([a, b]) => { const n = Math.max(2, Math.round((b - a - 3) / 8.6)); return Array.from({ length: n }, (_, i) => axisAt(a + 1.8 + (b - a - 3.6) * i / (n - 1), ((i * 5 % 3) - 1) * 0.2)); });
export const BLOCKS_P = [10, 21, 33, 52, 66, 86, 99, 124, 139].flatMap((s, i) => [axisAt(s, AX.way - 0.9), axisAt(s + 4 + i % 3, -AX.way + 0.9)]);
const pill = (a, b, w) => { const P = []; for (let i = 0; i <= 6; i++) { const t = -1.571 + i / 6 * 3.1416; P.push(axisAt(b - w + Math.cos(t) * w, Math.sin(t) * w)); } for (let i = 0; i <= 6; i++) { const t = 1.571 + i / 6 * 3.1416; P.push(axisAt(a + w + Math.cos(t) * w, Math.sin(t) * w)); } return P; };
export function build(ctx) {
  const g = new Group(), s = new Kit(), k = new Kit(), Y = (h) => (x, z) => groundY(x, z) + h, line = (P, w, y) => strip(s, P, w, (q) => groundY(q[0], q[1]) + y, 1);
  s.of(12); s.col = [0.84, 0.82, 0.775]; drape(s, PROM_STONE[0], Y(0.075), 1.25);
  s.of(7); s.col = [0.82, 0.86, 0.92]; for (const e of [-1, 1]) for (const d of [3.4, AX.way - 2]) line([axisAt(-1, e * d), axisAt(AXIS_LEN + 1, e * d)], 0.95, 0.095);
  for (const [c, a0] of [[2, 1.571], [AXIS_LEN - 2, -1.571]]) for (const r of [5.4, 8.2]) line(Array.from({ length: 21 }, (_, i) => { const a = a0 + i / 20 * 3.1416; return axisAt(c + Math.cos(a) * r, Math.sin(a) * r); }), 0.8, 0.1);
  const M = MEDIAN_P.map(([a, b]) => pill(a, b, AX.half)); for (const P of M) kerbWall(s, closed(P), 0.42); g.add(soil(ctx, M.map((P) => [P, 2]), Y(0.28), 'salman-median', 1.5));
  for (const e of [-1, 1]) kerbWall(s, Array.from({ length: 15 }, (_, i) => axisAt(3 + i / 14 * (AXIS_LEN - 6), e * AX.way)), 0.36);
  const turn = Math.atan2(-AXIS_U[1], AXIS_U[0]); for (const [x, z] of BLOCKS_P) { const y = groundY(x, z) + 0.07; k.of(2).color('#7f868c').box(x, y + 0.22, z, 1.7, 0.44, 0.62, turn); k.color('#949ba0').box(x, y + 0.45, z, 1.74, 0.05, 0.66, turn); }
  g.add(s.mesh(stone(ctx), 'salman-promenade'), k.mesh(plain(ctx), 'salman-blocks')); const p = palms(ctx, PALMS.map(([x, z], i) => [x, groundY(x, z) + 0.26, z, 0.86 + (i * 7 % 5) * 0.07])); g.add(p); g.userData.update = (t, dt, cam) => p.userData.update(t, dt, cam); return g;
}
