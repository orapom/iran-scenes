// Heights of the park's north-west half: an even fall along the promenade and a slight rise towards the mountain, both fitted to the elevation
// tiles (30 m samples, noisy by 2-3 m, hence smoothed); behind the slope's foot the tiles themselves. And what is laid on that ground: ways, lawns,
// platforms, promenade, storm ditch, in the order one walks on them.
import { dem, floorY, inPoly, near2, onLine } from './field.js';
import { smooth, lerp, vn3 } from './noise.js';
import * as N from './north-plan.js';
import { offset } from './kit.js';
// along (from the car park to the north-west) and across (from the town to the mountain)
export const alongN = (x, z) => (-228 - x) * 0.66 + (26 - z) * 0.751, acrossN = (x, z) => 0.751 * (x + 228) - 0.66 * (z - 26);
const RISE = [[-100, 17.6], [0, 19.2], [50, 20.6], [100, 21.9], [160, 23.1], [200, 24.2], [240, 26.1], [280, 28.6], [320, 31.3], [360, 33.6], [400, 35.3], [440, 36.8], [480, 38.6], [520, 41], [560, 43.2], [640, 47]];
function rise(s) { const L = RISE; let i = 1; while (i < L.length - 2 && s > L[i + 1][0]) i++; const p = L[i], q = L[i + 1], h = q[0] - p[0], t = Math.max(0, (s - p[0]) / h), m = (j) => (L[Math.min(L.length - 1, j + 1)][1] - L[Math.max(0, j - 1)][1]) / (L[Math.min(L.length - 1, j + 1)][0] - L[Math.max(0, j - 1)][0]) * h, t2 = t * t, t3 = t2 * t; return (2 * t3 - 3 * t2 + 1) * p[1] + (t3 - 2 * t2 + t) * m(i) + (3 * t2 - 2 * t3) * q[1] + (t3 - t2) * m(i + 1); }
const far = (s) => 96 + s * 0.16, o = {}, f = {};
// how much this half's own height holds at a place, 0 .. 1
export function northW(x, z) { if (x > -200) return 0; const s = alongN(x, z), t = acrossN(x, z); return smooth(-200, -216, x) * smooth(-80, -56, t) * smooth(625, 585, s) * smooth(far(s) + 14, far(s) - 16, t) * smooth(-60, 10, s); }
export const footD = (x, z) => -onLine(N.HILL_FOOT, x, z, f).d;   // > 0 on the mountain
export function northH(x, z, c) {
  const s = alongN(x, z), t = acrossN(x, z), base = lerp(floorY(x, z), rise(s) + 0.03 * Math.max(-20, t), smooth(58, 125, s)), e = footD(x, z), k = smooth(0, 34, e), D = dem(x, z);
  let h = lerp(base, D, smooth(-34, -62, t) * smooth(20, 70, s)); if (e > 0) h += (Math.max(D, base) - base) * k + 0.22 * Math.min(e, 14) * (1 - 0.6 * k);
  if (c) c.rock = smooth(-1.5, 4, e + 1.6 * vn3(x * 0.12, 3, z * 0.12)); return h;
}
// ---- which 8 m squares of the coarse outer land are drawn finer here (land.js)
export const inZone = (x, z) => { if (x > -200 || (x > -264 && z > -60)) return false; const s = alongN(x, z), t = acrossN(x, z); return s > -20 && s < 590 && t > -46 && footD(x, z) < 40; };
// ---- the promenade: metres along its edge and across
let LEN = null; export const PQ = {};
export function prom(x, z) { onLine(N.PROM_NE, x, z, PQ); if (!LEN) { LEN = [0]; for (let i = 1; i < N.PROM_NE.length; i++) LEN.push(LEN[i - 1] + Math.hypot(N.PROM_NE[i][0] - N.PROM_NE[i - 1][0], N.PROM_NE[i][1] - N.PROM_NE[i - 1][1])); } const i = Math.min(N.PROM_NE.length - 2, PQ.s | 0); PQ.a = LEN[i] + (LEN[i + 1] - LEN[i]) * (PQ.s - i); return PQ; }
export const bedAt = (a) => { const L = N.PROM_BED; for (let i = 1; i < L.length; i++) if (a <= L[i][0]) return lerp(L[i - 1][1], L[i][1], Math.max(0, a - L[i - 1][0]) / (L[i][0] - L[i - 1][0])); return L[L.length - 1][1]; };
export const promEnd = () => (prom(0, 0), LEN[LEN.length - 1]);
// middle beds: pieces between gaps; [from, to] along the edge, every second one long
export const MID_BEDS = (() => { const L = []; for (let a = 9, i = 0; a < 466; i++) { const l = i % 3 === 2 ? 5.4 : 8.8; L.push([a, Math.min(470, a + l)]); a += l + (i % 3 === 1 ? 4.4 : 2.4); } return L; })();
export const midBed = (a, d) => d > N.PROM.row && d < N.PROM.row + N.PROM.rowW && MID_BEDS.some((b) => a > b[0] && a < b[1]);
export const mouthS = [[262, 268], [236, 240]];   // where a way of the park comes onto the raised strip it is let down (measured from the links)
const pad = (q, x, z, m) => { const dx = x - q[0], dz = z - q[1], C = Math.cos(N.PAD_TURN), S = Math.sin(N.PAD_TURN); return Math.abs(dx * C - dz * S) < q[2] / 2 + m && Math.abs(dx * S + dz * C) < q[2] / 2 + m; };
export const LONGWAY = [...N.WAY_SW, ...N.LANE_END.slice().reverse(), ...offset(N.DITCH, 0).map((p, i) => { const q = offset(N.DITCH, N.DITCH[i][2] / 2 + 0.3)[i]; return [q[0], q[1]]; }).reverse()];
export const APRON_N = [[-262.6, -32.4], [-256.9, -36.6], [-252, -37], [-257, -34.5], [-263, -31.5]];
export const PAD_UP = 0.24, TURF_UP = 0.1, WAY_UP = 0.05, DITCH_DEEP = 0.95;
const g = (x, z) => northG(x, z);
export const northG = (x, z) => { const w = northW(x, z), y = floorY(x, z); return w > 0 ? lerp(y, northH(x, z), w) : y; };   // the bare ground, before anything is cut into it
// the top of whatever is laid at a place, or undefined on open earth; o.kind says what it is
export const TOP = { kind: '' };
export function northTop(x, z) {
  if (x > -214 || (x > -219 && z > 30)) return; const s = alongN(x, z), t = acrossN(x, z); if (s < -22 || t < -52 || t > 150) return;
  if (t < 30 && s > -14) {
    const p = prom(x, z), a = p.a, d = p.d, L = LEN[LEN.length - 1];
    if (d > 0 && d < 33 && p.s > 0.0001 && p.s < N.PROM_NE.length - 1.0001) {
      const B = bedAt(a); TOP.kind = 'prom';
      if (d < N.PROM.strip) return g(x, z) + N.PROM.up + 0.05; if (d < B) { if (midBed(a, d)) { TOP.kind = 'bed'; return g(x, z) + 0.3; } return g(x, z) + 0.05; }
      if (d < B + N.PROM.bed) { TOP.kind = 'bed'; return g(x, z) + 0.2; } if (d < B + N.PROM.bed + N.PROM.ditch) { TOP.kind = 'ditch'; return g(x, z) - 0.55; }
      const v = d - B - N.PROM.bed - N.PROM.ditch; if (v < 4.4) { TOP.kind = 'earth'; return g(x, z) + 0.18 - 0.2 * v / 4.4; }
    }
    onLine(N.LANE, x, z, o); if (Math.abs(o.d) < N.LANE_W / 2) { TOP.kind = 'lane'; return g(x, z) + 0.04; }
  }
  if (s > 390 && near2(N.TURNING, x, z, 0)) { if (Math.hypot(x - N.TURN_ROUND.x, z - N.TURN_ROUND.z) < N.TURN_ROUND.r || inPoly(N.TURN_STRIP, x, z)) { TOP.kind = 'bed'; return g(x, z) + 0.22; } TOP.kind = 'road'; return g(x, z) + 0.04; }
  if (t > 5) { onLine(N.DITCH, x, z, o); const i = Math.min(N.DITCH.length - 2, o.s | 0), w = lerp(N.DITCH[i][2], N.DITCH[i + 1][2], o.s - i) / 2, e = Math.abs(o.d); if (o.s < N.DITCH.length - 1.0001) { if (e < w) { TOP.kind = 'ditch'; return g(x, z) - DITCH_DEEP; } if (e < w + 0.35) { TOP.kind = 'coping'; return g(x, z) + 0.16; } if (o.d < 0 && e < w + 1.9) { TOP.kind = 'way'; return g(x, z) + WAY_UP; } } }
  for (const q of N.PADS) if (Math.abs(x - q[0]) < 3 && Math.abs(z - q[1]) < 3 && pad(q, x, z, 0)) { TOP.kind = 'pad'; return g(q[0], q[1]) + PAD_UP; }
  for (const q of N.ROUNDS) if (Math.hypot(x - q[0], z - q[1]) < q[2]) { TOP.kind = 'pad'; return g(q[0], q[1]) + PAD_UP - 0.06; }
  for (const P of N.LINKS) if (near2(P, x, z, 0)) { TOP.kind = 'way'; return g(x, z) + TURF_UP + 0.04; }
  for (const P of N.LAWNS) if (near2(P, x, z, 0)) { TOP.kind = 'turf'; return g(x, z) + TURF_UP; }
  for (const P of [LONGWAY, ...N.WAYS, APRON_N]) if (near2(P, x, z, 0)) { TOP.kind = 'way'; return g(x, z) + WAY_UP; }
  if (near2(N.YARD, x, z, 0)) { TOP.kind = 'earth'; return g(x, z) + 0.04; }
  if (t > 12) { onLine(N.TRACK, x, z, o); const i = Math.min(N.TRACK.length - 2, o.s | 0); if (Math.abs(o.d) < lerp(N.TRACK[i][2], N.TRACK[i + 1][2], o.s - i) / 2) { TOP.kind = 'track'; return g(x, z) + 0.05; } }
}
// how far the ground's own sheet is let down under what is laid there (its corners are 2 m apart), 0 on open earth
export function sunk(x, z) {
  const s = alongN(x, z), t = acrossN(x, z); if (s < -22 || t < -52 || t > 150 || x > -214) return 0; let m = 0;
  if (t < 34 && s > -14) { const p = prom(x, z), B = bedAt(p.a) + N.PROM.bed; if (p.s > 0 && p.d > -0.6 && p.d < B + N.PROM.ditch + 2.2) m = Math.max(m, p.d > B - 2.2 ? 1.2 : 0.35); if (Math.abs(onLine(N.LANE, x, z, o).d) < N.LANE_W / 2 - 0.5) m = Math.max(m, 0.12); }
  if (t > 5) { onLine(N.DITCH, x, z, o); if (o.s < N.DITCH.length - 1.0001 && Math.abs(o.d) < 3) m = Math.max(m, Math.abs(o.d) < 2.9 ? 1.5 : 0.3); }
  if (m < 0.3) for (const P of [...N.LAWNS, LONGWAY, ...N.WAYS, N.TURNING]) if (near2(P, x, z, -0.4)) { m = 0.3; break; }
  return m;
}
