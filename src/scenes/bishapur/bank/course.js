// The Shapur river along the city, from the museum round the city's north-west bulge to its west corner, in the scene's metres (x east,
// z south): the thread of water, the pale gravel beside it, and the edge of the city's bank, traced on the satellite picture (z18, 0.52 m a
// pixel, read to about 3 m) and compared with the published survey plan (P1 fig. 9). The city stands on a cut bank of earth and pebbles; the far
// bank is low (P1's text, fig. 6). East of x 430 the river is gorge/plan.js's. Used by site.js for the land's height, by landscape.js for its
// colour and by the modules of this folder. (Where the river ran in 270 is not known: P1 thinks it has cut southwards since.)
import { nearest, sm, mix, inPoly, THREAD, bedY } from '../gorge/plan.js';
import { earthy } from '../bridges/plan.js';

// from W to E: x, z, how far the gravel reaches on the far (N) side and on the city's side, the bed's height (null: in between)
export const COURSE = [[-900, 110, 10, 8, -16.3], [-850, 95, 8, 8, null], [-800, 85, 8, 60, null], [-770, 75, 8, 70, null], [-730, 66, 8, 60, null], [-700, 62, 8, 20, -14.7], [-680, 50, 8, 10, null], [-650, 30, 12, 4, null],
  [-630, 10, 14, 6, -13.6], [-612, -10, 14, 10, null], [-607, -35, 14, 24, null], [-600, -55, 14, 40, -12.6], [-580, -75, 28, 60, null], [-560, -95, 45, 75, null], [-540, -112, 52, 80, -11.4], [-515, -135, 50, 70, null], [-490, -158, 45, 60, -10.4],
  [-465, -180, 40, 40, null], [-450, -200, 30, 22, -9.6], [-438, -225, 18, 12, null], [-425, -250, 16, 10, -8.6], [-413, -275, 18, 8, null], [-402, -303, 22, 6, null], [-385, -335, 24, 8, -7.5], [-362, -368, 22, 10, null], [-340, -400, 16, 10, -6.6],
  [-322, -425, 14, 6, null], [-310, -448, 14, 6, -6], [-303, -468, 20, 8, null], [-288, -487, 16, 14, null], [-268, -506, 12, 16, -5.1], [-240, -528, 10, 12, null], [-205, -548, 10, 8, -4.3], [-170, -556, 8, 10, null], [-140, -562, 8, 12, -3.7],
  [-118, -580, 8, 14, null], [-95, -597, 10, 14, null], [-70, -608, 14, 20, -2.9], [-45, -618, 26, 26, null], [-20, -628, 40, 34, null], [0, -636, 34, 46, -2.1], [30, -641, 12, 50, null], [58, -637, 8, 52, -1.6], [85, -626, 8, 46, null],
  [108, -606, 8, 44, -1.1], [130, -580, 8, 52, null], [148, -560, 10, 50, null], [164, -540, 10, 46, -0.6], [172, -518, 8, 40, null], [168, -490, 10, 22, null], [163, -462, 12, 12, 0], [162, -435, 14, 8, null], [168, -412, 14, 6, null], [180, -394, 20, 5, 0.5],
  [200, -375, 20, 5, null], [228, -363, 14, 5, 0.8], [260, -358, 10, 7, null], [300, -358, 12, 8, 1.2], [350, -359, 24, 6, 1.5], [400, -362, 30, 6, 1.9], ...THREAD.slice(0, 4).map(([x, z, a, b], i) => [x, z, a, b, i ? bedY(x, z) : 2.2])];
{ // the bed falls evenly between the heights given
  let a = 0; for (let i = 1; i < COURSE.length; i++) if (COURSE[i][4] !== null) { let L = 0; const s = [0]; for (let k = a + 1; k <= i; k++) s.push(L += Math.hypot(COURSE[k][0] - COURSE[k - 1][0], COURSE[k][1] - COURSE[k - 1][1])); for (let k = a + 1; k < i; k++) COURSE[k][4] = mix(COURSE[a][4], COURSE[i][4], s[k - a] / L); a = i; }
}
// farther down the plain, coarser (z16), for the far land only
export const WEST = [[-1900, 1600], [-1700, 1560], [-1600, 1480], [-1480, 1440], [-1400, 1400], [-1350, 1290], [-1340, 1180], [-1380, 1130], [-1440, 1060], [-1450, 950], [-1440, 830], [-1480, 760], [-1530, 680], [-1560, 580], [-1580, 480], [-1590, 400], [-1560, 300], [-1500, 240], [-1400, 235], [-1330, 250], [-1200, 270], [-1100, 260], [-1000, 185], [-960, 145]];
// the upper edge of the city's bank, W to E; third number: 1 a cut, upright bank, 0 an even slope down to the gravel
export const BANK = [[-905, 312, 0.6], [-860, 290, 0.7], [-825, 268, 0.8], [-795, 243, 1], [-768, 200, 1], [-745, 172, 1], [-730, 150, 1], [-715, 122, 1], [-692, 88, 1], [-668, 58, 1], [-645, 35, 1], [-622, 12, 1], [-600, -3, 1], [-575, -9, 1], [-545, -14, 1], [-520, -26, 1],
  [-498, -47, 1], [-480, -66, 1], [-462, -84, 1], [-452, -102, 1], [-447, -130, 0.85], [-443, -160, 0.7], [-436, -190, 0.7], [-426, -220, 0.85], [-413, -250, 1], [-405, -275, 1], [-398, -300, 1], [-385, -325, 1], [-368, -345, 1], [-352, -372, 1], [-335, -395, 1], [-322, -415, 1], [-308, -436, 1],
  [-297, -455, 1], [-280, -482, 1], [-262, -505, 1], [-240, -522, 1], [-215, -536, 1], [-190, -545, 1], [-160, -548, 1], [-130, -552, 0.9], [-100, -566, 0.7], [-70, -573, 0.7], [-40, -575, 0.7], [-10, -570, 0.65], [20, -560, 0.5], [50, -548, 0.25], [80, -530, 0.1], [105, -505, 0], [125, -480, 0],
  [140, -455, 0.15], [150, -430, 0.5], [160, -405, 0.85], [172, -388, 1], [190, -372, 1], [212, -361, 1], [240, -353, 1], [275, -347, 1], [310, -346, 1], [350, -349, 1], [390, -354, 1], [430, -358, 1], [465, -361, 0.85], [500, -368, 0.4], [540, -385, 0.2], [575, -405, 0.1], [605, -430, 0]];
