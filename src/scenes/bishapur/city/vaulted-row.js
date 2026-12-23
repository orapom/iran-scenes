// (Not in the scene since 23 Dec 2026: the rooms round the columns are of Islamic times, so they do not stand in 270; its cloths' dyes are used elsewhere.)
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
// how the rows differ, in the order of plan.js's ROWS (all of it assumed: only the rooms' plan was dug). up: rooms [from, to) that carry
// an upper chamber; piers: shallow engaged piers between the doors, as on the façades of the time; course: a projecting band
// under the parapet; cloth: mats of dyed cloth instead of reed { which mat: its colour }; hang: a woven cloth hung over the parapet to air [where along, colour]; mats: doors shaded by a reed mat on poles; flat: every n-th door under a timber lintel instead of an arch
export const LOOKS = [
  { h: 0.25, up: [5.5, 7], course: 1, mats: [1, 4], cloth: { 4: 0 }, hang: [[8.1, 1], [13.6, 2]], flat: 3 }, { h: 0.55, piers: 1, course: 1, flat: 0 }, { h: -0.2, mats: [1, 3], cloth: { 3: 1 }, hang: [[8.3, 0]], flat: 2 },
  { h: 0.3, piers: 1, up: [0, 2], flat: 0 }, { h: 0, flat: 2, mats: [0] }, { h: 0.15, flat: 3 }, { h: -0.1, course: 1, flat: 0 },
];
// madder, indigo, weld with undyed wool: the dyes of the time (which cloth hung where is made up)
export const DYES = [[[0.36, 0.15, 0.11], [0.52, 0.42, 0.29]], [[0.17, 0.205, 0.27], [0.5, 0.43, 0.32]], [[0.47, 0.36, 0.17], [0.33, 0.14, 0.1]]];
export function vaultedRow(G, r, y, out, seed, look = {}) {
  // (k0: one tone for the whole wall; drawn per channel it gave each its own hue. Three draws, so that what follows stays as it was)
  const R = rng(seed), k0 = [R(), R(), R()][0], col = [1, 0.975, 0.92].map((c) => c * (0.95 + k0 * 0.08)), H = 3.3 + (look.h ?? 0), Q = rng(seed * 97 + 5), sp = 1.75, F = -0.9, D = r.n * 3, L = r.len, A = r.open === 'A', dim = 0.52;
  G.frame(r.u, r.v, r.phi, y);
  // the rooms' own shade: light comes in at the door only, so the walls, the vault and the floor darken towards the back and up under the vault
  G.tint = (a, h, b) => { if (a < 0.48 || a > L - 0.48 || b < 0.4 || b > D - 0.4 || h > H - 0.1) return 1; const q = Math.min(1, (A ? a - 0.5 : L - 0.5 - a) / (L - 1)); return (0.8 - 0.42 * Math.sqrt(Math.max(0, q))) * (h > sp ? 0.72 : 1); };
  const doors = [], slits = []; for (let k = 0; k < r.n; k++) { const fl = look.flat && (k + seed) % look.flat === 0; doors.push(fl ? { at: k * 3 + 1.5 + (Q() - 0.5) * 0.3, w: 1.1 + Q() * 0.2, head: 2.15 + Q() * 0.1, fl } : { at: k * 3 + 1.5 + (Q() - 0.5) * 0.22, w: 1.2 + Q() * 0.3, head: 2.35 + Q() * 0.25, rise: 0.42 + Q() * 0.2, arch: 1, K: 18 }); slits.push({ at: k * 3 + 1.5, w: 0.4, sill: 1.75, head: 2.35, arch: 1 }); }
  for (const [c, ops, lo] of [[0, A ? doors : slits, 1], [L, A ? slits : doors, 0]]) G.wall('b', -0.45, D + 0.45, c - 0.5, c + 0.5, F, H + 0.4, { ops, col, ends: 1, in0: lo ? 1 : dim, in1: lo ? dim : 1 });
  for (let k = 0; k <= r.n; k++) {
    const b = k * 3, edge = k === 0 || k === r.n, ni = []; for (let s = 1.9; s < L - 1.2; s += 1.9) { if (k > 0) ni.push({ at: s, w: 0.62, sill: 0.95, head: 1.7, arch: 1, niche: 0.24, side: 0 }); }
    G.wall('a', 0.5, L - 0.5, b - 0.45, b + 0.45, F, edge ? H + 0.4 : sp + 0.02, { ops: ni, col, in0: k === 0 ? 1 : dim, in1: k === r.n ? 1 : dim, notop: !edge });
    if (k === r.n) continue;
    for (let g = 0; g < 4; g++) { const a0 = 0.5 + (L - 1) * g / 4, a1 = 0.5 + (L - 1) * (g + 1) / 4; G.vault(a0, a1, b + 0.45, b + 2.55, sp, col.map((c) => c * 0.62)); G.flat(a0, b + 0.45, a1, b + 2.55, 0.02, [0.6, 0.53, 0.43]); }
    G.box(A ? L - 1.05 : 0.5, 0, b + 0.45, A ? L - 0.5 : 1.05, 0.45, b + 2.55, col.map((c) => c * 0.55));   // a plastered bench along the back
    jars(G, A ? L - 2 : 1.4, b + 0.85, 1 + Math.floor(R() * 4), R);
  }
  for (const [a0, a1] of [[-0.56, -0.48], [L + 0.48, L + 0.56]]) { const o = a0 < 0 ? 0 : L; G.coping('b', -0.45, D + 0.45, o - 0.5, o + 0.5, H + 0.4, col); for (let b = 1.5 + 1.5; b < D; b += 3) G.box(a0 < 0 ? -0.95 : L + 0.45, H + 0.02, b - 0.07, a0 < 0 ? -0.45 : L + 0.95, H + 0.12, b + 0.07, [0.25, 0.195, 0.145], 'b'); }
  for (const b of [0, D]) G.coping('a', 0.5, L - 0.5, b - 0.45, b + 0.45, H + 0.4, col);
  G.flat(0.5, 0.45, L - 0.5, D - 0.45, H, col.map((c, i) => c * [0.88, 0.85, 0.8][i]));
  G.tint = null;
  // the street front: s from the wall's face outwards
  const dir = A ? -1 : 1, F0 = A ? -0.5 : L + 0.5, out1 = (q0, q1) => (A ? [F0 - q1, F0 - q0] : [F0 + q0, F0 + q1]), B = (q0, y0, b0, q1, y1, b1, k, o, sf) => { const [a0, a1] = out1(q0, q1); G.box(a0, y0, b0, a1, y1, b1, k, o, sf ? [dir, 0, 0] : null); }, WOOD = [0.25, 0.195, 0.145], REED = [0.58, 0.49, 0.34];
  for (const q of doors) if (q.fl) { B(-0.06, q.head, q.at - q.w / 2 - 0.28, 0.035, q.head + 0.17, q.at + q.w / 2 + 0.28, WOOD, 'b'); }
  if (look.piers) for (let k = 0; k <= r.n; k++) { const b = Math.min(D + 0.2, Math.max(-0.2, k * 3)); B(-0.02, F, b - 0.24, 0.09, H + 0.12, b + 0.24, col, '', 1); }
  if (look.course) { B(-0.02, H - 0.06, -0.47, 0.09, H + 0.06, D + 0.47, col.map((v) => v * 1.03), 'b', 1); B(-0.02, H + 0.06, -0.47, 0.17, H + 0.16, D + 0.47, col.map((v) => v * 1.05), 'b', 1); }
  for (const k of look.mats || []) {   // the mat: woven reed sagging between two poles, tied to the wall
    const b0 = k * 3 + 0.25, b1 = b0 + 2.5, y0 = 2.92, y1 = 2.42, w = 1.7, n = 5, pt = (i, b) => { const t = i / n; return [F0 + dir * w * t, y0 + (y1 - y0) * t - 0.13 * Math.sin(Math.PI * t), b]; };
    for (let j = 0; j < 26; j++) for (let i = 0, f = (j % 2 ? 0.74 : 0.98) + Q() * 0.16; i < n; i++) { const p = b0 + (b1 - b0) * j / 26, q = b0 + (b1 - b0) * (j + 1) / 26, dye = DYES[look.cloth?.[k]], cc = (dye ? dye[j % 13 === 3 || j % 13 === 5 ? 1 : 0] : REED).map((v) => v * (dye ? 0.9 + f * 0.1 : f)); G.quad(pt(i, p), pt(i, q), pt(i + 1, q), pt(i + 1, p), [0, 1, 0], cc); G.quad(pt(i, p), pt(i, q), pt(i + 1, q), pt(i + 1, p), [0, -1, 0], cc.map((v) => v * 0.5)); }
    for (const b of [b0 + 0.08, b1 - 0.08]) B(w - 0.06, -0.3, b - 0.035, w + 0.01, y1 + 0.03, b + 0.035, WOOD); B(w - 0.06, y1 - 0.05, b0 - 0.1, w + 0.02, y1 + 0.02, b1 + 0.1, WOOD, 'b');
  }
  for (const [b, dy] of look.hang || []) {   // over the coping and 1.3 m down the front, striped across
    const w = 0.55, L = 15, band = look.course ? 0.15 : 0, y = (i) => (i === 0 ? H + 0.545 : H + 0.52 - 1.3 * (i - 1) / (L - 1)), q = (i, e) => { if (i === 0) return -0.42; const f = (i - 1) / (L - 1); return 0.045 + 0.02 * Math.sin(i * 0.7 + e * 3) * f + band * (1 - f * f * 0.75) + 0.018 * Math.sin(e * 11 + b) * f; }, D2 = DYES[dy];
    for (let i = 0; i < L; i++) for (let j = 0; j < 8; j++) { const e = (g) => b - w + 2 * w * g / 8, P = (a, g) => [F0 + dir * q(a, g), y(a), e(g)], cc = D2[[2, 4, 5, 10, 12].includes(i) ? 1 : 0].map((v) => v * (0.9 + 0.1 * Math.sin(j * 1.3 + 0.8))); G.quad(P(i, j), P(i, j + 1), P(i + 1, j + 1), P(i + 1, j), i ? [dir, 0, 0] : [0, 1, 0], cc); }
  }
  // an upper chamber over some of the rooms, set back a little from the front, with small windows
  if (look.up) {
    const [k0, k1] = look.up, b0 = k0 * 3 - 0.3, b1 = k1 * 3 + 0.3, h2 = H + 2.4, a0 = A ? 0.35 : L * 0.3, a1 = A ? L * 0.7 : L - 0.35, win = (from, to, n) => Array.from({ length: n }, (_, i) => ({ at: from + (to - from) * (i + 0.5) / n, w: 0.55, sill: H + 1.05, head: H + 1.85, arch: 1 })), c2 = col.map((v) => v * 1.03);
    G.wall('b', b0, b1, a0, a0 + 0.5, H - 0.02, h2 + 0.35, { ops: A ? win(b0, b1, Math.round((b1 - b0) / 2.2)) : [{ at: b0 + 1.4, w: 0.95, sill: H + 0.01, head: H + 1.95 }], col: c2, ends: 1, in1: dim }); G.wall('b', b0, b1, a1 - 0.5, a1, H - 0.02, h2 + 0.35, { ops: A ? [{ at: b0 + 1.4, w: 0.95, sill: H + 0.01, head: H + 1.95 }] : win(b0, b1, Math.round((b1 - b0) / 2.2)), col: c2, ends: 1, in0: dim });
    for (const b of [b0, b1 - 0.5]) G.wall('a', a0 + 0.5, a1 - 0.5, b, b + 0.5, H - 0.02, h2 + 0.35, { ops: win(a0 + 0.5, a1 - 0.5, 1), col: c2, in0: b === b0 ? 1 : dim, in1: b === b0 ? dim : 1 });
    G.flat(a0 + 0.5, b0 + 0.5, a1 - 0.5, b1 - 0.5, h2, col.map((v) => v * 0.86)); G.flat(a0 + 0.5, b0 + 0.5, a1 - 0.5, b1 - 0.5, h2 - 0.2, WOOD, false);
    for (const q of [a0, a1 - 0.5]) G.coping('b', b0, b1, q, q + 0.5, h2 + 0.35, c2); for (const q of [b0, b1 - 0.5]) G.coping('a', a0 + 0.5, a1 - 0.5, q, q + 0.5, h2 + 0.35, c2);
  }
  const c = Math.cos(r.phi), s = Math.sin(r.phi), a = A ? -0.62 : L + 0.62; for (let k = 0; k < r.n; k += 2) { const b = k * 3 + 0.35; out.lamps.push([r.u + a * c - b * s, y + 2, r.v + a * s + b * c, A ? -c : c, A ? -s : s]); }
  // one room of the row has a lamp burning inside, toward the back
  if (out.rooms) { const b = ((seed * 2 + 1) % r.n) * 3 + 1.5, q = A ? L * 0.55 : L * 0.45; out.rooms.push([r.u + q * c - b * s, y + 1.25, r.v + q * s + b * c]); }
}
export function build(ctx = {}) { const G = new Geo(); vaultedRow(G, { u: -3.75, v: -10.5, phi: 0, n: 7, len: 7.5, open: 'A' }, 0, { trees: [], lamps: [] }, 9); const r = new Group(); r.add(G.mesh(ctx.mat || new MeshStandardMaterial({ vertexColors: true, color: 0xefe6d4, roughness: 0.95 }), 'vaulted-row')); return r; }
