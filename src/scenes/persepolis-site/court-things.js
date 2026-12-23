// What stands about in the terrace's courts today: the rows of stones found in the digging, set out on the gravel before the Apadana; the paved strip and the kerbs of its northern forecourt; low lines of rubble, the traces of walls in the
// north-western quarter; ropes on posts, sign boards, two keepers' huts, the covered drain along the eastern court. Places: the satellite (±1 m), what they look like: photographs. As built: the courts paved and walled, a stone-lined water
// channel, and the two small porches at the terrace's western edge (T: their foundations, the report's fig. 21; their roofs A).
import { BoxGeometry, CylinderGeometry, Mesh } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { terraceGroup, topH } from './frame.js';
import { SB, rnd, vn } from './tachara-geo.js';
import { taPlain } from './tachara-ground.js';
import { WEST } from './edge-light.js';
import { apaFires } from './apadana-stone.js';
import { put, ring, roof } from './mudworks.js';
import { shaft, bracket, CAP } from './treasury-timber.js';
import { cushion } from './garrison-columns.js';

const ni = (q) => (q.index ? q.toNonIndexed() : q);
export function courtThings(era = 'today') {
  const C = era === 'complete', site = terraceGroup('court-things'), st = new SB(), r = rnd(5.7);
  if (C) return asBuilt(site, r);
  // the found stones: four rows, worked blocks and broken drums side by side, a hand's breadth into the gravel
  for (const z of [39.4, 41.6, 43.6, 45.6]) for (let x = 57.6 + r() * 2; x < 76; ) { const w = 0.45 + r() * 1.2, h = 0.28 + r() * 0.45, d = 0.4 + r() * 0.5; if (r() < 0.86) st.rock(x, x + w, -0.14, h, z - d / 2, z + d / 2, { id: r(), fin: 0.9, amp: 0.05, wear: 0.05, step: 0.3, seed: x + z, skip: '-y' }); x += w + 0.25 + r() * 0.9; }
  // the strip of slabs from the gate's southern doorway, two low steps of old paving before the Apadana's stair
  for (let z = 50.2; z < 53.2; z += 1.0) for (let x = -2 + (z % 2) * 0.6; x < 96; ) { const w = 1.0 + r() * 1.4; if (r() < 0.72 && (x > 62 || x < 8 || r() < 0.55)) { const y = topH(x, z); st.box(x + 0.01, x + w - 0.02, y - 0.1, y + 0.05 + 0.02 * r(), z + 0.01, z + 0.98, { id: r(), fin: 0.8, skip: '-y' }); } x += w; }
  // the drain along the eastern court: its slabs, a few missing
  for (let z = 62; z < 176; z += 0.95) { if (r() < 0.12) continue; const y = topH(137.4, z); st.box(136.9, 137.9, y - 0.15, y + 0.06 + 0.02 * r(), z, z + 0.9, { id: r(), fin: 0.9, skip: '-y' }); }
  // traces in the north-west: lines of rubble in the grass, running the way the walls did
  for (let i = 0; i < 10; i++) { const x0 = 98 + i * 4.7; for (let z = -66 + i * 0.6; z < -51; z += 0.7 + r() * 0.7) { if (r() < 0.3) continue; const x = x0 + (z + 60) * -0.15 + (r() - 0.5) * 0.5, s = 0.22 + r() * 0.3, y = topH(x, z); st.rock(x - s, x + s, y - 0.1, y + s * 0.8, z - s * 0.8, z + s * 0.8, { id: r(), fin: 1, amp: 0.05, wear: 0.06, step: 0.3, seed: x + z, skip: '-y' }); } }
  // stones of the wall lines round the hill's foot (satellite: a kerb along the road's northern rooms), boulders of the living rock on the hill
  for (let i = 0; i < 46; i++) { const x = 40 + r() * 80, z = -96 + r() * 62, y = topH(x, z), s = 0.4 + r() * r() * 1.6; if (y < 3.4 || vn(x * 0.06, z * 0.06, 2) < 0.45) continue; st.rock(x - s, x + s, y - 0.3, y + s * 0.45, z - s * 0.7, z + s * 0.7, { id: r(), fin: 1.1, amp: 0.16, wear: 0.12, step: 0.4, seed: x * 3 + z, skip: '-y' }); }
  put(site, WEST, st, WEST.stone({ seed: 8.3, tint: [1.02, 0.96, 0.88] }), 'court-stones');
  // ropes on posts along the visitors' way, boards, the huts
  const P = [], B = [], W = [], G = []; const rope = (Q, p = 3) => { for (let k = 1; k < Q.length; k++) { const [a, b] = Q[k - 1], [c, d] = Q[k], L = Math.hypot(c - a, d - b), n = Math.max(1, Math.round(L / p)); for (let i = 0; i <= n; i++) { const x = a + (c - a) * i / n, z = b + (d - b) * i / n, y = topH(x, z); P.push(new CylinderGeometry(0.02, 0.024, 0.78, 6).translate(x, y + 0.39, z)); if (i) { const x9 = a + (c - a) * (i - 1) / n, z9 = b + (d - b) * (i - 1) / n, y9 = topH(x9, z9), l = L / n; for (let j = 0; j < 4; j++) { const s = (t) => y9 + (y - y9) * t + 0.72 - 0.5 * t * (1 - t), t0 = j / 4, t1 = t0 + 0.25, dy = s(t1) - s(t0), m = Math.hypot(l / 4, dy); P.push(new CylinderGeometry(0.007, 0.007, m, 4).rotateZ(Math.PI / 2 + Math.atan2(dy, l / 4)).rotateY(-Math.atan2(z - z9, x - x9)).translate(x9 + (x - x9) * (t0 + t1) / 2, (s(t0) + s(t1)) / 2, z9 + (z - z9) * (t0 + t1) / 2)); } } } } };
  rope([[43.2, 20], [43.2, 36]]); rope([[56.4, 37.8], [77.4, 37.8], [77.4, 47.2], [56.4, 47.2], [56.4, 37.8]]); rope([[48.5, 27.5], [66, 27], [84, 26.5], [101, 31]]); rope([[134.6, 62], [134.6, 176]], 4); rope([[109.1, -4.4], [115.3, -4.4], [115.3, -0.8], [109.1, -0.8], [109.1, -4.4]], 2.2); rope([[-5, 60], [-5, 178]], 4);
  for (const [x, z, a] of [[46.5, 37, 0], [80, 47.4, 0.2], [109.0, 0.2, 0], [134.2, 98, 1.57], [134.2, 150, 1.57], [-5.4, 92, 1.57], [31.8, 38, 0.4]]) { const y = topH(x, z); for (const s of [-0.32, 0.32]) P.push(new BoxGeometry(0.05, 0.95, 0.05).translate(s, 0.47, 0).rotateY(a).translate(x, y, z)); B.push(new BoxGeometry(0.8, 0.025, 0.5).rotateX(0.6).translate(0, 0.98, 0).rotateY(a).translate(x, y, z)); }
  { const y = topH(255, 46.3), H = (x, z, a, w, d) => { const y0 = topH(x, z) + 0.05, M = (g) => g.rotateY(a).translate(x, y0, z); W.push(M(new BoxGeometry(w, 2.6, d).translate(0, 1.3, 0)), M(new BoxGeometry(w + 0.7, 0.14, d + 0.7).translate(0, 2.68, 0))); B.push(M(new BoxGeometry(0.85, 2.0, 0.05).translate(-w * 0.2, 1.0, d / 2)), M(new BoxGeometry(1.0, 0.8, 0.05).translate(w * 0.24, 1.5, d / 2))); }; void y; H(255.0, 46.2, 0.22, 4.4, 3.8); H(141, -44.2, -0.15, 1.7, 1.7); W.push(new BoxGeometry(1.6, 1.7, 2.2).translate(58.6, topH(58.6, -45) + 0.8, -45.2)); G.push(new BoxGeometry(3.6, 2.3, 2.9).translate(59.6, topH(59.6, -41) + 1.1, -40.8)); }
  for (const [L, c, n, k] of [[P, 0x85847e, 'ropes', 0.55], [B, 0x8a7a62, 'boards', 0.7], [W, 0xd9d2c0, 'huts', 0.85], [G, 0x4d6b4a, 'store', 0.7]]) { const m = new Mesh(mergeGeometries(L.map(ni)), WEST.lit(taPlain(c, k))); m.name = 'court-' + n; m.castShadow = true; WEST.hook(m); if (n === 'ropes' || n === 'boards') m.userData.noCollide = true; else WEST.casts(m); site.add(m); }
  return site;
}
function asBuilt(site, r) {
  const st = new SB(), w = new SB(), wood = new SB(), y0 = 2.62;
  // the channel along the eastern court: stone sides, slabs over most of it
  for (let z = 60; z < 177; z += 1.4) { const y = topH(137.4, z); if (r() < 0.3) { st.box(136.8, 137.05, y - 0.3, y + 0.03, z, z + 1.39, { id: r(), skip: '-y' }); st.box(137.75, 138.0, y - 0.3, y + 0.03, z, z + 1.39, { id: r(), skip: '-y' }); st.box(137.05, 137.75, y - 0.32, y - 0.2, z, z + 1.39, { id: r(), skip: '-y' }); } else st.box(136.8, 138.0, y - 0.1, y + 0.05, z, z + 1.385, { id: r(), skip: '-y' }); }
  // the courts' paving: a broad walk of slabs from the gate to the Apadana's stair and along it
  for (const [x0, x1, z0, z1] of [[33.6, 41.4, 18.4, 47], [4, 98, 47, 52.4]]) for (let z = z0; z < z1 - 0.1; z += 1.35) for (let x = x0 - (Math.round(z / 1.35) % 2) * 0.8; x < x1; x += 1.9) { const a = Math.max(x, x0), b = Math.min(x + 1.9, x1), y = topH((a + b) / 2, z); if (b - a > 0.2) st.box(a + 0.005, b - 0.005, y - 0.1, y + 0.045, z + 0.005, Math.min(z + 1.345, z1), { id: r(), skip: '-y' }); }
  // the two porches at the terrace's edge west of the Apadana: 2 x 4 wooden columns each under a flat roof, open to the plain and to the palace
  for (const z of [73.6, 172.6]) { const xs = [-20.8, -17.0], zs = [-5.7, -1.9, 1.9, 5.7]; for (const x of xs) for (const q of zs) { cushion(st, x, y0, z + q, { id: r() }); shaft(wood, x, y0 + 0.2, y0 + 4.6 - CAP.h, z + q, 0.24, 14, r()); bracket(wood, x, y0 + 4.6 - CAP.h, z + q, 'v', { id: r(), far: true }); } for (const x of xs) wood.box(x - 0.16, x + 0.16, y0 + 4.6, y0 + 4.95, z - 7.2, z + 7.2, { id: 0.4 }); const R = [-22.2, -15.6, z - 7.2, z + 7.2]; roof({ wood, earth: w }, R, y0 + 4.95, y0 + 5.7); ring(w, R, y0 + 5.7, { h: 0.55, p: 0.85, cope: 0.14, th: 0.4 }); }
  put(site, WEST, st, apaFires(WEST.stone({ fresh: true, seed: 3.1 })), 'court-paving'); put(site, WEST, w, WEST.ground('plaster', { foot: 2.6, top: 9 }), 'court-porches'); put(site, WEST, wood, WEST.ground('beam', { color: 0xd8cfc6 }), 'court-porch-timber'); return site;
}
export const meta = {
  id: 'persepolis-site/court-things', name: { fa: 'سنگ‌ها، طناب‌ها و اتاقک‌های حیاط‌ها', en: 'The courts\' stones, ropes and huts' }, kind: 'prop', place: 'persepolis-site', made: 'code',
  size: { w: 280, d: 280, h: 3 }, sources: ['src/scenes/persepolis-site/PLAN.md#part-10-the-rest-of-the-terrace'], budget: { tris: 60000 },
};
export function build(ctx = {}) { return courtThings(ctx.era); }
