// The fortification over Kuh-e Rahmat today: a long low bank of melted mud brick with the wall's line showing on it, from the terrace's north-eastern corner up to the crest, along it past the southern tomb and round to the edge of the rock in the south. The line:
// a pale band 30 to 45 m wide on the satellite (T, 5 m), the same course as Tajvidi's sketch of about 45 knolls (1976, fig. 135, p. 188: M as a sketch), nine of which were dug: their trenches show at about (614, 288). As built: mountain-fort.js.
import { whole } from './slices.js';
import { terraceGroup } from './frame.js';
import { SB, vn } from './tachara-geo.js';
import { capLook } from './treasury-stone.js';
import { EAST } from './edge-light.js';
import { put } from './mudworks.js';
import { landY } from './kit.js';
import { mountainFort } from './mountain-fort.js';

export const RIDGE = [[277.5, -36], [292.9, -30], [323.3, -13.3], [355.4, 18], [373.8, 57], [397.7, 99], [440.7, 133.8], [464, 160.8], [525.4, 191.8], [552, 235.4], [575, 254], [598, 276], [616, 290], [642, 304], [652, 330], [655, 386], [648, 420], [621, 441], [598, 464], [582, 500], [571, 536], [562, 573], [557, 609], [552, 645], [538, 677], [516, 691], [490, 698], [466, 695]];
export const mountainWall = whole(function* mountainWall(era = 'today') {
  if (era === 'complete') return yield* mountainFort.steps();
  const site = terraceGroup('mount-wall'), b = new SB(), S = []; let left = 0;
  for (let k = 1; k < RIDGE.length; k++) { const [a, c] = RIDGE[k - 1], [d, e] = RIDGE[k], L = Math.hypot(d - a, e - c); for (let s = left; s < L; s += 3) S.push([a + (d - a) * s / L, c + (e - c) * s / L]); left = (left - L) % 3; if (left < 0) left += 3; }
  const N = S.map((p, i) => { const q = S[Math.min(S.length - 1, i + 1)], o = S[Math.max(0, i - 1)], L = Math.hypot(q[0] - o[0], q[1] - o[1]) || 1; return [-(q[1] - o[1]) / L, (q[0] - o[0]) / L]; });
  { // the bank: its section across the line, a low rounded ridge breaking down on both sides
    const W = [-5.2, -3.6, -2.2, -1.1, -0.95, 0, 0.95, 1.1, 2.2, 3.6, 5.2], H = [-0.35, 0.1, 0.45, 0.65, 1.05, 1.2, 1.05, 0.65, 0.45, 0.1, -0.35], P = (i, j) => { const [x, z] = S[i], n = N[i], w = W[j], X = x + n[0] * w, Z = z + n[1] * w, wear = 0.45 + 0.75 * vn(X * 0.07, Z * 0.07, 4); return [X, landY(X, Z) + H[j] * (H[j] > 0 ? wear : 1) + 0.12 * (vn(X * 0.8, Z * 0.8, 2) - 0.5), Z]; };
    for (let a = 0; a < S.length - 1; a += 24) { yield; const n = Math.min(24, S.length - 1 - a); b.grid((s, t) => P(a + Math.round(s * n), Math.round(t * 10)), n, 10, [0, 1, 0], 0.5, 0); }
    put(site, EAST, b, capLook(EAST.ground('mud'), -90), 'mount-wall-bank', { noCollide: true }); return site;
  }
});
export const meta = {
  id: 'persepolis-site/mountain-wall', name: { fa: 'دیوار استحکامات بر کوه', en: 'The fortification wall over the mountain' }, kind: 'building', place: 'persepolis-site', made: 'code',
  size: { w: 385, d: 740, h: 110 }, sources: ['src/scenes/persepolis-site/PLAN.md#part-10-the-rest-of-the-terrace'], budget: { tris: 30000 },
};
export function build(ctx = {}) { return mountainWall(ctx.era); }
