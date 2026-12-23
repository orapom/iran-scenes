// The ground of Salman Park: a smooth lie of the land through spot heights (the elevation model of the region, eased where the photos show level
// paving; NOTES.md "Salman Park"), and the tops of what is laid on it. Everything here is asked for by field.js, land.js and parts.js.
import { polyDist, near2, onLine } from './field.js';
import * as S from './salman-plan.js';
import { smooth, lerp } from './noise.js';
const SPOT = [[-150, 226, 12.2], [-166, 238, 11.7], [-158, 250, 10.7], [-136, 212, 12.6], [-128, 205, 12.9], [-134, 238, 11], [-118, 236, 10.2], [-108, 255, 9.5], [-88, 212, 13.7], [-100, 206, 13.2], [-112, 196, 13.4], [-104, 222, 11.8], [-78, 236, 11.6], [-62, 212, 13.4], [-58, 236, 12], [-48, 258, 10.6], [-81, 262, 8.9], [-81, 280, 8.6], [-112, 286, 8.8], [-135, 276, 9.6], [-140, 255, 10.5],
  [-95, 296, 8.3], [-92, 312, 8], [-72, 306, 7.9], [-72, 330, 7], [-45, 292, 8], [-40, 318, 6.9], [-26, 300, 8.8], [-8, 310, 8.6], [6, 326, 8], [-16, 335, 6.4], [-45, 345, 5.6], [-60, 352, 4.8], [-62, 372, 3], [-58, 388, 2], [-38, 362, 4.6], [-18, 372, 4.7], [6, 360, 5.7], [24, 378, 5.2], [44, 372, 5.6], [0, 392, 3.4], [28, 397, 3.4], [44, 402, 2.7], [62, 398, 3.4], [56, 416, 2.4],
  [-36, 408, 1.1], [-48, 424, 1], [-62, 430, 0.9], [-44, 440, 0.8], [-22, 420, 1.6], [-4, 414, 2.3], [-98, 352, 5.6], [-92, 372, 4], [-98, 392, 3], [-96, 412, 2.1], [-88, 436, 1], [-60, 458, 0.2], [-30, 452, 0.6], [10, 441, 1.2], [-20, 466, 0.4], [-50, 491, -0.1], [-78, 514, -0.5], [-98, 520, -0.4], [-108, 456, 0.9], [-112, 500, -0.2], [-140, 480, 0.8], [-150, 442, 2.3], [-178, 462, 1.6], [-192, 446, 2.8], [-130, 405, 3.6], [-122, 378, 4.6],
  [-150, 352, 6.6], [-128, 330, 7.2], [-112, 330, 6.8], [-160, 300, 9.2], [-190, 280, 10.2], [-215, 290, 10], [-202, 410, 4.4], [-222, 420, 4], [-178, 385, 5.4], [-168, 325, 8], [24, 412, 2.1], [30, 340, 7.6], [-20, 288, 9.4], [-150, 285, 9.6]];