// the tracks over the field as they are today (the same picture): along the bank, to the museum and across
export const TRACKS = [[[416, -298], [334, -290], [270, -312], [212, -334], [186, -350], [170, -372], [150, -390], [105, -412], [62, -432], [45, -416], [15, -412], [-55, -421], [-78, -410], [-95, -392], [-110, -360], [-150, -325], [-175, -295], [-195, -272], [-250, -258], [-290, -225], [-330, -195], [-372, -145], [-410, -110], [-440, -72], [-470, -35], [-492, -10], [-490, 40], [-520, 75], [-545, 110], [-600, 150]],
  [[-55, -421], [-95, -432], [-130, -455], [-160, -460], [-185, -435], [-205, -412], [-270, -365], [-310, -340], [-345, -335], [-362, -300], [-370, -240], [-376, -165], [-405, -115]], [[-600, 150], [-618, 130], [-650, 140], [-700, 180], [-745, 215]], [[-600, 150], [-592, 200], [-596, 290], [-606, 400]],
  // the way from the columns past the bath to the W, and its branch to the mosque and on to the SE (satellite picture)
  [[-186, 180], [-215, 203], [-252, 232], [-262, 243.5], [-290, 260], [-340, 298], [-374, 325], [-404, 350], [-440, 356], [-480, 357]], [[-340, 298], [-330, 330], [-328, 380], [-340, 396], [-320, 432], [-304, 452], [-289, 505], [-280, 534], [-262, 548], [-238, 580], [-215, 610]]];

