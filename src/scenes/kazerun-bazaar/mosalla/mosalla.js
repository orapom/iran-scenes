// The Friday prayer hall of Kazerun on Hazrati Street, which took the place of the old shrine of Shah Hamzeh (pulled down about 1981). Street front
// after the only good photo (Feb 2018): two massive pale piers with rusty beams between them, the porch behind, lattice screens in stone frames beside.
import { Group } from 'three';
import { Bufs } from '../geo.js';
import { mats } from '../mats.js';
import { arcade } from '../arcade.js';
import { MZ, zNorth, zHall, zStreet, mzLocal } from './frame.js';
import { hall } from './hall.js';
import { texts } from './texts.js';
import { mosallaMats, PANEL } from './tiles.js';
import { curve } from '../vault.js';
export const meta = { id: 'kazerun-bazaar/mosalla', name: { fa: 'مصلای جمعهٔ کازرون', en: 'Friday prayer hall of Kazerun' }, kind: 'building', place: 'kazerun-bazaar', made: 'code', size: { w: 57, d: 62, h: 14 }, sources: ['places/kazerun-bazaar/NOTES.md#prayer-hall'], budget: { tris: 80000 } };
const PALE = [0.82, 0.74, 0.62], RUST = [0.2, 0.09, 0.05], BUFF = [1, 0.95, 0.84], { x0, x1, H } = MZ, TOP = H + 0.45;
function shell(B) {
  const w = B.of('white'), p = B.of('paint'), s = B.of('stone') && B.of('white'), o = { mat: 'mz-brick', col: BUFF, inMat: 'white', inSky: 0.2, inLamp: 0.6 }, zi = zHall, [P0, P1] = MZ.piers, F0 = MZ.front; void s;
  arcade(B, [x1, zNorth(x1)], [x0, zNorth(x0)], TOP, 0.4, [], o); arcade(B, [x0, zNorth(x0)], [x0, zi(x0)], TOP, 0.4, [], { ...o, mat: 'white', col: [0.7, 0.66, 0.6] }); arcade(B, [x1, zi(x1)], [x1, zNorth(x1)], TOP, 0.4, [], o);
  // the wall behind the porch, with its three doors
  const l = Math.hypot(x1 - x0, zi(x1) - zi(x0)), at = (x) => (x - x0) / (x1 - x0) * l; arcade(B, [x0, zi(x0)], [x1, zi(x1)], TOP, 0.38, DOORS.map(([x, ...k]) => [at(x), ...k]), { ...o, sky: 0.42, lamp: 0.5 });
  portal(B, zi);
  // the roof: two shallow slopes of pale green sheet with the ridge along the hall, as on the satellite image; its folded edge over the porch, and the ribbon of windows under it
  const y = TOP + 0.1, RG = 1.1, e0 = x0 - 0.2, e1 = x1 + 0.2, zs = (x) => zi(x) + 0.5, zn = (x) => zNorth(x) - 0.2, zr = (x) => (zs(x) + zn(x)) / 2 + 0.4, green = B.of('metal'), G = [0.6, 0.76, 0.66];
  for (const [f, q] of [[zs, 1.04], [zn, 0.9]]) { const V = [[e0, y, f(e0)], [e1, y, f(e1)], [e1, y + RG, zr(e1)], [e0, y + RG, zr(e0)]]; if (f === zn) V.reverse(); green.quad(...V, { col: G.map((v) => v * q) });
    for (let i = 0; i <= 38; i++) { const x = e0 + (i / 38) * (e1 - e0); p.bar([x, y + 0.02, f(x)], [x, y + RG + 0.02, zr(x)], 0.05, { col: G.map((v) => v * q * 0.62) }); } }
  green.quad([e0, y, zn(e0)], [e1, y, zn(e1)], [e1, y, zs(e1)], [e0, y, zs(e0)], { col: [0.25, 0.25, 0.24], sky: 0.3 }); p.bar([e0, y + RG, zr(e0)], [e1, y + RG, zr(e1)], 0.16, { col: G.map((v) => v * 0.8) });
  for (const [x, d] of [[e0, -1], [e1, 1]]) { const a = [x, y, zn(x)], b = [x, y, zs(x)], c = [x, y + RG, zr(x)]; green.quad(...(d < 0 ? [a, b, c, c] : [b, a, c, c]), { col: [0.42, 0.46, 0.42] }); }
  for (let i = 0; i < 90; i++) { const x = x0 + (i + 0.5) * (x1 - x0) / 90; p.box(x, y - 0.18, zi(x) + 0.48, 0.3, 0.2, 0.08, { col: [0.3, 0.31, 0.3] }); }
  for (const [a, b] of [[[x0, zi(x0)], [x1, zi(x1)]], [[x1, zi(x1)], [x1, zNorth(x1)]], [[x1, zNorth(x1)], [x0, zNorth(x0)]], [[x0, zNorth(x0)], [x0, zi(x0)]]]) {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]), t = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], q = (u, yy, d) => [a[0] + t[0] * u - t[1] * d, yy, a[1] + t[1] * u + t[0] * d], n = Math.round(l / 1.25), pane = (u0, u1, y0, y1, d, k) => p.quad(q(u0, y0, d), q(u1, y0, d), q(u1, y1, d), q(u0, y1, d), k);
    pane(0.1, l - 0.1, 7.78, 9.1, 0.02, { col: [0.1, 0.12, 0.13], lamp: 1.4 }); for (let i = 0; i <= n; i++) pane(Math.max(0.05, i * l / n - 0.05), Math.min(l - 0.05, i * l / n + 0.05), 7.72, 9.16, 0.05, { col: [0.34, 0.33, 0.3], lamp: 0.2 }); for (const yy of [7.72, 8.4, 9.08]) pane(0.05, l - 0.05, yy, yy + 0.08, 0.055, { col: [0.34, 0.33, 0.3], lamp: 0.2 }); }
  // two piers and the unfinished beams
  const tilt = -Math.atan2(zStreet(x1) - zStreet(x0), x1 - x0), box = (b, x, y0, a, h, d, e, col, k = {}) => b.box(x, y0, zStreet(x) + e, a, h, d, { yaw: tilt, col, lamp: 0.32, ...k });
  for (const x of [P0, P1]) { box(w, x, 0, 2.7, 12, 2.7, -1.35, PALE); for (let q = 0.6; q < 11.9; q += 0.6) box(w, x, q, 2.715, 0.012, 2.715, -1.35, [0.5, 0.44, 0.36], { skip: '' }); box(w, x, 12, 3.2, 0.35, 3.2, -1.35, [0.7, 0.55, 0.38], { skip: '' }); box(w, x, 12.35, 2.7, 1.6, 2.7, -1.35, PALE); }   // about 12 m to the ledge: against a man at its foot (front photo of 2018)
  const pm = (P0 + P1) / 2; for (const [h, e] of [[7.4, 0.1], [8.1, 0.3], [8.7, -0.1], [7.8, -1.6]]) p.bar([P0 + 1, h, zStreet(P0 + 1) + e], [P1 - 1, h + 0.05, zStreet(P1 - 1) + e], 0.2, { col: RUST, sky: 0.7 });
  for (let i = 0; i < 8; i++) { const x = P0 - 0.7 + i * (P1 - P0 + 1.4) / 7; p.bar([x, 8.85, zStreet(x) + 0.7 - (i % 3) * 0.35], [x + 0.1, 8.95, zi(x)], 0.13, { col: RUST, sky: 0.6 }); }
  // the porch roof: rusty sheets over the middle, flat pale roofs behind a low parapet over the two wings (the pale strips on the satellite image)
  const deck = (a, b, yy, m, col, under) => { const V = [[a, yy, zStreet(a) - 0.1], [b, yy, zStreet(b) - 0.1], [b, yy, zi(b)], [a, yy, zi(a)]]; B.of(m).quad(...V, { col }); B.of('white').quad(V[3], V[2], V[1], V[0], { col: under, sky: 0.3, lamp: 0.5 }); };
  deck(P0 - 1.35, P1 + 1.35, 9.05, 'metal', [0.42, 0.3, 0.22], [0.3, 0.2, 0.13]); const HW = 7.2;
  for (const [a, b] of [[F0, P0 - 1.35], [P1 + 1.35, x1]]) { deck(a, b, HW, 'white', [0.8, 0.72, 0.6], [0.7, 0.66, 0.58]); const m = (a + b) / 2; box(w, m, 6.6, b - a, 1, 0.3, -0.12, PALE); box(w, m, 7.6, b - a, 0.1, 0.42, -0.12, [0.7, 0.62, 0.5]); }
  for (const [x, d] of [[F0, -1], [x1, 1]]) arcade(B, ...(d < 0 ? [[x, zi(x)], [x, zStreet(x)]] : [[x, zStreet(x)], [x, zi(x)]]), HW, 0.4, [], o);
  // steps and floor of the porch, the pavement before it down to the kerb
  for (let i = 0; i < 3; i++) box(B.of('walk'), pm, 0, P1 - P0 - 2.7, 0.05 + i * 0.05, 1.4 - i * 0.35, -0.2 - i * 0.2, [1, 0.95, 0.88]); const fl = (a, b, z0, z1, yy, col, k) => B.of('walk').quad([a, yy, z0(a)], [b, yy, z0(b)], [b, yy, z1(b)], [a, yy, z1(a)], { col, ...k });
  fl(F0, x1, zStreet, (x) => zi(x) - 0.4, 0.03, [1, 0.94, 0.86], { sky: 0.6, lamp: 0.4 }); fl(F0 - 1, x1 + 0.5, (x) => zStreet(x) + MZ.pave, zStreet, 0.012, [0.95, 0.9, 0.84], { sky: 1, lamp: 0.5 });
  // screens: every bay filled from post to post with a bold lattice of six-pointed stars and hexagons, a pale pointed arch set in it (front photo of 2018)
  const screen = (x) => { const hw = 1.78, y0 = 0.9, y1 = 6.5, z = zStreet(x) - 0.15, P = (u, v, d = 0) => { const c = Math.cos(tilt), n = Math.sin(tilt); return [x + u * c + d * n, v, z - u * n + d * c]; }, C = [0.86, 0.79, 0.66], o = { col: C, lamp: 0.32 };
    for (const e of [-1, 1]) box(w, x + e * 2.15, 0, 0.75, 7, 0.6, -0.1, PALE); box(w, x, 0, 3.6, y0, 0.5, -0.1, PALE);
    const D = 0.66; for (const g of [0, Math.PI / 3, -Math.PI / 3]) { const c = Math.cos(g), n = Math.sin(g); for (let i = -12; i <= 12; i++) { const h = (i + 0.5) * D, px = -n * h, py = 3.7 + c * h; let a = -9, b = 9;   // the line cut to the bay
      for (const [f, q, lo, hi] of [[px, c, -hw, hw], [py, n, y0, y1]]) { if (Math.abs(q) < 1e-6) { if (f < lo || f > hi) a = 9; continue; } const s0 = (lo - f) / q, s1 = (hi - f) / q; a = Math.max(a, Math.min(s0, s1)); b = Math.min(b, Math.max(s0, s1)); }
      if (b - a > 0.05) w.bar(P(px + c * a, py + n * a), P(px + c * b, py + n * b), 0.095, o); } }
    const top = (t) => 3.7 + 2.35 * curve(t), A = [[-1.32, y0], ...Array.from({ length: 13 }, (_, i) => [(-1 + i / 6) * 1.32, top(-1 + i / 6)]), [1.32, y0]]; for (let i = 1; i < A.length; i++) w.bar(P(...A[i - 1], 0.05), P(...A[i], 0.05), 0.2, { col: PALE, lamp: 0.36 }); };
  // right of the piers as on the photo: two screens, an open bay, one more; left of them no photo shows the front: INFERRED
  for (const x of [-23.9, -19.6, -15.3, -11, -6.7, 11.4, 15.7, 24.2]) screen(x);
}
// what stands on the wall behind the porch (porch photo of May 2018): yellow metal doors with glazed heads in the two outer arches, a dark blue band, tiled panels.
// The middle arch stands open. The band's words are not legible on any photo: plain scrolls.
const DOORS = [[-3.3, 1.3, 2.3, 1], [2.7, 1.6, 2.7, 1.3], [8.7, 1.3, 2.3, 1]];
function portal(B, zi) {
  const p = B.of('paint'), q = (x, y, d) => [x, y, zi(x) + d], put = (m, a, b, y0, y1, d, k) => B.of(m).quad(q(a, y0, d), q(b, y0, d), q(b, y1, d), q(a, y1, d), k), BRASS = [0.42, 0.29, 0.1], dim = { sky: 0.5, lamp: 0.6 };
  for (const [c, hw, sp, up] of [DOORS[0], DOORS[2]]) { const top = (t) => sp + up * curve(t); put('paint', c - hw, c + hw, 0.05, sp, -0.12, { ...dim, col: BRASS });
    for (let i = 0; i < 12; i++) { const a = -1 + i / 6, b = a + 1 / 6; p.quad(q(c + a * hw, sp, -0.12), q(c + b * hw, sp, -0.12), q(c + b * hw, top(b), -0.12), q(c + a * hw, top(a), -0.12), { sky: 0.6, lamp: 1.2, col: [0.16, 0.2, 0.2] }); p.bar(q(c + a * hw * 0.96, top(a) - 0.05, -0.1), q(c + b * hw * 0.96, top(b) - 0.05, -0.1), 0.09, { ...dim, col: BRASS }); }
    for (const t of [-0.5, 0, 0.5]) p.bar(q(c, sp, -0.1), q(c + t * hw * 1.4, top(t * 1.4) - 0.05, -0.1), 0.05, { ...dim, col: BRASS }); for (const e of [-1, 1]) for (const [y0, y1] of [[0.25, 0.95], [1.05, 2.15]]) put('paint', c + e * hw * 0.5 - 0.48, c + e * hw * 0.5 + 0.48, y0, y1, -0.1, { ...dim, col: y0 < 1 ? [0.33, 0.22, 0.07] : [0.2, 0.2, 0.15] }); put('paint', c - 0.03, c + 0.03, 0.05, sp, -0.09, { ...dim, col: [0.2, 0.13, 0.05] }); }
  const a = MZ.piers[0] - 5, b = MZ.piers[1] + 5, n = 12; for (let i = 0; i < n; i++) { const u = a + (b - a) * i / n, v = a + (b - a) * (i + 1) / n; put('mz-bay', u, v, 4.7, 5.2, 0.03, { ...dim, uv: [[0.05, 0.92], [0.95, 0.92], [0.95, 0.985], [0.05, 0.985]] }); }
  for (const x of [-0.6, 6]) put('mz-panel', x - PANEL.w * 0.4, x + PANEL.w * 0.4, 1.2, 1.2 + PANEL.h * 0.8, 0.03, { ...dim, uv: [[0, 0], [1, 0], [1, 1], [0, 1]] });
  // the blue awning over the corner by the lane (satellite image; its height and posts are ours)
  const g = [[-30.2, 27.6], [-26.9, 27.9], [-26.9, 34.6], [-30.2, 34.2]], V = g.map(([x, z], i) => [x, i < 2 ? 3.5 : 3.1, z]).reverse(); p.quad(...V, { col: [0.05, 0.25, 0.52] }); p.quad(...[...V].reverse(), { col: [0.03, 0.14, 0.3], sky: 0.4 }); g.forEach(([x, z], i) => p.bar([x, 0, z], [x, i < 2 ? 3.5 : 3.1, z], 0.08, { col: [0.3, 0.31, 0.32] }));
}
export function mosallaAt(M, renderer, ctx) {
  M['mq-glaze'] ??= M.paint; const more = mosallaMats(M, renderer), A = new Bufs(), I = new Bufs(), g = new Group(), n = new Group(); g.name = 'mosalla'; shell(A); hall(I); A.meshes(M, g); I.meshes(M, n, { shadow: false }); g.add(n); if (ctx) n.add(texts(ctx)); g.position.set(MZ.x, 0, MZ.z); g.rotation.y = MZ.yaw;
  let left = 1; g.userData.indoors = false; g.userData.place = (p) => { const d = Math.hypot(p.x - MZ.x, p.z - MZ.z), [a, b] = mzLocal(p.x, p.z); n.visible = d < 66 && b > -30 && Math.abs(a) < 44 && p.y < 14; g.userData.indoors = a > x0 + 0.4 && a < x1 - 0.4 && b > zNorth(a) + 0.4 && b < zHall(a) - 1.2 && p.y < H; if (left && d < 90) left = more(); }; return g;
}
export function build(ctx) { const M = mats(ctx), g = mosallaAt(M, ctx.renderer, ctx), o = new Group(); g.position.set(0, 0, 0); g.rotation.y = 0; g.userData.place({ x: MZ.x, y: 2, z: MZ.z }); g.traverse((q) => { q.visible = true; }); o.add(g); return o; }