const G = 3, memo = new Map(), node = (i, j) => { const k = i * 4096 + j; let v = memo.get(k); if (v === undefined) { const x = i * G, z = j * G; let w = 1e-9, s = 0; for (const p of SPOT) { const q = ((x - p[0]) ** 2 + (z - p[1]) ** 2) / 260, e = Math.exp(-q) + 1e-3 / (1 + q * q * q); w += e; s += e * p[2]; } memo.set(k, v = s / w); } return v; };
const plainY = (x, z) => { const u = x / G, v = z / G, i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j; return lerp(lerp(node(i, j), node(i + 1, j), a), lerp(node(i, j + 1), node(i + 1, j + 1), a), b); };
const T = S.PSTAIR, TL = Math.hypot(T.b[0] - T.a[0], T.b[1] - T.a[1]), TU = [(T.b[0] - T.a[0]) / TL, (T.b[1] - T.a[1]) / TL];
// along the stair (0 at its head) and across it
export const onPStair = (x, z) => { const dx = x - T.a[0], dz = z - T.a[1]; return [dx * TU[0] + dz * TU[1], dx * TU[1] - dz * TU[0]]; };
export const STAIR_LEN = TL, STAIR_DIR = TU;
// the level the paving lies on
export function salmanY(x, z) {
  let y = plainY(x, z);
  if (x > -140 && x < -108 && z > 206 && z < 246) { const [s, d] = onPStair(x, z), k = smooth(6.8, 3.3, Math.abs(d)) * smooth(28, 10, s); if (s > -2.5) y = lerp(y, s < 0 ? T.y0 : s < TL ? lerp(T.y0, T.y1, s / TL) - 0.75 : T.y1 - 0.05 * (s - TL), k * smooth(-2.5, -0.5, s)); }
  const p = polyDist(S.PITCH, x, z); if (p < 8) y = lerp(0.95, y, smooth(1.5, 8, p));
  const c = Math.hypot(x - S.PLAYRING.x, z - S.PLAYRING.z); if (c < 24) y = lerp(8.75, y, smooth(S.PLAYRING.r + 0.6, 24, c)); return y;
}
export const inSalman = (x, z) => near2(S.ZONE, x, z, 0);
// how far the park's own level holds against the land round it
export const salmanW = (x, z) => (z < 188 || x < -236 || x > 74 || z > 538 ? 0 : near2(S.ZONE, x, z, 0) ? smooth(0, 11, -polyDist(S.ZONE, x, z)) : 0);
// the coarse sheets of land.js are drawn this much lower under the park's own ground
export const salmanSunk = (x, z) => (z < 188 || !near2(S.ZONE, x, z, 0) ? 0 : 1.5 * smooth(1.2, 5, -polyDist(S.ZONE, x, z)));
export const KIND = { is: '' };
const o = {}, AD = Math.hypot(S.AXIS[1][0] - S.AXIS[0][0], S.AXIS[1][1] - S.AXIS[0][1]), AU = [(S.AXIS[1][0] - S.AXIS[0][0]) / AD, (S.AXIS[1][1] - S.AXIS[0][1]) / AD];
export const AXIS_LEN = AD, AXIS_U = AU;
export const onAxis = (x, z) => { const dx = x - S.AXIS[0][0], dz = z - S.AXIS[0][1]; return [dx * AU[0] + dz * AU[1], dx * -AU[1] + dz * AU[0]]; };   // along it; across it, + to the north-west
export const axisAt = (s, d) => [S.AXIS[0][0] + s * AU[0] - d * AU[1], S.AXIS[0][1] + s * AU[1] + d * AU[0]];
// the median's planted pieces: [from, to] along the axis, a way through between them
export const MEDIAN_P = [[2, 38], [41, 74], [77, 112], [115, AD - 2]];
export const inMedian = (x, z, m = 0) => { const [s, d] = onAxis(x, z); return Math.abs(d) < S.AX.half + m && MEDIAN_P.some(([a, b]) => s > a - m && s < b + m); };
// tier of the stone seats at a place: height over the paving, or 0
export function seatH(x, z) { if (x < -122 || x > -72 || z < 286 || z > 342) return 0; for (const L of S.SEATS) { onLine(L, x, z, o); if (o.s <= 0 || o.s >= L.length - 1.0001) continue; if (o.d > 0 && o.d < S.TIER.n * S.TIER.w) return (Math.floor(o.d / S.TIER.w) + 1) * S.TIER.h; } return 0; }
export const LIFT = 0.16;
// where one stands: undefined outside the park. KIND.is tells on what
export function salmanTop(x, z, base) {
  if (z < 188 || x < -236 || x > 74 || !inSalman(x, z)) return undefined; const y = base(x, z); KIND.is = 'earth';
  const [s, d] = x < -120 && z < 222 ? onPStair(x, z) : [-9, 0]; if (s >= 0 && s < TL && Math.abs(d) < T.w / 2) { KIND.is = 'stone'; return T.y0 - Math.ceil(s / TL * T.n) * (T.y0 - T.y1) / T.n; }
  const h = seatH(x, z); if (h) { KIND.is = 'stone'; return y + 0.06 + h; }
  if (polyDist(S.PITCH, x, z) < 1.5) { KIND.is = 'pitch'; return y + 0.13; }
  if (inMedian(x, z)) { KIND.is = 'turf'; return y + 0.28; }
  for (const P of S.LAWN_LIST) if (near2(P, x, z, 0)) { KIND.is = 'turf'; return y + LIFT; }
  for (const P of S.RED_BEDS) if (near2(P, x, z, 0)) { KIND.is = 'bed'; return y + 0.1; }
  if (Math.hypot(x - S.PLAYRING.x, z - S.PLAYRING.z) < S.PLAYRING.r || near2(S.PROM_STONE[0], x, z, 0) || near2(S.PAVED, x, z, 0) || S.COURTS.some((P) => near2(P, x, z, 0))) KIND.is = 'stone';
  return y + 0.07;
}