// the nearest place on a line, as nearest(), but which side a point lies on is right at the corners too (there one leg alone may say the other)
function side(P, x, z) {
  const q = nearest(P, x, z), v = q.t < 1e-6 ? q.k : q.t > 1 - 1e-6 ? q.k + 1 : 0; if (v > 0 && v < P.length - 1) { const a = P[v - 1], b = P[v], c = P[v + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]), m = Math.hypot(c[0] - b[0], c[1] - b[1]), tx = (b[0] - a[0]) / l + (c[0] - b[0]) / m, tz = (b[1] - a[1]) / l + (c[1] - b[1]) / m; q.d = Math.abs(q.d) * (tx * (z - b[1]) - tz * (x - b[0]) < 0 ? 1 : -1); }
  return q;
}
const along = (P, q, i) => mix(P[q.k][i], P[q.k + 1][i], q.t);
// where the shapes below count at all: worked out once on a 40 m grid, so that the rest of the land costs nothing
const X0 = -1000, Z0 = -800, CELL = 40, NX = 42, NZ = 32; let zone = null;
const makeZone = () => { zone = new Uint8Array(NX * NZ); for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) { const x = X0 + (i + 0.5) * CELL, z = Z0 + (j + 0.5) * CELL; zone[j * NX + i] = Math.min(Math.abs(nearest(COURSE, x, z).d), Math.abs(nearest(BANK, x, z).d)) < 190 ? 1 : 0; } };
export function inZone(x, z) { if (!zone) makeZone(); const i = Math.floor((x - X0) / CELL), j = Math.floor((z - Z0) / CELL); return i >= 0 && j >= 0 && i < NX && j < NZ && zone[j * NX + i] === 1; }
// how much of the land here is this folder's: 1 along the city, 0 in the gorge and far down the plain
export const share = (x) => sm(-895, -845, x) * (1 - sm(500, 560, x));
// distance to the bank's edge, + on the city's side, and how upright the bank is there
export function bankAt(x, z) { const q = side(BANK, x, z); return { d: -q.d, up: along(BANK, q, 2), k: q.k, t: q.t }; }
// the thread of water: signed distance (+ the far side), the bed's height, the gravel's reach on the side asked about
export function threadAt(x, z) { const q = side(COURSE, x, z), far = q.d > 0, a = Math.abs(q.d); let bed = along(COURSE, q, 4);
  if (!far && a > 22 && x > 0 && x < 175) { let n = 0, w = 0; for (const p of COURSE) { const d = (p[0] - x) ** 2 + (p[1] - z) ** 2, k = 1 / (d * d + 1); n += p[4] * k; w += k; } bed = mix(bed, n / w, sm(22, 44, a)); }   // (inside the N bend two reaches are equally near: no step where one takes over)
  return { d: q.d, a, bed, W: along(COURSE, q, far ? 2 : 3), far }; }
export const bedAt = (x, z) => threadAt(x, z).bed;
// is this beyond the city's bank: river, gravel or the far side? (null: too far off to matter, ask the coarse line)
export function across(x, z) { if (x > 560 || x < -900) return false; return bankAt(x, z).d < 0; }
// how far the ruin field's mounds are levelled near the cut bank
export function flatBank(x, z) { if (share(x) <= 0 || !inZone(x, z)) return 0; const b = bankAt(x, z); return b.d < 0 ? 0 : 0.8 * sm(34, 10, b.d) * share(x); }
// the strip of ground on the city's side along the bank
export const beside = (x, z) => { if (share(x) <= 0 || !inZone(x, z)) return false; const d = bankAt(x, z).d; return d >= 0 && d < 45; };
// the gravel with its bars and the channel in it
// (the water swings to and fro in it, wide and narrow, and splits round a bar here and there)
const gravelY = (x, z, q, fbm) => { const n = fbm(x * 0.022 + 5, z * 0.022, 2) - 0.5, w = fbm(x * 0.05, z * 0.05 + 7, 2) - 0.5, room = Math.min(1, q.W / 14), a = Math.abs(q.d + n * 13 * (q.far ? 1 : room)), bar = 0.75 * sm(0.62, 0.72, fbm(x * 0.07 + 2, z * 0.07 + 4, 2)) * sm(2.5, 1, a); return q.bed + 0.25 + 0.55 * fbm(x * 0.045 + 3, z * 0.07, 2) + q.a / (q.W + 1) * 0.35 - 0.95 * sm(8.5 + w * 9, 3.4 + w * 6, a) + bar; };

