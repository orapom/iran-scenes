// The rows of narrow vaulted rooms round the columns, whole: each room ~2.1 m wide and 6-8.5 m long under a barrel vault, 0.9 m
// walls between, a door in one end, a flat terrace on top; where the digs found them, one of their vaults still stands
// (b041, b023; dig.js has their plan). Today's stumps of the same walls are in ../city.js. Their use is unknown, their
// order (side by side, each with its own door on the street) is that of shops or stores.
import { MeshStandardMaterial, Group } from 'three';
import { Geo } from './geo.js';
import { rng } from './plan.js';
import { jars } from './vessels.js';

export const meta = {
  id: 'bishapur/city-vaulted-row', name: { fa: 'ردیف اتاق‌های طاق‌دار (بازسازی)', en: 'Row of vaulted rooms (reconstruction)' },
  kind: 'building', place: 'bishapur', made: 'code',
  size: { w: 8.5, d: 21.9, h: 3.8 },
  sources: ['b041', 'b023', 'satellite picture z18', 'places/bishapur/NOTES.md#city-ruins'],
  budget: { tris: 9000 },
};
export function vaultedRow(G, r, y, out, seed) {
  // (k0: one tone for the whole wall; drawn per channel it gave each its own hue. Three draws, so that what follows stays as it was)
  const R = rng(seed), k0 = [R(), R(), R()][0], col = [1, 0.975, 0.92].map((c) => c * (0.95 + k0 * 0.08)), H = 3.3, sp = 1.75, F = -0.9, D = r.n * 3, L = r.len, A = r.open === 'A', dim = 0.52;
  G.frame(r.u, r.v, r.phi, y);
  const doors = [], slits = []; for (let k = 0; k < r.n; k++) { doors.push({ at: k * 3 + 1.5, w: 1.35, head: 2.5, rise: 0.5, arch: 1, K: 18 }); slits.push({ at: k * 3 + 1.5, w: 0.4, sill: 1.75, head: 2.35, arch: 1 }); }
  for (const [c, ops, lo] of [[0, A ? doors : slits, 1], [L, A ? slits : doors, 0]]) G.wall('b', -0.45, D + 0.45, c - 0.5, c + 0.5, F, H + 0.4, { ops, col, ends: 1, in0: lo ? 1 : dim, in1: lo ? dim : 1 });
  for (let k = 0; k <= r.n; k++) {
    const b = k * 3, edge = k === 0 || k === r.n, ni = []; for (let s = 1.9; s < L - 1.2; s += 1.9) { if (k > 0) ni.push({ at: s, w: 0.62, sill: 0.95, head: 1.7, arch: 1, niche: 0.24, side: 0 }); }
    G.wall('a', 0.5, L - 0.5, b - 0.45, b + 0.45, F, edge ? H + 0.4 : sp + 0.02, { ops: ni, col, in0: k === 0 ? 1 : dim, in1: k === r.n ? 1 : dim, notop: !edge });
    if (k === r.n) continue;
    G.vault(0.5, L - 0.5, b + 0.45, b + 2.55, sp, col.map((c) => c * 0.5)); G.flat(0.5, b + 0.45, L - 0.5, b + 2.55, 0.02, [0.5, 0.45, 0.37]);
    G.box(A ? L - 1.05 : 0.5, 0, b + 0.45, A ? L - 0.5 : 1.05, 0.45, b + 2.55, col.map((c) => c * 0.55));   // a plastered bench along the back
    jars(G, A ? L - 2 : 1.4, b + 0.85, 1 + Math.floor(R() * 4), R);
  }
  for (const [a0, a1] of [[-0.56, -0.48], [L + 0.48, L + 0.56]]) { const o = a0 < 0 ? 0 : L; G.coping('b', -0.45, D + 0.45, o - 0.5, o + 0.5, H + 0.4, col); for (let b = 1.5 + 1.5; b < D; b += 3) G.box(a0 < 0 ? -0.95 : L + 0.45, H + 0.02, b - 0.07, a0 < 0 ? -0.45 : L + 0.95, H + 0.12, b + 0.07, [0.3, 0.2, 0.12], 'b'); }
  for (const b of [0, D]) G.coping('a', 0.5, L - 0.5, b - 0.45, b + 0.45, H + 0.4, col);
  G.flat(0.5, 0.45, L - 0.5, D - 0.45, H, col.map((c, i) => c * [0.88, 0.85, 0.8][i]));
  const c = Math.cos(r.phi), s = Math.sin(r.phi), a = A ? -0.62 : L + 0.62; for (let k = 0; k < r.n; k += 2) { const b = k * 3 + 0.35; out.lamps.push([r.u + a * c - b * s, y + 2, r.v + a * s + b * c, A ? -c : c, A ? -s : s]); }
  // one room of the row has a lamp burning inside, toward the back
  if (out.rooms) { const b = ((seed * 2 + 1) % r.n) * 3 + 1.5, q = A ? L * 0.55 : L * 0.45; out.rooms.push([r.u + q * c - b * s, y + 1.25, r.v + q * s + b * c]); }
}
export function build(ctx = {}) { const G = new Geo(); vaultedRow(G, { u: -3.75, v: -10.5, phi: 0, n: 7, len: 7.5, open: 'A' }, 0, { trees: [], lamps: [] }, 9); const r = new Group(); r.add(G.mesh(ctx.mat || new MeshStandardMaterial({ vertexColors: true, color: 0xefe6d4, roughness: 0.95 }), 'vaulted-row')); return r; }
