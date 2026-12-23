// Behind and beside the halls: the bare sandy ground to the north with its long wall, containers, scaffold and carved stone lying about, the strip
// under blue sheet along the halls' west wall, the lane of the quarter west of it with its garden walls (all from above only, B; heights D).
import { BoxGeometry, CylinderGeometry, Group } from 'three';
import { rng } from '../../tex.js';
import { shared } from './context.js';
import { Bag, box, quads } from './kit.js';
import { field, ribbon, shift, sides4, sheetRoof, streetLamp, wall } from './yard-kit.js';
import { LANE, NORTH } from './precinct-plan.js';

export const meta = {
  id: 'alaeddin-hossein-shrine/back-grounds', name: { fa: 'زمین شمالی و باریکهٔ غربی', en: 'The north ground and the west strip' },
  kind: 'terrain', place: 'alaeddin-hossein-shrine', made: 'code',
  size: { w: 106, d: 110, h: 6 },
  sources: ['src/scenes/alaeddin-hossein-shrine/precinct-plan.js', 'places/alaeddin-hossein-shrine/NOTES.md#the-precinct-from-above'],
  budget: { tris: 30000 },
};
export function build(ctx) {
  const { M } = shared(ctx), F = new Bag('back-floor'), B = new Bag('back-grounds'), r = rng(63), G = new Group(); G.name = 'back-grounds';
  F.add(M.sand, field(NORTH.poly, -0.01)); F.add(M.sand, field([[-34, -90], [27, -90], [27, -81.6], [25, -82], [16.6, -88.7], [-26, -87.8], [-34, -87.8]], -0.012)); wall(B, M.plasterWall, NORTH.wall, 0, 3.2, 0.3, M.render); wall(B, M.plasterWall, [[-34.8, -112.4], [-34.6, -90]], 0, 2.6, 0.3, M.render); wall(B, M.plasterWall, [[38, -117.4], [38.6, -105.8], [35, -103.8]], 0, 2.4, 0.3);
  for (const [x0, x1, z0, z1, h] of NORTH.boxes) { B.add(M.cabin, box(x0, x1, 0.1, h, z0, z1)); const n = Math.round((z1 - z0) / 0.3); for (let i = 0; i < n; i++) for (const x of [x0 - 0.03, x1]) B.add(M.cabin, box(x, x + 0.03, 0.2, h - 0.1, z0 + i * 0.3 + 0.05, z0 + i * 0.3 + 0.18)); if (h > 2) B.add(M.doorGreen, box(x0 + 0.5, x0 + 1.4, 0.2, 2.1, z1, z1 + 0.03)); }
  // green nets over a store against the wall, a pile of sand and gravel, the stone ring of a well house
  sheetRoof(B, M.green2, [[-29.6, -108.4], [-24, -108.6], [-24, -111.4], [-29.6, -111.2]], 2, 0.6, 0.1, true); for (const [x, z] of [[-29.6, -108.4], [-24, -108.6]]) B.add(M.iron, box(x - 0.03, x + 0.03, 0, 2, z - 0.03, z + 0.03));
  for (const [x, z, s, h] of [[20.6, -99, 3.2, 1.1], [22.4, -104.6, 2, 0.8], [17.6, -104, 1.6, 0.6]]) { const g = new CylinderGeometry(0.15, s, h, 22, 4), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const k = 0.86 + 0.28 * Math.abs(Math.sin(i * 12.9)); p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k); } g.computeVertexNormals(); F.add(M.sand, g.translate(x, h / 2 - 0.02, z)); }
  for (let i = 0; i < 34; i++) { const s = 0.3 + r() * 0.7, x = -30 + r() * 62, z = -101 - r() * 7; if (x > 10 && x < 26) continue; B.add([M.white, M.render, M.gateStone][i % 3], new BoxGeometry(s * 1.5, s * 0.6, s).rotateY(r() * 6).translate(x, s * 0.28, z)); }
  // the scaffold of pipes at the halls' north-east corner
  { const tube = (a, b) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]), g = new CylinderGeometry(0.025, 0.025, l, 5), yaw = Math.atan2(b[0] - a[0], b[2] - a[2]), p = Math.acos((b[1] - a[1]) / l); B.add(M.iron, g.rotateX(p).rotateY(yaw).translate((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2)); }, X = (i, k, y) => [15.6 + i * 2.1 + k * 0.6, y, -97 + i * 1.05 - k * 1.3]; for (let i = 0; i < 6; i++) for (const k of [0, 1]) { tube(X(i, k, 0), X(i, k, 5.6)); if (i < 5) for (const y of [1.8, 3.6, 5.4]) tube(X(i, k, y), X(i + 1, k, y)); if (i < 5 && i % 2 === 0) tube(X(i, k, 0), X(i + 1, k, 3.6)); } for (let i = 0; i < 6; i++) for (const y of [1.8, 3.6, 5.4]) tube(X(i, 0, y), X(i, 1, y)); for (let i = 0; i < 5; i++) B.add(M.oak, new BoxGeometry(2.3, 0.05, 0.9).rotateY(-0.464).translate(16.9 + i * 2.1, 3.66, -97.1 + i * 1.05)); }
  // the west strip: paving, the long lean-to of blue sheet on the halls' wall with coolers under it, the wall to the houses, a kiosk with a red roof
  F.add(M.screed, field([[-34, -21], [-25.8, -21], [-25.8, -90], [-34.6, -90], [-36.4, -76], [-37.4, -57], [-37, -21]], -0.006)); B.add(M.sheetBlue, quads([[[-31.6, 3.3, -32], [-26.6, 4.2, -32], [-26.6, 4.2, -76], [-31.6, 3.3, -76], [0, 1, 0], [[0, 0], [0, 5], [44, 5], [44, 0]]], [[-31.6, 3.27, -32], [-26.6, 4.17, -32], [-26.6, 4.17, -76], [-31.6, 3.27, -76], [0, -1, 0], [[0, 0], [0, 5], [44, 5], [44, 0]]]]));
  for (let z = -33; z > -76; z -= 5.3) { B.add(M.iron, box(-31.5, -31.4, 0, 3.3, z - 0.05, z + 0.05)); B.add(M.iron, box(-31.5, -26.6, 3.2, 3.28, z - 0.04, z + 0.04)); } for (const z of [-37, -49, -62, -71]) { B.add(M.cabin, box(-29.4, -28.2, 0.5, 1.8, z - 0.6, z + 0.6)); B.add(M.louvreGrey, box(-29.42, -29.4, 0.7, 1.7, z - 0.5, z + 0.5)); for (const a of [-0.5, 0.5]) for (const x of [-29.3, -28.3]) B.add(M.iron, box(x - 0.03, x + 0.03, 0, 0.5, z + a - 0.03, z + a + 0.03)); }
  wall(B, M.plasterWall, [[-37.4, -90], [-37.6, -79]], 0, 3, 0.3, M.render); sides4(B, M.plasterWall, [[-46, -57], [-37.8, -57], [-37.6, -77], [-44.8, -76]], 0, 3.5, { gap: 3.6, w: 1, h: 1.1, y: 1.5 }, M); B.add(M.sheetPale, field([[-46.2, -56.8], [-37.6, -56.8], [-37.4, -77.2], [-45, -76.2]], 3.56)); wall(B, M.plasterWall, [[-37.8, -57], [-37.4, -29.6], [-35, -21]], 0, 2.7, 0.3, M.render); sides4(B, M.plasterWall, [[-48.4, -31.4], [-43.6, -31.4], [-43.6, -38.4], [-48.2, -38.4]], 0, 2.8, null, M); sheetRoof(B, M.sheetRed, [[-48.4, -31.4], [-43.6, -31.4], [-43.6, -38.4], [-48.2, -38.4]], 2.8, 0.5, 0.25);
  F.add(M.sand, field([[-49, -56.6], [-38, -56.6], [-37.6, -29.6], [-50.2, -29.4]], -0.03));
  // the lane: small pavers in a grey field between two drains (v-209IE-216.6 shows such a lane near by), two lamps
  F.add(M.pavers, ribbon(shift(LANE, 2), shift(LANE, -2), -0.02)); for (const s of [1, -1]) F.add(M.strip, ribbon(shift(LANE, s * 0.75 + 0.12), shift(LANE, s * 0.75 - 0.12), -0.015)); for (const [x, z, a] of [[-51.6, -44, 1.5], [-40.4, -96, 1.5]]) streetLamp(B, M, x, z, a, 5.4);
  const fl = F.group(false), so = B.group((m) => m !== M.warmLamp); fl.name = 'back-floor'; so.name = 'back-solid'; G.add(fl, so); G.userData.floors = [fl]; G.userData.walls = [so]; return G;
}
