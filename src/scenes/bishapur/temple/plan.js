// The Temple of Anahita's plan and measurements, shared by its parts (court walls, corridor, outer walls, tops, floor, stair, carved
// stone, plants), for both states: «امروز» (the ruin as it stands) and «کامل» (as built under Shapur I, ~270 AD). One geometry: the
// complete state is the plan whole; today is the same plan with the tops the heritage base has drawn.
// Rebuilt 24 Dec 2026 after the base's own measured drawings of 2017 (plans, sections A to D, elevations 1 to 4: u-map-54 to 59; numbers in
// NOTES.md, "What the official drawings say", Temple). Their zero lies 6.50 m over the court's floor; here the floor is 0.
// Frame: the court floor's centre is the origin; x towards the NE wall, z towards the SE wall (the stair's side); metres.
import { Vector3 } from 'three';
import { TPIT } from '../site.js';

export const IN = 6.86, WT = 2.41, OUT = IN + WT, TER = TPIT.walk;
// the doors: opening, sill on the ledge; jw the frame's half width, fw the slab's over it; band, top: the slab's foot and head over the sill
export const DOOR = { w: 1.58, h: 3.23, y: 0.341, fw: 1.6, jw: 1.23, band: 3.62, top: 4.09 };
export const BENCH = { d: 1.39, h: 0.341 }, FIELD = IN - BENCH.d;
// the sun (and by night the moon) in the temple's frame: SUN_DIR of the scene turned back by the grid angle
export const LS = new Vector3(0.65, 0.301, 0.697).normalize();

