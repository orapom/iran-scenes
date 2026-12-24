// The one frame every part of the Persepolis site model is placed in.
//
//   SITE FRAME: metres, +x true east, +y up, -z true north. Origin: the top landing of the Great Stairway, on the
//   stairway's axis, at the top of its west face (the edge above the bottom landing); y = 0 is that landing's surface.
//
// The terrace's own axes are turned 21° anticlockwise (seen from above) from the cardinal points: its "north" points
// 21° west of true north (all its buildings deviate 19-21°; the satellite gives 21 ± 1°). Parts are laid out in the
// TERRACE FRAME (tx along the terrace's east, tz along its south, y up, same origin) and handed back as a Group
// turned by +21° about y, which puts them in the site frame. See PLAN.md for every measurement and its source.
import { Group, Vector3, MathUtils } from 'three';

export const TURN = MathUtils.degToRad(21);
const C = Math.cos(TURN), S = Math.sin(TURN);

// a Group whose children are given in terrace coordinates and which sits in the site frame
export function terraceGroup(name) { const g = new Group(); g.name = name; g.rotation.y = TURN; return g; }
// terrace (tx, y, tz) -> site (x, y, z)
export const toSite = (tx, y, tz, out = new Vector3()) => out.set(tx * C + tz * S, y, -tx * S + tz * C);
// site (x, y, z) -> terrace (tx, y, tz)
export const toTerrace = (x, y, z, out = new Vector3()) => out.set(x * C - z * S, y, x * S + z * C);

// ------------------------------------------------------------------ the stairway (report figures; PLAN.md)
export const ST = {
  rise: 11.71 / 111, tread: 0.38, width: 6.9, nLow: 63, nUp: 48,
  yBottom: -11.71, yMid: -11.71 + 63 * (11.71 / 111), yTop: 0,
  xOut: -7.6, xLow0: -6.9, xLow1: 0, xPar1: 0.7, xUp1: 7.6,                 // outer face, lower flight, inner parapet, upper flight, back wall
  zEnd: 36.75, zLand: 29.85, zBot: 6.3, zTop: 29.85 - 47 * 0.38,            // niche end, landing edge, bottom landing half, top landing half (11.99)
  parH: 1.0, parT: 0.7,
};
ST.yPlain = ST.yBottom - ST.rise;

// ------------------------------------------------------------------ the terrace outline (outer wall face, terrace frame)
// [tx, tz, kind]: kind 'w' an outer wall, 's' the stair niche (built by the stair part), 'e' the east edge against
// the mountain (no wall face). Part 1 covers the west front from the NW tip to the bastion west of the Apadana; the
// rest follows the report's plan of the whole terrace (PLAN.md, "Part 10").
export const OUTLINE = [
  [9.4, -106.5, 'w'], [-3.6, -86.5, 'w'], [2.4, -84.5, 'w'], [2.4, -67.5, 'w'], [-7.6, -66.5, 'w'],
  [-7.6, -36.75, 's'], [7.6, -36.75, 's'], [7.6, 36.75, 's'], [-7.6, 36.75, 'w'],
  [-9.0, 36.75, 'w'], [-9.0, 42, 'w'], [-10.6, 42, 'w'], [-10.6, 56.5, 'w'], [-23.6, 56.5, 'w'], [-23.6, 187.5, 'w'],
  [-19.6, 187.5, 'w'], [-19.6, 274.5, 'w'], [-15, 274.5, 'w'], [-15, 294.15, 'f'], [-15, 294.85, 'w'], [-15, 300, 'w'], [-10, 300, 'w'],
  // the south, in its steps (the report's plan of the terrace, 2.5 m further south as the Treasury stands here; the satellite within 1 m; 'f' from the low corner on: the southern fortification stood there, south-fort.js)
  [-10, 300.5, 'w'], [3, 301.5, 'f'], [6, 316.5, 'f'], [14, 315.5, 'f'], [17, 335.5, 'f'], [23.5, 334.5, 'f'], [24.5, 341.5, 'f'], [30.5, 340.5, 'f'], [31, 349, 'f'], [77.5, 353.5, 'f'], [77.5, 361.5, 'f'], [139, 362, 'f'],
  [139, 355.5, 'f'], [218.5, 354.5, 'f'], [254, 354, 'f'], [262, 345, 'f'], [275, 340, 'e'], [282, 150, 'e'], [296, -18, 'e'],
  // the north, from the mountain westward: the corner bastion, the great bastion, the set-backs ('f': the fortification stood on it as built, not a parapet)
  [292.5, -31.8, 'f'], [277, -36.6, 'f'], [271.8, -24.2, 'f'], [253.8, -28.6, 'f'], [256.3, -43.8, 'f'], [228.3, -48, 'f'], [226.3, -34.4, 'f'], [142.8, -47.2, 'f'], [144.6, -60.8, 'f'], [131.6, -63, 'f'], [133, -70.6, 'f'],
  [107, -74.6, 'f'], [108, -81.7, 'f'], [100.8, -83, 'f'], [102, -90.3, 'f'],
];

