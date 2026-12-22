// The prayer hall of the Shohada mosque, behind the tiled front of its court. INFERRED: no photo of the inside is known. The satellite
// image shows a pale flat roof there, on the qibla side; the room is furnished as such halls in Fars are: a flat roof on stone-faced
// columns, white plaster over a marble foot, red carpets in rows, a plain tiled mihrab, a wooden minbar, fans and tubes, shoe
// racks at the door, a curtain before the women's part. No lettering, since none is known.
import { Group } from 'three';
import { Bufs } from './geo.js';
import { mats } from './mats.js';
import { archAt } from '../../lib/shrine/arch.js';

import { room, under } from './soft.js';

export const meta = {
  id: 'kazerun-bazaar/mosque-hall', name: { fa: 'شبستان مسجد شهدا (حدسی)', en: 'Prayer hall of the Shohada mosque (inferred)' }, kind: 'building-part', place: 'kazerun-bazaar', made: 'code',
  size: { w: 24, d: 13.4, h: 6.1 }, sources: ['places/kazerun-bazaar/NOTES.md#shohada-mosque'], budget: { tris: 26000 },
};
export function hall(B, { end, front, rear, h, bays }) {
  const w = B.of('white'), p = B.of('paint'), C = B.of('cloth'), D = B.of('wood'), T = B.of('terrazzo'), M = B.of('metal');
  const X = end - 0.32, z0 = front - 0.5, z1 = rear + 0.3, H = h - 0.75, day = (z) => 0.12 + 0.4 * Math.exp((z - z0) / 3.2), L = { lamp: 1, sky: 0.2 }, WHITE = [0.9, 0.89, 0.85], STONE = [0.8, 0.76, 0.68], IRON = [0.1, 0.1, 0.1];
  const wall = (a, b, y0, y1, o) => w.quad([a[0], y0, a[1]], [b[0], y0, b[1]], [b[0], y1, b[1]], [a[0], y1, a[1]], { ...L, ...o, sky: [day(a[1]), day(b[1]), day(b[1]), day(a[1])] });
  for (const [a, b] of [[[-X, z0], [-X, z1]], [[-X, z1], [X, z1]], [[X, z1], [X, z0]]]) {   // walls: marble foot, plaster, a grey line between
    const n = Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 1.6), at = (t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
    for (let i = 0; i < n; i++) { const s = at(i / n), e = at((i + 1) / n), k = 0.95 + ((i * 7) % 4) * 0.02; wall(s, e, 0, 1.2, { col: STONE.map((c) => c * k) }); wall(s, e, 1.2, 1.26, { col: [0.45, 0.43, 0.4] }); wall(s, e, 1.26, H, { col: WHITE }); }
  }
  // back of the tiled front, above and beside its arches (the arches themselves stay open to the court)
  const bw = 2 * X / bays; for (let i = 0; i < bays; i++) { const c = -X + bw * (i + 0.5), hw = bw * 0.36, sp = 2.9, ap = 4.6, z = z0, Y = [0, sp, ...Array.from({ length: 10 }, (_, k) => sp + (ap - sp) * ((k + 1) / 10) ** 0.8)], o = { ...L, col: WHITE };
    for (let k = 1; k < Y.length; k++) { const a = Math.max(0, archAt(hw, sp, ap, Y[k - 1])), b = Math.max(0, archAt(hw, sp, ap, Y[k])); w.quad([c + bw / 2, Y[k - 1], z], [c + a, Y[k - 1], z], [c + b, Y[k], z], [c + bw / 2, Y[k], z], o); w.quad([c - a, Y[k - 1], z], [c - bw / 2, Y[k - 1], z], [c - bw / 2, Y[k], z], [c - b, Y[k], z], o); } w.quad([c + bw / 2, ap, z], [c - bw / 2, ap, z], [c - bw / 2, H, z], [c + bw / 2, H, z], o); }
  // ceiling in plaster panels with a shallow cornice, the roof over it
  for (let i = 0; i < 12; i++) for (let j = 0; j < 6; j++) { const x = -X + i * X / 6, z = z1 + (z0 - z1) * j / 6, e = X / 6, d = (z0 - z1) / 6; w.quad([x, H, z], [x + e, H, z], [x + e, H, z + d], [x, H, z + d], { ...L, sky: day(z + d / 2) * 0.8, col: [0.88, 0.87, 0.84] }); }
  for (let i = 0; i <= bays; i++) { const x = Math.max(-X + 0.12, Math.min(X - 0.12, -X + bw * i)); w.box(x, H - 0.34, (z0 + z1) / 2, 0.36, 0.34, z0 - z1, { ...L, col: WHITE, skip: 't' }); } for (const z of [z0 - (z0 - z1) / 3, z0 - (z0 - z1) * 2 / 3]) w.box(0, H - 0.34, z, 2 * X, 0.34, 0.36, { ...L, col: WHITE, skip: 't' });
  w.quad([-end, h, front], [end, h, front], [end, h, rear], [-end, h, rear], { col: [0.72, 0.71, 0.67] }); B.of('mq-brick').quad([end, 0, rear], [-end, 0, rear], [-end, h, rear], [end, h, rear], {});
  // columns: eight, stone-faced to 2 m, a turquoise ring over it
  for (let i = 1; i < bays; i++) for (let j = 1; j < 3; j++) { const x = -X + bw * i, z = z0 - (z0 - z1) * j / 3, s = day(z); w.box(x, 0, z, 0.62, 2, 0.62, { ...L, sky: s, col: STONE }); p.box(x, 2, z, 0.65, 0.06, 0.65, { ...L, col: [0.03, 0.32, 0.36] }); w.box(x, 2.06, z, 0.54, H - 2.4, 0.54, { ...L, sky: s, col: WHITE }); w.box(x, H - 0.5, z, 0.74, 0.16, 0.74, { ...L, sky: s, col: WHITE, skip: '' }); }
  room(B, -X, X, z1, z0, 0.057, H, 0.9); for (let i = 1; i < bays; i++) for (let j = 1; j < 3; j++) under(B, -X + bw * i, 0.066, z0 - (z0 - z1) * j / 3, 1.5, 1.5);
  // floor at the doors, then carpets: rows of 1.22 m, a niche for each worshipper
  T.quad([-X, 0.03, z0 + 0.5], [X, 0.03, z0 + 0.5], [X, 0.03, z1 + Math.floor((z0 - 1.75 - z1) / 1.22) * 1.22], [-X, 0.03, z1 + Math.floor((z0 - 1.75 - z1) / 1.22) * 1.22], { ...L, sky: 0.5 });
  const ROW = 1.22, n = Math.floor((z0 - 1.75 - z1) / ROW), flat = (x0, x1, za, zb, y, col, sky) => C.quad([x0, y, za], [x1, y, za], [x1, y, zb], [x0, y, zb], { ...L, sky, col });
  for (let j = 0; j < n; j++) {
    const a = z1 + (j + 1) * ROW, b = a - ROW, s = day(a); flat(-X, X, a, b, 0.045, [0.26, 0.028, 0.03], s); flat(-X, X, a, a - 0.09, 0.049, [0.03, 0.035, 0.11], s); flat(-X, X, a - 0.11, a - 0.13, 0.049, [0.62, 0.52, 0.34], s);
    const m = Math.floor(2 * X / 0.62); for (let i = 0; i < m; i++) { const c = -X + 0.33 + i * 0.62, q = [[-0.24, a - 0.18], [0.24, a - 0.18], [0.24, b + 0.42], [0, b + 0.1], [-0.24, b + 0.42]], put = (k, y, col) => { const v = q.map(([u, z]) => [c + u * k, y, a - 0.6 + (z - a + 0.6) * k]); C.quad(v[0], v[1], v[2], v[4], { ...L, sky: s, col }); C.quad(v[4], v[2], v[3], v[3], { ...L, sky: s, col }); }; put(1, 0.049, [0.6, 0.48, 0.3]); put(0.93, 0.052, [0.32, 0.035, 0.035]); put(0.3, 0.055, [0.05, 0.07, 0.16]); }
  }
  // the mihrab: a pointed niche in turquoise and navy tile, 0.75 m deep in a frame that stands forward
  const zq = z1 + 0.8, hw = 0.95, sp = 2.1, ap = 3.3, g = B.of('mq-glaze'), F = B.of('mq-mihrab');
  const N = 16, Ys = [0.05, sp, ...Array.from({ length: N }, (_, k) => sp + (ap - sp) * ((k + 1) / N) ** 0.8)], A = (y) => Math.max(0, archAt(hw, sp, ap, y));
  for (let k = 1; k < Ys.length; k++) { const a = A(Ys[k - 1]), b = A(Ys[k]); for (const e of [-1, 1]) { const f = [[e * a, Ys[k - 1], zq], [e * 1.5, Ys[k - 1], zq], [e * 1.5, Ys[k], zq], [e * b, Ys[k], zq]]; if (e < 0) f.reverse(); F.quad(...f, { ...L, uv: f.map((q) => [(q[0] + 1.5) / 5, q[1] / 3.9]) }); }
    for (let i = 0; i < 12; i++) { const t0 = Math.PI * i / 12, t1 = Math.PI * (i + 1) / 12, P = (t, r, y) => [-Math.cos(t) * r, y, zq - Math.sin(t) * 0.75 * (0.25 + 0.75 * r / hw)]; F.quad(P(t0, a, Ys[k - 1]), P(t1, a, Ys[k - 1]), P(t1, b, Ys[k]), P(t0, b, Ys[k]), { ...L, sky: 0.12 + 0.1 * Math.sin(t0), uv: [[i, k - 1], [i + 1, k - 1], [i + 1, k], [i, k]].map(([p, q]) => [0.6 + 0.4 * p / 12, Ys[q] / 3.9]) }); } }
  F.quad([-1.5, ap, zq], [1.5, ap, zq], [1.5, 3.9, zq], [-1.5, 3.9, zq], { ...L, uv: [[0, ap / 3.9], [0.6, ap / 3.9], [0.6, 1], [0, 1]] });
  for (const [x, y, a, b] of [[-1.5, 0.05, 0.13, 3.85], [1.5, 0.05, 0.13, 3.85], [0, 3.82, 3.13, 0.13]]) g.box(x, y, zq + 0.03, a, b, 0.1, { ...L, col: [0.62, 0.55, 0.26], skip: '' }); for (const e of [-1, 1]) { const v = [[e * 1.5, 0, zq], [e * 1.5, 0, z1], [e * 1.5, 3.95, z1], [e * 1.5, 3.95, zq]]; if (e < 0) v.reverse(); w.quad(...v, { ...L, col: WHITE }); } w.box(0, 3.95, (zq + z1) / 2, 3.1, 0.06, 0.9, { ...L, col: WHITE });
  // the minbar at its right: five steps, sides, a seat with a back
  const mx = 2.6, BR = { col: [0.62, 0.42, 0.28], ...L }; for (let i = 0; i < 5; i++) D.box(mx, 0.05, z1 + 0.75 + (4 - i) * 0.3, 0.86, 0.26 * (i + 1), 0.3, BR); D.box(mx, 0.05, z1 + 0.35, 0.86, 1.56, 0.5, BR); D.box(mx, 1.6, z1 + 0.12, 0.86, 1.05, 0.06, BR);
  for (const e of [-1, 1]) { p.bar([mx + e * 0.45, 0.95, z1 + 2.05], [mx + e * 0.45, 2.3, z1 + 0.6], 0.06, { col: [0.2, 0.09, 0.04], ...L }); p.bar([mx + e * 0.45, 0.05, z1 + 2.05], [mx + e * 0.45, 0.95, z1 + 2.05], 0.07, { col: [0.2, 0.09, 0.04], ...L }); p.bar([mx + e * 0.45, 1.6, z1 + 0.6], [mx + e * 0.45, 2.3, z1 + 0.6], 0.06, { col: [0.2, 0.09, 0.04], ...L }); }
  // book shelves along the side walls, shoe racks at the door
  for (const e of [-1, 1]) for (const f of [0.35, 0.72]) { const z = z0 + (z1 - z0) * f, x = e * (X - 0.17); for (const y of [0.05, 0.55, 1.05, 1.5]) D.box(x, y, z, 0.32, 0.035, 1.5, BR); for (const q of [-0.75, 0.75]) D.box(x, 0.05, z + q, 0.32, 1.48, 0.035, BR); for (const y of [0.09, 0.59, 1.09]) for (let i = 0; i < 22; i++) { const t = (i * 0.618) % 1; if (t > 0.9) continue; p.box(x + e * 0.03, y, z - 0.68 + i * 0.063, 0.2, 0.25 + t * 0.12, 0.05, { ...L, col: [[0.03, 0.13, 0.07], [0.2, 0.03, 0.03], [0.03, 0.05, 0.16], [0.36, 0.27, 0.12]][i % 4] }); } }
  for (const x of [-X + bw, X - bw]) { for (const y of [0.12, 0.45, 0.78, 1.11]) { M.box(x, y, z0 - 0.35, 1.7, 0.025, 0.32, { ...L, col: [0.5, 0.5, 0.5] }); for (let i = 0; i < 9; i++) if ((i * 7 + Math.round(y * 9)) % 4) p.box(x - 0.76 + i * 0.19, y + 0.025, z0 - 0.35, 0.09, 0.07, 0.26, { ...L, col: [[0.02, 0.02, 0.02], [0.1, 0.05, 0.03], [0.2, 0.2, 0.21]][i % 3] }); } for (const q of [-0.86, 0.86]) M.box(x + q, 0.03, z0 - 0.35, 0.03, 1.2, 0.32, { ...L, col: [0.5, 0.5, 0.5] }); }
  for (let i = 0; i < bays; i++) for (const j of [0.5, 1.5, 2.5]) {   // a fan or a tube in each bay
    const x = -X + bw * (i + 0.5), z = z0 - (z0 - z1) * j / 3; if ((i + Math.floor(j)) % 2) { p.bar([x, H, z], [x, H - 0.75, z], 0.035, { ...L, col: IRON }); p.lathe(x, H - 0.88, z, [[0.02, 0], [0.13, 0.03], [0.13, 0.1], [0.03, 0.15]], 12, { ...L, col: [0.75, 0.75, 0.72] }); for (let k = 0; k < 3; k++) { const a = k * 2.094 + i; const u = [Math.cos(a), Math.sin(a)], v = [-u[1] * 0.075, u[0] * 0.075], q = (r, s) => [x + u[0] * r + v[0] * s, H - 0.82, z + u[1] * r + v[1] * s], f = [q(0.14, -1), q(0.68, -1), q(0.68, 1), q(0.14, 1)]; p.quad(...f, { ...L, col: [0.72, 0.72, 0.69] }); p.quad(...[...f].reverse(), { ...L, col: [0.72, 0.72, 0.69] }); } }
    else { B.of('tube').box(x, H - 0.13, z, 1.2, 0.04, 0.05, { col: [1, 1, 1], skip: '' }); p.box(x, H - 0.09, z, 1.26, 0.09, 0.12, { ...L, col: [0.8, 0.8, 0.78] }); }
  }
  // the curtain of the women's part, along the second row of columns at the left
  const zc = z0 - (z0 - z1) / 3, xa = -X, xb = -X + bw * 2 - 0.3; p.bar([xa, 2.05, zc], [xb, 2.05, zc], 0.03, { ...L, col: IRON }); C.sheet(90, 1, (u, v) => ({ p: [xa + (xb - xa) * u, 0.1 + v * 1.93, zc + 0.05 * Math.sin(u * 150) * (1.1 - 0.4 * v)], uv: [u * 9, v * 2], sky: 0.35, lamp: 1 }), { col: [0.05, 0.16, 0.12] });
}
export function build(ctx) { const B = new Bufs(), g = new Group(), o = new Group(); hall(B, { end: 12.3, front: 7, rear: -7, h: 6.1, bays: 5 }); const M = mats(ctx); for (const k of ['mq-glaze', 'mq-brick']) M[k] ??= k === 'mq-brick' ? M.stone : M.paint; B.meshes(M, g); o.add(g); return o; }
