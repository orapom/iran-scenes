// How high the floor of Shapur Cave lies at a place of its own frame, near enough to land on: for a jump there from the city's map before the cave has been
// fetched. The true floor (shapur-cave/walk.js) takes over as soon as it is there. From the cave's own plan; no meshes.
import { LEVEL as L, RIM as R, STAIR, wallZ } from '../../shapur-cave/plan.js';
const run = (T, x) => { let i = 1; while (i < T.length - 1 && T[i][0] < x) i++; const [a, p] = T[i - 1], [b, q] = T[i]; return p + (q - p) * Math.min(1, Math.max(0, (x - a) / (b - a))); };
const DEEP = [[44, -6.3], [46.8, -6.35], [50, -6.9], [57, -8.6], [64, -10.8], [69, -11.9], [95, -12.2]], SLOPE = [[0, -0.35], [6, -0.9], [14, -2.6], [24, -4.6], [34, -5.25], [46, -6.2], [57, -8.6]];
const D = [0]; for (let i = 1; i < STAIR.length; i++) D.push(D[i - 1] + Math.hypot(STAIR[i][0] - STAIR[i - 1][0], STAIR[i][1] - STAIR[i - 1][1]));
function outside(x, z) { let b = 1e9, y = 0; for (let i = 1; i < STAIR.length; i++) { const [p, q] = STAIR[i - 1], u = STAIR[i][0] - p, v = STAIR[i][1] - q, t = Math.min(1, Math.max(0, ((x - p) * u + (z - q) * v) / (u * u + v * v))), d = Math.hypot(x - p - t * u, z - q - t * v); if (d < b) { b = d; y = -34.5 + (D[i - 1] + (D[i] - D[i - 1]) * t) / D[D.length - 2] * 32; } } return Math.min(-2, y); }
export function roughFloor(x, z, whole) {
  if (z > wallZ(x)) return outside(x, z); if (z < R.t4) return run(DEEP, -z); if (whole) return run(SLOPE, -z);
  return z > R.t1 ? L.t1 : z > R.t2 ? L.t2 : z > R.t3 ? L.t3 : L.t4;
}
