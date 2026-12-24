// The lie of the land in the southern quarter as built: it went down in three steps, west and south, each held by a wall (Tajvidi 1976, pp. 72-82, fig. 25: M for the walls: one from east to west, face to the south, 1.40 m thick, over 2 m high in the west, passing south of
// building H, under the northern side of court C and of building C, under the lane south of G; one from north to south just east of D; a third, toothed, west of B). Our ground is nearly level there, as today's is; as built it is raised in two steps: how high each
// stood is ours (A: 0.8 and 1.7 m; a visitor's stairs over them too), so C, its court and F lie lowest, as they were found.
import { terraceGroup } from './frame.js';
import { SB } from './tachara-geo.js';
import { put } from './mudworks.js';
import { SOUTH } from './edge-light.js';

const ss = (x, a, b) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
export const LEVEL = { low: 0.8, high: 1.7, x: 17.6, west: -92, south: (x) => (x < 17.6 ? 669.4 : x < 88.5 ? 664.4 : 673.4), t: 1.4 };
const IN = 3.4;   // the ground falls within so many metres behind a wall; a paved walk lies over that (walks())
export function quarterUp(x, z) {
  if (x < -93 || x > 185 || z < 495 || z > 674) return 0; const s = 1 - ss(z, LEVEL.south(x) - IN, LEVEL.south(x) - 0.3), lo = ss(x, LEVEL.west + 0.3, LEVEL.west + IN) * ss(z, 498, 524) * (1 - ss(x, 150, 180)), hi = ss(x, LEVEL.x + 0.3, LEVEL.x + IN) * ss(z, 556, 582) * (1 - ss(x, 158, 182));
  return s * (LEVEL.low * lo * (1 - hi) + LEVEL.high * hi);
}
export function southLevels(era, landY) {
  const site = terraceGroup('south-levels'); if (era !== 'complete') return site; const w = new SB(), walk = new SB(), T = LEVEL.t;
  // a wall along points; hi: [x, z] -> where the upper ground is read; its top a hand over that ground; toothed: piers before its face
  const run = (x0, z0, x1, z1, inn, teeth = false, gap = null) => { const L = Math.hypot(x1 - x0, z1 - z0), ex = (x1 - x0) / L, ez = (z1 - z0) / L, n = Math.max(1, Math.round(L / 9)); for (let i = 0; i < n; i++) { const a = L * i / n, b = L * (i + 1) / n, M = (s, d) => [x0 + ex * s + inn[0] * d, z0 + ez * s + inn[1] * d], m = M((a + b) / 2, 7), y = landY(m[0], m[1], true), f = M((a + b) / 2, -1.5), lo = landY(f[0], f[1], true) - 0.6;
      w.at((s, h, d) => { const p = M(s, d); return [p[0], h, p[1]]; }); for (const [p, q] of gap && gap[0] < b && gap[1] > a ? [[a, Math.max(a, gap[0])], [Math.min(b, gap[1]), b]] : [[a, b]]) if (q - p > 0.05) w.box(p, q, lo, y + 0.32, 0, T, { skip: '-y' }); if (teeth) for (let s = a + 1; s < b - 1; s += 4.4) w.box(s, s + 2.2, lo, y + 0.18, -0.9, 0.02, { skip: '-y' });
      walk.at((s, h, d) => { const p = M(s, d); return [p[0], h, p[1]]; }); walk.grid((u, t) => { const s = a + (b - a) * u, d = T - 0.02 + 5.2 * t, p = M(s, d), q = M(s, 6.6); return [s, Math.max(landY(p[0], p[1], true), landY(q[0], q[1], true)) + 0.04, d]; }, 4, 3, [0, 1, 0], 0.5, 0); } };
  run(-92, 669.4, 17.6, 669.4, [0, -1], false, [70.8, 73.2]); run(17.6, 664.4, 88.5, 664.4, [0, -1]); run(-92, 524, -92, 669.4, [1, 0], true); run(17.6, 583, 17.6, 664.4, [1, 0], false, [38.9, 41.1]);
  // two flights of brick over them: from A's terrace down to D (M: a brick stair over a stone channel there), and down from the lane to the low ground before F (A)
  const flight = (x, z, dx, dz, wd, hi, lo) => { const n = Math.max(3, Math.round((hi - lo) / 0.17)), r = (hi - lo) / n; for (let i = 0; i < n; i++) { const a = i * 0.34, b = a + 0.36, y = hi - (i + 1) * r + r * 0.02; walk.at((s, h, d) => [x + dx * s - dz * d, h, z + dz * s + dx * d]); walk.box(a, b, lo - 0.4, y, -wd / 2, wd / 2, { skip: '-y' }); } };
  const y = (a, b) => landY(a, b, true); flight(17.6 + T - 0.05, 623, -1, 0, 2.2, y(25, 623) + 0.1, y(14, 623)); flight(-20, 669.4 - T + 0.05, 0, 1, 2.4, y(-20, 662) + 0.1, y(-20, 673));
  w.at((s, h, d) => [s, h, d]); walk.at((s, h, d) => [s, h, d]);
  put(site, SOUTH, w, SOUTH.green ??= SOUTH.ground('plaster', { foot: -11, top: -4, color: 0xd6e6dc }), 'south-levels-walls'); put(site, SOUTH, walk, SOUTH.ground('plaster', { foot: -50, top: 90, color: 0xc3b496 }), 'south-levels-walk', { casts: false }); return site;
}
export const meta = {
  id: 'persepolis-site/south-levels', name: { fa: 'دیوارهای پله‌پلهٔ برزن جنوبی', en: 'The stepped retaining walls of the southern quarter' }, kind: 'building-part', place: 'persepolis-site', made: 'code',
  size: { w: 181, d: 150, h: 2.5 }, sources: ['places/persepolis-site/NOTES.md#the-southern-quarter'], budget: { tris: 6000 },
};
export function build() { return southLevels('complete', (x, z) => -11.9 + quarterUp(x, z)); }
