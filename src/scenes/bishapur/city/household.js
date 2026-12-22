// What a house of the complete city holds: a raised sleeping bench with rolled bedding, a woven rug, a chest, storage jars; in the
// court the clay bread oven, the hand mill and an upright loom. All ASSUMED: no house of Bishapur has been published. Low things only where people pass.
import { MeshStandardMaterial, Group } from 'three';
import { Geo } from './geo.js';
import { rng } from './plan.js';
import { DYES } from './vaulted-row.js';
import { THINGS } from './roof-goods.js';
import { jars } from './vessels.js';
export const meta = {
  id: 'bishapur/city-household', name: { fa: 'اسباب خانه: سکو، گلیم، تنور، دار بافندگی (بازسازی)', en: 'Household things: bench, rug, oven, loom (reconstruction)' },
  kind: 'prop', place: 'bishapur', made: 'code',
  size: { w: 5, d: 3, h: 1.9 }, sources: ['places/bishapur/NOTES.md#the-complete-city'], budget: { tris: 2200 },
};
const WOOD = [0.25, 0.195, 0.145], CLAY = [0.5, 0.37, 0.27], GREY = [0.42, 0.4, 0.37], WOOL = [0.6, 0.53, 0.41];
// a flat-woven rug: bands across, a border
export function rug(G, a0, b0, a1, b1, y, R) { const [c, e] = DYES[Math.floor(R() * 3)], d = DYES[Math.floor(R() * 3)][0], U = a1 - a0 > b1 - b0, n = 13, L = U ? a1 - a0 : b1 - b0; G.flat(a0, b0, a1, b1, y, e); for (let k = 0; k < n; k++) { const s = 0.06 + (L - 0.12) * k / n, t = 0.06 + (L - 0.12) * (k + 1) / n, q = [c, c, d, e, d][k % 5].map((v) => v * 0.85); U ? G.flat(a0 + s, b0 + 0.08, a0 + t, b1 - 0.08, y + 0.004, q) : G.flat(a0 + 0.08, b0 + s, a1 - 0.08, b0 + t, y + 0.004, q); } }
export function oven(G, a, b) { G.lathe(a, b, 0, [[0.5, 0], [0.47, 0.3], [0.34, 0.52], [0.3, 0.55], [0.26, 0.5], [0.3, 0.2]], CLAY.map((v) => v * 0.95), 14); G.lathe(a, b, 0, [[0.31, 0.2], [0.001, 0.2]], [0.06, 0.05, 0.045], 12); }
export function mill(G, a, b) { G.lathe(a, b, 0, [[0.27, 0], [0.27, 0.09], [0.001, 0.1]], GREY, 14); G.lathe(a, b, 0.1, [[0.23, 0], [0.23, 0.08], [0.05, 0.1], [0.03, 0.05]], GREY.map((v) => v * 1.12), 14); G.box(a + 0.15, 0.18, b - 0.015, a + 0.18, 0.34, b + 0.015, WOOD); G.lathe(a, b, 0, [[0.4, 0.004], [0.001, 0.006]], [0.66, 0.6, 0.47], 12); }
// upright, its cloth half woven, along a (U) or b
export function loom(G, a, b, U, R) {
  const D = DYES[Math.floor(R() * 3)], B = (s0, y0, q0, s1, y1, q1, c, o = 'b') => (U ? G.box(a + s0, y0, b + q0, a + s1, y1, b + q1, c, o) : G.box(a + q0, y0, b + s0, a + q1, y1, b + s1, c, o)), n = [U ? 0 : 1, 0, U ? 1 : 0], P = (s, y, q) => (U ? [a + s, y, b + q] : [a + q, y, b + s]);
  for (const s of [0, 1.3]) B(s, 0, -0.03, s + 0.07, 1.85, 0.04, WOOD); for (const y of [0.24, 1.68]) B(-0.06, y, -0.035, 1.43, y + 0.07, 0.045, WOOD);
  for (let k = 0; k < 9; k++) { const y0 = 0.31 + k * 0.075, c = D[k % 4 === 2 ? 1 : 0], Q = [P(0.14, y0, 0), P(1.24, y0, 0), P(1.24, y0 + 0.075, 0), P(0.14, y0 + 0.075, 0)]; G.quad(...Q, n, c); G.quad(...Q, n.map((v) => -v), c.map((v) => v * 0.8)); }
  for (let k = 0; k <= 22; k++) { const s = 0.14 + 1.1 * k / 22; B(s - 0.004, 0.98, -0.004, s + 0.004, 1.68, 0.004, WOOL, 't'); }
}
// rooms: [{ r: [a0, b0, a1, b1], wall: which side of it is the outer wall ('a0' | 'a1' | 'b0' | 'b1'), keep: the stretches along that wall that stay free }]; court: [a0, b0, a1, b1]; busy: stretches of the court's edge
export function household(G, ...a) { G.prop(() => furnish(G, ...a)); }
const SHELF = [[0.05, 0], [0.1, 0.05], [0.115, 0.1], [0.1, 0.095], [0.02, 0.04]], JUG = [[0.05, 0], [0.085, 0.07], [0.08, 0.14], [0.035, 0.2], [0.05, 0.25], [0.03, 0.24]];
function furnish(G, R, rooms, court, H) {
  for (const { r, wall, keep } of rooms) {
    const [a0, b0, a1, b1] = r, U = wall[0] === 'b', lo = U ? a0 : b0, hi = U ? a1 : b1, face = r[{ a0: 0, b0: 1, a1: 2, b1: 3 }[wall]], sg = wall[1] === '0' ? 1 : -1;
    // things stand along the outer wall, no deeper than 0.95 m, out of the way of the doors
    const put = (s, len, dep, f) => { const q0 = face + sg * 0.03, q1 = q0 + sg * dep, [c, d] = [Math.min(q0, q1), Math.max(q0, q1)]; U ? f(s, c, s + len, d) : f(c, s, d, s + len); };
    let s = lo + 0.15; const free = (l) => { for (let g = 0; g < 9; g++) { const k = keep.find(([x, z]) => s < z && s + l > x); if (!k) break; s = k[1] + 0.02; } return s + l < hi - 0.1; };
    // a shelf on pegs with bowls and jugs, a cloth hung beside it: over the heads of the low things, clear of the doors
    for (let g = 0; g < 2; g++) { const l = 1.1, e = lo + 0.4 + R() * Math.max(0, hi - lo - 2.2); if (keep.some(([x, z]) => e < z && e + 1.9 > x)) continue; put(e, l, 0.24, (p, q, x, z) => G.box(p, 1.42, q, x, 1.46, z, WOOD, 'b')); const y0 = G.y; G.y = y0 + 1.46; for (let j = 0; j < 4; j++) { const k = 0.8 + R() * 0.45, c = CLAY.map((v) => v * k), m = e + 0.16 + j * 0.26, q = face + sg * 0.15; G.lathe(U ? m : q, U ? q : m, 0, R() < 0.5 ? SHELF : JUG, c, 9); } G.y = y0;
      const D = DYES[Math.floor(R() * 3)]; for (let j = 0; j < 8; j++) put(e + 1.3, 0.6, 0.03 + 0.012 * (j % 2), (p, q, x, z) => G.box(p, 0.85 + j * 0.11, q, x, 0.96 + j * 0.11, z, D[j === 1 || j === 5 ? 1 : 0], 't')); }
    while (hi - s > 0.9) {
      const k = R();
      if (k < 0.34) { if (!free(2.1)) break; put(s, 2.1, 0.95, (p, q, x, z) => { G.box(p, 0, q, x, 0.38, z, [0.72, 0.65, 0.54]); G.flat(p + 0.05, q + 0.05, x - 0.05, z - 0.05, 0.385, WOOL); const e = DYES[Math.floor(R() * 3)]; U ? G.box(p + 0.1, 0.39, q + 0.12, p + 0.5, 0.6, z - 0.12, e[0]) : G.box(p + 0.12, 0.39, q + 0.1, x - 0.12, 0.6, q + 0.5, e[0]); }); s += 2.4; }
      else if (k < 0.55) { if (!free(0.95)) break; put(s, 0.95, 0.5, (p, q, x, z) => { G.box(p, 0.08, q, x, 0.5, z, WOOD); G.box(p - 0.02, 0.5, q - 0.02, x + 0.02, 0.56, z + 0.02, WOOD.map((v) => v * 1.2), 'b'); for (const [e, f] of [[p, q], [x - 0.07, q], [p, z - 0.07], [x - 0.07, z - 0.07]]) G.box(e, 0, f, e + 0.07, 0.08, f + 0.07, WOOD); }); s += 1.25; }
      else if (k < 0.88) { if (!free(1.3)) break; put(s, 1.3, 0.7, (p, q) => { jars(G, p + 0.35, q + 0.35, 2, R); }); s += 1.5; }
      else { if (!free(1.7)) break; s += 0.3 + R(); }
      s += R() * 0.7;
    }
    const m = (lo + hi) / 2 + (R() - 0.5) * (hi - lo) * 0.4, w = U ? b1 - b0 : a1 - a0; if (w > 2) { const c = face + sg * (w * 0.5 + 0.2); U ? rug(G, m - 1.1, c - 0.6, m + 1.1, c + 0.6, 0.012, R) : rug(G, c - 0.6, m - 1.1, c + 0.6, m + 1.1, 0.012, R); }
  }
  if (court) { const [a0, b0, a1, b1] = court; if (a1 - a0 > 3.4 && b1 - b0 > 3.4) { oven(G, a1 - 0.62, b1 - 0.62); if (R() < 0.7) mill(G, a1 - 1.5, b1 - 0.55); if (R() < 0.55) loom(G, a0 + 0.12, b1 - 0.25, true, R); if (R() < 0.6) THINGS.wood[2](G, R, a0 + 0.15, b0 + (b1 - b0) * 0.2 - 0.35, 0.03, true); } }
}
export function build(ctx = {}) { const G = new Geo(), R = rng(3); G.frame(0, 0, 0, 0); household(G, R, [{ r: [-3, -2, 3, 0.5], wall: 'b0', keep: [] }], null, 3.4); oven(G, -1.5, 1.6); mill(G, -0.4, 1.6); loom(G, 0.5, 1.7, true, R); const r = new Group(); r.add(G.mesh(ctx.mat || new MeshStandardMaterial({ vertexColors: true, roughness: 0.95 }), 'household')); return r; }
