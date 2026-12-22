// The lay of the land at Takht-e Soleyman, in site metres: x east, z south, y up, the spring lake's middle at the
// origin and its water at y = 0. Everything here is read off the excavation plan with its 100 m grid (NOTES.md,
// "The plan"): the lake's outline, the ring wall's 38 towers, the two outflow channels, and the frame of the walled
// compound north-west of the lake, turned 14.7 degrees from the compass. The land outside is the elevation data
// (dem.js). Zendan-e Soleyman, the hollow cone of an older spring, stands 3.2 km off, a little north of west.
import { simplex2, fbm2, smooth } from './noise.js';
import { NEAR, FAR } from './dem.js';

const TAU = Math.PI * 2;
// plan pixels -> site metres
const P = (px, py) => [(px - 467) / 2.27, (py - 630) / 2.27];

// ------------------------------------------------------------------ the compound's own frame
// u runs along the south front (east-north-east), v away from it to the south-south-east; the origin is the middle of
// the fire temple. The Ilkhanid palace's portico round the lake follows the same axes.
export const TILT = 14.7 * Math.PI / 180, FT = [-31.7, -112.2];
const cT = Math.cos(TILT), sT = Math.sin(TILT);
export const uv = (u, v) => [FT[0] + u * cT + v * sT, FT[1] - u * sT + v * cT];
export const toUV = (x, z) => { const a = x - FT[0], b = z - FT[1]; return [a * cT - b * sT, a * sT + b * cT]; };

export const ZENDAN = { x: -2980, z: -1150, base: -34, h: 106, r0: 165, r1: 36 };
// the view: from the trodden ground by the south-east shore, across the lake to the north-west (solved from the photo)
export const CAM_SITE = { x: 33.4, z: 41.6 }, HEADING = 313;
// turn the site so the view looks down -z (the engine's flock and the sky expect that)
export const ROT = (HEADING - 360) * Math.PI / 180;
const cR = Math.cos(ROT), sR = Math.sin(ROT);
export const toWorld = (x, z) => [x * cR + z * sR, -x * sR + z * cR];
export const toSite = (x, z) => [x * cR - z * sR, x * sR + z * cR];

const n1 = simplex2(31), n2 = simplex2(32), n3 = simplex2(33), n4 = simplex2(34);

// ------------------------------------------------------------------ outlines as tables of radius by angle
function radialTable(pts, cx, cz, N) {
  const q = pts.map(([x, z]) => [((Math.atan2(z - cz, x - cx) % TAU) + TAU) % TAU, Math.hypot(x - cx, z - cz)]).sort((a, b) => a[0] - b[0]);
  const T = new Float32Array(N);
  for (let i = 0; i < N; i++) {
    const a = (i / N) * TAU; let k = q.findIndex((e) => e[0] > a); if (k < 0) k = 0;
    const p1 = q[k], p0 = q[(k + q.length - 1) % q.length], p2 = q[(k + 1) % q.length], pm = q[(k + q.length - 2) % q.length];
    let d = p1[0] - p0[0]; if (d <= 0) d += TAU; let t = a - p0[0]; if (t < 0) t += TAU; t = Math.min(1, t / d);
    // Catmull-Rom through the measured points
    T[i] = 0.5 * (2 * p0[1] + (p1[1] - pm[1]) * t + (2 * pm[1] - 5 * p0[1] + 4 * p1[1] - p2[1]) * t * t + (3 * p0[1] - pm[1] - 3 * p1[1] + p2[1]) * t * t * t);
  }
  return T;
}
const look = (T, a) => { const N = T.length, f = (((a % TAU) + TAU) % TAU) / TAU * N, i = Math.floor(f), t = f - i; return T[i % N] * (1 - t) + T[(i + 1) % N] * t; };

const LAKE_PTS = [[470, 512], [497, 508], [527, 518], [548, 522], [563, 545], [567, 575], [566, 605], [555, 640], [540, 660], [535, 680], [512, 712],
  [490, 722], [468, 740], [440, 750], [405, 750], [385, 735], [372, 705], [366, 675], [368, 650], [378, 635], [370, 600], [385, 585], [400, 560], [418, 537], [440, 527]].map((p) => P(...p));
const LAKE_T = radialTable(LAKE_PTS, 0, 0, 720);
// the lake's edge: the plan's line with the bays and noses of the travertine that photographs show on it
export function lakeR(th) {
  const c = Math.cos(th), s = Math.sin(th);
  return look(LAKE_T, th) + 1.1 * n4(c * 6, s * 6) + 0.55 * n4(c * 15 + 4, s * 15) + 0.22 * n3(c * 40, s * 40);
}
// signed distance (m, approximate) from the lake's edge: < 0 in the water
export function lakeD(x, z) { return Math.hypot(x, z) - lakeR(Math.atan2(z, x)); }
export function lakeOutline(n = 256, grow = 0) {
  const pts = [];
  for (let i = 0; i < n; i++) { const th = (i / n) * TAU, r = lakeR(th) + grow; pts.push([Math.cos(th) * r, Math.sin(th) * r]); }
  return pts;
}

// the ring wall's 38 round towers, numbered as on the plan from the south-east gate westward
export const TOWERS = [[655, 935], [578, 958], [507, 975], [429, 980], [356, 968], [288, 944], [223, 910], [162, 873], [106, 818], [85, 762], [70, 705], [55, 630],
  [42, 542], [43, 475], [58, 395], [78, 322], [97, 257], [134, 186], [174, 132], [229, 98], [296, 78], [336, 70], [400, 60], [461, 52], [535, 65], [607, 100],
  [657, 163], [690, 227], [712, 290], [737, 355], [757, 420], [768, 490], [774, 563], [778, 635], [772, 705], [760, 780], [733, 843], [686, 912]].map((p) => P(...p));
