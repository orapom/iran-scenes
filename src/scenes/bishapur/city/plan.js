// The complete city's plan: the blocks between the street lines (outline.js), cut into house plots and walled gardens, and
// the open square round the columns. Which plot is a garden, how
// big each house is and where its door stands is made up (no ordinary house has been published, NOTES.md); the streets, the
// walls are not. Everything in the city grid's frame (u, v).
import { RING, GATES, US, VS, widthU, widthV, inPoly, edgeDist, uv, xz, MAINU, mainU } from '../outline.js';
import { CAM } from '../site.js';
import { FIRE } from '../west/plan.js';

const D2R = Math.PI / 180;
export function rng(a) { return () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

// ---- the ground round the columns: they stood where the two main streets met (the encyclopaedia, NOTES.md), beside the one that runs to the
// bridge. No source gives the size of the open ground there or says what stood on it in 270 (the rooms dug there are of Islamic times: rooms/plan.js).
// ASSUMED: a bay S of the cross street and W of the main one, as deep as the monument and a way round it need. [u0, v0, u1, v1], the cross street included
export const SQUARE = [-30, -17.5, 17.7, 12];
const inSquare = (u, v, m = 0) => u > SQUARE[0] - m && u < SQUARE[2] + m && v > SQUARE[1] - m && v < SQUARE[3] + m, CU = uv(CAM.x, CAM.z);
// the palace and the temple keep their own ground (their walls and rooms are in ../palace/ and ../temple/)
export const ROYAL = [430, 66, 668, 236];
const HEAD = GATES[2].at;   // open ground inside the bridge gate, over to the cross street
const FU = uv(...FIRE.A);   // the open yard round the four-arched building in the W (its size is assumed)
const taken = (u, v) => Math.max(Math.abs(u - FU[0]), Math.abs(v - FU[1])) < 12.5 || (v < HEAD[1] + 42 && u > HEAD[0] - 14 && u < mainU(v) + 6) || Math.hypot(u - CU[0], v - CU[1]) < 7 || (u > ROYAL[0] && u < ROYAL[2] && v > ROYAL[1] && v < ROYAL[3]);

// the animals (complete.js): [x, z, turn (compass bearing they face), size, loaded, tone], and the well: x, z, bearing. Placed in the streets' frame: a small caravan on
// its way to the bridge, a donkey in the bay, one at the well, others by the way
const put = (u, v, ...q) => [...xz(u, v).map((c) => Math.round(c * 100) / 100), ...q];
export const DONKEYS = [put(-6.6, 6.2, 20, 1, 1, 1), put(8.0, -4.3, 95, 0.96, 0, 0.85), put(-25, 4.5, 60, 1.02, 1, 1.12), put(-1.2, -14.6, 238, 0.98, 1, 0.95), put(24.6, -31, 145, 1, 1, 1.05)], CAMELS = [put(21.0, 0.5, 323, 1, 1, 1), put(21.4, 5.4, 326, 0.97, 1, 0.9), put(21.9, 10.6, 322, 1.02, 1, 1.08)];
export const WELL = put(11, -1.2, 150);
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
    const cu = (k) => (Us[k][0] === MAINU ? mainU((Vs[j][0] + Vs[j + 1][0]) / 2) : Us[k][0]), box = [cu(i) + Us[i][1], Vs[j][0] + Vs[j][1], cu(i + 1) - Us[i + 1][1], Vs[j + 1][0] - Vs[j + 1][1]]; id = j < OLD ? i * OLD + j + 1 : 1000 + i; if (box[2] - box[0] < 12 || box[3] - box[1] < 12) continue;
    const R = rng(7000 + id * 31), near = Math.hypot(Math.max(box[0], -box[2], 0), Math.max(box[1], -box[3], 0)) < 60, list = [], max = near ? 21 : 31, Q = SQUARE;
    if (box[0] < Q[0] && box[2] > 0 && box[1] < 0 && box[3] > Q[3]) { split([box[0], box[1], Q[0], box[3]], [1, 1, 0, 1], R, max, list); split([Q[0] + 0.01, Q[3], box[2], box[3]], [0, 1, 1, 1], R, max, list); }   // (the bay cut out of its block)
    else split(box, [1, 1, 1, 1], R, max, list);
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
const inPlot = (p, u, v) => { for (const k of chunks()) { const b = k.box; if (u < b[0] || u > b[2] || v < b[1] || v > b[3]) continue; for (const q of k.plots) if (q !== p && u > q.r[0] && u < q.r[2] && v > q.r[1] && v < q.r[3]) return true; } return false; };
export function openRun(p, i) {
  const [a, b, c, d] = p.r, L = i % 2 ? c - a : d - b, n = Math.ceil(L / 0.8); if (p.st[i]) return [0, L]; let s = -1, best = null;
  for (let k = 0; k <= n; k++) { const t = L * k / n, u = i === 0 ? a - 0.9 : i === 2 ? c + 0.9 : a + t, v = i === 1 ? b - 0.9 : i === 3 ? d + 0.9 : b + t, on = !inPlot(p, u, v); if (on && s < 0) s = t; if (s >= 0 && (!on || k === n)) { const e = on ? t : t - 0.8; if (e - s > 3 && (!best || e - s > best[1] - best[0])) best = [s, e]; s = -1; } }
  return best;
}
// free ground for a few weeds and pebbles near the columns; m: 1 only at the wall feet
export function free(x, z, m) { const [u, v] = uv(x, z); if (Math.hypot(x, z) < 4.6) return false; if (m && (inSquare(u, v, -1.5) || Math.abs(u - mainU(v)) < 4.3 || Math.abs(v + 12) < 4.3)) return false; for (const c of chunks()) { const b = c.box; if (u > b[0] - 1 && u < b[2] + 1 && v > b[1] - 1 && v < b[3] + 1) for (const p of c.plots) if (u > p.r[0] - 0.2 && u < p.r[2] + 0.2 && v > p.r[1] - 0.2 && v < p.r[3] + 0.2) return false; } return true; }
