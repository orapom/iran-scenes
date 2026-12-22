// The Hall of a Hundred Columns, its court, the Army Road's rooms and the Unfinished Gate: the measured plan, in the HALL FRAME: u east,
// v south (terrace axes), origin at the hall's centre, y the site's y. Every number with its source and grade: PLAN.md,
// "Part 5: the Hall of a Hundred Columns". Read from the excavation report's drawings: the plan of the remains and the
// reconstructed plan (1:600), the four kinds of doorway and the windows and niches (1:100), the gate's unfinished base (1:50).
import { Group } from 'three';
import { terraceGroup } from './frame.js';

export const G = 6.227;                  // the column interval, hall and portico; every opening stands on a line or midway
export const HC = {
  cx: 185.5, cz: 155.9,                  // the hall's centre in the terrace frame (satellite against the gate and the Apadana, ±1 m)
  y: 0.03, court: 0.06, street: -2.4,    // the floor, the court, the street under the southern edge (the report's levels - 11.71)
  h: 34.25,                              // the hall inside, half (68.50 m, report)
  nw: 37.7, w: 37.35,                    // the outer face of the hall's north wall; of its other walls
  cor: 40.2, out: 44.1, south: 43.45,    // the corridors' outer side; the building's outer faces east and west; south
  wing: 52.4, pu: 28.0,                  // the wings' north face; the portico inside, half
  roof: 13.9, low: 11.4,                 // the hall's and the portico's roof, the corridors' (complete state)
  gateU: 1.2,                            // the gate's axis
};
export const yF = HC.y;
export function hallGroup(name) { const site = terraceGroup(name), g = new Group(); g.position.set(HC.cx, 0, HC.cz); site.add(g); return { site, g }; }
// the hall frame's (u, v) -> the terrace frame
export const toT = (u, v) => [u + HC.cx, v + HC.cz];

// the stone frames' kinds (metres): w clear width, f the stepped fasciae, b the outer band, h the opening's height over the
// sill, up the plain stone over the fasciae to `top`, the cornice (roll, cavetto, slab), its overhang, its flutes, the foot
// blocks (projection, height), D the depth through the wall, C the courses' joints
export const KIND = {
  N: { w: 4.0, f: [0.215, 0.215], b: 1.05, h: 9.18, top: 10.6, roll: 0.12, cav: 1.12, slab: 0.28, o: 0.38, fl: 44, foot: [0.12, 1.06], D: 3.25, C: [1.06, 2.2, 3.4, 4.38, 5.42, 6.5, 8.3] },
  S: { w: 3.12, f: [0.19, 0.19], b: 0.78, h: 8.35, top: 9.48, roll: 0.18, cav: 0.93, slab: 0.28, o: 0.38, fl: 36, foot: [0.17, 1.01], D: 2.92, C: [1.01, 2.12, 3.2, 4.42, 6.02, 7.0, 7.62] },
  E: { w: 2.1, f: [0.18, 0.18], b: 0.66, h: 6.29, top: 7.33, roll: 0.12, cav: 0.91, slab: 0.22, o: 0.39, fl: 30, foot: [0.15, 0.7], D: 3.2, C: [0.8, 1.94, 2.98, 4.14, 5.55] },
  G: { w: 2.02, f: [0.18, 0.18], b: 0.66, h: 6.29, top: 7.33, roll: 0.12, cav: 0.91, slab: 0.22, o: 0.36, fl: 30, foot: [0.15, 0.7], D: 3.25, C: [0.76, 1.92, 3.1, 4.18, 5.2] },
  W: { w: 1.39, f: [0.17], b: 0.455, h: 2.3, sill: 1.31, base: 0.3, top: 4.23, roll: 0.09, cav: 0.52, slab: 0.18, o: 0.24, fl: 26, D: 3.3, nD: 1.15, rec: 0.75, C: [1.31] },
};
export const halfW = (k) => { const K = KIND[k]; return K.w / 2 + K.f.reduce((a, b) => a + b, 0) + K.b; };
export const openTop = (k) => (KIND[k].sill ?? 0) + KIND[k].h;
export const fullTop = (k) => { const K = KIND[k]; return K.top + K.roll + K.cav + K.slab; };

