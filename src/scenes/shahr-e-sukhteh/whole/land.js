// The land about 2500 BC: y = then(x, z, res). The mound of today with its later gullies closed, the lake in the hollow west of
// Building 33 full, a shallow pond in the second hollow, the river arm on the north-east, pools in the western lowland. What of this is
// known and what is ours: README.md, "Known / inferred"; places and depths: PLAN.md, "The city of 2500 BC".
import { before as now, inNear } from '../land/height.js';
import { NEAR } from '../relief.js';
import { noise2 } from '../../../tex.js';
const ss = (a, b, v) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); }, nA = noise2(3301, 256), nB = noise2(887, 256);
export const LAKE = { y: 4.35, ring: [[-96, -604], [-86, -648], [-52, -668], [-8, -672], [30, -664], [40, -628], [30, -584], [30, -540], [42, -500], [52, -474], [38, -446], [10, -418], [-6, -408], [-28, -432], [-54, -470], [-76, -520], [-90, -562]] };
export const POND = { y: 1.9, ring: [[206, -138], [238, -143], [278, -139], [298, -112], [296, -44], [290, 34], [286, 92], [264, 88], [232, 42], [206, -16], [192, -88]] };
export const RIVER = { y: -0.55, w: 21, line: [[2600, 860], [2150, 420], [1760, 60], [1420, -230], [1180, -520], [930, -800], [640, -1010], [300, -1150], [-60, -1290], [-420, -1520], [-800, -1840], [-1250, -2150], [-1800, -2420]] };
export const MARSH = [-1250, -760, 480, 560];   // x, z, half-lengths: the lowland west of the mound, where the satellite image shows pale flood silt
function ringDist(R, x, z) { let e = 1e9, s = -1; for (let a = 0, b = R.length - 1; a < R.length; b = a++) { const dx = R[b][0] - R[a][0], dz = R[b][1] - R[a][1], px = x - R[a][0], pz = z - R[a][1], t = Math.min(1, Math.max(0, (px * dx + pz * dz) / (dx * dx + dz * dz))); e = Math.min(e, (px - dx * t) ** 2 + (pz - dz * t) ** 2); if (R[a][1] > z !== R[b][1] > z && px < dx * pz / dz) s = -s; } return Math.sqrt(e) * s; }
const box = (R, m) => [Math.min(...R.map((p) => p[0])) - m, Math.min(...R.map((p) => p[1])) - m, Math.max(...R.map((p) => p[0])) + m, Math.max(...R.map((p) => p[1])) + m];
for (const L of [LAKE, POND]) L.box = box(L.ring, 60);
const wob = (x, z) => (nA(x * 0.05, z * 0.05) - 0.5) * 16 + (nB(x * 0.22, z * 0.22) - 0.5) * 3;
export const shore = (L, x, z) => { const b = L.box; return x < b[0] || x > b[2] || z < b[1] || z > b[3] ? -99 : ringDist(L.ring, x, z) + wob(x, z); };   // > 0 in the water
export function river(x, z) { let e = 1e9; const P = RIVER.line; if (x < -2000 || z > 1000 || z < -2700 || (x < 0 && z > -1000)) return 1e4; for (let i = 1; i < P.length; i++) { const a = P[i - 1], dx = P[i][0] - a[0], dz = P[i][1] - a[1], t = Math.min(1, Math.max(0, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz))); e = Math.min(e, (x - a[0] - dx * t) ** 2 + (z - a[1] - dz * t) ** 2); } return Math.sqrt(e) + (nA(x * 0.012 + 5, z * 0.012) - 0.5) * 90 * (e < 4e5 ? 1 : 0); }
export const marsh = (x, z) => { const u = (x - MARSH[0]) / MARSH[2], v = (z - MARSH[1]) / MARSH[3], q = u * u + v * v; return q > 1.2 ? 0 : ss(1.15, 0.6, q); };
const pool = (x, z) => nA(x * 0.0125 + 40, z * 0.0125) * 0.7 + nB(x * 0.05, z * 0.05) * 0.3;
// the mound without its gullies: closed (highest, then lowest of the neighbours within 20 m), then softened
const { x0, z0, d, nx, nz } = NEAR; let M = null;
function mound() {
  let a = new Float32Array(nx * nz); for (let j = 2; j < nz - 3; j++) for (let i = 2; i < nx - 3; i++) a[j * nx + i] = now(x0 + i * d, z0 + j * d, 20);
  const pass = (a, f) => { const o = a.slice(), t = a.slice(); for (let j = 2; j < nz - 2; j++) for (let i = 2; i < nx - 2; i++) { const q = j * nx + i; o[q] = f(a[q - 2], a[q - 1], a[q], a[q + 1], a[q + 2]); } for (let j = 2; j < nz - 2; j++) for (let i = 2; i < nx - 2; i++) { const q = j * nx + i; t[q] = f(o[q - 2 * nx], o[q - nx], o[q], o[q + nx], o[q + 2 * nx]); } return t; };
  a = pass(a, Math.max); a = pass(a, Math.min); a = pass(a, (p, q, r, s, t) => (p + 4 * q + 6 * r + 4 * s + t) / 16); return pass(a, (p, q, r, s, t) => (p + 4 * q + 6 * r + 4 * s + t) / 16);
}
const cub = (a, b, c, e, t) => b + 0.5 * t * (c - a + t * (2 * a - 5 * b + 4 * c - e + t * (3 * (b - c) + e - a)));
export function then(x, z, res = 0) {
  let h; M ||= mound();
  if (inNear(x, z) && x > x0 + 3 * d && z > z0 + 3 * d) {
    const u = (x - x0) / d, v = (z - z0) / d, i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j, q = j * nx + i, r = (k) => cub(M[k - 1], M[k], M[k + 1], M[k + 2], a); h = cub(r(q - nx), r(q), r(q + nx), r(q + 2 * nx), b);
    if (h < 2.2) h = Math.max(h, 0.05 + (nA(x * 0.03, z * 0.03) - 0.5) * 0.3 + h * 0.4 * ss(0.2, 2.2, h) + Math.max(0, h) * 0.5);
  } else { h = now(x, z, Math.max(res, 3)); if (x * x + z * z < 9e6) h = Math.max(h * 0.4, -0.12) + 0.05; }
  // the ground of the walled compound of the Central Quarters, levelled by its builders, and the edge of the hollow south of it before the rain ate it back (both ours; known.js)
  if (x > 225 && x < 375 && z > -335 && z < -120) { const cx = x - 300, cz = z + 249, c = 0.996, s = 0.088, u = cx * c - cz * s, v = cx * s + cz * c, du = Math.max(0, Math.abs(u) - 36), d = Math.hypot(du, Math.max(0, Math.abs(v) - 48)); h += (12.2 - h) * ss(30, 5, d); if (v > 48) h = Math.max(h, 12.2 - 0.16 * (v - 48) - Math.max(0, du - 12) * 0.3); }
  for (const L of [LAKE, POND]) { const e = shore(L, x, z); if (e < -45) continue; h = e > 0 ? Math.min(h, L.y - 0.06 - Math.min(L === LAKE ? 2.2 : 0.7, e * 0.09)) : Math.max(Math.min(h, L.y + 0.04 - e * 0.13), L.y + Math.min(0.45, 0.02 - e * 0.05)) * ss(-45, -14, e) + h * (1 - ss(-45, -14, e)); }
  if (h < 2) { const e = river(x, z) - RIVER.w; if (e < 24) h = Math.min(h, e < 0 ? RIVER.y - 0.1 - Math.min(1.7, -e * 0.16) : RIVER.y - 0.05 + e * 0.11); const m = marsh(x, z); if (m > 0) { const p = pool(x, z) - 0.5 + (m - 1) * 0.35; h = h * (1 - m * 0.7) - 0.28 * m - 1.0 * ss(0.02, 0.14, p); } }
  if (res < 3) h += (nB(x * 0.11, z * 0.11) - 0.5) * 0.16 * ss(3, 1, res); if (res < 0.8) h += (nA(x * 0.55, z * 0.55) - 0.5) * 0.07 * ss(0.8, 0.3, res); if (res < 0.2) h += (nB(x * 2.3, z * 2.3) - 0.5) * 0.022;
  return h;
}
