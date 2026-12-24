// The bridges of Bishapur in numbers, in the scene's metres: where they stand, how their ways rise, what is left of them, and the ground heaped
// about them. No imports but the gorge's plan, so that site.js (the land's height) can use it.
//
// ANCIENT, "pol-e Gabri", at the end of the main street on the columns' axis: two abutments standing on the banks (report I, p. 30 and pl. IX; the
// survey of 1931 still counted three piers), nothing left between them. Place: masonry on both banks on the satellite picture, ±3 m; the axis is the
// street's. Sizes: the far abutment measured on pl. IX, 3 and 4, against the man on it, ±15 %. Two arches: report I. All else of 270 is assumed.
// GORGE, "a huge bridge" whose clamped blocks came out of the river bed in 2002, when the piers of today's road bridge were dug (P1, p. 118 and note
// 12): the place is P1's, ±10 m; its form is unknown, so in 270 it is the other bridge's sister on piers of dressed stone, and says so on the map.
// ROAD: today's bridge of the Kazerun road, steel girders (P1 fig. 12), its deck off the satellite picture.
import { floorY, sm, mix, nearest, THREAD, HIGHWAY } from '../gorge/plan.js';

const frame = (A, d) => ({ A, d, at: (s, t) => [A[0] + d[0] * s - d[1] * t, A[1] + d[1] * s + d[0] * t], to: (x, z) => [(x - A[0]) * d[0] + (z - A[1]) * d[1], -(x - A[0]) * d[1] + (z - A[1]) * d[0]], n: (a, b) => [d[0] * a - d[1] * b, d[1] * a + d[0] * b] });   // s: over the river from the city's side; t: to the right, upstream
const unit = (b) => [Math.sin(b * Math.PI / 180), -Math.cos(b * Math.PI / 180)];
const rise = (K) => (s) => { if (s <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) if (s < K[i][0]) return mix(K[i - 1][1], K[i][1], (s - K[i - 1][0]) / (K[i][0] - K[i - 1][0])); return K[K.length - 1][1]; };
const soft = (f, w = 2.2) => (s) => (f(s - w) + 2 * f(s - w / 2) + 2 * f(s) + 2 * f(s + w / 2) + f(s + w)) / 8;

export const ANC = { ...frame([-308, -432], unit(322.7)), id: 'ancient', half: 5.2, s0: -9.5, s1: 61, spring: -5.1, water: -6.1,
  arches: [[3, 12, 4.2], [16, 25, 4.8]], deck: soft(rise([[-9.5, -2.1], [3, -0.3], [14, 0.75], [25, 0.85], [36, -0.45], [61, -3.7]])), parapet: 0.95, cut: { up: 3, down: 1.9 } };
export const GOR = { ...frame([598, -440], unit(325)), id: 'gorge', half: 4.6, s0: -17, s1: 49, spring: 4.75, water: 3.6, ashlar: true,
  arches: [[-5.5, 2.5, 3.0], [5.7, 13.7, 3.4], [16.9, 24.9, 3.4], [28.1, 36.1, 3.0]], deck: soft(rise([[-17, 7.15], [-5.5, 8.35], [9, 9.15], [21, 9.15], [36, 8.2], [49, 6.45]])), parapet: 0.95, cut: { up: 2.6, down: 1.6 } };
export const BRIDGES = [ANC, GOR];