// the land's height h with the river's bed and banks cut into it
export function riverY(x, z, h, fbm) {
  const w = share(x); if (w <= 0 || !inZone(x, z)) return h; const q = threadAt(x, z), b = bankAt(x, z), easy = 1 - sm(0.15, 0.6, b.up), low = () => mix(gravelY(x, z, q, fbm), q.bed + 1.5, sm(q.W - 6, q.W + 4, q.a)); let y = h;   // low: the level both sides of the edge meet at where it is no step
  if (b.d >= 0) {   // the city's side: at least 3.3 m over the bed at an upright edge, or an even slope
    y = h + Math.max(0, q.bed + 3.3 - h) * sm(70, 0, b.d); const e = easy * 30; if (e > 0.5) y = mix(Math.min(y, low()), y, sm(0, e, b.d));
  } else if (q.far) { const g = gravelY(x, z, q, fbm), hi = h + Math.max(0, q.bed + 2.4 - h) * sm(220, 0, q.a); y = q.a < q.W ? g : mix(g, hi, sm(q.W, q.W + 13, q.a)); }
  else { const g = gravelY(x, z, q, fbm); y = q.a < q.W ? g : g + 1.25 * sm(q.W, q.W + 9, q.a) * (0.7 + 0.6 * fbm(x * 0.06, z * 0.06 + 9, 2)); if (easy > 0) y = mix(y, low(), easy * sm(-9, 0, b.d)); }   // a low green terrace between the gravel and the bank
  return mix(h, y, w);
}

// the colours of the ground here (satellite picture; P1 fig. 6): pale gravel, damp earth by the water, a green terrace and field, the worn tracks;
// returns how much of it is river gravel (0..1), or -1 where this folder has nothing to say
const K = { gravel: [0.86, 0.79, 0.67], cobble: [0.55, 0.5, 0.42], damp: [0.2, 0.18, 0.13], grass: [0.15, 0.185, 0.075], thin: [0.34, 0.33, 0.22], brush: [0.2, 0.165, 0.1], till: [0.25, 0.185, 0.12], track: [0.6, 0.53, 0.42] };
const lerp = (o, c, k) => { o.r = mix(o.r, c[0], k); o.g = mix(o.g, c[1], k); o.b = mix(o.b, c[2], k); };
// the field on the city's side, laid over the ruin field's own look towards the river: thin turf, stones showing through at the edge
export function fieldLook(x, z, fbm, out, whole) {
  if (x > 560 || x < -900) return; const m = fbm(x * 0.13, z * 0.13 + 5, 2), n = fbm(x * 0.03 + 7, z * 0.03, 3), b = inZone(x, z) ? bankAt(x, z).d : 999, k = sm(48, 14, b) * share(x);
  if (k > 0 && b >= 0) { tmp.r = K.thin[0]; tmp.g = K.thin[1]; tmp.b = K.thin[2]; lerp(tmp, K.grass, sm(0.34, 0.58, m * 0.6 + n * 0.4 + 0.05) * 0.85); lerp(tmp, K.gravel, sm(0.56, 0.7, m) * 0.35 + sm(9, 1, b) * 0.18); lerp(out, [tmp.r, tmp.g, tmp.b], k * (whole ? sm(30, 12, b) : 1)); }
  if (!whole) { const t = trackAt(x, z), fine = GRAIN.fine; if (t < 9) lerp(out, K.track, fine ? sm(3.4, 1.2, t + (m - 0.5) * 2) * 0.85 : sm(9, 1, t) * 0.55); }
}
export const GRAIN = { fine: false };   // set while the 2 m sheet is coloured: on the 10 m land a track of 3 m broke up into dots
const tmp = { r: 0, g: 0, b: 0 };
// the plain's fields: crooked parcels of 50 to 110 m between lanes and hedges, no two alike: which one, 0..1, and how near its edge (0 on it)
const hash = (i, j) => { const s = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return s - Math.floor(s); };
export function parcel(x, z) {
  const u = (x * 0.83 + z * 0.56) / 82, v = (z * 0.83 - x * 0.56) / 64, i = Math.floor(u), j = Math.floor(v); let a = 9, b = 9, id = 0;
  for (let p = -1; p < 2; p++) for (let q = -1; q < 2; q++) { const h = hash(i + p, j + q), d = Math.max(Math.abs(u - i - p - 0.2 - 0.6 * h), Math.abs(v - j - q - 0.2 - 0.6 * hash(j + q, i + p + 9))); if (d < a) { b = a; a = d; id = h; } else if (d < b) b = d; }
  return [id * 7.13 % 1, b - a];
}
export const trackAt = (x, z) => { let d = 1e9; for (const T of TRACKS) d = Math.min(d, Math.abs(nearest(T, x, z).d)); return d; };
export function bankLook(x, z, fbm, out, whole) {
  if (share(x) < 0.5 || !inZone(x, z)) return -1; const b = bankAt(x, z), q = threadAt(x, z), n = fbm(x * 0.03 + 7, z * 0.03, 3), m = fbm(x * 0.13, z * 0.13 + 5, 2), f = fbm(x * 0.5, z * 0.5, 2); let g = 0;
  if (b.d >= 0 || (q.far && q.a > q.W + 24 + (m - 0.5) * 12)) return -1; {
    const e = q.a + (m - 0.5) * 7; g = sm(q.W + 3, q.W - 2, e) * (whole ? 1 : 1 - earthy(x, z)); out.setRGB(...(q.far ? K.brush : K.thin)); lerp(out, K.grass, sm(0.4, 0.6, m) * (q.far ? 0.5 : 0.8)); if (q.far) lerp(out, K.till, sm(q.W + 12, q.W + 24, q.a) * 0.6);
    if (g > 0) { lerp(out, K.gravel, g); lerp(out, K.cobble, g * sm(0.4, 0.62, f * 0.6 + m * 0.4) * 0.3); if (q.a < 15) { const y = gravelY(x, z, q, fbm) - q.bed; lerp(out, K.damp, sm(0.42, 0.05, y + (f - 0.5) * 0.12) * 0.85); } }
  }
  out.multiplyScalar(0.86 + f * 0.28); return g;
}

