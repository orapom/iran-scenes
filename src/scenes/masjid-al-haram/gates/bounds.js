// Where a visitor may walk outside, and tests on the plan: is a point on a plaza, near the walking bounds, free to stand on.
import { PLAZA_WEST, PLAZA_NORTH, PLAZA_EAST, EAST_OUT, EAST_IN, WC, OFFICES, ABLUTION, BUILDINGS, OLD_WALL, NEW_WALL, CRESCENT } from './survey.js';

export const inside = (P, x, z) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [xi, zi] = P[i], [xj, zj] = P[j]; if ((zi > z) !== (zj > z) && x < (xj - xi) * (z - zi) / (zj - zi) + xi) c = !c; } return c; };
export const edgeDist = (P, x, z, closed = true) => { let d = 1e9; for (let i = closed ? 0 : 1, j = closed ? P.length - 1 : 0; i < P.length; j = i++) { const [ax, az] = P[j], bx = P[i][0] - ax, bz = P[i][1] - az, t = Math.max(0, Math.min(1, ((x - ax) * bx + (z - az) * bz) / (bx * bx + bz * bz || 1))); d = Math.min(d, Math.hypot(x - ax - bx * t, z - az - bz * t)); } return d; };

// The whole walkable outline (local frame): the plazas' outer edges, the crescent's front, and on the east the
// outer edge of the plaza beyond the Mas'a. Everything of the mosque lies inside it. For the scene's explore.bounds.
export const BOUNDS = [
  [-64.6, 150.5], [-71.4, 176.7], [-86.6, 173.4], [-101.6, 170.6], [-109.7, 208.2], [-93.2, 212.7], [-82.7, 227.4], [-95, 239.4], [-129.5, 252.8], [-176.3, 243], [-158.5, 214.2], [-208.4, 171.4], [-238.6, 207.3], [-262.6, 188.1],
  [-279.4, 145.8], [-315.8, 89], [-348.8, 41], [-378.4, 35], [-405.2, 54], [-454.9, 98.9], [-484.4, 139.4], [-504.3, 113.9], [-465.9, 47.7], [-427.4, -22.5], [-382.7, -9.9], [-361.4, -91.6], [-412.4, -109.2],
  [-408.3, -125.3], [-360.3, -107.6], [-367.9, -123.9], [-400.7, -159.9], [-380.4, -196.9], [-364.8, -326.1], [-359.8, -425.3], [-341.8, -396.7], [-317.6, -394.2],
  ...[...CRESCENT].reverse(), [297.1, -400.7], [262, -318], [243, -283], ...EAST_OUT.slice(0, -1),
];
export const onPlaza = (x, z) => inside(PLAZA_WEST, x, z) || inside(PLAZA_EAST, x, z) || PLAZA_NORTH.some((p) => inside(p, x, z));
// free to stand: on a plaza, `gap` m clear of walls, blocks and ablution rings
export function free(x, z, gap = 1.2) {
  if (!onPlaza(x, z)) return false;
  for (const [a, b] of ABLUTION) if (Math.hypot(x - a, z - b) < 10 + gap) return false;
  if (z > 60 && x > -80 && BUILDINGS.some((b) => inside(b[3], x, z) || edgeDist(b[3], x, z) < gap)) return false;
  if (x > -80 && edgeDist(EAST_IN, x, z, false) < gap) return false;
  for (const p of [...WC, ...OFFICES]) if (inside(p, x, z) || edgeDist(p, x, z) < gap) return false;
  for (const P of [...Object.values(OLD_WALL), ...Object.values(NEW_WALL), CRESCENT]) if (edgeDist(P, x, z, false) < gap) return false;
  return true;
}
// how far the city and its hills must stay away: 0 on the plazas and the plan's own buildings, rising to 1 `fade` metres off
export function cityMask(x, z, margin = 14, fade = 90) {
  if (inside(BOUNDS, x, z) || BUILDINGS.some((b) => inside(b[3], x, z) || edgeDist(b[3], x, z) < margin)) return 0;
  return Math.max(0, Math.min(1, (edgeDist(BOUNDS, x, z) - margin) / fade));
}
