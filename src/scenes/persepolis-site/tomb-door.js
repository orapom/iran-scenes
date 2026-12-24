// A tomb's doorway (part 9): the triple frame (on the northern tomb set with three rows of twelve-petalled rosettes), the cornice with its twenty-four flutes over a round moulding, the sham door cut in
// the rock over the real opening, 1.5 m wide and 1.6 m high. Survey, figs 36, 38 and plate 71. Today an iron grille stands before the opening (here swung back, so that a visitor can go in); as built two leaves
// of stone (fragments were found before the southern tomb), swung back flat against the chamber's wall, the grooves of the sham door carried on over them (A).
import { Mesh, CylinderGeometry, BoxGeometry, MathUtils } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { DOOR, TOMB, CRYPT, tombGroup } from './tomb-plan.js';
import { SB, vn } from './tachara-geo.js';
import { ROCK } from './tomb-stone.js';
import { taPlain } from './tachara-ground.js';

const mix = MathUtils.lerp, PI = Math.PI, ni = (q) => (q.index ? q.toNonIndexed() : q);
// a leaf hung at the doorway's inner corner on the side s, turned back until it lies along the front wall, clear of its every bend: (along the leaf, up, out from the wall) -> the tomb's frame
function leaf(id, s) {
  const hw = DOOR.w / 2 + 0.03, F = CRYPT[id].front.filter((p) => s * p[0] > 0.7).map((p) => [s * p[0] - hw, p[1]]).sort((p, q) => p[0] - q[0]), at = (d) => { for (let i = 1; i < F.length; i++) if (d <= F[i][0]) { const k = (d - F[i - 1][0]) / (F[i][0] - F[i - 1][0]); return mix(F[i - 1][1], F[i][1], k); } return F[F.length - 1][1]; };
  const w0 = at(0) - 0.05; let a = -0.2; for (let i = 1; i <= 16; i++) { const d = i * 0.05; a = Math.max(a, Math.atan2(w0 - at(d) + 0.05, d)); } const c = Math.cos(a), n = Math.sin(a);
  return (x, y, d) => [s * (hw + x * c - d * n), y, w0 - x * n - d * c];
}
export function tombDoor(id = 'N', era = 'today') {
  const C = era === 'complete', R = ROCK[id], { site, g } = tombGroup(id, `tomb-door-${id}`), b = new SB(), hw = DOOR.w / 2, H = DOOR.h, W = DOOR.frameW / 2, fin = C ? 0 : 0.08, back = -DOOR.wall, S = id === 'S' && !C;
  // the frame: three bands, each a step farther out; the opening's reveals
  const n = 3, bw = (W - hw) / n, bh = (DOOR.frameH - H) / n, out = [0.06, 0.12, 0.18];
  for (let i = 0; i < n; i++) { const a = hw + i * bw, e = a + bw, h0 = H + i * bh, h1 = h0 + bh, o = out[i], q = i ? out[i - 1] - 0.02 : -0.02;
    for (const s of [-1, 1]) { const L = S && s < 0 && i > 0 ? [[0, 1.9], [2.35, h1]] : [[0, h1]]; for (const [y0, y1] of L) { b.q([s * a, y0, o], [s * e, y0, o], [s * e, y1, o], [s * a, y1, o], [0, 0, 1], 0.4 + i * 0.05, fin); } b.q([s * a, 0, q], [s * a, h0, q], [s * a, h0, o], [s * a, 0, o], [-s, 0, 0], 0.4, fin); if (i === 2) b.q([s * e, 0, -0.02], [s * e, h1, -0.02], [s * e, h1, o], [s * e, 0, o], [s, 0, 0], 0.4, fin); }
    b.q([-a, h0, o], [a, h0, o], [a, h1, o], [-a, h1, o], [0, 0, 1], 0.4 + i * 0.05, fin); b.q([-a, h0, q], [a, h0, q], [a, h0, o], [-a, h0, o], [0, -1, 0], 0.4, fin);
    if (id === 'N') { const p = bw * 0.96, m = Math.floor(h0 / p), k = Math.max(3, Math.round(2 * (a + bw) / p)), y = (h0 + h1) / 2; for (let j = 0; j < m; j++) for (const s of [-1, 1]) rosette(b, s * (a + bw / 2), (j + 0.5) * h0 / m, o, bw * 0.4, C, j * 3 + i); for (let j = 0; j < k; j++) rosette(b, (j + 0.5 - k / 2) * 2 * (a + bw) / k, y, o, bw * 0.4, C, j * 7 + i); } }
  for (const s of [-1, 1]) b.q([s * hw, -0.1, back], [s * hw, H, back], [s * hw, H, 0.06], [s * hw, -0.1, 0.06], [-s, 0, 0], 0.45, C ? 0 : 0.3); b.q([-hw, H, back], [hw, H, back], [hw, H, 0.06], [-hw, H, 0.06], [0, -1, 0], 0.45, 0.3);
  b.box(-hw, hw, -0.1, 0.05, back - 0.35, 0.02, { id: 0.55, fin: C ? 0.1 : 0.6, skip: '-y -s +s' });   // the sill
  // the cornice: the round moulding, the hollow in twenty-four flutes of three lapping rows of leaves, the flat slab
  { const y0 = DOOR.frameH, y1 = y0 + 0.11, y2 = y0 + 0.76, y3 = y0 + DOOR.cornice, w = W + 0.03, o0 = out[2], N = 24, F = (t) => o0 + 0.01 + 0.2 * t * t * t + 0.03 * t; b.grid((s, t) => { const a = PI * (t - 0.5); return [mix(-w - 0.02, w + 0.02, s), mix(y0, y1, 0.5 + 0.5 * Math.sin(a)), o0 - 0.01 + 0.06 * Math.cos(a)]; }, 4, 8, [0, 0, 1], 0.5, fin);
    const lost = (u, y) => S && Math.hypot((u - 0.35) / 0.5, (y - y0 - 0.5) / 0.6) + 0.5 * (vn(u * 4, y * 4, 2) - 0.5) < 0.8; b.grid((s, t) => { const u = mix(-w, w, s), y = mix(y1, y2, t), c = 2 * ((s * N) % 1 || (s === 1 ? 1 : 0)) - 1, e = Math.sqrt(Math.max(0, 1 - c * c)), row = t * 3, k = row - Math.floor(row), tip = k > 0.72 + 0.26 * e ? 1 : 0; return [u + Math.sign(u) * 0.06 * t * t * Math.abs(u) / w, y, lost(u, y) ? o0 - 0.05 : F(t) - 0.042 * e * (1 - tip) + 0.004 * k]; }, N * 6, 30, [0, 0, 1], 0.5, fin);
    // as built the southern tomb's leaves are green and blue by turns (seen on the stone in 2008: M; the northern tomb's bare, for nothing was reported there)
    if (C && id === 'S') for (const [e9, col] of [[0, 0x587258], [1, 0x506c92]]) { const pb = new SB(); for (let i = e9; i < N; i += 2) pb.grid((s, t) => { const u = mix(-w, w, (i + 0.02 + 0.96 * s) / N), y = mix(y1, y2, t), c = 2 * (0.02 + 0.96 * s) - 1, e = Math.sqrt(Math.max(0, 1 - c * c)), row = t * 3, k = row - Math.floor(row), tip = k > 0.72 + 0.26 * e ? 1 : 0; return [u + Math.sign(u) * 0.06 * t * t * Math.abs(u) / w, y, F(t) - 0.042 * e * (1 - tip) + 0.004 * k + 0.003]; }, 6, 30, [0, 0, 1], 0.5, 0); const m9 = new Mesh(pb.build(), R.lit(taPlain(col, 0.93))); m9.name = 'tomb-door-leaves'; m9.userData.noCollide = true; R.hook(m9); g.add(m9); }
    b.box(-w - 0.07, w + 0.07, y2, y3, -0.02, F(1) + 0.02, { id: 0.45, fin, skip: '-d' }); for (const s of [-1, 1]) b.q([s * (w + 0.02), y0 - 0.005, -0.02], [s * (w + 0.02), y1 + 0.005, -0.02], [s * (w + 0.02), y1 + 0.005, o0 + 0.03], [s * (w + 0.02), y0 - 0.005, o0 + 0.03], [s, 0, 0], 0.5, fin); for (const s of [-1, 1]) b.grid((p, t) => { const y = mix(y1, y2, t); return [s * (w + 0.06 * t * t), y, mix(-0.02, F(t), p)]; }, 1, 8, [s, 0, 0], 0.5, fin); }
  // the sham door: a slab of the living rock with grooves across it; the wall over the opening is as thick as the slab
  const D = back + 0.012, bars = [2.18, 2.75, 3.3]; b.grid((s, t) => { const y = mix(DOOR.open, H, t); let d = 0; for (const q of bars) { const e = Math.abs(y - q); if (e < 0.075) d = e < 0.03 ? 0.03 : -0.03; } return [mix(-hw, hw, s), y - (t === 0 && !C ? 0.05 * vn(s * 5, 1, 1) : 0), D + d]; }, 8, 60, [0, 0, 1], 0.6, C ? 0 : 0.35);
  b.q([-hw, DOOR.open, back - 0.06], [hw, DOOR.open, back - 0.06], [hw, DOOR.open, D], [-hw, DOOR.open, D], [0, -1, 0], 0.5, 0.8);
  if (C) for (const s of [-1, 1]) {   // two leaves of stone, swung right back against the chamber's front wall; they turn on pivots in the corners
    b.at(leaf(id, s)); const y0 = CRYPT[id].floor + 0.02; b.box(0.02, 0.76, y0, 1.62, 0, 0.12, { id: 0.6, fin: 0.05 }); for (const q of [0.3, 0.86, 1.4]) b.box(0.02, 0.76, q, q + 0.1, 0.12, 0.15, { id: 0.6, fin: 0, skip: '-d' }); b.at((x, y, d) => [x, y, d]); }
  const m = new Mesh(b.build(), R.stone({ fresh: C, seed: 2.3 + TOMB[id].cx * 0.01, look: 'front' })); m.name = `tomb-${id}-doorway`; R.casts(m); R.hook(m); g.add(m);
  if (!C) {   // the iron grille's two halves, open against the wall on either side
    const L = [], z0 = 0.06, put = (g, M, x, y) => { const o = M(0, 0, 0), q = M(1, 0, 0), p = M(x, y, 0.03); L.push(g.rotateY(-Math.atan2(q[2] - o[2], q[0] - o[0])).translate(...p)); };
    for (const s of [-1, 1]) { const M = leaf(id, s); for (let i = 0; i < 6; i++) put(new CylinderGeometry(0.011, 0.011, 1.5, 6), M, 0.03 + i * 0.14, z0 + 0.75); for (const y of [0.08, 0.56, 1.04, 1.46]) put(new BoxGeometry(0.74, 0.035, 0.02), M, 0.38, y); }
    const q = new Mesh(mergeGeometries(L.map(ni)), R.lit(taPlain(0x2b2c2d, 0.5))); q.name = `tomb-${id}-grille`; q.userData.noCollide = true; R.casts(q); g.add(q); }
  return site;
}
// a rosette in low relief: twelve petals round a boss
function rosette(b, u, y, w, R, C, k) { const n = 12; if (!C && vn(k * 1.7, u * 3, y) > 0.86) return; const h = C ? 0.024 : 0.02; for (let i = 0; i < n; i++) { const a = i / n * PI * 2, P = (r, e, d) => [u + Math.cos(a + e) * r, y + Math.sin(a + e) * r, w + d]; b.q(P(R * 0.3, 0, h * 0.6), P(R * 0.82, 0.21, 0.001), P(R, 0, h * 0.5), P(R * 0.82, -0.21, 0.001), [0, 0, 1], 0.45, 0); }
  for (let i = 0; i < 6; i++) { const a = i / 6 * PI * 2, c = a + PI / 3; b.q([u, y, w + h], [u + Math.cos(a) * R * 0.26, y + Math.sin(a) * R * 0.26, w + h * 0.7], [u + Math.cos((a + c) / 2) * R * 0.27, y + Math.sin((a + c) / 2) * R * 0.27, w + h * 0.7], [u + Math.cos(c) * R * 0.26, y + Math.sin(c) * R * 0.26, w + h * 0.7], [0, 0, 1], 0.45, 0); } }
export const meta = {
  id: 'persepolis-site/tomb-door', name: { fa: 'درگاه آرامگاه', en: 'A tomb\'s doorway' }, kind: 'building-part', place: 'persepolis-site', made: 'code',
  size: { w: 2.7, d: 1.3, h: 5 }, sources: ['src/scenes/persepolis-site/PLAN.md#part-9-the-tombs-on-the-mountain'], budget: { tris: 30000 },
};
export function build(ctx = {}) { return tombDoor(ctx.tomb || 'N', ctx.era); }