export const RING = { cx: -25, cz: -48 };
const RING_T = radialTable(TOWERS.map(([x, z]) => { const a = x - RING.cx, b = z - RING.cz, l = Math.hypot(a, b); return [RING.cx + a * (l - 4.2) / l, RING.cz + b * (l - 4.2) / l]; }), RING.cx, RING.cz, 720);
// e = 1 on the wall's line, < 1 inside
export const ringE = (x, z) => Math.hypot(x - RING.cx, z - RING.cz) / look(RING_T, Math.atan2(z - RING.cz, x - RING.cx));
export function ringPoint(t, k = 1) { const r = look(RING_T, t) * k; return [RING.cx + Math.cos(t) * r, RING.cz + Math.sin(t) * r]; }

// the outflow channels: south from the lake and out by the south-east gate; north-east out through the wall
export const CHANNEL = [[432, 747], [455, 795], [505, 832], [560, 822], [610, 835], [650, 880], [668, 921], [700, 955], [760, 1020]].map((p) => P(...p));
export const CHANNEL_N = [[472, 514], [485, 460], [502, 420], [530, 400], [600, 365], [650, 345], [700, 335], [735, 322]].map((p) => P(...p));
function lineD(L, x, z) {
  let best = 1e9;
  for (let i = 0; i < L.length - 1; i++) {
    const [ax, az] = L[i], [bx, bz] = L[i + 1], dx = bx - ax, dz = bz - az;
    const t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz)));
    best = Math.min(best, Math.hypot(x - ax - dx * t, z - az - dz * t));
  }
  return best;
}
export const channelD = (x, z) => (z > 30 ? lineD(CHANNEL, x, z) : z < -30 ? lineD(CHANNEL_N, x, z) : 1e9);

// ------------------------------------------------------------------ the land from the elevation data
function decode(g) { const s = atob(g.b64), b = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) b[i] = s.charCodeAt(i); return new Int16Array(b.buffer); }
const HN = decode(NEAR), HF = decode(FAR);
function sample(g, H, x, z) {
  const fx = Math.max(0, Math.min(g.n - 1.001, (x + g.half) / g.step)), fz = Math.max(0, Math.min(g.n - 1.001, (z + g.half) / g.step));
  const i = Math.floor(fx), j = Math.floor(fz), a = fx - i, b = fz - j, k = j * g.n + i;
  const sa = a * a * (3 - 2 * a) * 0.5 + a * 0.5, sb = b * b * (3 - 2 * b) * 0.5 + b * 0.5;
  return ((H[k] * (1 - sa) + H[k + 1] * sa) * (1 - sb) + (H[k + g.n] * (1 - sa) + H[k + g.n + 1] * sa) * sb) / 10;
}
export function valley(x, z) {
  const m = Math.max(Math.abs(x), Math.abs(z)), k = smooth(3600, 4400, m);
  let y = k < 1 ? sample(NEAR, HN, x, z) : 0;
  if (k > 0) y += (sample(FAR, HF, x, z) - y) * k;
  const r = Math.hypot(x, z);
  // what a 90 m (600 m) grid cannot hold: gullies down the slopes, small swells
  const w = smooth(350, 1200, r);
  y -= w * (5 + 26 * k) * Math.pow(Math.max(0, 1 - Math.abs(fbm2(n1, x * (0.0042 - 0.0032 * k), z * (0.0042 - 0.0032 * k), 3))), 5);
  y += w * (1.5 + 40 * k) * fbm2(n4, x * (0.011 - 0.0098 * k), z * (0.011 - 0.0098 * k), 3);
  if (Math.hypot(x - ZENDAN.x, z - ZENDAN.z) < 420) y = Math.min(y, ZENDAN.base + 12 * smooth(150, 420, Math.hypot(x - ZENDAN.x, z - ZENDAN.z)));
  return y;
}

// floors laid level by the builders, [u0, u1, v0, v1, y]: the fire temple and its halls stand a step over the court
export const FLOOR = 1.35;
function inCompound(x, z) { const [u, v] = toUV(x, z); return smooth(-90, -84, u) * (1 - smooth(68, 74, u)) * smooth(-98, -92, v) * (1 - smooth(60, 66, v)); }

// the ground everywhere (not the lake's rim, which is its own mesh, nor Zendan)
export function groundY(x, z) {
  const e = ringE(x, z);
  let p = 1.32 + 0.3 * smooth(0, 90, x) - 4.4 * smooth(-88, -165, x) - 0.6 * smooth(-120, -230, z);
  const soft = 1 - inCompound(x, z);
  const d = lakeD(x, z);
  p += (0.16 * fbm2(n2, x * 0.045, z * 0.045, 3) + 0.9 * Math.max(0, fbm2(n1, x * 0.016, z * 0.016, 2) - 0.1) * smooth(22, 60, d)) * (0.15 + 0.85 * soft);
  p += fbm2(n4, x * 0.3, z * 0.3, 2) * 0.035;
  if (d < 5) p = p + (1.18 - p) * (1 - smooth(1.5, 5, d));
  if (e < 0.97) return p;
  // the wall stands on the platform's brink: outside it the ground drops at once, then runs out into the valley
  p -= 6.5 * smooth(1.0, 1.035, e);
  const out = smooth(1.0, 1.4, e);
  return p * (1 - out) + valley(x, z) * out;
}
