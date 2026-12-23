// The east court (satellite pictures; from the ground v-kwn93s7-48..114, bl18; from the air v-jKi5c-12, -282, v-v7203t2-155, v-vwb408k-105.2):
// pale screed with darker asphalt in its northern part, low white walls that turn corners, a round bed inside a stone rim, the brick
// terrace with its white house behind the iron fence, trees, lamps, and the sheet wall on posts toward the street.
import { BoxGeometry, CylinderGeometry, Group, LatheGeometry, Vector2 } from 'three';
import { shared } from './context.js';
import { Bag, box, quads } from './kit.js';
import { tub } from './tubs.js';
import { bin, field, ironFence, along, sheetRoof, sides4, wall } from './yard-kit.js';
import { BED, DARK, EAST_COURT, KIOSK, LOW, SHEDS, TERRACE, WALL } from './precinct-plan.js';

export const meta = {
  id: 'alaeddin-hossein-shrine/east-court', name: { fa: 'صحن شرقی', en: 'The east court' },
  kind: 'building-part', place: 'alaeddin-hossein-shrine', made: 'code',
  size: { w: 48, d: 123, h: 10 },
  sources: ['src/scenes/alaeddin-hossein-shrine/precinct-plan.js', 'places/alaeddin-hossein-shrine/NOTES.md#the-precinct-from-above'],
  budget: { tris: 60000 },
};
export const COURT_LAMPS = [[32.6, -21, 9.5], [38, -47.6, 9.5], [47.4, 2.4, 9], [40.6, -86, 9.5]];
export function build(ctx) {
  const { M } = shared(ctx), B = new Bag('east-court'), F = new Bag('east-court-floor'), S = new Bag('east-court-solid'), G = new Group(); G.name = 'east-court';
  F.add(M.screed, field(EAST_COURT)); for (const p of DARK) F.add(M.asph, field(p, 0.006)); F.add(M.pavers, field([[28, 36.4], [28, 19.4], [36.5, 19.4], [36.5, 36.4]], -0.004));
  // the edge between pale stone and screed: a worn kerb stone let into the ground; the gutter along the halls
  F.add(M.strip, box(27.9, 28.15, -0.05, 0.008, -8.5, 19.4)); F.add(M.render, box(26.9, 27.12, -0.05, 0.01, -90, -8.5)); F.add(M.white, box(35, 36.6, -0.02, 0.012, -32.6, -31.2));
  for (const L of LOW) wall(S, M.white, L, 0, 0.52, 0.35, M.render);
  // the round bed: rim, soil, a square path of stone and a small round one in it, broken brick at its north side (from above)
  { const { x, z, r } = BED, rim = new LatheGeometry([[r - 0.42, 0], [r - 0.42, 0.62], [r, 0.62], [r + 0.03, 0.56], [r + 0.03, 0]].map(([a, b]) => new Vector2(a, b)), 72).translate(x, 0, z); S.add(M.render, rim); S.add(M.gateStone, new LatheGeometry([[r - 0.02, 0], [r + 0.02, 0.5]].map(([a, b]) => new Vector2(a, b)), 72).translate(x, 0, z)); S.add(M.sand, new CylinderGeometry(r - 0.4, r - 0.4, 0.44, 48).translate(x, 0.22, z));
    for (const [a, b, c, d] of [[49.6, 54.4, -25.6, -25.2], [49.6, 54.4, -21.5, -21.1], [49.6, 50, -25.6, -21.1], [54, 54.4, -25.6, -21.1]]) S.add(M.gateStone, box(a, b, 0.4, 0.5, c, d)); S.add(M.gateStone, new CylinderGeometry(1.5, 1.6, 0.16, 24).translate(57.6, 0.5, -23)); S.add(M.gateStone, new CylinderGeometry(0.5, 0.6, 0.3, 16).translate(57.6, 0.68, -23)); for (let i = 0; i < 46; i++) { const a = i * 2.4, q = Math.sqrt(i / 46); S.add(M.redBrick, new BoxGeometry(0.34, 0.14, 0.22).rotateY(a * 3).translate(57.2 + Math.cos(a) * q * 2.6, 0.5 + (i % 3) * 0.05, -28.6 + Math.sin(a) * q * 1.5)); } }
  // the brick terrace, one step up, its iron fence on a stone kerb with a way in at the west end, the white house and the small room
  { const T = TERRACE, h = T.house, r = T.room; F.add(M.herring, box(T.x0 + 3.2, T.x1, 0, T.y, T.z0 + 0.2, T.z1)); F.add(M.render, box(T.x0 + 2.9, T.x0 + 3.2, 0, T.y / 2, T.z0 + 0.2, T.z1)); ironFence(S, M, [[T.x0 + 5.6, T.z1 - 0.1], [T.x1 - 0.2, T.z1 - 0.1]], T.y + 0.3); ironFence(S, M, [[T.x0 + 3.4, T.z0 + 0.4], [T.x0 + 3.4, T.z1 - 0.1]], T.y + 0.3);
    const P = [[h[0], h[3]], [h[1], h[3]], [h[1], h[2]], [h[0], h[2]]]; sides4(S, M.plasterWall, P, 0, 3.5, { gap: 2.5, w: 1.1, h: 1.1, y: 1.5 }, M); S.add(M.sheetPale, box(h[0] - 0.4, h[1] + 0.4, 3.5, 3.62, h[2] - 0.4, h[3] + 0.4)); S.add(M.plasterWall, box(52.6, 57, 3.0, 3.1, -46, -42.6)); for (const [x, z] of [[52.8, -45.8], [52.8, -42.8]]) S.add(M.iron, box(x - 0.04, x + 0.04, 0, 3, z - 0.04, z + 0.04)); S.add(M.semDoor, box(59.6, 60.7, T.y, 2.4, h[3] + 0.11, h[3] + 0.16));
    sides4(S, M.plasterWall, [[r[0], r[3]], [r[1], r[3]], [r[1], r[2]], [r[0], r[2]]], 0, 2.9, null, M); S.add(M.sheetPale, box(r[0] - 0.2, r[1] + 0.2, 2.9, 3, r[2] - 0.2, r[3] + 0.2)); S.add(M.doorGreen, box(50.6, 51.5, 0.1, 2.1, r[3] + 0.11, r[3] + 0.15)); for (const x of [48.2, 49.6]) { S.add(M.gateStone, box(x, x + 1.3, T.y + 0.34, T.y + 0.42, -47.4, -46.9)); for (const e of [0.1, 1.05]) S.add(M.gateStone, box(x + e, x + e + 0.15, T.y, T.y + 0.34, -47.35, -46.95)); } }
  // the stall before the trees: three light roofs on thin posts, side cloths, a counter
  { const K = KIOSK, post = (x, z, h) => S.add(M.iron, box(x - 0.03, x + 0.03, 0, h, z - 0.03, z + 0.03)), roof = (m, [a, b, c, d], y, r) => sheetRoof(S, m, [[a, d], [a, c], [b, c], [b, d]], y, r, 0.12); roof(M.sheetRed, K.red, 2.7, 0.5); roof(M.sheetBlue, K.blue, 2.6, 0.45); S.add(M.sail, box(K.front[0], K.front[1], 2.62, 2.66, K.front[2], K.front[3])); for (const [a, b, c, d] of [K.red, K.blue]) for (const x of [a, (a + b) / 2, b]) for (const z of [c, d]) post(x, z, 2.7); for (const x of [K.front[0], 51, K.front[1]]) post(x, K.front[3], 2.62);
    S.add(M.sail, box(K.red[0], K.red[1], 0.1, 2.5, K.red[2] - 0.02, K.red[2])); S.add(M.sail, box(K.blue[0], K.blue[1], 0.1, 2.5, K.blue[2] - 0.02, K.blue[2])); for (const [a, b, c, d] of [K.red, K.blue]) { S.add(M.oak, box(a + 0.3, b - 0.3, 0.84, 0.9, d - 0.7, d - 0.1)); S.add(M.cabin, box(a + 0.3, b - 0.3, 0.05, 0.84, d - 0.14, d - 0.1)); } }
  // the wall to the street: pale sheets on a low brick foot between posts, a lamp on every fourth; the white-roofed rooms along it
  { wall(S, M.oldBrick, WALL, -0.1, 0.6, 0.3); wall(S, M.sheetPale, WALL, 0.6, 2.75, 0.07); let n = 0; along(WALL, 3, (x, z) => { S.add(M.iron, box(x - 0.05, x + 0.05, 0, 3.0, z - 0.05, z + 0.05)); if (n++ % 4 === 1) { S.add(M.iron, new CylinderGeometry(0.025, 0.03, 1.2, 6).translate(x, 3.5, z)); B.add(M.led, new BoxGeometry(0.3, 0.2, 0.06).rotateX(0.5).translate(x - 0.12, 4.1, z)); } });
    for (const P of SHEDS) { const o = [P[3], P[2], P[1], P[0]]; sides4(S, M.plasterWall, o, 0, 2.9, { gap: 3.4, w: 0.9, h: 0.9, y: 1.4 }, M); const c = P.reduce((a, q) => [a[0] + q[0] / 4, a[1] + q[1] / 4], [0, 0]), e = P.map(([x, z]) => [c[0] + (x - c[0]) * 1.08, c[1] + (z - c[1]) * 1.06]); S.add(M.sheetPale, field(e, 2.98)); } }
  // the north end: a rendered wall, and the way out beside it
  wall(S, M.plasterWall, [[35, -103.8], [52, -103.8]], 0, 2.5, 0.3, M.render); { const x = 39.5, z = -79; S.add(M.render, new LatheGeometry([[1.36, 0], [1.36, 0.5], [1.66, 0.5], [1.66, 0]].map(([a, b]) => new Vector2(a, b)), 32).translate(x, 0, z)); S.add(M.soil, new CylinderGeometry(1.38, 1.38, 0.42, 24).translate(x, 0.21, z)); }
  // the south end by the east building: a long white container
  S.add(M.cabin, box(44, 53.6, 0.12, 2.5, 13.6, 16.2)); for (let i = 0; i < 32; i++) S.add(M.cabin, box(44.1 + i * 0.3, 44.22 + i * 0.3, 0.2, 2.42, 13.56, 13.6)); S.add(M.doorCream, box(46.4, 47.3, 0.2, 2.2, 13.53, 13.57)); for (const x of [49, 51.4]) S.add(M.dark, box(x, x + 1.1, 1.1, 1.9, 13.53, 13.57));
  // round the bed on the court's side a dark printed cloth on its rim (v-kwn93s7-107; its words are not legible there: ornament only), a round patch
  { const { x, z, r } = BED, n = 30, a0 = 2.0, a1 = 5.6, L = []; for (let i = 0; i < n; i++) { const p = [i, i + 1].map((k) => a0 + (a1 - a0) * k / n), q = p.map((a) => [x + Math.cos(a) * (r + 0.07), z + Math.sin(a) * (r + 0.07)]), u = p.map((a) => (a - a0) * r / 1.3), m = (p[0] + p[1]) / 2; L.push([[q[1][0], 0.1, q[1][1]], [q[0][0], 0.1, q[0][1]], [q[0][0], 0.98, q[0][1]], [q[1][0], 0.98, q[1][1]], [Math.cos(m), 0, Math.sin(m)], [[u[1], 0], [u[0], 0], [u[0], 1], [u[1], 1]]]); } B.add(M.bedCloth, quads(L)); for (let i = 0; i <= 10; i++) { const a = a0 + (a1 - a0) * i / 10; B.add(M.iron, new CylinderGeometry(0.02, 0.02, 0.96, 6).translate(x + Math.cos(a) * (r + 0.03), 0.5, z + Math.sin(a) * (r + 0.03))); }
    F.add(M.patch, field(Array.from({ length: 64 }, (_, i) => { const a = i / 64 * Math.PI * 2, k = 1 + 0.12 * Math.sin(a * 3 + 1); return [43.6 + Math.cos(a) * 3.9 * k, -28 + Math.sin(a) * 2.3 * k]; }), 0.007)); }
  // lamp masts, bins, tubs of clipped shrubs, benches (v-kwn93s7-105, -112; bl18)
  for (const [x, z, h] of COURT_LAMPS) { S.add(M.iron, new CylinderGeometry(0.06, 0.12, h, 8).translate(x, h / 2, z)); for (const s of [-1, 1]) { B.add(M.louvreGrey, new BoxGeometry(0.36, 0.14, 0.5).translate(x + s * 0.4, h, z)); B.add(M.warmLamp, new BoxGeometry(0.28, 0.02, 0.4).translate(x + s * 0.4, h - 0.08, z)); } B.add(M.iron, box(x - 0.6, x + 0.6, h - 0.02, h + 0.05, z - 0.03, z + 0.03)); }
  for (const [x, z, a] of [[48.6, -16.2, 0.4], [46.9, -37.6, 0], [29.4, -40, 1.6], [42.4, 6.2, 0.3]]) bin(S, M, x, z, a); for (const [x, z, s] of [[43.4, -34.8, 0.8], [29.2, -12, 0.75], [29.3, -26, 0.75], [44.6, 9.6, 0.8], [60.4, -3.4, 0.8], [62, -9.6, 0.75], [47.6, -34.2, 0.75]]) tub(S, M, x, z, s, x);
  for (const [x, z, a] of [[38.6, -11, 1.5], [41, -20, 1.5], [52, -34.4, 0], [57, -34.8, 0]]) for (const [m, g] of [[M.render, box(-0.9, 0.9, 0.38, 0.48, -0.24, 0.24)], [M.render, box(-0.75, -0.5, 0, 0.38, -0.2, 0.2)], [M.render, box(0.5, 0.75, 0, 0.38, -0.2, 0.2)]]) S.add(m, g.rotateY(a).translate(x, 0, z));
  const fl = F.group(false), so = S.group(); fl.name = 'east-floor'; so.name = 'east-solid'; G.add(fl, so, B.group(false)); G.userData.floors = [fl]; G.userData.walls = [so]; return G;
}
