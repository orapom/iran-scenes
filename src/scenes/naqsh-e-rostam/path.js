// The foot of the cliff as a curve in plan, from the survey's bearings (facades face 25 E of S at Darius II, 18 E of S
// at Artaxerxes I, 49 W of S at Xerxes on the spur that projects at the east corner; Darius I from the photos, NOTES.md)
// and the mapped positions (NOTES.md, "Plan"). s runs along the foot to the right as seen from the plaza (s = 0 at Artaxerxes
// I); r is the way the rock faces there, as a turn about y: 0 faces the scene's +z (162 degrees true).
import { knots, clamp } from './util.js';

export const S0 = -330, S1 = 360;
const turn = knots([
  [-330, -0.9], [-222, -0.9], [-214, 0.05], [-146, 0.05], [-138, 1.05], [-120, 1.05], [-114, 0], [-109, -1.15], [-92, -1.15], [-84, 0.05],
  [-60, 0.08], [-56, 0.12], [-32, 0.12], [-26, 0], [13, 0], [17, -0.12], [31, -0.1], [37, 0.25], [60, 0.25], [66, 0.2], [122, 0.18],
  [130, -1.17], [186, -1.17], [196, 1.0], [214, 1.0], [226, -0.2], [360, -0.25],
]);
const N = S1 - S0, PX = new Float32Array(N + 1), PZ = new Float32Array(N + 1);
{ let x = 0, z = 0; for (let i = 0; i <= N; i++) { PX[i] = x; PZ[i] = z; const r = turn(S0 + i + 0.5); x += Math.cos(r); z -= Math.sin(r); }
  const x0 = PX[-S0], z0 = PZ[-S0]; for (let i = 0; i <= N; i++) { PX[i] -= x0; PZ[i] -= z0; } }

export const rot = turn;
// the point n metres out from the foot at s
export function at(s, n = 0) {
  const u = clamp(s - S0, 0, N - 1e-3), i = Math.floor(u), f = u - i, r = turn(s);
  return { x: PX[i] + (PX[i + 1] - PX[i]) * f + Math.sin(r) * n, z: PZ[i] + (PZ[i + 1] - PZ[i]) * f + Math.cos(r) * n, r };
}
// the nearest point of the foot: its s, and d, the distance out from the rock (negative inside the hill)
export function near(x, z) {
  let bi = 0, bd = 1e12;
  for (let i = 0; i <= N; i += 6) { const dx = x - PX[i], dz = z - PZ[i], q = dx * dx + dz * dz; if (q < bd) { bd = q; bi = i; } }
  for (let i = Math.max(0, bi - 5), e = Math.min(N, bi + 5); i <= e; i++) { const dx = x - PX[i], dz = z - PZ[i], q = dx * dx + dz * dz; if (q < bd) { bd = q; bi = i; } }
  const r = turn(S0 + bi), dx = x - PX[bi], dz = z - PZ[bi], out = dx * Math.sin(r) + dz * Math.cos(r), al = clamp(dx * Math.cos(r) - dz * Math.sin(r), -0.6, 0.6);
  return { s: S0 + bi + al, d: (out < 0 ? -1 : 1) * Math.sqrt(Math.max(0, bd - al * al)) };
}
// s of the point of the foot straight in front of world x (on the south faces)
export const sOfX = (x, a = -210, b = 120) => { let s = a, m = 1e9; for (let q = a; q <= b; q++) { const d = Math.abs(PX[q - S0] - x); if (d < m) { m = d; s = q; } } return s; };
