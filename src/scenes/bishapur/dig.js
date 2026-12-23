// The digs round the columns, as they lie in the ground today (rooms/plan.js: the measured plan). The rooms were dug some 3 m down from the
// field to the paving of the columns; the field stands level with the tops of the outer walls (b010, b023, b041). site.js lays this in the
// ground, rooms/ builds the walls, landscape.js keeps the court swept.
import { FLOORS, DOORS, FIELD, xz, pxy, K, northRooms, NORTH, DIG_N } from './rooms/plan.js';

const floor = (id, P, y, px) => { let x0 = 1e9, z0 = 1e9, x1 = -1e9, z1 = -1e9; for (const [x, z] of P) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z); } return { id, P, y, px, x0, x1, z0, z1 }; };
const ALL = [...[...FLOORS, ...DOORS].map(([id, P, y]) => floor(id, P.map(([x, y2]) => xz(x, y2)), y, true)), ...northRooms.flatMap((R, i) => R.map((P, k) => floor('n' + i + k, P, NORTH[i].y, false)))];
// signed distance to an outline (negative inside)
function sd(P, x, z) {
  let b = 1e9, q = false;
  for (let i = 0, j = P.length - 1; i < P.length; j = i++) {
    const [ax, az] = P[i], [bx, bz] = P[j], dx = bx - ax, dz = bz - az, t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz))), ex = x - ax - dx * t, ez = z - az - dz * t;
    b = Math.min(b, ex * ex + ez * ez); if ((az > z) !== (bz > z) && x < dx * (z - az) / dz + ax) q = !q;
  }
  return q ? -Math.sqrt(b) : Math.sqrt(b);
}
const NEAR = 3;
// the nearest dug floor: { d: metres outside it, y: its level }; none within 3 m: d 99
let LX = NaN, LZ = NaN, LR = null;   // (asked twice for the same point: distance, then level)
function nearest(x, z) {
  if (x === LX && z === LZ) return LR; LX = x; LZ = z; return (LR = near(x, z));
}
function near(x, z) {
  let d = 99, f = null;
  for (const a of ALL) { if (x < a.x0 - NEAR || x > a.x1 + NEAR || z < a.z0 - NEAR || z > a.z1 + NEAR) continue; const s = sd(a.P, x, z); if (s < d) { d = s; f = a; } }
  if (!f) return { d: 99, y: 0 };
  return { d, y: typeof f.y === 'number' ? f.y : f.y(...pxy(x, z)) };
}
const outside = (x, z) => Math.abs(x) > 44 || Math.abs(z + 5) > 50;
export function digDist(x, z) { return outside(x, z) ? 99 : nearest(x, z).d; }
export const FIELD_RISE = FIELD;
const sm = (t) => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); };
// the spoil heaped up along the NW side of the digs, 5 m over the paving at its crest, its face to the court of rough stones (b070, f339, b079); the set view is taken from its slope
export function heap(x, z) {
  const [px, py] = pxy(x, z), u = (px - 820) / K, w = (py - 619) / K; if (w > -10 || w < -34 || u < -36 || u > 6) return 0;
  const a = sm((u + 34) / 12) * sm((3 - u) / 7), m = w + 18.2; return 2.1 * a * Math.exp(-(m * m) / (m > 0 ? 11 : 36));
}
// today's height at (x, z): h is the general field there
export function digGround(x, z, h) {
  const r = Math.hypot(x - 2, z + 12); if (r > 165) return h;
  const up = h + FIELD * sm((165 - r) / 95) + (r < 60 ? heap(x, z) : 0); if (outside(x, z) || r > 70) return up;
  const f = nearest(x, z); if (f.d >= 1.3) return up;
  const k = sm((f.d - 0.3) / 0.66), n = f.y + h * 0.08; return n + (up - n) * k;
}
const TROD = ALL.filter((a) => /court|lane|ramp|way|stair|bath-[12]|niche|s6/.test(a.id));
export function inStreet(x, z) { return Math.abs(x) < 60 && Math.abs(z) < 60 && TROD.some((a) => x > a.x0 && x < a.x1 && z > a.z0 && z < a.z1 && sd(a.P, x, z) < -0.15); }
// for the ground's colour: 1 on the gravelled court and lanes, 0.5 on the floor of a room, 0 on the field
export function dugLook(x, z) {
  if (Math.abs(x) > 60 || Math.abs(z + 10) > 60) return 0; let v = 0;
  for (const a of ALL) { if (x < a.x0 || x > a.x1 || z < a.z0 || z > a.z1) continue; const s = sd(a.P, x, z); if (s < 0) v = Math.max(v, /court|lane|ramp|way|stair|bath|niche/.test(a.id) ? Math.min(1, 0.4 - s * 0.5) : 0.5 * Math.min(1, 0.3 - s)); }
  return v;
}
// how far (x, z) is on the pale cleared ground of one of the two digs farther N, 0-1
export function digNorth(x, z) { if (x < 40 || x > 145 || z < -195 || z > -140) return 0; return Math.max(0, Math.min(1, -Math.min(sd(DIG_N.big, x, z), sd(DIG_N.small, x, z)) / 2 + 0.6)); }
