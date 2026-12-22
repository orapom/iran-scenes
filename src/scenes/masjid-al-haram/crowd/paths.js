// Where a pilgrim is at a moment: one function, written twice (here for the few things JavaScript must know: which
// people are near, which groups are in view) and in GLSL (which draws everybody), so nobody's place is ever computed
// twice in two different ways. A walker has a lane (metres outward from the hull round the Kaaba and the Hijr), a start
// phase and an angular pace; the lanes wander a little, swell round the press at the Black Stone's corner and part
// round the Maqam and the lamp post, and everyone goes anticlockwise.
import { MAQAM } from '../plan.js';

// the hull the walkers keep outside of: a rounded box round the Kaaba and the Hijr
// (squarer to the south, round to the north, where the Hijr's wall is: the power p, pN)
export const HULL = { cz: -4.5, ax: 7.2, az: 12.6, p: 6, pN: 2.5 };
export const RM = 9.9;                                      // the hull's mean radius
export const PRESS = { ang: -0.98, k: 15, out: 1.75, fall: 8 };   // the swelling round the stone's corner and the door
const POST = [-7.1, 7.6];                                   // the lamp post by the south corner (mataf.js)

export const hullAt = (dx, dz) => { const p = dz < 0 ? HULL.pN : HULL.p; return Math.pow(Math.pow(Math.abs(dx) / HULL.ax, p) + Math.pow(Math.abs(dz) / HULL.az, p), -1 / p); };
// the lane level of a point: 0 on the hull, metres outward beyond it
export function hullR(x, z) { const dz = z - HULL.cz, d = Math.hypot(x, dz) || 1e-6; return d - hullAt(x / d, dz / d); }
export const press = (ang) => PRESS.out * Math.exp(PRESS.k * (Math.cos(ang - PRESS.ang) - 1));
const st = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

// D: the people's data (tiers.js), o: the person's offset in it, t: seconds; writes [x, z] into out
export function pathAt(out, D, o, t) {
  if (D[o + 23] > 0.5) { out[0] = D[o + 16]; out[1] = D[o + 17]; return out; }
  const a = D[o + 16], ph = D[o + 17] + D[o + 18] * t; let R = a + D[o + 20] * Math.sin(D[o + 21] * t + D[o + 22]);
  const ang = ph + (1.35 / (RM + a)) * Math.sin(2 * ph), dx = Math.cos(ang), dz = -Math.sin(ang);
  R += st(1, 10, R) * (0.5 * Math.sin(3 * ang + 1) + 0.3 * Math.sin(7 * ang + 2));
  R += press(ang) * Math.exp(-R / PRESS.fall);
  const r = hullAt(dx, dz) + R; let x = dx * r, z = HULL.cz + dz * r;
  let mx = x - MAQAM.x, mz = z - MAQAM.z, k = Math.sqrt(1 + 2.4 / Math.max(mx * mx + mz * mz, 1e-4)); x = MAQAM.x + mx * k; z = MAQAM.z + mz * k;
  mx = x - POST[0]; mz = z - POST[1]; k = Math.sqrt(1 + 0.3 / Math.max(mx * mx + mz * mz, 1e-4)); x = POST[0] + mx * k; z = POST[1] + mz * k;
  out[0] = x; out[1] = z; return out;
}
const f = (x) => { const s = String(+x.toFixed(4)); return /[.e]/.test(s) ? s : s + '.0'; };
export const PATH_GLSL = /* glsl */`
vec4 gA, gB, gC;   // (lane, phase, pace, -) or (x, z, heading, -); (sway, its rate, its phase, still?); (scale, crowding, -, build)
vec2 cPath(float t) {
  if (gB.w > 0.5) return gA.xy;
  float R = gA.x + gB.x * sin(gB.y * t + gB.z), ph = gA.y + gA.z * t;
  float ang = ph + 1.35 / (${f(RM)} + gA.x) * sin(2.0 * ph);
  vec2 d = vec2(cos(ang), -sin(ang)), q = abs(d) / vec2(${f(HULL.ax)}, ${f(HULL.az)}) + 1e-6; float e = d.y < 0.0 ? ${f(HULL.pN)} : ${f(HULL.p)};
  R += smoothstep(1.0, 10.0, R) * (0.5 * sin(3.0 * ang + 1.0) + 0.3 * sin(7.0 * ang + 2.0));
  R += ${f(PRESS.out)} * exp(${f(PRESS.k)} * (cos(ang - ${f(PRESS.ang)}) - 1.0)) * exp(-R / ${f(PRESS.fall)});
  vec2 p = vec2(0.0, ${f(HULL.cz)}) + d * (pow(pow(q.x, e) + pow(q.y, e), -1.0 / e) + R);
  vec2 m = p - vec2(${f(MAQAM.x)}, ${f(MAQAM.z)}); p = vec2(${f(MAQAM.x)}, ${f(MAQAM.z)}) + m * sqrt(1.0 + 2.4 / max(dot(m, m), 1e-4));
  m = p - vec2(${f(POST[0])}, ${f(POST[1])}); return vec2(${f(POST[0])}, ${f(POST[1])}) + m * sqrt(1.0 + 0.3 / max(dot(m, m), 1e-4));
}
`;
