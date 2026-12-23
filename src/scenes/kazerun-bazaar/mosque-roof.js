// What stands on the roofs of the Shohada mosque, as seen from there (com-view-of-kazerun-19): the grey felt of the prayer hall in lapped strips with
// silver flashing at its foot walls, the plastered stair house, two cooling units under sheet-iron shades, vents; and the back of the portal,
// bare brick with two empty openings behind a scaffold. That the brickwork in the photo is the portal's back is INFERRED from where it stands.
import { Group } from 'three';
import { Bufs } from './geo.js';
import { mats } from './mats.js';
import { BRICK, RUST } from './mosque-minaret.js';
export const meta = {
  id: 'kazerun-bazaar/mosque-roof', name: { fa: 'بام مسجد شهدا', en: 'Roof of the Shohada mosque' }, kind: 'building-part', place: 'kazerun-bazaar', made: 'code',
  size: { w: 24.6, d: 14, h: 4 }, sources: ['places/kazerun-bazaar/NOTES.md#shohada-mosque'], budget: { tris: 3000 },
};
const PLASTER = [0.6, 0.52, 0.36], FOIL = [0.72, 0.73, 0.72], IVORY = [0.72, 0.72, 0.67], SHEET = [0.42, 0.4, 0.36];
function unit(B, x, z, y, yaw, shade) {   // a cooling unit: white case, two dark grilles to the back, two fans on top; four thin posts carry the shade
  const p = B.of('paint'), M = B.of('metal'), c = Math.cos(yaw), s = Math.sin(yaw), P = (a, b, d) => [x + a * c + d * s, y + b, z - a * s + d * c], bx = (a, b, d, w, h, l, col, m = p) => m.box(...P(a, b, d), w, h, l, { yaw, col, skip: '' });
  bx(0, 0, 0, 1.3, 0.08, 0.95, [0.2, 0.19, 0.17]); bx(0, 0.08, 0, 1.24, 1.55, 0.78, IVORY); for (const e of [-1, 1]) { bx(e * 0.3, 1.63, 0, 0.56, 0.06, 0.6, [0.55, 0.55, 0.52]); }
  for (const f of [-1, 1]) for (const b of [0.78, 1.2]) { bx(0, b, f * 0.392, 1.08, 0.36, 0.01, [0.035, 0.037, 0.037]); for (let i = 0; i < 13; i++) bx(-0.51 + i * 0.085, b, f * 0.4, 0.008, 0.36, 0.008, [0.5, 0.5, 0.47]); for (let i = 1; i < 5; i++) bx(0, b + i * 0.072, f * 0.4, 1.08, 0.008, 0.008, [0.5, 0.5, 0.47]); }
  for (const e of [-1, 1]) for (const f of [-1, 1]) bx(e * 0.82, 0, f * 0.72, 0.05, shade, 0.05, e === f ? IVORY : RUST); for (const f of [-1, 1]) p.bar(P(-0.82, shade * 0.62, f * 0.72), P(0.82, shade * 0.62, f * 0.72), 0.03, { col: RUST });
  for (const flip of [false, true]) M.sheet(44, 4, (u, v) => { const q = P(-1.15 + 2.3 * u, shade + 0.3 * Math.sin(u * Math.PI) + 0.025 * Math.sin(u * 69) - (flip ? 0.01 : 0), -1.05 + 2.1 * v); return { p: q, uv: [u, v], sky: flip ? 0.5 : 1 }; }, { col: SHEET, flip: !flip });
}
export function roofs(B, { end, front, rear, h, half, ph, way, back, wayBack }, brick = 'mq-brick') {
  const w = B.of('white'), p = B.of('paint'), M = B.of('metal'), K = B.of(brick);
  // the felt: strips of a metre, one lapping over the next
  const n = Math.round(front - rear), y = h + 0.03; for (let i = 0; i < n; i++) { const a = rear + i, k = 0.9 + ((i * 7) % 5) * 0.035, col = [0.5 * k, 0.51 * k, 0.45 * k]; w.quad([-end, y, a + 1], [end, y, a + 1], [end, y, a], [-end, y, a], { col }); w.quad([-end, y + 0.004, a + 0.03], [end, y + 0.004, a + 0.03], [end, y + 0.004, a], [-end, y + 0.004, a], { col: [0.16, 0.16, 0.14] }); }
  const wall = (x0, z0, x1, z1, hh) => { const L = Math.hypot(x1 - x0, z1 - z0), yaw = Math.atan2(-(z1 - z0), x1 - x0), cx = (x0 + x1) / 2, cz = (z0 + z1) / 2; w.box(cx, h, cz, L, hh, 0.22, { yaw, col: PLASTER }); const m = Math.max(1, Math.round(L / 1.1)); for (let i = 0; i < m; i++) { const t = (i + 0.5) / m; M.box(x0 + (x1 - x0) * t, h + 0.03, z0 + (z1 - z0) * t, L / m - 0.02, 0.13 + (i % 3) * 0.02, 0.27, { yaw, col: FOIL.map((c) => c * (0.85 + (i % 4) * 0.06)) }); } };
  wall(-end + 0.12, front - 0.12, end - 0.12, front - 0.12, 0.5); wall(-end + 0.12, rear + 0.12, end - 0.12, rear + 0.12, 0.45); for (const e of [-1, 1]) wall(e * (end - 0.12), front, e * (end - 0.12), rear, 0.45);
  // the stair house, a niche open to the brick, one corner of steel
  const sx = -5.2, sz = front - 1.55; w.box(sx, h, sz, 5.2, 1.85, 2.2, { col: PLASTER.map((c) => c * 0.94) }); w.box(sx + 0.9, h + 1.85, sz + 0.5, 3.2, 0.42, 1.1, { col: PLASTER }); M.box(sx, h + 0.03, sz, 5.26, 0.17, 2.26, { col: FOIL }); p.box(sx - 2.6, h, sz - 1.1, 0.09, 1.95, 0.09, { col: RUST }); K.quad([sx - 0.35, h + 0.85, sz - 1.107], [sx - 0.95, h + 0.85, sz - 1.107], [sx - 0.95, h + 1.65, sz - 1.107], [sx - 0.35, h + 1.65, sz - 1.107], { col: BRICK.map((c) => c * 0.75), sky: 0.6, uv: [[0, 0], [0.4, 0], [0.4, 0.5], [0, 0.5]] });
  for (const [a, b, c, d, t] of [[-0.65, 1.65, 0.7, 0.06, 1], [-0.65, 0.8, 0.7, 0.05, 1], [-0.32, 0.8, 0.05, 0.9, 1], [-0.98, 0.8, 0.05, 0.9, 1]]) w.box(sx + a, h + b, sz - 1.12, c, d, 0.05 * t, { col: PLASTER, skip: '' });
  unit(B, -3.0, front - 6.2, h + 0.03, 0.12, 2.35); unit(B, -9.3, front - 4.2, h + 0.03, -0.06, 2.3);
  for (const [x, z] of [[-6.6, -7.4], [-10.6, -8], [2.2, -5.5], [7.4, -9.4], [6.8, -3.6]]) { p.lathe(x, h, front + z, [[0.11, 0], [0.11, 0.42], [0.07, 0.43], [0.07, 0.56], [0.13, 0.57], [0.02, 0.68]], 12, { col: [0.45, 0.4, 0.3] }); }
  p.bar([-3.6, h + 0.06, front - 5.8], [-8.7, h + 0.06, front - 4.0], 0.04, { col: [0.03, 0.03, 0.03] });
  // the portal's back: brick, two openings, a plastered top, the scaffold on the roof of the way below
  const U = 0.42, q = (x0, x1, y0, y1, z, o = {}) => K.quad([x1, y0, z], [x0, y0, z], [x0, y1, z], [x1, y1, z], { col: BRICK, lamp: 0.2, uv: [[-x1 * U, y0 * U], [-x0 * U, y0 * U], [-x0 * U, y1 * U], [-x1 * U, y1 * U]], ...o });
  const oy = ph - 1.35, T = ph - 0.6, X = [-half, -3.05, -1.05, 1.05, 3.05, half]; q(X[0], X[1], way, T, back); q(X[2], X[3], way, T, back); q(X[4], X[5], way, T, back);
  for (const [a, b] of [[X[1], X[2]], [X[3], X[4]]]) { q(a, b, oy, T, back); p.quad([b, way, back + 0.22], [a, way, back + 0.22], [a, oy, back + 0.22], [b, oy, back + 0.22], { col: [0.02, 0.018, 0.015], sky: 0.3 }); K.quad([a, way, back + 0.22], [a, way, back], [a, oy, back], [a, oy, back + 0.22], { col: BRICK, sky: 0.6 }); K.quad([b, way, back], [b, way, back + 0.22], [b, oy, back + 0.22], [b, oy, back], { col: BRICK, sky: 0.6 }); p.box((a + b) / 2, oy, back + 0.09, b - a + 0.3, 0.14, 0.2, { col: RUST, skip: '' }); }
  w.quad([half, T, back], [-half, T, back], [-half, ph, back], [half, ph, back], { col: [0.62, 0.58, 0.47] });
  const zs = back - 0.35, ze = Math.max(wayBack + 0.3, back - 1.4), TUBE = { col: [0.075, 0.04, 0.03] }; for (const z of [zs, ze]) { for (const x of [-half + 0.1, -1.3, 1.3, half - 0.1]) p.bar([x, way, z], [x, ph - 0.7 + (x > 2 ? 0.3 : 0), z], 0.05, TUBE); for (let k = 1; k < 8; k++) p.bar([-half - 0.25, way + k * 0.5, z], [half + 0.25, way + k * 0.5, z], 0.036, TUBE); }
  for (const x of [-half + 0.1, -1.3, 1.3, half - 0.1]) for (const k of [2, 5]) p.bar([x, way + k * 0.5, zs], [x, way + k * 0.5, ze], 0.036, TUBE); B.of('wood').box(0.6, way + 1.55, (zs + ze) / 2, 4.4, 0.04, 0.5, { col: [0.5, 0.4, 0.26], skip: '' });
}
export function build(ctx) { const B = new Bufs(); roofs(B, { end: 12.3, front: 7, rear: -7, h: 0, half: 3.7, ph: 4.5, way: 0, back: 14.5, wayBack: 11.8 }, 'stone'); return B.meshes(mats(ctx), new Group()); }
