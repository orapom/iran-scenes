// The one stretch of the drains to walk in: twenty steps down in the garrison (open to visitors since March 2024), a short way north, then the tunnel west under the Hall of a Hundred Columns and south-east along the garrison. Known: the steps' number
// and size, the tunnel's lines, breadth 1.12 to 1.15 m, height 1.75 to 2.10 m, its roof of slabs, its fall; today's lamps. Ours: the depth of its floor (4 m, from the steps), every single block and slab.
import { Mesh, MeshBasicMaterial, SphereGeometry } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { terraceGroup } from './frame.js';
import { SB, rnd, vn } from './tachara-geo.js';
import { DR, DOWN, RUN } from './drain-plan.js';
import { drainStone, lampsOn, LEGN } from './drain-stone.js';
import { EAST } from './edge-light.js';
import { Pipes } from './pipework.js';
import { taPlain } from './tachara-ground.js';
import { put } from './mudworks.js';

export const floorY = (z) => DR.y - DR.fall * Math.max(0, z - 152.6);
export function drainWalk(era = 'today') {
  const C = era === 'complete', site = terraceGroup('court-drain'), wall = new SB(), roof = new SB(), fl = new SB(), solid = new SB(), step = new SB(), r = rnd(20.2), W = DR.w / 2, cx = (DOWN.x0 + DOWN.x1) / 2, rough = (a, y, k) => 0.05 * (vn(a * 1.3 + k, y * 1.6, k) - 0.5) + 0.025 * (vn(a * 4.1, y * 4.6 + k, 2) - 0.5);
  // a straight piece from A to B: walls (gaps [from, to] along it left open per side), the slabs of the roof, the floor
  const piece = (A, B, { gapL = [], gapR = [], w = W, h = DR.h, e0 = 0, e1 = 0 } = {}) => { const L = Math.hypot(B[0] - A[0], B[1] - A[1]), tx = (B[0] - A[0]) / L, tz = (B[1] - A[1]) / L, M = (s, y, d) => [A[0] + tx * s - tz * d, y, A[1] + tz * s + tx * d], fy = (s) => floorY(A[1] + tz * s), s0 = -e0, s1 = L + e1;
    for (const [side, gaps] of [[-1, gapL], [1, gapR]]) { const cuts = [s0, ...gaps.flat(), s1]; for (let q = 0; q < cuts.length; q += 2) { const a = cuts[q], b = cuts[q + 1]; if (b - a < 0.02) continue; const n = Math.max(1, Math.ceil((b - a) / 0.35)); wall.at(M).grid((u, t) => { const s = a + (b - a) * u, y = fy(s) - 0.05 + (h + 0.12) * t; return [s, y, side * (w + rough(s, y, side * 3 + A[0]))]; }, n, 7, [0, 0, -side], r(), 0.5); solid.at(M).q([a, fy(a), side * w], [b, fy(b), side * w], [b, fy(b) + 1.9, side * w], [a, fy(a) + 1.9, side * w], [0, 0, -side], 0, 0); } }
    for (let s = s0; s < s1 - 0.05;) { const l = Math.min(s1 - s, 0.8 + 0.9 * r()), up = 0.1 * (r() - 0.4), o = s; roof.at(M).grid((u, t) => { const q = o + 0.012 + (l - 0.024) * u, d = (t - 0.5) * 2 * (w + 0.08); return [q, fy(q) + h + up + rough(q, d, 9), d]; }, Math.ceil(l / 0.4), 4, [0, -1, 0], r(), 0.6); for (const [q, k] of [[o + 0.012, 1], [o + l - 0.012, -1]]) roof.q([q, fy(q) + h + up - 0.02, -w - 0.1], [q, fy(q) + h + up - 0.02, w + 0.1], [q, fy(q) + h + 0.4, w + 0.1], [q, fy(q) + h + 0.4, -w - 0.1], [-k, 0, 0], r(), 0.8); s += l; }
    fl.at(M).grid((u, t) => { const s = s0 + (s1 - s0) * u, d = (t - 0.5) * 2 * (w + 0.04); return [s, fy(s) + (C ? 0 : 0.05 * (vn(s * 1.1, d * 2, 5) - 0.5) + 0.05 * (d / w) ** 2), d]; }, Math.ceil((s1 - s0) / 0.5), 5, [0, 1, 0], 0.5, 0.5); return { M, L, tx, tz }; };
  const x2s = (x) => x - RUN[0][0];
  piece(RUN[0], RUN[1], { gapR: [[x2s(cx - W), x2s(cx + W)]], e0: 0, e1: W }); piece(RUN[1], RUN[2], { e0: W * 0.2, gapR: [[-0.2, W + 0.12]], gapL: [] }); piece(RUN[2], RUN[3], { e0: 0.05 });
  // the way from the stair's foot: 1.12 m broad, north to the tunnel
  piece([cx, DOWN.z1], [cx, 152.62 + W - 0.02], {});
  // where it is closed: earth and stones fill the tunnel (it goes on, but is not walked)
  for (const [i, j] of [[0, 1], [3, 2]]) { const A = RUN[i], B = RUN[j], L = Math.hypot(B[0] - A[0], B[1] - A[1]), tx = (B[0] - A[0]) / L, tz = (B[1] - A[1]) / L, M = (s, y, d) => [A[0] + tx * s - tz * d, y, A[1] + tz * s + tx * d], y0 = floorY(A[1]); fl.at(M).grid((u, t) => [0.1 + 1.6 * (1 - t) ** 1.4 + 0.3 * (vn(u * 5, t * 5, i) - 0.5), y0 + (DR.h + 0.1) * t, (u - 0.5) * 2 * (W + 0.05)], 8, 10, [1, 0.6, 0], 0.4, 1); solid.at(M).q([1.0, y0, -W], [1.0, y0, W], [1.0, y0 + 1.9, W], [1.0, y0 + 1.9, -W], [1, 0, 0]); for (let k = 0; k < 9; k++) { const s = 0.5 + r() * 1.6, d = (r() - 0.5) * 0.9, q = 0.1 + 0.14 * r(); fl.rock(s - q, s + q, y0 - 0.05, y0 + q + 0.5 * Math.max(0, 1.2 - s), d - q, d + q, { id: r(), fin: 1, amp: 0.05, wear: 0.04, step: 0.15, seed: k + i }); } }
  // the steps, their side walls, the slabs over their lower part; in the floor above a kerb of stone round the opening
  const idm = (s, y, d) => [s, y, d]; step.at(idm); wall.at(idm); roof.at(idm); const { x0, x1, z, tread, n, rise, z1, open } = DOWN, dark = new SB();
  for (let i = 0; i < n; i++) { const y = 0.1 - (i + 1) * rise + rise, b = i < 9 ? step : dark, a = z - (i + 1) * tread, e = z - i * tread + (i ? 0 : 0.13); C ? b.box(x0 - 0.03, x1 + 0.03, y - rise - 0.25, y - rise + 0.0, a, e, { id: r(), skip: '-y' }) : b.grid((u, t) => [x0 - 0.03 + (x1 - x0 + 0.06) * u, y - rise - 0.03 * Math.sin(Math.PI * u) - 0.012 * vn(u * 7, i, 3), a + (e - a) * t], 8, 1, [0, 1, 0], r(), 0.4); b.q([x0 - 0.03, y - rise - 0.04, e], [x1 + 0.03, y - rise - 0.04, e], [x1 + 0.03, y, e], [x0 - 0.03, y, e], [0, 0, -1], r(), 0.3); }
  for (const [x, s] of [[x0, 1], [x1, -1]]) { for (const [za, zb, b] of [[open[2], z + 0.3, step], [z1, open[2], wall]]) { const yb = (q) => 0.1 - Math.max(0, z - q) / tread * rise - 0.5; b.grid((u, t) => { const q = za + (zb - za) * u, lo = yb(q), hi = b === step ? 0.12 : Math.min(0.1, floorY(152) + DR.h + 0.1 + Math.max(0, q - z1) / tread * rise * 0.95); return [x + s * rough(q, lo + (hi - lo) * t, x), lo + (hi - lo) * t, q]; }, Math.ceil((zb - za) / 0.35), 9, [s, 0, 0], r(), 0.5); solid.at(idm).q([x, -4.5, za], [x, -4.5, zb], [x, b === step ? 1.0 : 0.1, zb], [x, b === step ? 1.0 : 0.1, za], [s, 0, 0]); } }
  step.q([x0, -0.5, z + 0.1], [x1, -0.5, z + 0.1], [x1, 0.1, z + 0.1], [x0, 0.1, z + 0.1], [0, 0, -1], 0.4, 0.4); for (const s of [-1, 1]) wall.q([cx + s * W, DR.y - 0.1, z1], [cx + s * (x1 - x0) / 2, DR.y - 0.1, z1], [cx + s * (x1 - x0) / 2, -1.6, z1], [cx + s * W, -1.6, z1], [0, 0, 1], 0.5, 0.5);
  for (let q = z1; q < open[2] - 0.05;) { const l = Math.min(open[2] - q, 0.9 + 0.5 * r()), hy = floorY(152) + DR.h + 0.02 + (q - z1) / tread * rise * 0.95; roof.box(x0 - 0.2, x1 + 0.2, Math.min(-0.35, hy), Math.min(-0.2, hy + 0.5), q + 0.01, q + l - 0.01, { id: r(), fin: 0.6, skip: '+y' }); q += l; }
  const kerb = new SB(), K = (a, b, c, d) => (C ? kerb.box(a, b, -0.4, 0.17, c, d, { id: r(), skip: '-y' }) : kerb.rock(a, b, -0.4, 0.2, c, d, { id: r(), fin: 0.6, amp: 0.03, wear: 0.05, step: 0.35, seed: a + c, skip: '-y' })); K(open[0] - 0.05, x0, open[2] - 0.3, open[3]); K(x1, open[1] + 0.05, open[2] - 0.3, open[3]); K(x0 - 0.02, x1 + 0.02, open[2] - 0.32, open[2] + 0.02);
  for (const [b, k, nme] of [[wall, 'wall', 'walls'], [roof, 'roof', 'roof'], [fl, 'floor', 'floor'], [dark, 'wall', 'steps-low']]) { const o = new Mesh(b.build(), drainStone(k, C)); o.name = 'court-drain-' + nme; if (k !== 'floor' && nme !== 'steps-low') o.userData.noCollide = true; site.add(o); }
  put(site, EAST, step, EAST.stone({ fresh: C, seed: 6.1, tint: [1.0, 0.94, 0.85] }), 'court-drain-steps'); put(site, EAST, kerb, EAST.stone({ fresh: C, seed: 6.1, tint: [1.0, 0.94, 0.85] }), 'court-drain-kerb', { noCollide: true }); const sm = new Mesh(solid.build(), new MeshBasicMaterial({ side: 2 })); sm.name = 'court-drain-solid'; sm.layers.disableAll(); site.add(sm);
  if (!C) { // the lamps with their cable, a rail round the opening, a board
    const bulbs = [], wire = new Pipes(); for (let k = 0; k < LEGN; k++) { let last = null; for (const [x, zz] of lampsOn(k)) { const y = floorY(zz) + DR.h - 0.28; bulbs.push(new SphereGeometry(0.045, 8, 6).translate(x, y, zz)); wire.rod([x, y + 0.04, zz], [x, y + 0.24, zz], 0.012, 4); if (last) { const m = [(x + last[0]) / 2, y + 0.16, (zz + last[2]) / 2]; wire.rod([last[0], last[1] + 0.2, last[2]], m, 0.009, 4).rod(m, [x, y + 0.2, zz], 0.009, 4); } last = [x, y, zz]; } }
    const bm = new Mesh(mergeGeometries(bulbs.map((g) => (g.index ? g.toNonIndexed() : g))), new MeshBasicMaterial({ color: 0xffe2ae })); bm.name = 'court-drain-bulbs'; bm.userData.noCollide = true; site.add(bm); const wm = wire.mesh(new MeshBasicMaterial({ color: 0x17130f }), 'court-drain-cable', { cast: false, solid: false }); site.add(wm);
    const p = new Pipes(); p.rail([[open[0] - 0.12, 0.1, open[3] + 0.1], [open[0] - 0.12, 0.1, open[2] - 0.4], [open[1] + 0.12, 0.1, open[2] - 0.4], [open[1] + 0.12, 0.1, open[3] + 0.1]], { h: 1.0, every: 1.6 }); const hr = new Pipes(); for (const x of [x0 + 0.08, x1 - 0.08]) hr.rod([x, 0.1 + 0.9, z], [x, 0.1 - 9 * rise + 0.9, z - 9 * tread], 0.022); p.box(open[0] - 0.7, 0.65, open[3] - 0.4, 0.06, 1.1, 0.7);
    const m = p.mesh(EAST.lit(taPlain(0x8d918e, 0.5)), 'court-drain-rail'); EAST.casts(m); EAST.hook(m); site.add(m); const h = hr.mesh(m.material, 'court-drain-handrail', { solid: false }); EAST.hook(h); site.add(h); }
  return site;
}
export const meta = {
  id: 'persepolis-site/drain-walk', name: { fa: 'راه آبراهه‌ها', en: 'The way through the drains' }, kind: 'building', place: 'persepolis-site', made: 'code',
  size: { w: 42, d: 53, h: 5.4 }, sources: ['places/persepolis-site/NOTES.md#the-drains'], budget: { tris: 60000 },
};
export function build(ctx = {}) { return drainWalk(ctx.era); }
