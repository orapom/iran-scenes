// The fortification over Kuh-e Rahmat. Today: a long low bank of melted mud brick with the wall's line showing on it, from the terrace's north-eastern corner up to the crest and along it (the satellite, ±3 m). As built: the wall whole with
// its towers, some 30 m from one to the next (the report, page 62: "the entire hill was included in the defense system", a line of knolls marks it; its height and the towers' places between the knolls A, low). It is followed as far as the
// satellite picture reaches; how it came back down in the south is not drawn here.
import { terraceGroup } from './frame.js';
import { SB, vn } from './tachara-geo.js';
import { merlons } from './treasury-timber.js';
import { capLook } from './treasury-stone.js';
import { EAST } from './edge-light.js';
import { put } from './mudworks.js';
import { landY } from './kit.js';

export const RIDGE = [[277.5, -36], [292.9, -30], [323.3, -13.3], [355.4, 18], [373.8, 57], [397.7, 99], [440.7, 133.8], [464, 160.8], [525.4, 191.8], [552, 235.4], [558.6, 255.3]];
export function mountainWall(era = 'today') {
  const C = era === 'complete', site = terraceGroup('mount-wall'), b = new SB(), S = []; let left = 0;
  for (let k = 1; k < RIDGE.length; k++) { const [a, c] = RIDGE[k - 1], [d, e] = RIDGE[k], L = Math.hypot(d - a, e - c); for (let s = left; s < L; s += 3) S.push([a + (d - a) * s / L, c + (e - c) * s / L]); left = (left - L) % 3; if (left < 0) left += 3; }
  const N = S.map((p, i) => { const q = S[Math.min(S.length - 1, i + 1)], o = S[Math.max(0, i - 1)], L = Math.hypot(q[0] - o[0], q[1] - o[1]) || 1; return [-(q[1] - o[1]) / L, (q[0] - o[0]) / L]; });
  if (!C) { // the bank: its section across the line, a low rounded ridge breaking down on both sides
    const W = [-5.2, -3.6, -2.2, -1.1, -0.95, 0, 0.95, 1.1, 2.2, 3.6, 5.2], H = [-0.35, 0.1, 0.45, 0.65, 1.05, 1.2, 1.05, 0.65, 0.45, 0.1, -0.35], P = (i, j) => { const [x, z] = S[i], n = N[i], w = W[j], X = x + n[0] * w, Z = z + n[1] * w, wear = 0.45 + 0.75 * vn(X * 0.07, Z * 0.07, 4); return [X, landY(X, Z) + H[j] * (H[j] > 0 ? wear : 1) + 0.12 * (vn(X * 0.8, Z * 0.8, 2) - 0.5), Z]; };
    for (let a = 0; a < S.length - 1; a += 24) { const n = Math.min(24, S.length - 1 - a); b.grid((s, t) => P(a + Math.round(s * n), Math.round(t * 10)), n, 10, [0, 1, 0], 0.5, 0); }
    put(site, EAST, b, capLook(EAST.ground('mud'), -90), 'mount-wall-bank', { noCollide: true }); return site;
  }
  const line = (i, d) => [S[i][0] + N[i][0] * d, S[i][1] + N[i][1] * d];
  for (let i = 0; i < S.length - 1; i += 4) { const j = Math.min(S.length - 1, i + 4), [x0, z0] = S[i], [x1, z1] = S[j], L = Math.hypot(x1 - x0, z1 - z0); if (L < 1) break; const cx = (x1 - x0) / L, cz = (z1 - z0) / L, M = (s, y, d) => [x0 + cx * s - cz * d, y, z0 + cz * s + cx * d], g = [0, 0.5, 1].flatMap((s) => [-2.6, 2.6].map((d) => { const p = M(L * s, 0, d); return landY(p[0], p[2], true); })), lo = Math.min(...g) - 1, tw = i % 12 === 0, top = Math.max(...g) + (tw ? 10.5 : 7), h = tw ? 4.2 : 2.6;
    b.at(M); b.box(-0.4, L + 0.4, lo, top, -h, h, { skip: '-y' }); b.at((s, y, d) => [s, y, d]); for (const q of [-1, 1]) { const A = M(-0.4, 0, q * h), Z = M(L + 0.4, 0, q * h); merlons(b, A[0], A[2], Z[0], Z[2], top, [cz * q, -cx * q], { p: 1.4, h: 1.0, cope: 0.2, th: 0.5 }); } }
  void line; put(site, EAST, b, EAST.ground('plaster', { foot: -90, top: 190 }), 'mount-wall-whole'); return site;
}
export const meta = {
  id: 'persepolis-site/mountain-wall', name: { fa: 'دیوار استحکامات بر کوه', en: 'The fortification wall over the mountain' }, kind: 'building', place: 'persepolis-site', made: 'code',
  size: { w: 285, d: 295, h: 70 }, sources: ['src/scenes/persepolis-site/PLAN.md#part-10-the-rest-of-the-terrace'], budget: { tris: 30000 },
};
export function build(ctx = {}) { return mountainWall(ctx.era); }