// the ragged edge of the bank: how far out (+, over the river) or in it stands from the drawn line, s metres along it; bites where it has fallen (P1 fig. 6)
const S = [0]; for (let i = 1; i < BANK.length; i++) S.push(S[i - 1] + Math.hypot(BANK[i][0] - BANK[i - 1][0], BANK[i][1] - BANK[i - 1][1]));
export const BANK_S = S; export const sOf = (b) => mix(S[b.k], S[b.k + 1], b.t);
export function edgeAt(s, fbm) { const a = (fbm(s * 0.055, 2.3, 3) - 0.47) * 3.4, c = fbm(s * 0.16 + 5, 7.1, 2); let e = Math.max(-2.6, Math.min(1.1, a - 2.3 * sm(0.57, 0.68, c) + (fbm(s * 0.9, 4.4, 2) - 0.5) * 0.45)); if (s > 1670 && s < 1724) e = mix(e, mix(-2.9, 0.9, sm(1682, 1716, s)) + (fbm(s * 0.45, 8.2, 3) - 0.5) * 1.5, sm(1670, 1677, s) * sm(1724, 1716, s)); return Math.max(-3.2, e); }   // (where P1's photo was taken: cut well in beside the camera, coming out again towards the museum)
// where the lip itself has sunk and slid towards the water, metres
export const dipAt = (s, fbm) => 0.95 * sm(0.55, 0.72, fbm(s * 0.07 + 21, 3.9, 2)) + 0.4 * sm(0.5, 0.66, fbm(s * 0.23 + 4, 6.1, 2)) * (Math.abs(s - 1688) < 30 ? 0 : 1);
// where one may walk and fly here: from the city's own ground out over the river to the far bank, and down to the west corner
export const BOUNDS = [[-830, 340], [-830, 40], [-690, 10], [-660, -120], [-560, -240], [-470, -350], [-380, -500], [-250, -600], [-120, -650], [0, -700], [120, -680], [210, -600], [225, -460], [300, -420], [430, -430], [560, -500], [590, -440], [570, -350], [470, -325], [330, -311], [156, -212], [-46, -62], [-46, 60], [-60, 200], [-130, 420], [-200, 640], [-300, 745], [-430, 760], [-590, 600], [-655, 444], [-700, 330]];
export { inPoly };