// the frames in place. ax: the wall runs along 'u' or 'v'; c along it, t the frame's middle across it; d local +1 is south for ax 'u', east
// for ax 'v'. rel, face: the relief on the jambs and which way along d it looks. nd: a niche's open side (0: a window or door).
// now (today, from the plan of the remains, the plates and photographs): hm, hp the height left standing of the jamb at -s and at
// +s (metres; 99 whole), lin the lintel in place, cor 'whole' | 'gap' | 'bits' | '' what is left of the cornice.
export const FRAMES = (() => {
  const F = [], D2 = 2 * G, Nt = -(HC.h + HC.nw) / 2, St = (HC.h + HC.w) / 2, Wt = -(HC.h + HC.w) / 2, Et = -Wt;
  const full = { hm: 99, hp: 99, lin: 1 };
  F.push({ id: 'nw', k: 'N', ax: 'u', c: -D2, t: Nt, rel: 'aud', face: -1, now: { hm: 9.4, hp: 10.4, lin: 0, cor: '' } }, { id: 'ne', k: 'N', ax: 'u', c: D2, t: Nt, rel: 'aud', face: -1, now: { hm: 9.9, hp: 8.3, lin: 0, cor: '' } });
  F.push({ id: 'sw', k: 'S', ax: 'u', c: -D2, t: St, rel: 'dais', face: -1, now: { ...full, cor: 'bits' } }, { id: 'se', k: 'S', ax: 'u', c: D2, t: St, rel: 'dais', face: -1, now: { ...full, cor: '' } });
  F.push({ id: 'wn', k: 'E', ax: 'v', c: -D2, t: Wt, rel: 'griffin', face: 1, now: { ...full, cor: 'gap' } }, { id: 'ws', k: 'E', ax: 'v', c: D2, t: Wt, rel: 'lion', face: 1, now: { ...full, cor: 'bits' } });
  F.push({ id: 'en', k: 'E', ax: 'v', c: -D2, t: Et, rel: 'monster', face: -1, now: { ...full, cor: 'whole' } }, { id: 'es', k: 'E', ax: 'v', c: D2, t: Et, rel: 'bull', face: -1, now: { hm: 6.1, hp: 5.5, lin: 0, cor: '' } });
  const gt = (HC.pu + 31.2) / 2;
  F.push({ id: 'gw', k: 'G', ax: 'v', c: -40.85, t: -gt, rel: 'guards', face: 1, now: { ...full, cor: 'gap' } }, { id: 'ge', k: 'G', ax: 'v', c: -40.85, t: gt, rel: 'guards', face: -1, now: { hm: 6.6, hp: 3.0, lin: 0, cor: '' } });
  // the north wall's seven windows and two end niches; nine niches in each other wall
  const st = (i, j) => { const q = Math.abs(Math.sin(i * 12.9 + j * 78.2) * 43758.5) % 1; return q < 0.22 ? { ...full, cor: 'bits' } : q < 0.62 ? { ...full, cor: '' } : q < 0.82 ? { ...full, cor: 'gap' } : { hm: 3.3, hp: 3.6 - q, lin: 0, cor: '' }; };
  for (const k of [-4, -3, -1, 0, 1, 3, 4]) F.push({ id: 'win' + k, k: 'W', ax: 'u', c: k * G, t: Nt, nd: 0, now: k === 4 ? { hm: 99, hp: 1.2, lin: 0, cor: '' } : k === -4 ? { hm: 99, hp: 99, lin: 1, cor: 'gap' } : st(k + 9, 1) });
  for (const k of [-5, 5]) F.push({ id: 'nn' + k, k: 'W', ax: 'u', c: k * G, t: -(HC.h + KIND.W.nD / 2), nd: 1, now: st(k, 2) });
  for (const k of [-5, -4, -3, -1, 0, 1, 3, 4, 5]) {
    F.push({ id: 'ns' + k, k: 'W', ax: 'u', c: k * G, t: HC.h + KIND.W.nD / 2, nd: -1, now: st(k, 3) });
    F.push({ id: 'nw' + k, k: 'W', ax: 'v', c: k * G, t: -(HC.h + KIND.W.nD / 2), nd: 1, now: st(k, 4) });
    F.push({ id: 'ne' + k, k: 'W', ax: 'v', c: k * G, t: HC.h + KIND.W.nD / 2, nd: -1, now: st(k, 5) });
  }
  return F;
})();
export const depth = (f) => (f.nd ? KIND.W.nD : KIND[f.k].D);
// a frame's local (s along the wall, y, d through it) -> the hall frame; a pure turn, so windings hold
export const place = (f) => (f.ax === 'u' ? (s, y, d) => [f.c + s, y, f.t + d] : (s, y, d) => [f.t + d, y, f.c - s]);

// the hundred columns (row from the north, column from the west) and the portico's sixteen
export const COLS = (() => { const P = []; for (let j = 0; j < 10; j++) for (let i = 0; i < 10; i++) P.push([(i - 4.5) * G, (j - 4.5) * G, 'hall', i, j]);
  for (let j = 0; j < 2; j++) for (let i = 0; i < 8; i++) P.push([(i - 3.5) * G, -HC.nw - (2 - j) * G + (j ? 0 : 0), 'portico', i, j]); return P; })();

