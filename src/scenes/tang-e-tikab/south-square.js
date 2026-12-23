// The square at the park's south entrance: slabs with bands of cobbles, the white round basin with its grey middle, a low step across, planted
// beds between kerbs, a round bed with a shade tree, bowed hedges, a grey floor behind a low wall, bollards along the road. The plan is the
// satellite picture's; no photo from the ground is known to show it for certain, so heights and the basin's section are inference.
import { Group, Mesh, CircleGeometry } from 'three';
import { Kit, plain, along, lengthOf } from './kit.js';
import { stone } from './stone-material.js';
import { water } from './water-material.js';
import { drape, kerb, closed } from './drape.js';
import { wallLine } from './walls.js';
import { turf } from './car-park.js';
import { squareY, floorY } from './field.js';
import { SQUARE, ROUND, STEP_LINE, BED, TREE_BED, SLAB, SCREEN, SCREEN2 } from './west-plan.js';
export const meta = {
  id: 'tang-e-tikab/south-square', name: { fa: 'میدانچهٔ حوض گرد', en: 'Square with the round basin' }, kind: 'building-part', place: 'tang-e-tikab', made: 'code',
  size: { w: 64, d: 63, h: 2.4 }, sources: ['places/tang-e-tikab/NOTES.md#west-and-south'], budget: { tris: 12000 },
};
const circle = (x, z, r, n = 40) => Array.from({ length: n + 1 }, (_, i) => [x + Math.cos(i / n * 6.28318) * r, z + Math.sin(i / n * 6.28318) * r]);
export const BASIN_WALL = { pts: circle(ROUND.x, ROUND.z, ROUND.r - 0.25), top: () => squareY(ROUND.x, ROUND.z) + 0.5, t: 0.5, base: () => squareY(ROUND.x, ROUND.z), color: '#f4f0e6', kind: 5, cap: 5 };
export const SQUARE_WALLS = [BASIN_WALL, ...[SCREEN, SCREEN2].map((pts) => ({ pts, top: (x, z) => squareY(x, z) + 0.95, t: 0.35, base: squareY })), { pts: circle(TREE_BED.x, TREE_BED.z, TREE_BED.r, 24), top: (x, z) => squareY(TREE_BED.x, TREE_BED.z) + 0.42, t: 0.35, base: () => squareY(TREE_BED.x, TREE_BED.z) }];
export function build(ctx) {
  const g = new Group(), s = new Kit(), k = new Kit(), y0 = squareY(ROUND.x, ROUND.z);
  s.of(1).color('#f6ead4'); drape(s, SQUARE, squareY, 2, 0.6); s.of(5).color('#b7b6ae'); drape(s, SLAB, (x, z) => squareY(x, z) + 0.03, 3, 0.1); for (const w of SQUARE_WALLS) wallLine(s, w);
  s.of(5).color('#f4efe4'); { const n = 48, r1 = ROUND.r + 0.05, r2 = ROUND.r + 0.95, P = (a, r) => [ROUND.x + Math.cos(a) * r, y0 + 0.025, ROUND.z + Math.sin(a) * r]; for (let i = 0; i < n; i++) { const a = i / n * 6.28318, b = (i + 1) / n * 6.28318, q = [P(a, r1), P(b, r1), P(b, r2), P(a, r2)], u = q.map((p) => [p[0], p[2]]); s.tri(q[0], q[1], q[2], [0, 1, 0], u[0], u[1], u[2]); s.tri(q[0], q[2], q[3], [0, 1, 0], u[0], u[2], u[3]); } }
  { const T = lengthOf(STEP_LINE), N = 24; for (let i = 0; i < N; i++) { const q = along(STEP_LINE, T * (i + 0.5) / N); k.of(2).color(i % 3 ? '#cfc6b2' : '#c0b6a0').box(q[0], squareY(q[0], q[1]) + 0.02, q[1], T / N * 0.98, 0.34, 0.34, Math.atan2(-q[4], q[3])); } }
  kerb(k, closed(BED), squareY, { plain: true, h: 0.16 });
  // the basin's floor and its middle, bollards on the road's side
  k.of(2).color('#e9e6dc').tube([[ROUND.x, y0 - 0.1, ROUND.z, ROUND.r - 0.3], [ROUND.x, y0 + 0.1, ROUND.z, ROUND.r - 0.3]], 40); k.color('#9b9a94').tube([[ROUND.x, y0, ROUND.z, 1.3], [ROUND.x, y0 + 0.52, ROUND.z, 1.2], [ROUND.x, y0 + 0.6, ROUND.z, 0.9]], 24); k.of(0).color('#6d7072').tube([[ROUND.x, y0 + 0.5, ROUND.z, 0.05], [ROUND.x, y0 + 0.95, ROUND.z, 0.04]], 8);
  for (let z = 149; z < 178; z += 1.75) { const y = floorY(-126.6, z); k.of(2).color('#cdc5b4').tube([[-126.6, y - 0.1, z, 0.13], [-126.6, y + 0.62, z, 0.11], [-126.6, y + 0.72, z, 0.06]], 8); }
  g.add(s.mesh(stone(ctx), 'square'), k.mesh(plain(ctx), 'square-stones'), turf(ctx, [BED, circle(TREE_BED.x, TREE_BED.z, TREE_BED.r - 0.1, 20).slice(0, -1)], (x, z) => squareY(x, z) + (Math.hypot(x - TREE_BED.x, z - TREE_BED.z) < TREE_BED.r ? 0.34 : 0.1)));
  const w = new Mesh(new CircleGeometry(ROUND.r - 0.48, 40).rotateX(-Math.PI / 2), water(ctx)); w.position.set(ROUND.x, y0 + 0.3, ROUND.z); w.renderOrder = 1; g.add(w); return g;
}
