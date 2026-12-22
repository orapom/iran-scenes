// The Tachara (part 4): its measured plan, in the TACHARA FRAME: u east, v south (terrace axes), origin at the centre
// of the main hall, y the site's y. Every number with its source and grade: PLAN.md, "Part 4: the Tachara".
// Read from the excavation report's drawings: the plan of the remains (1:300), the reconstructed plan (1:300), the
// south and west elevations (1:150), the doorways (1:50), the windows, niches, antae and parapets (1:50, 1:20).
import { Group } from 'three';
import { terraceGroup, topH } from './frame.js';

export const TA = {
  cx: 15.2, cz: 201.3,                 // the hall's centre in the terrace frame (satellite and survey, ±1 m)
  W: 14.46, n: -21.85, s: 18.04, front: 19.88,   // the platform: half width, north and south wall faces, the south facade
  hu: 7.7, hv: 7.56, wall: 1.5,        // the hall inside (half), the walls' thickness
  tier: 1.42,                          // the lower course of great slabs, over the south court
  rise: 2.41, steps: 20,               // the portico's floor over the south court
  stairV0: 18.04, stairV1: 19.555, parT: 0.325, stairU: 7.7,   // the south flights: |u| from W (foot) to stairU (head)
  west: { u0: -16.25, u1: -16.5, n: -13.7, s: 2.38, l0: -7.3, l1: -3.9 },   // the west stair: parapet, feet, landing
  field: 2.06, base: 0.17, band: 0.155, palm: 0.76,   // the south facade's bands from the ground up
  beam: 5.93, archi: 1.59, roof: 8.1,  // over the floor: the beams' underside (the antae's cut), the entablature, the roof
};
export const yC = topH(TA.cx, TA.cz + 22) - 0.03;       // the court south of it
export const yF = yC + TA.rise;                         // the floor

// a Group in the Tachara frame inside the site frame: { site, g }
export function tacharaGroup(name) { const site = terraceGroup(name), g = new Group(); g.position.set(TA.cx, 0, TA.cz); site.add(g); return { site, g }; }

// the stone frames' kinds (metres, the report's figures): w clear width, f the stepped fasciae, b the outer band,
// h the opening's height over the sill, up the plain band over the fasciae, the cornice (roll, cavetto, slab), its
// overhang at the ends and to the front, its flutes, the foot blocks' projection and height
export const KIND = {
  A: { w: 1.385, f: [0.175, 0.175], b: 0.52, h: 4.185, up: 0.38, roll: 0.11, cav: 0.69, slab: 0.175, os: 0.4, of: 0.13, fl: 26, foot: 0.095 },
  B: { w: 1.05, f: [0.155, 0.155], b: 0.475, h: 3.66, up: 0.475, roll: 0.09, cav: 0.605, slab: 0.17, os: 0.32, of: 0.12, fl: 26, foot: 0.09 },
  C: { w: 1.04, f: [0.13], b: 0.39, h: 3.137, up: 0.39, roll: 0.09, cav: 0.605, slab: 0.17, os: 0.3075, of: 0.12, fl: 24, foot: 0.075 },
  D: { w: 1.465, f: [0.15], b: 0.46, h: 4.18, up: 0.38, roll: 0.11, cav: 0.69, slab: 0.175, os: 0.405, of: 0.13, fl: 26, foot: 0.0975 },
  W: { w: 0.95, f: [0.11], b: 0.24, h: 1.435, up: 0.24, roll: 0.05, cav: 0.36, slab: 0.13, os: 0.1825, of: 0.075, fl: 24, sillY: 1.205 },
};
export const frameW = (k) => { const K = KIND[k]; return K.w / 2 + K.f.reduce((a, b) => a + b, 0) + K.b; };   // half the stone's width
export const frameTop = (k) => { const K = KIND[k]; return (K.sillY ?? 0.06) + K.h + K.f.reduce((a, b) => a + b, 0) + K.up; };   // under the cornice