export function mulberry(a) { return () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
export const vn = (x, k) => { const i = Math.floor(x), f = x - i, h = (n) => { const s = Math.sin(n * 127.1 + k * 311.7) * 43758.5453; return s - Math.floor(s); }; const u = f * f * (3 - 2 * f); return h(i) * (1 - u) + h(i + 1) * u; };

// ---- the courses, read off section C-C (court side) and elevations 3 and 4 (outside): the outer face has thinner courses than the inner one. The last two of
// the court's are the bulls' own (0.65 and 0.55): the wall once ran on between them
const lines = (l) => l.slice(0, -1).map((y, i) => [y, l[i + 1] - y]);
export const COURSES = lines([0, 0.341, 0.94, 1.61, 2.33, 3.03, 3.73, 4.43, 5.115, 5.8, 6.51, 7.2, 7.85, 8.56, 9.25, 9.94, 10.62, 11.2, 11.82, 12.46, 13.11, 13.66]);
export const OUTER = lines([5.63, 6.08, 6.53, 6.98, 7.44, 7.88, 8.33, 8.78, 9.24, 9.69, 10.14, 10.59, 11.05, 11.5, 11.95, 12.4, 12.83, 13.25, 13.66]);
export const GTOP = 12.46, WHOLE = 13.66;   // the gable's top today, on which the bulls stand; the wall's whole height ("14 m", 1936)
export const SH = 9.94;
// the bulls: four on the NW wall (seen in 1809; three drawn to scale in 1841, u-map-72, about 2 m apart), of which the two in the middle still stand as
// stumps; as many opposite them, of which two were found in the rubble of the SE wall (1936)
export const BULLS = [-3.13, -1.09, 0.95, 2.99];

// the corridors, outside the walls and under the ground (NW, NE, SW), and the narrow one inside the SE wall's foot: a, b its two faces across, lo, hi its ends
export const SPRING = 4.1, CORRS = {
  nw: { along: 'x', a: -11.07, b: -OUT, lo: -OUT, hi: OUT, floor: 0.14, spring: SPRING },
  ne: { along: 'z', a: OUT, b: 11.03, lo: -13.2, hi: 6.92, floor: 0.02, spring: SPRING },
  sw: { along: 'z', a: -11.03, b: -OUT, lo: -12.95, hi: 6.94, floor: 0.0, spring: SPRING },
  se: { along: 'x', a: 7.93, b: 8.77, lo: -10.85, hi: 10.9, floor: 0.341, spring: 2.62 },
};
export const CROWN = 5.0;
// the stair, on the middle of the SE side: 25 risers from the level passage under the wall up to the palace's ground; a barrel vault climbs with it as far as `mouth`
export const STAIR = { x: 0, w: 1.6, n: 25, run: 0.394, z0: 9.47, y0: 0.35, top: 7.03, mouth: 11.77, slope: 0.69, wall: 0.9, end: 19.35 };
STAIR.rise = (STAIR.top - STAIR.y0) / STAIR.n; STAIR.z1 = STAIR.z0 + (STAIR.n - 1) * STAIR.run;
export const stairY = (z) => (z < STAIR.z0 ? STAIR.y0 : STAIR.y0 + Math.min(STAIR.n, Math.floor((z - STAIR.z0) / STAIR.run) + 1) * STAIR.rise);
export const stairCrown = (z) => 5.23 + Math.max(0, z - 9.2) * STAIR.slope;
// the walls beside it: 0.62 over the zero, then climbing in small steps to 2.4 (section A-A, elevation 4)
export const stairWall = (z, whole) => (whole ? 9.0 : 7.14 + Math.min(1, Math.max(0, (z - 13.4) / 3)) * 1.78);

// a top line: [from, to, height] steps, the highest that covers u
const steps = (l) => (u) => { let y = 0; for (const [a, b, h] of l) if (u >= a && u <= b && h > y) y = h; return y; };
const E = 99, TODAY = {
  // the court's faces: ne, swIn along z; se, nw along x
  ne: steps([[-E, E, 7.85]]), swIn: steps([[-E, E, 9.94]]),
  se: steps([[-E, E, 7.2], [-E, -3.75, 7.85], [-E, -4.16, 8.56], [-E, -4.74, 9.25]]),
  nw: steps([[-E, E, 9.94], [-3.28, 6.2, 10.62], [-3.06, 3.54, 11.2], [-2.53, 2.49, 11.82], [-1.95, 1.93, 12.46]]),
  // the outer faces, partly new masonry of the repairs
  neOut: steps([[-E, E, 7.88]]),
  sw: steps([[-E, E, 8.33], [-E, 8.7, 8.78], [-E, 8.16, 9.24], [-E, 7.6, 9.69], [1.73, 2.6, 10.14], [3.6, 6.3, 10.14]]),
  seOut: steps([[-E, E, 7.44], [-E, -4.07, 7.88], [-E, -4.47, 8.33], [-E, -5.2, 9.24], [-E, -6.87, 9.69], [6.8, E, 7.88]]),
  nwOut: steps([[-E, E, 7.88], [-E, 6.0, 8.33], [-E, 5.52, 8.78], [-4.2, 5.08, 9.24], [-E, -6.95, 9.24], [-3.85, 4.58, 9.69], [-E, -8.33, 9.69], [-3.33, 4.12, 10.14], [-2.91, 3.67, 10.59],
    [-2.42, 3.17, 11.05], [-1.95, 2.7, 11.5], [-1.48, 2.25, 11.95], [-1.02, 1.8, 12.4]]),
};
// the rubble core laid bare on the gable's W half, seen from outside (elevation 3): along x, its height
const RUB = [[-7, 9.02], [-5.2, 9.13], [-4.77, 9.31], [-4, 9.69], [-3.35, 10.12], [-3, 10.7], [-3.05, 11.5], [-2.83, 11.97], [-2.5, 12.1], [-1.76, 12.38], [-0.79, 12.57], [0.14, 12.44]];
export const RUBBLE = [-7, 0.14];
const rubbleTop = (u) => { if (u < RUB[0][0] || u > RUB[RUB.length - 1][0]) return 0; for (let i = 1; i < RUB.length; i++) if (u <= RUB[i][0]) { const [a, p] = RUB[i - 1], [b, q] = RUB[i]; return p + (q - p) * Math.max(0, (u - a) / (b - a || 1)); } return 0; };

// the plan in one state: each wall's top along its own length, inside and out, and the core's
export function plan(era) {
  const complete = era === 'complete', all = () => WHOLE;
  const WALLS = complete ? { ne: all, swIn: all, se: all, nw: all, neOut: all, sw: all, seOut: all, nwOut: all } : TODAY;
  const inner = [WALLS.ne, WALLS.swIn, WALLS.se, WALLS.nw], outer = [WALLS.neOut, WALLS.sw, WALLS.seOut, WALLS.nwOut];
  // side 0-3 (ne sw se nw), u along it, across: how far from the court's centre
  const topAt = (side, u, across) => (across < IN + WT * 0.6 ? inner[side](u) : Math.min(inner[side](u), Math.max(outer[side](u), side === 3 && !complete ? rubbleTop(u) : 0)));
  const wallTopAt = (x, z) => (x >= IN - 0.01 ? WALLS.ne(z) : x <= -IN + 0.01 ? WALLS.swIn(z) : z >= IN - 0.01 ? WALLS.se(x) : WALLS.nw(x));
  return { era: complete ? 'complete' : 'today', complete, WALLS, topAt, wallTopAt, rubbleTop: complete ? null : rubbleTop };
}

// the court walls' shade on the court's floor and faces (the temple is beyond the sun's shadow map, so it is baked)
export function sunShadeOf(P) {
  return (p) => {
    if (Math.abs(p.x) > IN + 0.05 || Math.abs(p.z) > IN + 0.05) return 1;
    const tx = (IN - p.x) / LS.x, tz = (IN - p.z) / LS.z, t = Math.max(0, Math.min(tx, tz)), x = p.x + LS.x * t, z = p.z + LS.z * t, y = p.y + LS.y * t;
    if (t < 0.02) return 0.82;   // (the NE and SE faces look away from the sun: b042, b088)
    return y < P.wallTopAt(x, z) - 0.05 ? 0.6 : 1;
  };
}

// light in the corridors: from the doors, falling off along the passage (b081: dark between the openings; seen through a court door the far wall
// reads near black, f272, b088, f104)
const OPEN = [[OUT + 0.4, 0], [-OUT - 0.4, 0], [0, -OUT - 0.4], [0, 8.3]];
export function corrLight(p) {
  let d = 1e9; for (const [x, z] of OPEN) d = Math.min(d, Math.hypot(p.x - x, p.z - z));
  return 0.02 + 0.11 * Math.exp(-d / 1.1) * (1 - Math.max(0, Math.min(3, p.y - 1.5)) * 0.2);
}