// the mud-brick walls in plan: r [u0, u1, v0, v1], ax along 'u' | 'v', f the frames in them, o plain openings [centre, width],
// n which side carries the stepped niches (+1 / -1 across), g the group: 'hall' (13.9 m high as built), 'wing', 'low' (the corridors), 'court' (the forecourt's ranges)
const { h, nw, w, cor, out, south, wing, pu } = HC, N9 = [-5, -4, -3, -1, 0, 1, 3, 4, 5];
export const WALLS = [
  { r: [-w, w, -nw, -h], ax: 'u', g: 'hall', f: ['nw', 'ne', 'nn-5', 'nn5', ...[-4, -3, -1, 0, 1, 3, 4].map((k) => 'win' + k)] },
  { r: [-w, w, h, w], ax: 'u', g: 'hall', f: ['sw', 'se', ...N9.map((k) => 'ns' + k)] },
  { r: [-w, -h, -h, h], ax: 'v', g: 'hall', f: ['wn', 'ws', ...N9.map((k) => 'nw' + k)] },
  { r: [h, w, -h, h], ax: 'v', g: 'hall', f: ['en', 'es', ...N9.map((k) => 'ne' + k)] },
  // the outer walls and the corridors' partitions
  { r: [-out, -cor, -wing, 40.05], ax: 'v', g: 'low', n: -1 }, { r: [cor, out, -wing, south], ax: 'v', g: 'low', n: 1, o: [[-40.9, 1.55]] },
  { r: [-36.2, cor, 40.05, south], ax: 'u', g: 'low' }, { r: [-out, -38.2, 40.05, south], ax: 'u', g: 'low' },   // (the stair down to the street between them)
  { r: [cor - 2.75, cor, -1.9, 1.2], ax: 'u', g: 'low' }, { r: [-cor, -w, -1.4, 1.6], ax: 'u', g: 'low', o: [[-38.77, 1.9]] },
  ...[24.0, 1.1, -22.0].map((u) => ({ r: [u - 1.55, u + 1.55, w, 40.05], ax: 'v', g: 'low', o: [[38.7, 1.9]] })),
  { r: [-cor, -w, -nw, -34.35], ax: 'u', g: 'low' }, { r: [w, cor, -nw, -34.35], ax: 'u', g: 'low' },
  // the wings: two rooms each side of the portico
  { r: [-31.2, -pu, -50.6, -nw], ax: 'v', g: 'wing', f: ['gw'] }, { r: [pu, 31.2, -50.6, -nw], ax: 'v', g: 'wing', f: ['ge'] },
  { r: [-w - 0.1, -34.25, -49.0, -nw], ax: 'v', g: 'wing', o: [[-40.9, 1.55]] }, { r: [34.25, w + 0.1, -49.0, -nw], ax: 'v', g: 'wing', o: [[-40.9, 1.55]] },
  { r: [-cor, -pu - 0.4, -wing, -49.0], ax: 'u', g: 'wing' }, { r: [pu + 0.4, cor, -wing, -49.0], ax: 'u', g: 'wing' },
  // the forecourt's west side: the double wall with its narrow rooms, up to the Army Road; the visitors' way through it
  { r: [-37.8, -34.5, -141.4, -wing], ax: 'v', g: 'court', n: 1, o: [[-82.2, 2.4], [-60.2, 1.0], [-131.7, 1.1]] }, { r: [-out, -40.9, -141.4, -wing], ax: 'v', g: 'court', n: -1, o: [[-82.2, 2.4], [-113.0, 1.1]] },
  ...[-86.6, -77.6, -107.5, -66.2, -124.8].map((v) => ({ r: [-40.9, -37.8, v - 0.8, v + 0.8], ax: 'u', g: 'court', o: Math.abs(v + 82) > 6 ? [[-39.35, 1.0]] : [] })),
  // its east side: a wall with rooms behind, and the recessed portico in front of the eastern hall
  { r: [34.4, 37.0, -149.9, -100.4], ax: 'v', g: 'court', n: -1, o: [[-138.2, 1.4]] }, { r: [41.6, 44.2, -149.9, -100.4], ax: 'v', g: 'court' },
  { r: [37.0, 41.6, -149.9, -147.5], ax: 'u', g: 'court' }, { r: [37.0, 41.6, -126.6, -124.6], ax: 'u', g: 'court', o: [[39.3, 1.1]] }, { r: [37.0, 41.6, -102.6, -100.4], ax: 'u', g: 'court' },
  { r: [43.4, 45.5, -100.4, -66.0], ax: 'v', g: 'court', o: [[-91.6, 1.7], [-76.2, 1.7]] }, { r: [34.4, 45.5, -66.0, -63.6], ax: 'u', g: 'court' }, { r: [34.4, 37.0, -63.6, -57.8], ax: 'v', g: 'court', n: -1 },
];
// the court's eastern portico: two rows of eight wooden columns
export const PORT2 = (() => { const P = []; for (let j = 0; j < 8; j++) for (const u of [35.4, 39.4]) P.push([u, -83.2 + (j - 3.5) * 3.86]); return P; })();

