// The two unfinished minarets of the Shohada mosque: eight-sided shafts of pale brick between broad rusty uprights, ring beams and
// zigzag braces, stopped short; on the south-eastern one a ladder and two horn loudspeakers (com-view-of-kazerun-19, com-shohada-bazaar-mosque-of-kazerun-1).
import { Group } from 'three';
import { Bufs } from './geo.js';
import { mats } from './mats.js';
export const meta = {
  id: 'kazerun-bazaar/mosque-minaret', name: { fa: 'منارهٔ نیمه‌کاره', en: 'Unfinished minaret' }, kind: 'building-part', place: 'kazerun-bazaar', made: 'code',
  size: { w: 2.7, d: 2.7, h: 8 }, sources: ['places/kazerun-bazaar/NOTES.md#shohada-mosque'], budget: { tris: 1600 },
};
export const RUST = [0.115, 0.04, 0.026], BRICK = [1.3, 1.33, 1.38];
const DARK = [0.035, 0.022, 0.018], TIN = [0.55, 0.56, 0.54];
export function horn(M, at, yaw) {   // a horn loudspeaker, its mouth towards yaw
  const s = Math.sin(yaw), c = Math.cos(yaw), PR = [[0.05, -0.3], [0.09, -0.28], [0.09, -0.12], [0.04, -0.1], [0.06, 0.05], [0.12, 0.2], [0.27, 0.36], [0.28, 0.37]];
  for (const flip of [false, true]) M.sheet(18, PR.length - 1, (u, v) => { const [r, d] = PR[Math.round(v * (PR.length - 1))], a = u * 6.2832, k = r - (flip ? 0.006 : 0); return { p: [at[0] + Math.cos(a) * k * c + d * s, at[1] + Math.sin(a) * k, at[2] - Math.cos(a) * k * s + d * c], uv: [u, v], sky: flip ? 0.55 : 1, lamp: 0.1 }; }, { col: TIN, flip });
}
export function minaret(B, x, z, y0, top, { horns = false, brick = 'mq-brick' } = {}) {
  const K = B.of(brick), p = B.of('paint'), R = 1.25, n = 8, P = (i, y, r = R) => { const a = -(i + 0.5) / n * Math.PI * 2; return [x + Math.cos(a) * r, y, z + Math.sin(a) * r]; }, o = { col: RUST, lamp: 0.1 };
  const U = 0.42, L = 2 * R * Math.sin(Math.PI / n), H = top - y0, rings = [y0 + H * 0.32, y0 + H * 0.68, top - 0.12];
  for (let i = 0; i < n; i++) {
    const h = top - 0.1 - ((i * 5) % 8 === 3 ? 0.5 : 0); K.quad(P(i, y0), P(i + 1, y0), P(i + 1, h), P(i, h), { lamp: 0.25, col: BRICK, uv: [[i * L * U, y0 * U], [(i + 1) * L * U, y0 * U], [(i + 1) * L * U, h * U], [i * L * U, h * U]] }); K.quad(P(i + 1, y0, R - 0.12), P(i, y0, R - 0.12), P(i, h, R - 0.12), P(i + 1, h, R - 0.12), { sky: 0.5 });
    if (i % 2 === 0) { p.bar(P(i, y0 - 0.1, R + 0.02), P(i, top + 0.35 + (i % 3) * 0.12, R + 0.02), 0.24, o);
      const Y = [y0 + 0.1, ...rings]; for (let k = 1; k < Y.length; k++) { const up = k % 2, ya = up ? Y[k - 1] : Y[k], yb = up ? Y[k] : Y[k - 1], m = (ya + yb) / 2; for (const [t, r, c] of [[0.2, R - 0.06, DARK], [0.075, R + 0.03, RUST]]) { p.bar(P(i, ya, r), P(i + 1, m, r), t, { col: c }); p.bar(P(i + 1, m, r), P(i + 2, yb, r), t, { col: c }); } } }   // the brace, in a gap left between the bricks
    for (const y of rings) p.bar(P(i, y, R + 0.02), P(i + 1, y, R + 0.02), 0.13, o);
  }
  if (!horns) return;
  const a = P(2, 0, R - 0.05), b = P(4, 0, R - 0.05); for (const d of [-0.16, 0.16]) p.bar([a[0] + d, top, a[2]], [a[0] + d, top + 1.75, a[2]], 0.055, { col: DARK }); for (let k = 0; k < 5; k++) p.bar([a[0] - 0.16, top + 0.45 + k * 0.32, a[2]], [a[0] + 0.16, top + 0.45 + k * 0.32, a[2]], 0.04, { col: DARK });
  p.bar([b[0] - 0.35, top + 0.62, b[2]], [b[0] + 0.35, top + 0.62, b[2]], 0.06, { col: DARK }); p.bar([b[0], top, b[2]], [b[0], top + 0.62, b[2]], 0.07, { col: DARK }); const M = B.of('metal'); horn(M, [b[0] + 0.42, top + 0.72, b[2]], 2.5); horn(M, [b[0] - 0.42, top + 0.7, b[2]], -1.9);
}
export function build(ctx) { const B = new Bufs(); minaret(B, 0, 0, 0, 6.6, { horns: true, brick: 'stone' }); return B.meshes(mats(ctx), new Group()); }