// the height of the terrace top (terrace frame): level at the stairway, unlevelled earth and rock in the NW, the
// 14-15 m above datum west of the Apadana (y ≈ +2.5), a little higher toward the mountain.
// Part 3 (PLAN.md, "Part 3"): the courtyards north and east of the Apadana stay at the gate's level (y 0); the
// Apadana's platform (its north face at tz 67.5, its east face at tx 102.9), the west forecourt beside it and the
// south are 2.6 m higher. The steps between happen 1.5-3.5 m inside the platform's walls, under its own top (apadana-platform.js).
export function topH(tx, tz) {
  const apa = Math.max(MathUtils.smoothstep(tz, 69.0, 71.0) * (1 - MathUtils.smoothstep(tx, 99.5, 101.5)), MathUtils.smoothstep(tz, 178.5, 188.5));
  const base = apa * 2.6 + MathUtils.smoothstep(tx, 60, 280) * 1.2; return tz < -8 && tx > 3 ? northH(tx, tz, base) : base;
}
// ---- the north. The quarter behind the gate was never levelled: a hill of rock and earth, its heights read off the report's contours (metres over the datum, 1 m apart; T, about ±0.7 m). East of tx 130 the
// ground climbs from the Army Road's level over a bank to the shelf the north fortification stands on (yN; its walls' foot lies between the contours 17 and 19: T, ±1 m)
export const yN = 5.2, wayZ = (x) => (x < 150 ? -17.2 - 0.12 * Math.max(0, x - 133) : -19.2 + 0.17 * (x - 150));   // the line of the bank's foot
const SPOT = [[9, -106, 14.2], [15, -94, 16], [-2, -86, 13.5], [6, -70, 12.8], [30, -96, 17], [30, -75, 16], [45, -90, 18], [60, -96, 18.8], [83, -78, 20.2], [70, -85, 19.7], [97, -86, 19], [60, -70, 18], [45, -60, 16.5], [25, -55, 14.3], [10, -45, 12.4], [30, -40, 13.4], [60, -55, 17], [75, -60, 18],
  [65, -38, 15.5], [85, -38, 16], [85, -22, 14.4], [112, -66, 19], [112, -60, 18], [125, -55, 19], [120, -40, 17], [110, -28, 15.4], [128, -62, 19.6], [50, -28, 12.4], [30, -28, 11.9], [108, -72, 18.6], [140, -56, 19], [16, -30, 11.8], [62, -22, 13], [130, -30, 17.2]];
let GR = null; const G0 = [0, -112], GN = [58, 44], GD = 2.5;
function hill(x, z) {
  if (!GR) { GR = new Float32Array(GN[0] * GN[1]); for (let j = 0; j < GN[1]; j++) for (let i = 0; i < GN[0]; i++) { const a = G0[0] + i * GD, b = G0[1] + j * GD; let s = 0, w = 0; for (const [u, v, h] of SPOT) { const q = 1 / (((a - u) ** 2 + (b - v) ** 2) ** 1.4 + 20); s += q * h; w += q; } GR[j * GN[0] + i] = s / w - 11.71; } }
  const u = MathUtils.clamp((x - G0[0]) / GD, 0, GN[0] - 1.001), v = MathUtils.clamp((z - G0[1]) / GD, 0, GN[1] - 1.001), i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j, k = j * GN[0] + i;
  return (GR[k] * (1 - a) + GR[k + 1] * a) * (1 - b) + (GR[k + GN[0]] * (1 - a) + GR[k + GN[0] + 1] * a) * b;
}
function northH(x, z, base) {
  const ss = MathUtils.smoothstep, d = wayZ(x) - z, e = ss(x, 122, 136), w = ss(x, 4, 26) * ss(d, 0.5, 24) * (1 - e) * (x < 56 ? ss(-z, 19, 34) : 1), f = e * ss(d, 0.8, 7), r = 4.6 * ss(x, 262, 290) * ss(-z, -10, 24);
  return base * (1 - Math.min(1, w + f)) + Math.max(0, hill(x, z)) * w + yN * f + r;
}
// where the terrace ends in the south at tx
export function southEdge(x) { let m = 300; for (let i = 0, j = OUTLINE.length - 1; i < OUTLINE.length; j = i++) { const [xa, za] = OUTLINE[j], [xb, zb] = OUTLINE[i]; if ((xa > x) !== (xb > x)) m = Math.max(m, za + (zb - za) * (x - xa) / (xb - xa)); } return m; }

// point in polygon (terrace frame)
export function inside(tx, tz, poly = OUTLINE) {
  let c = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, zi] = poly[i], [xj, zj] = poly[j];
    if ((zi > tz) !== (zj > tz) && tx < (xj - xi) * (tz - zi) / (zj - zi) + xi) c = !c;
  }
  return c;
}
// distance from a point to the outline (terrace frame)
export function edgeDist(tx, tz, poly = OUTLINE) {
  let d = 1e9;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [ax, az] = poly[j], [bx, bz] = poly[i], dx = bx - ax, dz = bz - az;
    const t = MathUtils.clamp(((tx - ax) * dx + (tz - az) * dz) / (dx * dx + dz * dz), 0, 1);
    d = Math.min(d, Math.hypot(tx - ax - t * dx, tz - az - t * dz));
  }
  return d;
}