// the frames in place. ax: the wall runs along 'u' or 'v'; c along it, t the wall's middle, T its thickness.
// d local: +1 is south for ax 'u', east for ax 'v'. rel: the reliefs on the jambs and which way (+d or -d) they face.
// now: what stands today: 'whole', 'gap' (the cornice's two faces, broken between), 'lintel' (no cornice), 'jambs',
// 'one+' / 'one-' (one jamb, at +s / -s), 'stump'. niche: closed behind, open to side `open`; bites: broken corners.
const O = TA.hu + TA.wall / 2, V = TA.hv + TA.wall / 2, WO = -(TA.W + 12.95) / 2;
export const FRAMES = [
  { id: 'south', k: 'A', ax: 'u', c: 0, t: V, T: 1.5, rel: 'kingOut', face: 1, now: 'whole' },
  { id: 'win1', k: 'W', ax: 'u', c: -6.1, t: V, T: 1.5, now: 'gap' }, { id: 'win2', k: 'W', ax: 'u', c: -3.18, t: V, T: 1.5, now: 'gap' },
  { id: 'win3', k: 'W', ax: 'u', c: 3.18, t: V, T: 1.5, now: 'whole' }, { id: 'win4', k: 'W', ax: 'u', c: 6.16, t: V, T: 1.5, now: 'gap' },
  { id: 'north1', k: 'D', ax: 'u', c: -3.21, t: -V, T: 1.5, rel: 'kingIn', face: 1, now: 'gap' },
  { id: 'north2', k: 'D', ax: 'u', c: 3.27, t: -V, T: 1.5, rel: 'kingIn', face: 1, now: 'gap' },
  { id: 'n1', k: 'W', ax: 'u', c: -6.22, t: -TA.hv - 0.45, T: 0.9, niche: 1, now: 'lintel' }, { id: 'n2', k: 'W', ax: 'u', c: 0, t: -TA.hv - 0.45, T: 0.9, niche: 1, now: 'whole' }, { id: 'n3', k: 'W', ax: 'u', c: 6.25, t: -TA.hv - 0.45, T: 0.9, niche: 1, now: 'lintel' },
  { id: 'n4', k: 'W', ax: 'v', c: -1.85, t: -TA.hu - 0.45, T: 0.9, niche: 1, now: 'whole' }, { id: 'n5', k: 'W', ax: 'v', c: 5.77, t: -TA.hu - 0.45, T: 0.9, niche: 1, now: 'lintel' },
  { id: 'n6', k: 'W', ax: 'v', c: -5.71, t: TA.hu + 0.45, T: 0.9, niche: -1, now: 'whole' }, { id: 'n7', k: 'W', ax: 'v', c: -1.9, t: TA.hu + 0.45, T: 0.9, niche: -1, now: 'stump' }, { id: 'n8', k: 'W', ax: 'v', c: 5.71, t: TA.hu + 0.45, T: 0.9, niche: -1, now: 'lintel' },
  { id: 'west1', k: 'A', ax: 'v', c: -5.63, t: -O, T: 1.5, rel: 'monster', face: -1, now: 'lintel' },   // the combat beside the vestibule faces west
  { id: 'west2', k: 'A', ax: 'v', c: 1.96, t: -O, T: 1.5, rel: 'bull', face: 1, now: 'gap' },
  { id: 'east1', k: 'A', ax: 'v', c: 1.93, t: O, T: 1.5, rel: 'lion', face: -1, now: 'gap' },
  { id: 'guardW', k: 'B', ax: 'v', c: 10.77, t: -O, T: 1.5, rel: 'guards', face: 1, now: 'gap' }, { id: 'guardE', k: 'B', ax: 'v', c: 10.77, t: O, T: 1.5, rel: 'guards', face: -1, now: 'gap' },
  { id: 'p1', k: 'W', ax: 'v', c: 14.91, t: -TA.hu - 0.45, T: 0.9, niche: 1, now: 'lintel' }, { id: 'p2', k: 'W', ax: 'v', c: 14.91, t: TA.hu + 0.45, T: 0.9, niche: -1, now: 'gap' },
  { id: 'entry', k: 'A', ax: 'v', c: -5.6, t: WO, T: 1.5, rel: 'guards', face: -1, now: 'whole' },
  { id: 'c54', k: 'C', ax: 'u', c: -11.8, t: 3.93, T: 0.84, rel: 'cub', face: -1, now: 'one+' }, { id: 'c1617', k: 'C', ax: 'u', c: 11.7, t: 3.87, T: 0.84, rel: 'cub', face: -1, now: 'whole' },
  { id: 'c1210', k: 'C', ax: 'v', c: -10.54, t: 1.2, T: 0.72, rel: 'bottle', face: 1, now: 'one-' }, { id: 'c1213', k: 'C', ax: 'v', c: -10.6, t: 11.1, T: 0.72, rel: 'censer', face: -1, now: 'jambs' },
  { id: 'c97', k: 'C', ax: 'v', c: -10.6, t: -11.04, T: 0.72, rel: 'censer', face: 1, now: 'lintel' },   // (its jambs lost in the 1930s, set up again since: photographs)
  { id: 'c1215', k: 'C', ax: 'u', c: 9.43, t: -V, T: 1.5, rel: 'pair', face: -1, now: 'whole' },
];
// a frame's local (s along the wall, y, d through it) -> the Tachara frame; a pure turn, so windings hold
export const place = (f) => (f.ax === 'u' ? (s, y, d) => [f.c + s, y, f.t + d] : (s, y, d) => [f.t + d, y, f.c - s]);

