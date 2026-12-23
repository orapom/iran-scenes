// The plan of the valley floor, read out of plan-data.js: what the land is used for at a place, the fields' own lattice of trees, houses and lone trees by tiles.
// One lattice for everything, so that the trees one walks among, the pictures of them farther off and the crowns painted on the ground beyond stand in the same rows.
import { FARM, GRID, HOUSES, LANES, SHRUBS, STREETS } from './plan-data.js';
import { RIVER } from '../../shapur-cave/osm.js';
import { E0, S0 } from '../world/frame.js';
export { GRID, HOUSES, LANES, STREETS };
const bytes = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
export const TURN = -0.38, ROW = 6.2, STEP = 5.4;      // the rows run with the valley (about 68 degrees east of north); metres between rows and between trees
export const WATER = RIVER.map(([e, s]) => [e + E0, s + S0]);
export const h2 = (i, j) => { let n = Math.imul(i, 374761393) + Math.imul(j, 668265263); n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
export const lineAt = (P, x, z, r) => { let b = r; for (let i = 1; i < P.length; i++) { const [p, q] = P[i - 1], u = P[i][0] - p, v = P[i][1] - q; if (x < Math.min(p, p + u) - b || x > Math.max(p, p + u) + b || z < Math.min(q, q + v) - b || z > Math.max(q, q + v) + b) continue; const t = Math.min(1, Math.max(0, ((x - p) * u + (z - q) * v) / (u * u + v * v || 1))); b = Math.min(b, Math.hypot(x - p - t * u, z - q - t * v)); } return b; };
// 270: nobody has drawn the fields of that time. A few open and green ones close to the water are assumed, none of today's orchards and grid of lanes
const made = {};
export function farm(era) {
  const key = era === 'complete' ? 'complete' : 'today'; if (made[key]) return made[key]; const { w, h, x0, z0, d } = GRID, A = new Uint8Array(w * h), B = bytes(FARM); let k = 0;
  for (let i = 0; i < B.length;) { const c = B[i] >> 5; let n = B[i] & 31; if (n === 31) { n = B[i + 1] * 256 + B[i + 2]; i += 3; } else i++; A.fill(c, k, k + n + 1); k += n + 1; }
  if (key === 'complete') for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const q = j * w + i; if (!A[q]) continue; const x = x0 + (i + 0.5) * d, z = z0 + (j + 0.5) * d, a = Math.floor((x * 0.93 - z * 0.37) / 95), b = Math.floor((x * 0.37 + z * 0.93) / 70), r = h2(a, b); A[q] = r < 0.5 && lineAt(WATER, x, z, 240) < 200 ? (r < 0.17 ? 2 : 3) : 0; }
  return (made[key] = A);
}
export const use = (F, x, z) => { const i = Math.floor((x - GRID.x0) / GRID.d), j = Math.floor((z - GRID.z0) / GRID.d); return i < 0 || j < 0 || i >= GRID.w || j >= GRID.h ? 0 : F[j * GRID.w + i]; };
const C = Math.cos(TURN), S = Math.sin(TURN);
export const parcel = (u, v) => [Math.floor(u / 86), Math.floor(v / 118)];
// the trees of one block of 124.2 (20 rows) x 124: [x, z, size, turn, tone, young?]
export function treesIn(F, a, b, free) {
  const L = []; for (let i = a * 20; i < a * 20 + 20; i++) for (let j = b * 23; j < b * 23 + 23; j++) {
    const v = (i + 0.5) * ROW, u = (j + 0.5) * STEP, r = h2(i, j), q = h2(j + 911, i), x = u * C - v * S + (r - 0.5) * 0.7, z = u * S + v * C + (q - 0.5) * 0.7, c = use(F, x, z); if (c !== 1 && c !== 4) continue; if (r > 0.95 || !free(x, z)) continue;
    const [pu, pv] = parcel(u, v), t = h2(pu, pv + 77), age = c === 4 ? 0.42 : 0.8 + 0.45 * t; L.push([x, z, age * (0.85 + 0.35 * q), r * 40, 0.82 + 0.3 * h2(pu + 5, pv) + 0.25 * (q - 0.5), c === 4]); }
  return L;
}
export const block = (x, z) => [Math.floor((-x * S + z * C) / (ROW * 20)), Math.floor((x * C + z * S) / (STEP * 23))];
let lone = null;
export function shrubs() { if (lone) return lone; const B = new Uint16Array(bytes(SHRUBS).buffer); lone = []; for (let i = 0; i < B.length; i += 3) lone.push([B[i] + 1400, -B[i + 1], B[i + 2] / 20]); return lone; }