// ---------------------------------------------------------------- the Unfinished Gate (its own axis u = HC.gateU)
export const UG = {
  p: 2.5, jw: 2.2, v0: -110.2, v1: -116.9,      // the south passage's half width, the jambs' width, their front (south) and back
  cols: [[-4.53, -134.8], [4.53, -134.8], [-4.53, -125.7], [4.53, -125.7]], partly: 1,   // the four bases; the north-eastern one with its shaft begun
  walls: [   // the footings found: the eastern room and the north side (today); the rest only planned
    { r: [13.2, 17.85, -143.9, -111.9], ax: 'v' }, { r: [22.5, 27.4, -149.7, -111.9], ax: 'v', n: 1 }, { r: [17.85, 22.5, -117.7, -111.9], ax: 'u' }, { r: [5.0, 22.5, -149.7, -143.9], ax: 'u', n: -1 },
  ],
  plan: [{ r: [-27.4, -22.5, -149.7, -111.9], ax: 'v', n: -1 }, { r: [-22.5, -5.0, -149.7, -143.9], ax: 'u', n: -1 }, { r: [-22.5, -4.9, -117.4, -111.9], ax: 'u' }, { r: [4.9, 13.2, -117.4, -111.9], ax: 'u' }],
};
// ---------------------------------------------------------------- the Army Road (terrace frame): x along it, z across; the gate's own part (gate.js) holds
// its two walls' faces to tx 115; here the walls behind them, the road on to the east, the rooms on both sides
export const RD = {
  x0: 53.2, xj: 115.2, xe: 150.6, in: 4.7,
  walls: [
    { r: [53.4, 115.2, -6.85, -6.15], ax: 'u' }, { r: [115.2, 150.6, -6.85, -4.7], ax: 'u', n: 1 },
    { r: [70.4, 150.6, -16.1, -13.9], ax: 'u', o: [[79.2, 1.3], [96.0, 1.3], [108.2, 1.3], [121.0, 1.3], [134.6, 1.3]] },
    ...[71.3, 89.9, 102.1, 114.4, 127.4, 140.9, 149.7].map((x) => ({ r: [x - 0.85, x + 0.85, -13.9, -6.85], ax: 'v' })),
    { r: [59.7, 115.2, 6.15, 7.0], ax: 'u' }, { r: [117.7, 151.1, 4.7, 7.0], ax: 'u', n: -1 },
    { r: [59.7, 115.2, 11.3, 14.6], ax: 'u', n: 1, o: [[72.0, 1.1], [90.6, 1.1]] }, { r: [117.7, 141.4, 11.3, 14.6], ax: 'u', n: 1, o: [[129.5, 1.1]] },
    ...[60.7, 82.9, 98.4, 114.3, 118.6, 132.0].map((x) => ({ r: [x - 0.9, x + 0.9, 7.0, 11.3], ax: 'v', o: x === 82.9 || x === 98.4 || x === 132.0 ? [[9.15, 1.0]] : [] })),
    { r: [65.4, 67.4, -47.5, -16.1], ax: 'v', n: -1 }, { r: [70.4, 72.4, -47.5, -16.1], ax: 'v' }, { r: [67.4, 70.4, -47.5, -45.7], ax: 'u' }, { r: [67.4, 70.4, -31.0, -29.4], ax: 'u' },
  ],
};
export const meta = {
  id: 'persepolis-site/hundred-plan', name: { fa: 'پلان تالار صدستون', en: 'The Hall of a Hundred Columns, its plan' }, kind: 'terrain', place: 'persepolis-site', made: 'code',
  size: { w: 90, d: 193, h: 0.1 }, sources: ['src/scenes/persepolis-site/PLAN.md#part-5-the-hall-of-a-hundred-columns'],
};
// the plan drawn flat, for the part viewer
export async function build() {
  const { BoxGeometry, Mesh, MeshStandardMaterial, CylinderGeometry } = await import('three'), g = new Group(), m = new MeshStandardMaterial({ color: 0x9a8f7c });
  for (const { r: [a, b, c, d] } of [...WALLS, ...UG.walls, ...UG.plan]) g.add(new Mesh(new BoxGeometry(b - a, 0.1, d - c).translate((a + b) / 2, 0.05, (c + d) / 2), m));
  for (const [u, v] of COLS) g.add(new Mesh(new CylinderGeometry(0.78, 0.78, 0.1, 16).translate(u, 0.05, v), m));
  return g;
}
