// The Apadana's plan (part 3): every measurement the Apadana modules share, from PLAN.md "Part 3: the Apadana".
//
// APADANA FRAME: u along the terrace's east, v along the terrace's south (the terrace axes), origin at the centre of
// the hall; y is the site's y (the top landing of the Great Stairway = 0). at(u, v) gives the terrace frame (tx, tz);
// the modules build in the terrace frame inside terraceGroup()s, which put them in the site frame.
import { MathUtils } from 'three';
import { topH } from './frame.js';

export const APA = {
  cx: 47.4, cz: 123.0,                 // the hall's centre in the terrace frame (B: satellite, column shadows)
  hall: 60.5, wall: 5.32,              // inside size, wall thickness (A)
  step: 8.65,                          // column interval (A)
  rowsP: [44.1, 52.75],                // the porticoes' two rows from the centre (inner, outer; B)
  edge: 55.5,                          // the platform's edge from the centre (B)
  tower: 35.57,                        // the hall's outer wall face = the towers' inner faces
  rise: 2.6,                           // platform over the courtyards north and east (A)
  yCourt: 0,                           // the courtyards' level (A: 2.6 m under the floor, the gate's level)
  // the stairways (A: 4 flights of 31 steps, front 81.7 m in three parts; C: tread, width)
  front: 81.7, centre: 27.16, steps: 31, tread: 0.40, flightW: 6.3, par: 0.7, band: 7.0,
  forecourtW: -23.6,                   // the terrace's west edge beside the Apadana (frame.js OUTLINE)
};
APA.half = APA.hall / 2;
APA.outer = APA.half + APA.wall;          // 35.57
APA.riser = APA.rise / APA.steps;          // 0.0839
APA.run = (APA.steps - 1) * APA.tread;     // 12.0

// the hall's six column lines (u or v)
export const LINES = [-2.5, -1.5, -0.5, 0.5, 1.5, 2.5].map((k) => k * APA.step);

export const at = (u, v) => [APA.cx + u, APA.cz + v];
// the floor's height at (u, v): the platform's level (frame.js topH inside its footprint, without the steps down to
// the courtyards at its edges) and a few cm of gravel over it
export const floorY = (u) => 2.6 + MathUtils.smoothstep(APA.cx + u, 60, 280) * 1.2 + 0.05;
// the hall's floor as built (the paving's top; the roof's shade in apadana-stone.js is measured from it)
export const APA_FLOOR = 2.6;
export const courtY = (u, v) => topH(APA.cx + u, APA.cz + v) - 0.03;

// ------------------------------------------------------------------ the hall's openings as built (the complete state)
// the doorways: [side, centre along the wall, clear width, top over the floor] (widths A, heights A low)
export const DOOR_SPEC = [['n', -8.65, 4.6, 10.6], ['n', 8.65, 4.6, 10.6], ['e', 0, 5.3, 10.6], ['w', 0, 5.3, 10.6], ['s', -8.65, 2.6, 6.0], ['s', 8.65, 2.6, 6.0]];
// the windows, five in the north wall, six in the east and six in the west, and five niches in the south one: the
// report holds this count justifiable by the site's other halls and found what may be a fallen window frame by the
// east wall (T/A, medium); between the column lines; their size A, low, by the Throne Hall's stone windows
const bays = [-25.95, -17.3, -8.65, 0, 8.65, 17.3, 25.95], WW = 2.1, WT = 5.0, WS = 1.1;
export const WIN_SPEC = [...bays.filter((c) => Math.abs(c) !== 8.65).flatMap((c) => [['n', c, WW, WT, WS], ['s', c, WW, WT, WS]]),
  ...bays.filter((c) => c).flatMap((c) => [['e', c, WW, WT, WS], ['w', c, WW, WT, WS]])];

// ------------------------------------------------------------------ the columns: every base, and what stands today
// kind: 'hall' (square two-stepped plinth and torus, composite capital), 'north' (bell base, composite capital),
// 'east' (rich bell base, plain shaft, lion-griffin impost), 'west' (bell base, plain shaft, double-bull impost).
// The heights (A, the report's table): base, shaft, and the capital's elements.
export const ORDER = {
  hall: { base: 1.555, shaft: 9.865, droop: 1.165, risen: 1.445, vol: 3.13, imp: 2.10 },
  north: { base: 1.49, shaft: 9.665, droop: 1.225, risen: 1.505, vol: 3.12, imp: 2.10 },
  east: { base: 1.515, shaft: 15.655, imp: 2.10 },
  west: { base: 1.49, shaft: 15.63, imp: 2.10 },
};

// state today: h = the height it stands to above the base's foot (m); everything of the order up to h survives, worn,
// and breaks off raggedly at h. Places: one satellite shadow each (B). Heights (B): measured on five photographs
// solved for their standpoints (pass 2 of PROGRESS-apadana.log: cm-08, cm-13 from the north courtyard, cm-15 from
// the hill north-east, cm-27 from the high ground south-east, cm-07 from the platform's south-west), the mean, spread
// +-0.6 m: the hall's and the north portico's columns keep their composite capitals to about the volute block's top
// (17.0-17.2 m), N:o:3 with a stub of its impost, H:4:4 lost the block's head; the west portico's shafts stand to
// their tops (17.1 m) and three carry a stump of the bulls. The east portico's five (C): no solved photograph shows
// them (they fall outside all five frames); their state from photographs from the east and the satellite shadows.
export const STANDING = {
  'N:o:3': { h: 17.9 },                     // the north portico's only column: the whole composite capital and a stub of the bulls
  'H:1:1': { h: 17.3 }, 'H:3:2': { h: 17.6 },
  'H:4:4': { h: 15.9 },                     // its volute block's head lost
  'W:o:1': { h: 18.1 }, 'W:o:5': { h: 17.8 }, 'W:i:3': { h: 17.7 },   // shaft + a stump of the bulls (1.0, 0.7, 0.6 m)
  'W:o:6': { h: 16.4 },                     // the shaft broken 0.7 m under its top
  'W:i:6': { h: 9.2 },                      // a half shaft
  'E:o:1': { h: 16.5 }, 'E:o:3': { h: 17.9 }, 'E:o:4': { h: 17.1 }, 'E:i:2': { h: 17.8 }, 'E:i:3': { h: 16.8 },
};

// every column place: { id, kind, u, v }
export function columnPlaces() {
  const out = [];
  LINES.forEach((v, r) => LINES.forEach((u, c) => out.push({ id: `H:${r + 1}:${c + 1}`, kind: 'hall', u, v })));
  const [ri, ro] = APA.rowsP;
  LINES.forEach((x, k) => {
    out.push({ id: `N:i:${k + 1}`, kind: 'north', u: x, v: -ri }, { id: `N:o:${k + 1}`, kind: 'north', u: x, v: -ro });
    out.push({ id: `E:i:${k + 1}`, kind: 'east', u: ri, v: x }, { id: `E:o:${k + 1}`, kind: 'east', u: ro, v: x });
    out.push({ id: `W:i:${k + 1}`, kind: 'west', u: -ri, v: x }, { id: `W:o:${k + 1}`, kind: 'west', u: -ro, v: x });
  });
  return out;
}

// a small seeded random
export function rnd(seed) { let s = Math.floor(seed * 9301 + 49297) % 233280; if (s <= 0) s += 233279; return () => (s = (s * 16807) % 2147483647) / 2147483647; }
export const clamp = MathUtils.clamp;
