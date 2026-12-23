// The car parks: the big one across Sheikh Ruzbehan street with three rows of cars and the smaller grounds south of it, the long one beside the
// square, roofed in dark sheet since 2020; and the old building between them and the houses: a low vaulted block with five small domes and
// one of sheet metal (all from above only: outlines, rows and domes by the satellite pictures, B; heights, booth and barrier D).
import { BoxGeometry, CylinderGeometry, Group, LatheGeometry, Vector2 } from 'three';
import { rng } from '../../tex.js';
import { shared } from './context.js';
import { Bag, box, quads } from './kit.js';
import { anyCar } from './cars.js';
import { along, field, sides4, streetLamp, wall } from './yard-kit.js';
import { PARK_E, PARK_E2, PARK_S, RUIN } from './precinct-plan.js';

export const meta = {
  id: 'alaeddin-hossein-shrine/car-parks', name: { fa: 'پارکینگ‌ها و بنای گنبددار کهنه', en: 'The car parks and the old domed building' },
  kind: 'terrain', place: 'alaeddin-hossein-shrine', made: 'code',
  size: { w: 86, d: 162, h: 9 },
  sources: ['src/scenes/alaeddin-hossein-shrine/precinct-plan.js', 'OpenStreetMap (ODbL): node 6367593220, way 836745689'],
  budget: { tris: 40000 },
};
// the bays that are taken, for cars.js (seeded: the same every time)
export function parkedCars() {
  const r = rng(77), L = []; for (const [x, a, b] of PARK_E.rows) for (let z = a; z < b; z += 2.55) if (r() < (x > 105 ? 0.93 : 0.7)) L.push(anyCar(r, { x: x + (r() - 0.5) * 0.5, z: z + (r() - 0.5) * 0.2, yaw: Math.PI / 2 * (r() < 0.5 ? 1 : -1) + (r() - 0.5) * 0.06 }));
  for (const [x, z, y] of [[92, -17.6, 0.05], [94.4, -17.4, 0.04], [97, -17.6, 0.02], [108.8, -8.6, 0.1], [79.8, 6.6, 1.9], [86.2, 12, 1.1], [30, 12, 0.06], [87.4, -35.4, 1.5]]) L.push(anyCar(r, { x, z, yaw: y })); return L;
}
export function parkedSouth() { const r = rng(19), L = []; for (let z = 49; z < 78; z += 2.6) for (const x of [40.2, 47.6]) if (r() < 0.72) L.push(anyCar(r, { x, z, yaw: x < 44 ? -Math.PI / 2 : Math.PI / 2 })); return L; }
export function build(ctx) {
  const { M } = shared(ctx), F = new Bag('park-floor'), B = new Bag('car-parks'), G = new Group(), P = PARK_E, Q = PARK_E2, R = RUIN; G.name = 'car-parks';
  F.add(M.asph, field(P.poly, -0.02)); F.add(M.screed, field(Q.poly, -0.02)); F.add(M.screed, field(Q.more, -0.024)); F.add(M.screed, field(Q.yard, -0.02)); F.add(M.sand, field([[112.6, -86], [121, -86], [121, -20], [113, -14.4], [111, -31], [113.2, -32]], -0.03)); F.add(M.sand, field([[88, -108], [121, -108], [121, -86], [88, -86.4]], -0.03)); F.add(M.asph, field([[86.4, -86.4], [121, -85.8], [121, -80.4], [88, -81.2], [86.4, -81.2]], -0.05));
  const mark = (x0, x1, z) => F.add(M.lineWhite, box(x0, x1, -0.02, -0.013, z - 0.05, z + 0.05)); for (const [x, a, b] of P.rows) { for (let z = a - 1.27; z < b + 1.3; z += 2.55) mark(x - 2.3, x + 2.3, z); }
  // the low rail along the street with its square mesh, and round the grounds; the booth, the barrier and the tariff board (D)
  const rail = (L, h = 1.1) => { along(L, 2, (x, z) => B.add(M.iron, box(x - 0.03, x + 0.03, 0, h, z - 0.03, z + 0.03))); for (const y of [0.3, 0.7, h - 0.05]) for (let i = 0; i < L.length - 1; i++) { const [a, b] = [L[i], L[i + 1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]); B.add(M.iron, box(0, l, y, y + 0.04, -0.015, 0.015).rotateY(-Math.atan2(b[1] - a[1], b[0] - a[0])).translate(a[0], 0, a[1])); } };
  rail([[88.2, -81], [88.2, -66]]); rail([[88.3, -59], [88.4, -31.8]]); rail([[88.4, -31.4], [113, -31.6]]); rail([[86.2, -30.6], [82.8, -15.6]]); rail([[82.6, -15], [98, -14.6]]); rail([[80.8, -13], [78, 0.4]]); rail([[77.4, 1], [89, 2.2]]); rail([[77, 2.4], [73.6, 16]]); rail([[88, -81.2], [112.4, -80.4]]);
  { const x = 89.6, z = -64.4; sides4(B, M.cabin, [[x, z + 0.9], [x + 1.6, z + 0.9], [x + 1.6, z - 0.9], [x, z - 0.9]], 0, 2.4, null, M); B.add(M.sheetPale, box(x - 0.3, x + 1.9, 2.4, 2.5, z - 1.2, z + 1.2)); B.add(M.glass, box(x - 0.14, x - 0.12, 1, 2, z - 0.6, z + 0.6)); B.add(M.kerbY, box(88.5, 88.8, 0, 1.05, -65.9, -65.6)); for (let i = 0; i < 5; i++) B.add(i % 2 ? M.bikeRed : M.railWhite, box(-0.04, 0.04, -0.05, 0.05, 0, 0.8).rotateX(-0.95).translate(88.65, 1 + i * 0.65, -65.7 + i * 0.466)); B.add(M.hoarding, box(87.7, 87.76, 1.4, 2.6, -68.2, -66.6)); for (const e of [-68, -66.8]) B.add(M.iron, box(87.7, 87.76, 0, 1.4, e - 0.03, e + 0.03)); }
  for (const [x, z] of [[94.6, -72], [94.6, -44], [98, -22]]) streetLamp(B, M, x, z, 1.57, 8, true);
  // the car park beside the square: walls, the vaulted dark roof on two rows of posts, a small kiosk by its north end, open to the street at both ends
  { const S = PARK_S, [x0, x1, z0, z1] = S.roof, n = 10, h = 3.1, arc = (u) => [x0 + (x1 - x0) * u, h + 1.3 * Math.sin(u * Math.PI)], L = []; F.add(M.asph, field(S.poly, -0.03)); for (let i = 0; i < n; i++) { const [a, b] = arc(i / n), [c, d] = arc((i + 1) / n); for (const up of [1, -1]) L.push([[a, b - (up < 0 ? 0.04 : 0), z1], [c, d - (up < 0 ? 0.04 : 0), z1], [c, d - (up < 0 ? 0.04 : 0), z0], [a, b - (up < 0 ? 0.04 : 0), z0], [0, up, 0], [[0, i * 1.4], [0, i * 1.4 + 1.4], [z1 - z0, i * 1.4 + 1.4], [z1 - z0, i * 1.4]]]); } B.add(M.sheetGrey, quads(L));
    for (let z = z0 + 0.4; z < z1; z += 5.48) { for (const x of [x0 + 0.2, x1 - 0.2]) B.add(M.iron, box(x - 0.07, x + 0.07, 0, h, z - 0.07, z + 0.07)); B.add(M.iron, box(x0, x1, h - 0.12, h, z - 0.05, z + 0.05)); for (let i = 1; i < 6; i++) { const [a, b] = arc(i / 6); B.add(M.iron, box(a - 0.03, a + 0.03, h, b, z - 0.03, z + 0.03)); } }
    wall(B, M.plasterWall, [[37, 37], [36.9, 80]], 0, 1.7, 0.25, M.render); wall(B, M.plasterWall, [[51, 43], [50.8, 76]], 0, 1.1, 0.25, M.render); for (let z = 47.7; z < 79; z += 2.6) for (const x of [40.4, 47.4]) F.add(M.lineWhite, box(x - 2.2, x + 2.2, -0.03, -0.022, z - 0.05, z + 0.05)); sides4(B, M.cabin, [[39.8, 40.4], [42.2, 40.4], [42.2, 37.8], [39.8, 37.8]], 0, 2.5, { gap: 2.6, w: 1.3, h: 0.9, y: 1.1 }, M); B.add(M.sheetPale, box(39.6, 42.4, 2.5, 2.6, 37.6, 40.6)); }
  // the old building: bare brick walls on their crooked line, a clay roof, low domes with an eye in the top, the sheet-metal dome on its round drum
  { const h = 3.6, L = [...R.poly, R.poly[0]]; wall(B, M.oldBrick, L, 0, h + 0.5, 0.5, M.concrete); B.add(M.sand, field(R.poly, h)); for (const [x, z, r] of R.domes) { B.add(M.oldBrick, new LatheGeometry([[r, 0], [r * 0.92, r * 0.28], [r * 0.7, r * 0.5], [r * 0.4, r * 0.62], [0.24, r * 0.66]].map(([a, b]) => new Vector2(a, b)), 24).translate(x, h, z)); B.add(M.shade, new CylinderGeometry(0.24, 0.24, 0.03, 12).translate(x, h + r * 0.66, z)); }
    const [x, z, r] = R.big; B.add(M.oldBrick, new CylinderGeometry(r + 0.2, r + 0.3, 1.5, 28).translate(x, h + 0.75, z)); B.add(M.steel, new LatheGeometry([[r + 0.1, 0], [r, 0.7], [r * 0.86, 1.5], [r * 0.6, 2.3], [r * 0.28, 2.8], [0.04, 3.1]].map(([a, b]) => new Vector2(a, b)), 20).translate(x, h + 1.5, z)); B.add(M.brass, new CylinderGeometry(0.03, 0.05, 1, 6).translate(x, h + 5, z)); const [a, b, c, d] = R.house; sides4(B, M.plasterWall, [[a, d], [b, d], [b, c], [a, c]], 0, 3.9, { gap: 3.2, w: 1.1, h: 1.2, y: 1.4 }, M); B.add(M.concrete, box(a, b, 3.8, 3.9, c, d)); B.add(M.plasterWall, box(a + 6, b, 3.9, 6, c, c + 3)); }
  for (const [x, z] of [[99, -90], [113.6, -40]]) B.add(M.gateStone, new BoxGeometry(1.8, 0.42, 0.5).translate(x, 0.21, z));
  const fl = F.group(false), so = B.group((m) => m !== M.warmLamp); fl.name = 'park-floor'; so.name = 'park-things'; G.add(fl, so); G.userData.floors = [fl]; G.userData.walls = [so]; return G;
}