// ---- today's remains of the ancient one. crest(s, t): how high the masonry stands
export const NORTH = { s0: 24.3, s1: 26.2, back: 34.6, split: 0.1, sill: -1.45, room: { t: 1.45, w: 1.06, h: 1.3, deep: 3.2 } }, SOUTH = { s1: 3.3, back: -4.5 };
export const northTop = (s, t) => 0.55 - 1.5 * sm(2.9, 5.6, t) - 0.75 * sm(-4.4, -5.6, t) - 0.35 * sm(0.4, 2, t) - 0.7 * sm(29, 34.6, s) + 0.22 * Math.sin(t * 1.9 + 0.7) * Math.cos(s * 0.8);
export const southTop = (s, t) => -0.55 - 1.1 * sm(1.2, 5.4, t) - 0.5 * sm(-1, -4.5, s) - 0.55 * sm(1.6, 3.4, s) + 0.2 * Math.sin(t * 1.6 + 2) * Math.cos(s * 0.9);
const body = (s, t) => (Math.abs(t) > 5.25 ? 0 : s > (t < NORTH.split ? NORTH.s0 : NORTH.s1) && s < NORTH.back ? 1 : s > SOUTH.back && s < SOUTH.s1 ? 2 : 0);
export const TOWER = { at: [704.5, -209], r: 3, h: 2.1 };          // the lone tower across the road: a pale round heap there on the satellite picture, 8 m from P1's place
export const EGATE = [862, -69];                                 // the E gate on the old road under the fortress: P1 fig. 13, a mound, not dug

