// The Friday prayer hall of Kazerun on Hazrati Street, which took the place of the old shrine of Shah Hamzeh (pulled down about 1981). Street front
// after the only good photo (Feb 2018): two massive pale piers with rusty beams between them, the porch behind, lattice screens in stone frames beside.
import { Group } from 'three';
import { Bufs } from '../geo.js';
import { mats } from '../mats.js';
import { arcade } from '../arcade.js';
import { MZ, zNorth, zStreet, mzLocal } from './frame.js';
import { hall } from './hall.js';
import { texts } from './texts.js';
import { mosallaMats } from './tiles.js';
export const meta = { id: 'kazerun-bazaar/mosalla', name: { fa: 'مصلای جمعهٔ کازرون', en: 'Friday prayer hall of Kazerun' }, kind: 'building', place: 'kazerun-bazaar', made: 'code', size: { w: 53, d: 54, h: 11 }, sources: ['places/kazerun-bazaar/NOTES.md#prayer-hall'], budget: { tris: 80000 } };
const PALE = [0.82, 0.74, 0.62], RUST = [0.2, 0.09, 0.05], BUFF = [1, 0.95, 0.84], { x0, x1, H } = MZ, TOP = H + 0.45;
function shell(B) {
  const w = B.of('white'), p = B.of('paint'), s = B.of('stone') && B.of('white'), o = { mat: 'mz-brick', col: BUFF, inMat: 'white', inSky: 0.2, inLamp: 0.6 }, zi = (x) => zStreet(x) - MZ.porch; void s;
  arcade(B, [x1, zNorth(x1)], [x0, zNorth(x0)], TOP, 0.4, [], o); arcade(B, [x0, zNorth(x0)], [x0, zStreet(x0)], TOP, 0.4, [], { ...o, mat: 'white', col: [0.7, 0.66, 0.6] }); arcade(B, [x1, zStreet(x1)], [x1, zNorth(x1)], TOP, 0.4, [], o);
  // the wall behind the porch, with its three doors
  const l = Math.hypot(x1 - x0, zi(x1) - zi(x0)), at = (x) => (x - x0) / (x1 - x0) * l; arcade(B, [x0, zi(x0)], [x1, zi(x1)], TOP, 0.38, [[at(-6), 1.3, 2.3, 1], [at(0), 1.6, 2.7, 1.3], [at(6), 1.3, 2.3, 1]], o);
  // flat metal roof, its folded edge over the street
  const y = TOP + 0.1, R = [[x0 - 0.2, y, zStreet(x0) + 0.5], [x1 + 0.2, y, zStreet(x1) + 0.5], [x1 + 0.2, y, zNorth(x1) - 0.2], [x0 - 0.2, y, zNorth(x0) - 0.2]]; B.of('metal').quad(...R, { col: [0.55, 0.56, 0.53] }); B.of('metal').quad(R[3], R[2], R[1], R[0], { col: [0.25, 0.25, 0.24], sky: 0.3 });
  for (let i = 0; i < 90; i++) { const x = x0 + (i + 0.5) * (x1 - x0) / 90; p.box(x, y - 0.18, zStreet(x) + 0.48, 0.3, 0.2, 0.08, { col: [0.3, 0.31, 0.3] }); }
  // two piers and the unfinished beams
  const tilt = -Math.atan2(zStreet(x1) - zStreet(x0), x1 - x0), box = (b, x, y0, a, h, d, e, col, k = {}) => b.box(x, y0, zStreet(x) + e, a, h, d, { yaw: tilt, col, ...k });
  for (const x of [-9.2, 9.2]) { box(w, x, 0, 2.7, 9.2, 2.7, -0.6, PALE); for (let q = 0.6; q < 9; q += 0.6) box(w, x, q, 2.715, 0.012, 2.715, -0.6, [0.5, 0.44, 0.36], { skip: '' }); box(w, x, 9.2, 3.2, 0.35, 3.2, -0.6, [0.7, 0.55, 0.38]); box(w, x, 9.55, 2.9, 1.5, 2.9, -0.6, PALE); }
  for (const [h, e] of [[7.4, 0.3], [8.1, 0.5], [8.7, 0.1], [7.8, -1.2]]) p.bar([-8, h, zStreet(-8) + e], [8, h + 0.05, zStreet(8) + e], 0.2, { col: RUST, sky: 0.7 }); for (let i = 0; i < 7; i++) { const x = -7 + i * 2.33; p.bar([x, 8.85, zStreet(x) + 0.9 - (i % 3) * 0.35], [x + 0.15, 8.9, zi(x)], 0.13, { col: RUST, sky: 0.6 }); }
  // steps and floor of the porch
  for (let i = 0; i < 3; i++) box(B.of('walk'), 0, 0, 15.6, 0.05 + i * 0.05, 1.4 - i * 0.35, -0.2 - i * 0.2, [1, 0.95, 0.88]); B.of('walk').quad([x0, 0.03, zStreet(x0)], [x1, 0.03, zStreet(x1)], [x1, 0.03, zi(x1) - 0.4], [x0, 0.03, zi(x0) - 0.4], { col: [1, 0.94, 0.86], sky: 0.6, lamp: 0.4 });
  // screens: pointed arches of pale lattice in stone frames
  const screen = (x) => { const hw = 1.45, z = zStreet(x) - 0.15, P = (u, v, d = 0) => { const c = Math.cos(tilt), n = Math.sin(tilt); return [x + u * c + d * n, v, z - u * n + d * c]; }, top = (t) => 4.3 + 1.7 * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(t), 1.7)), 0.72), C = [0.78, 0.7, 0.52];
    for (const e of [-1, 1]) box(w, x + e * 1.85, 0, 0.75, 7, 0.6, -0.1, PALE); box(w, x, 0, 3, 0.9, 0.5, -0.1, PALE); for (let i = 0; i < 16; i++) { const a = -1 + i / 8, b = a + 1 / 8; w.quad(P(a * hw, top(a), 0.12), P(b * hw, top(b), 0.12), P(b * hw, 6.6, 0.12), P(a * hw, 6.6, 0.12), { col: PALE }); w.quad(P(b * hw, top(b), -0.1), P(a * hw, top(a), -0.1), P(a * hw, 6.6, -0.1), P(b * hw, 6.6, -0.1), { col: PALE, sky: 0.5 }); }
    const r = 0.36, g = 0.725; for (let i = -2; i <= 2; i++) for (let j = 0; j < 8; j++) { const u = i * g, v = 1.25 + j * g; if (Math.abs(u) > hw + 0.1 || v > top(Math.min(1, Math.abs(u) / hw)) + 0.2) continue; const m = (k, q) => [u + Math.cos(k * Math.PI / 4 + Math.PI / 8) * q, v + Math.sin(k * Math.PI / 4 + Math.PI / 8) * q];
      for (let k = 0; k < 8; k++) { const a = m(k, r), b = m(k + 1, r), c = m(k, r * 0.5), d = m(k + 3, r); const ok = (q) => q[1] < top(Math.min(1, Math.abs(q[0]) / hw)) + 0.05 && Math.abs(q[0]) < hw + 0.05; if (ok(a) && ok(b)) p.bar(P(...a), P(...b), 0.075, { col: C, lamp: 0.2 }); if (ok(a) && ok(d) && k % 2) p.bar(P(...a), P(...d), 0.045, { col: C, lamp: 0.2 }); void c; } } };
  for (const x of [-22.5, -18, -13.5, 13.5, 18, 22.5]) screen(x);
}
export function mosallaAt(M, renderer, ctx) {
  M['mq-glaze'] ??= M.paint; const more = mosallaMats(M, renderer), A = new Bufs(), I = new Bufs(), g = new Group(), n = new Group(); g.name = 'mosalla'; shell(A); hall(I); A.meshes(M, g); I.meshes(M, n, { shadow: false }); g.add(n); if (ctx) n.add(texts(ctx)); g.position.set(MZ.x, 0, MZ.z); g.rotation.y = MZ.yaw;
  let left = 1; g.userData.indoors = false; g.userData.place = (p) => { const d = Math.hypot(p.x - MZ.x, p.z - MZ.z), [a, b] = mzLocal(p.x, p.z); n.visible = d < 62 && b > -30 && Math.abs(a) < 40 && p.y < 14; g.userData.indoors = a > x0 + 0.4 && a < x1 - 0.4 && b > zNorth(a) + 0.4 && b < zStreet(a) - MZ.porch - 1.2 && p.y < H; if (left && d < 85) left = more(); }; return g;
}
export function build(ctx) { const M = mats(ctx), g = mosallaAt(M, ctx.renderer, ctx), o = new Group(); g.position.set(0, 0, 0); g.rotation.y = 0; g.userData.place({ x: MZ.x, y: 2, z: MZ.z }); g.traverse((q) => { q.visible = true; }); o.add(g); return o; }
