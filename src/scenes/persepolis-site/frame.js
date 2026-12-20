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
// rest is massing from the satellite and the report's side lengths, to be refined part by part.
export const OUTLINE = [
  [9.4, -106.5, 'w'], [-3.6, -86.5, 'w'], [2.4, -84.5, 'w'], [2.4, -67.5, 'w'], [-7.6, -66.5, 'w'],
  [-7.6, -36.75, 's'], [7.6, -36.75, 's'], [7.6, 36.75, 's'], [-7.6, 36.75, 'w'],
  [-9.0, 36.75, 'w'], [-9.0, 42, 'w'], [-10.6, 42, 'w'], [-10.6, 56.5, 'w'], [-23.6, 56.5, 'w'], [-23.6, 187.5, 'w'],
  [-19.6, 187.5, 'w'], [-19.6, 274.5, 'w'], [-15, 274.5, 'w'], [-15, 300, 'w'], [-10, 300, 'w'], [-10, 345, 'w'],
  [140, 348, 'w'], [275, 340, 'e'], [282, 150, 'e'], [288, -45, 'w'], [150, -60, 'w'], [110, -83, 'w'],
];

// the height of the terrace top (terrace frame): level at the stairway, unlevelled earth and rock in the NW, the
// 14-15 m above datum west of the Apadana (y ≈ +2.5), a little higher toward the mountain.
// Part 3 (PLAN.md, "Part 3"): the courtyards north and east of the Apadana stay at the gate's level (y 0); the
// Apadana's platform (its north face at tz 67.5, its east face at tx 102.9), the west forecourt beside it and the
// south are 2.6 m higher. The steps between happen 1.5-3.5 m inside the platform's walls, under its own top (apadana-platform.js).
export function topH(tx, tz) {
  const nw = MathUtils.smoothstep(-tz, 45, 100) * MathUtils.smoothstep(tx, 4, 40);
  const apa = Math.max(MathUtils.smoothstep(tz, 69.0, 71.0) * (1 - MathUtils.smoothstep(tx, 99.5, 101.5)), MathUtils.smoothstep(tz, 178.5, 188.5));
  return nw * 2.2 + apa * 2.6 + MathUtils.smoothstep(tx, 60, 280) * 1.2;
}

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