// ---- the ground they changed: the ramps' banks at the ancient bridge, the gate's mound, the tower's heap (today only)
export function heaped(x, z, h, fbm, whole) {
  if (whole) return h;
  if (x < -230 && x > -385 && z > -515 && z < -385) {
    const [s, t] = ANC.to(x, z), a = Math.abs(t), n = (fbm(x * 0.17 + 3, z * 0.17, 3) - 0.5) * 1.9;
    if (s > 23 && s < 72) h = Math.max(h, 0.1 - 4.6 * sm(33, 68, s) + n - Math.max(0, a - 7 - n * 2) * 0.33 - Math.max(0, 32 - s) * (a < 5.4 ? 1.7 : 0.95));
    else if (s > -34 && s < 0.6) h = Math.max(h, -1.25 - 1.3 * sm(-4, -30, s) + n * 0.6 - Math.max(0, a - 5 - n) * 0.3 - Math.max(0, s + 1.4) * 1.2);
  } else if (x > 540 && x < 650 && z > -520 && z < -380) {   // the banks that carry the road up to its bridge
    const { a: p, b: q, y } = ROADB, l = Math.hypot(q[0] - p[0], q[1] - p[1]), ux = (q[0] - p[0]) / l, uz = (q[1] - p[1]) / l, t = (x - p[0]) * ux + (z - p[1]) * uz, e = Math.max(-t, t - l), w = Math.abs((x - p[0]) * uz - (z - p[1]) * ux); if (e > -0.6 && e < 16 && w < 14) h = Math.max(h, mix(y - 0.1, h, sm(1, 15, e)) - Math.max(0, w - 5.4) * 0.5 - Math.max(0, 0.4 - e) * 1.5);
  } else if (x > 690 && x < 890 && z > -225 && z < -40) {
    const g = Math.hypot((x - EGATE[0]) * 0.8 - (z - EGATE[1]) * 0.6, ((x - EGATE[0]) * 0.6 + (z - EGATE[1]) * 0.8) * 1.35); if (g < 24) h += 2.7 * sm(23, 3, g + (fbm(x * 0.14, z * 0.14, 3) - 0.5) * 11);
    const d = Math.hypot(x - TOWER.at[0], z - TOWER.at[1]); if (d < 7) h += 0.8 * sm(6.2, 2.4, d + (fbm(x * 0.4, z * 0.4, 2) - 0.5) * 1.6) * (x < 701 ? sm(699.7, 701.4, x) : 1);
  }
  return h;
}
// how much of the ground here is the heaped earth of the ramps (its colour: bank/course.js)
export const earthy = (x, z) => { if (x < -385 || x > -300 || z < -515 || z > -430) return 0; const [s, t] = ANC.to(x, z), a = Math.abs(t); return sm(24.5, 29, s) * sm(70, 55, s) * sm(31, 22, a); };
// ---- explore mode: the way over them, and what stops one
export function bridgeFloor(x, z, h, whole) {
  if (whole) { for (const B of BRIDGES) { if (Math.abs(x - B.A[0]) > 75 || Math.abs(z - B.A[1]) > 75) continue; const [s, t] = B.to(x, z); if (Math.abs(t) < B.half && s > B.s0 && s < B.s1) return Math.max(h, B.deck(s)); } return h; }
  if (x > -345 && x < -290 && z > -470 && z < -420) { const [s, t] = ANC.to(x, z), k = body(s, t); if (k) return Math.max(h, k === 1 ? northTop(s, t) : southTop(s, t)); }
  return h;
}
// true, false, or null where the bridges have nothing to say
export function bridgeStop(x, z, ground, whole) {
  if (whole) { for (const B of BRIDGES) { if (Math.abs(x - B.A[0]) > 80 || Math.abs(z - B.A[1]) > 80) continue; const [s, t] = B.to(x, z), a = Math.abs(t); if (s < B.s0 || s > B.s1) continue; if (a < B.half - 0.75) return false; if (a < B.half + 0.35 && B.deck(s) - ground(x, z) > 0.12) return true; for (let i = 1; i < B.arches.length; i++) if (s > B.arches[i - 1][1] - 0.3 && s < B.arches[i][0] + 0.3 && t < B.half + B.cut.up && t > -B.half - B.cut.down) return true; } return null; }
  if (x > -345 && x < -290 && z > -470 && z < -420) { const [s, t] = ANC.to(x, z), y = bridgeFloor(x, z, ground(x, z), false); for (const [a, b] of [[0.45, 0], [-0.45, 0], [0, 0.45], [0, -0.45]]) { const [p, q] = ANC.at(s + a, t + b); if (Math.abs(bridgeFloor(p, q, ground(p, q), false) - y) > 0.62) return true; } if (body(s, t)) return false; }
  if (Math.hypot(x - TOWER.at[0], z - TOWER.at[1]) < TOWER.r + 0.3) return true;
  return null;
}
// is this place taken by masonry (no plant grows there)?
export const taken = (x, z, whole, m = 0.6) => BRIDGES.some((B) => { if (Math.abs(x - B.A[0]) > 80 || Math.abs(z - B.A[1]) > 80) return false; const [s, t] = B.to(x, z); return whole ? Math.abs(t) < B.half + m && s > B.s0 - m && s < B.s1 + m : B === ANC && Math.abs(t) < 5.3 + m && ((s > NORTH.s0 - m && s < NORTH.back + m) || (s > SOUTH.back - m && s < SOUTH.s1 + m)); });
// the ground of today's road bridge and its walls: the river's trees keep off it
export const roadside = (x, z) => x > 572 && x < 634 && z > -514 && z < -400;
// where no bush of the field grows: the bridges' masonry, the river's gravel at the gorge's mouth, the Kazerun road with its earth verges, the tower
export const bare = (x, z, whole) => { if (taken(x, z, whole)) return true; if (x < 535 || x > 790 || z > -30 || z < -600) return false; const q = nearest(THREAD, x, z); return (x < 700 && Math.abs(q.d) < 22) || (!whole && (roadside(x, z) || Math.abs(nearest(HIGHWAY, x, z).d) < 7.5 || Math.hypot(x - TOWER.at[0], z - TOWER.at[1]) < 6)); };
// the bushes at the feet of the two abutments, as pl. IX has them (oleander or willow, 2 to 4 m; which, cannot be told): s, t, half width, height
export const BUSHES = [[21.6, -4.6, 1.3, 2.6], [22.2, -1.4, 1.5, 3.1], [23.4, 3.4, 1.1, 2.2], [22.6, 6.2, 1.5, 3.2], [25.5, 7.6, 1.6, 3.4], [21.2, 9.6, 1.4, 2.8], [23.6, -7.6, 1.3, 2.5], [28.4, -8.4, 1.0, 1.9], [30, 9.8, 1.2, 2.2], [4.9, 6.6, 1.4, 2.6], [1.2, 7.4, 1.2, 2.1], [5.2, -6.8, 1.2, 2.4], [-3.4, -7.2, 1.3, 2.3]].map(([s, t, w, h]) => [...ANC.at(s, t), w, h]);

// ---- today's road bridge: the middle of its deck at both ends, half its width; steel girders under it
export const ROADB = { a: [590.5, -478], b: [613.5, -417], half: 6.1, y: floorY(600) + 0.45, girder: 2.0 };
