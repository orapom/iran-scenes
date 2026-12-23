// The car park before the gate and the end of the boulevard: asphalt to its real crooked outline, planted islands between kerbs painted
// turquoise and white, the paved strips at its sides, the low pale wall before the grove and the long yard wall on the town's side
// (tange-tikab-of-kazerun-2.jpg, -5.jpg, -7.jpg, taleghani-park-of-kazerun.jpg, abshar-street-of-kazerun-1.jpg, -2.jpg).
import { Group } from 'three';
import { Kit, plain, offset } from './kit.js';
import { stone } from './stone-material.js';
import { asphalt } from './asphalt-material.js';
import { groundMaterial } from './land.js';
import { drape, kerb, closed } from './drape.js';
import { wallLine } from './walls.js';
import { floorY, westTop, polyDist } from './field.js';
import { ASPHALT, ISLAND, ISLAND_BUS, MEDIAN, WEDGE_N, WEDGE_S, FORECOURT, VERGE_E, WALK_W_EDGE, PROMENADE_END, YARD_WALL, SOIL, CARS } from './west-plan.js';
import { BufferAttribute } from 'three';
export const meta = {
  id: 'tang-e-tikab/car-park', name: { fa: 'پارکینگ و پایان بولوار', en: 'Car park and end of the boulevard' }, kind: 'building-part', place: 'tang-e-tikab', made: 'code',
  size: { w: 142, d: 268, h: 11 }, sources: ['places/tang-e-tikab/NOTES.md#west-and-south'], budget: { tris: 40000 },
};
const cut = (L, a, b) => L.slice(a, b), i0 = ASPHALT.findIndex((p) => p[0] === -164 && p[1] === 81);
// walls a walker meets here, as in walls.js
export const WEST_WALLS = [
  { pts: cut(VERGE_E, 3, 9), top: (x, z) => floorY(x, z) + 0.52, t: 0.42, base: floorY }, { pts: cut(VERGE_E, 0, 2), top: (x, z) => floorY(x, z) + 0.5, t: 0.42, base: floorY },
  { pts: YARD_WALL, top: (x, z) => floorY(x, z) + 2.35, t: 0.3, base: floorY, kind: 5, cap: 5, color: '#e2d6bd' },
  ...[closed(MEDIAN)].map((pts) => ({ pts, top: (x, z) => floorY(x, z) + 0.62, t: 0.36, base: floorY, kind: 8 })),
  { pts: [[-220.8, 32.8], [-231.3, 17.3], [-240.3, 5.3], [-255.2, -18.7]], top: (x, z) => floorY(x, z) + 0.42, t: 0.4, base: floorY },
];
export function turf(ctx, polys, Y) { const k = new Kit(); for (const P of polys) drape(k, P, Y, 3); const m = k.mesh(groundMaterial(ctx), 'turf'); m.geometry.setAttribute('aRock', new BufferAttribute(new Float32Array(k.p.length / 3).fill(-0.16), 1)); m.castShadow = false; m.renderOrder = 0.6; return m; }
export function build(ctx) {
  const g = new Group(), a = new Kit(), s = new Kit(), k = new Kit(), Y = (x, z) => floorY(x, z);
  drape(a, ASPHALT, Y, 2); // where cars stand it is oily; along the edges dusty
  for (let i = 0; i < a.p.length; i += 3) { const x = a.p[i], z = a.p[i + 2], d = -polyDist(ASPHALT, x, z); a.c[i] = Math.max(0, 0.9 - Math.hypot(x + 162, z - 93.6) / 9, ...CARS.map((c) => 1 - Math.hypot(c[0] - x, c[1] - z) / 9)); a.c[i + 1] = Math.max(0, 1 - d / 2.5); a.c[i + 2] = 0; }
  const am = a.mesh(asphalt(ctx), 'asphalt'); am.castShadow = false; am.renderOrder = 0.7; g.add(am);
  g.add(turf(ctx, [ISLAND, ISLAND_BUS, WEDGE_N, WEDGE_S], (x, z) => floorY(x, z) + 0.13), turf(ctx, [MEDIAN], (x, z) => floorY(x, z) + 0.5));
  s.of(5).color('#e8dcc4'); drape(s, FORECOURT, (x, z) => floorY(x, z) + 0.05, 3); s.of(1); drape(s, PROMENADE_END, (x, z) => floorY(x, z) + 0.17, 4, 0.5);
  { const E = VERGE_E, B = offset(E, -1.7); s.of(5).color('#efe3cc'); drape(s, [...E, ...B.reverse()], (x, z) => floorY(x, z) + 0.06, 4); s.color('#d8bd92'); drape(s, SOIL, (x, z) => floorY(x, z) + 0.05, 4); s.color('#ddd0b6'); drape(s, [...WALK_W_EDGE, ...offset(WALK_W_EDGE, -4.2).reverse()], (x, z) => floorY(x, z) + 0.14, 4); }
  for (const w of WEST_WALLS) wallLine(s, w); const sm = s.mesh(stone(ctx), 'park-paving'); g.add(sm);
  for (const I of [ISLAND, ISLAND_BUS]) kerb(k, closed(I), Y); kerb(k, [...cut(WEDGE_N, 0, 7)], Y); kerb(k, [[-152.9, 93.2], ...cut(WEDGE_S, 1, 10)], Y); kerb(k, cut(ASPHALT, i0 + 19, i0 + 24), Y); kerb(k, WALK_W_EDGE, Y, { plain: true }); kerb(k, cut(ASPHALT, 0, 4), Y, { plain: true });
  g.add(k.mesh(plain(ctx), 'kerbs')); return g;
}
