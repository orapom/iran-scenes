// The complete city's plan: the blocks between the street lines (outline.js), cut into house plots and walled gardens, and
// the rows of vaulted rooms round the columns at the places where they were dug (dig.js). Which plot is a garden, how
// big each house is and where its door stands is made up (no ordinary house has been published, NOTES.md); the streets, the
// walls and the dug rooms are not. Everything in the city grid's frame (u, v).
import { RING, GATES, US, VS, widthU, widthV, inPoly, edgeDist, uv } from '../outline.js';
import { BLOCKS, STREET } from '../dig.js';
import { CAM } from '../site.js';

const D2R = Math.PI / 180, T15 = 15 * D2R;
export function rng(a) { return () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

// ---- the vaulted rows round the columns: origin, turn, rooms at a 3 m pitch, length; open: the end with the doors
const row = (b, open) => { const [u, v] = uv(b.x, b.z); return { u, v, phi: T15, n: b.n, len: b.len, open }; };
const S = BLOCKS[1], at = uv(S.x + 2.3 * Math.sin(70 * D2R) + 1.6 * Math.sin(160 * D2R), S.z - 2.3 * Math.cos(70 * D2R) - 1.6 * Math.cos(160 * D2R)), P70 = 70 * D2R;
export const ROWS = [
  row(BLOCKS[0], 'A'),
  // the S row takes the line of its one standing vault (bearing 125, its door to the NW: b041)
  { u: at[0] + 1.5 * Math.sin(P70), v: at[1] - 1.5 * Math.cos(P70), phi: P70, n: 3, len: 6.6, open: 'A' },
  row(BLOCKS[2], 'A'), row(BLOCKS[3], 'A'), row(BLOCKS[4], 'B'), row(BLOCKS[5], 'A'),
  // (the first two rooms of the inner SW row are left out: whole, they would hide the monument from the set view, NOTES.md)
  row({ ...BLOCKS[6], x: BLOCKS[6].x + 6 * Math.sin(160 * D2R), z: BLOCKS[6].z - 6 * Math.cos(160 * D2R), n: 2 }, 'B'),
];
export function rowDist(u, v) { let d = 1e9; for (const r of ROWS) { const c = Math.cos(r.phi), s = Math.sin(r.phi), a = (u - r.u) * c + (v - r.v) * s, b = -(u - r.u) * s + (v - r.v) * c; const x = Math.max(-0.5 - a, a - r.len - 0.5), y = Math.max(-0.45 - b, b - r.n * 3 - 0.45); d = Math.min(d, x > 0 && y > 0 ? Math.hypot(x, y) : Math.max(x, y)); } return d; }
const OPEN = STREET.map(([x, z]) => uv(x, z)), CU = uv(CAM.x, CAM.z);
// the palace and the temple keep their own ground (their walls and rooms are in ../palace/ and ../temple/)
export const ROYAL = [430, 66, 668, 236];
const HEAD = GATES[2].at;   // open ground inside the bridge gate, over to the cross street
const taken = (u, v) => (v < HEAD[1] + 42 && u > HEAD[0] - 14 && u < 33) || rowDist(u, v) < 3.2 || inPoly(OPEN, u, v) || Math.hypot(u - CU[0], v - CU[1]) < 11 || (u > ROYAL[0] && u < ROYAL[2] && v > ROYAL[1] && v < ROYAL[3]);

// the animals of the square (complete.js): [x, z, turn (compass bearing they face), size, loaded, tone]; the well: x, z, bearing
export const DONKEYS = [[-1.4, -7.3, 200, 1, 1, 1], [-6.6, -7.4, 60, 0.96, 0, 0.85], [11.7, -0.2, 330, 1.02, 1, 1.12], [-21.5, 9.5, 20, 0.98, 1, 0.95], [-2.0, -30.5, 170, 1, 1, 1.05]], CAMELS = [[5.6, -6.6, 255, 1, 1, 1], [26.2, -40.2, 250, 0.96, 0, 0.88], [22.5, -44.5, 340, 1, 1, 1.08]];
export const WELL = [-5.4, -11.2, 150];
// ---- the plots of one block; st: which of its sides (u0, v0, u1, v1) lie on a street or lane
function split(r, st, R, max, out) {
  const w = r[2] - r[0], d = r[3] - r[1], big = Math.max(w, d);
  if (big <= max * (0.8 + R() * 0.35) || big < 27) { out.push({ r, st }); return; }
  const k = 0.38 + R() * 0.24; let U = w > d;
  // a lane must come out on a street: cut the other way when it would end between back walls
  const needs = (V) => { const i = V ? 2 : 3, j = V ? 0 : 1, a = st.some((x, q) => x && q !== i), b = st.some((x, q) => x && q !== j); return big > 46 || !a || !b; }, out2 = (V) => (V ? st[1] || st[3] : st[0] || st[2]);
  if (needs(U) && !out2(U) && Math.min(w, d) > 20) U = !U;
  const m = U ? r[0] + w * k : r[1] + d * k, a = [...r], b = [...r], sa = [...st], sb = [...st];
  const i = U ? 2 : 3, j = U ? 0 : 1; sa[i] = 0; sb[j] = 0;
  const lane = big > 46 || !sa.some(Boolean) || !sb.some(Boolean), g = lane ? 1.35 : 0.01; if (lane) sa[i] = sb[j] = 1;
  a[i] = m - g; b[j] = m + g; split(a, sa, R, max, out); split(b, sb, R, max, out);
}
let CHUNKS = null;
// the city's blocks: [{ box: [u0, v0, u1, v1], plots: [{ r, st, kind: 'house' | 'garden', seed, view }] }]
export function chunks() {
  if (CHUNKS) return CHUNKS;
  const L = (list, w, lo, hi) => [[lo, 20], ...list.map((x) => [x, w(x) / 2]), [hi, 20]], Us = L(US, widthU, -760, 700), Vs = L(VS, widthV, -545, 610), out = [], OLD = 12; let id = 0;   // (OLD: rows of blocks before the wall moved out to the river and the ditch: the numbers, and with them the houses, stay as they were)
  for (let i = 0; i < Us.length - 1; i++) for (let j = 0; j < Vs.length - 1; j++) {
    const box = [Us[i][0] + Us[i][1], Vs[j][0] + Vs[j][1], Us[i + 1][0] - Us[i + 1][1], Vs[j + 1][0] - Vs[j + 1][1]]; id = j < OLD ? i * OLD + j + 1 : 1000 + i; if (box[2] - box[0] < 12 || box[3] - box[1] < 12) continue;
    const R = rng(7000 + id * 31), near = Math.hypot(Math.max(box[0], -box[2], 0), Math.max(box[1], -box[3], 0)) < 60, list = []; split(box, [1, 1, 1, 1], R, near ? 21 : 31, list);
    const plots = [];
    for (const p of list) {
      const [a, b, c, d] = p.r, cu = (a + c) / 2, cv = (b + d) / 2; let ok = c - a > 9 && d - b > 9;
      for (let x = 0; ok && x <= 4; x++) for (let y = 0; ok && y <= 4; y++) { const u = a + (c - a) * x / 4, v = b + (d - b) * y / 4; if (taken(u, v)) ok = false; else if ((x % 4 === 0 && y % 4 === 0) && (!inPoly(RING, u, v) || edgeDist(RING, u, v) < 14)) ok = false; }
      if (!ok) continue;
      const far = Math.hypot(cu, cv), g = R(), brg = Math.atan2(cv - CU[1], cu - CU[0]) / D2R;
      // houses lie scattered among gardens (the medieval account): more gardens towards the walls. view: in the line from the
      // columns to the palace and the gorge the houses keep to one storey
      plots.push({ r: p.r, st: p.st, kind: g < Math.min(0.55, 0.14 + far / 900) ? 'garden' : 'house', seed: Math.floor(R() * 1e9), view: far < 230 && (brg > 5 && brg < 30 || far < 34 && brg > -8 && brg < 62), eye: Math.hypot(cu - CU[0], cv - CU[1]) });
    }
    if (plots.length) out.push({ id, box, plots });
  }
  return (CHUNKS = out);
}
// the open stretch of side i of a plot, [from, to] along it: what faces a street, a lane or the square and not another wall; null if none
const inPlot = (p, u, v) => { if (rowDist(u, v) < 0.4) return true; for (const k of chunks()) { const b = k.box; if (u < b[0] || u > b[2] || v < b[1] || v > b[3]) continue; for (const q of k.plots) if (q !== p && u > q.r[0] && u < q.r[2] && v > q.r[1] && v < q.r[3]) return true; } return false; };
export function openRun(p, i) {
  const [a, b, c, d] = p.r, L = i % 2 ? c - a : d - b, n = Math.ceil(L / 0.8); if (p.st[i]) return [0, L]; let s = -1, best = null;
  for (let k = 0; k <= n; k++) { const t = L * k / n, u = i === 0 ? a - 0.9 : i === 2 ? c + 0.9 : a + t, v = i === 1 ? b - 0.9 : i === 3 ? d + 0.9 : b + t, on = !inPlot(p, u, v); if (on && s < 0) s = t; if (s >= 0 && (!on || k === n)) { const e = on ? t : t - 0.8; if (e - s > 3 && (!best || e - s > best[1] - best[0])) best = [s, e]; s = -1; } }
  return best;
}
// free ground for a few weeds and pebbles near the columns; m: 1 only at the wall feet
export function free(x, z, m) { const [u, v] = uv(x, z); const d = rowDist(u, v); if (d < 0.25 || Math.abs((x - z) * 0.7071) < 3.7 && Math.abs((x + z) * 0.7071) < 3.4) return false; if (m && d > 1.1) return false; for (const c of chunks()) { const b = c.box; if (u > b[0] - 1 && u < b[2] + 1 && v > b[1] - 1 && v < b[3] + 1) for (const p of c.plots) if (u > p.r[0] - 0.2 && u < p.r[2] + 0.2 && v > p.r[1] - 0.2 && v < p.r[3] + 0.2) return false; } return true; }