// the walls in plan: [u0, u1, v0, v1, the frames in them, plain openings [centre, width]]
const W = TA.W, i = 12.95, h0 = TA.hu, h1 = TA.hu + TA.wall, v0 = TA.hv, v1 = TA.hv + TA.wall;
export const WALLS = [
  { r: [-W, -i, TA.n, TA.s], ax: 'v', f: ['entry'] }, { r: [i, W, TA.n, TA.s], ax: 'v' }, { r: [-i, i, TA.n, -20.18], ax: 'u' },
  { r: [-i, -h1, 16.6, TA.s], ax: 'u' }, { r: [h1, i, 16.6, TA.s], ax: 'u' },
  { r: [-h1, -h0, -v0, 17.01], ax: 'v', f: ['west1', 'west2', 'n4', 'n5', 'guardW', 'p1'] }, { r: [h0, h1, -v0, 17.01], ax: 'v', f: ['east1', 'n6', 'n7', 'n8', 'guardE', 'p2'] },
  { r: [-h0, h0, v0, v1], ax: 'u', f: ['south', 'win1', 'win2', 'win3', 'win4'] },
  { r: [-i, -h1, v0, v1], ax: 'u' }, { r: [h1, i, v0, v1], ax: 'u' },
  { r: [-i, i, -v1, -v0], ax: 'u', f: ['north1', 'north2', 'n1', 'n2', 'n3', 'c1215'] },
  { r: [-i, -h1, -3.75, -2.92], ax: 'u' }, { r: [-i, -h1, 3.51, 4.35], ax: 'u', f: ['c54'] },
  { r: [h1, i, -4.64, -3.75], ax: 'u' }, { r: [h1, i, 3.45, 4.29], ax: 'u', f: ['c1617'] },
  { r: [-11.4, -10.68, -20.18, -v1], ax: 'v', f: ['c97'] }, { r: [10.74, 11.46, -20.18, -v1], ax: 'v', f: ['c1213'] },
  { r: [-1.58, -0.84, -20.18, -v1], ax: 'v' }, { r: [0.84, 1.56, -20.18, -v1], ax: 'v', f: ['c1210'] },
  { r: [-0.84, 0.84, -15.06, -14.17], ax: 'u', o: [[0, 0.8]] }, { r: [-i, -11.4, -17.2, -16.43], ax: 'u', o: [[-12.2, 0.8]] }, { r: [11.46, i, -17.2, -16.43], ax: 'u', o: [[12.2, 0.8]] },
];
// the columns: [u, v] of the hall (4 x 3), the portico (4 x 2), the two northern rooms (2 x 2 each)
export const COLS = (() => { const U = [-4.62, -1.55, 1.55, 4.62], P = [];
  for (const v of [-3.75, 0, 3.75]) for (const u of U) P.push([u, v, 'hall']);
  for (const v of [12.86, 16.6]) for (const u of U) P.push([u, v, 'portico']);
  for (const v of [-16.49, -12.8]) for (const u of [-7.65, -4.55, 4.61, 7.71]) P.push([u, v, 'north']);
  return P; })();

export const meta = {
  id: 'persepolis-site/tachara-plan', name: { fa: 'پلان تچر', en: 'The Tachara, its plan' }, kind: 'terrain', place: 'persepolis-site', made: 'code',
  size: { w: 31, d: 42, h: 0.1 }, sources: ['src/scenes/persepolis-site/PLAN.md#part-4-the-tachara'],
};
// the plan drawn flat, for the part viewer: the walls' outlines and the frames
export async function build() {
  const { BoxGeometry, Mesh, MeshStandardMaterial } = await import('three'), g = new Group(), m = new MeshStandardMaterial({ color: 0x9a8f7c });
  for (const { r: [a, b, c, d] } of WALLS) g.add(new Mesh(new BoxGeometry(b - a, 0.1, d - c).translate((a + b) / 2, 0.05, (c + d) / 2), m));
  return g;
}
