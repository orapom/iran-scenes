// The cars round Shohada square: plain four-door saloons, yellow taxis and white ones, no badges (com-shohada-square-of-kazerun-1, -2).
import { Group } from 'three';
import { Bufs } from './geo.js';
import { mats } from './mats.js';
export const meta = {
  id: 'kazerun-bazaar/car', name: { fa: 'خودروی سواری', en: 'Saloon car' }, kind: 'prop', place: 'kazerun-bazaar', made: 'code',
  size: { w: 1.7, d: 4.3, h: 1.42 }, sources: ['places/kazerun-bazaar/SOURCES.md'], budget: { tris: 3000 },
};
// along the car (d, front +): half width at sill and at the belt, sill height, belt height
const BODY = [[-2.15, 0.7, 0.72, 0.42, 0.78], [-2.08, 0.8, 0.78, 0.3, 0.92], [-1.5, 0.84, 0.8, 0.24, 0.95], [-0.6, 0.85, 0.82, 0.22, 0.93], [0.7, 0.85, 0.82, 0.22, 0.9], [1.4, 0.83, 0.77, 0.24, 0.84], [1.98, 0.78, 0.7, 0.3, 0.72], [2.14, 0.68, 0.62, 0.4, 0.6]];
const CAB = [[-1.42, 0.94, 0.78], [-0.92, 1.38, 0.58], [0.05, 1.42, 0.59], [0.32, 1.38, 0.6], [1.02, 0.88, 0.78]];
export function car(B, x, z, yaw, col, { lamp = 0.3 } = {}) {
  const c = Math.cos(yaw), s = Math.sin(yaw), P = (a, y, d) => [x + a * c + d * s, y - 0.05, z - a * s + d * c], p = B.of('paint'), g = B.of('metal'), L = { lamp }, BK = [0.02, 0.02, 0.022], GL = [0.03, 0.04, 0.045];
  for (let i = 1; i < BODY.length; i++) {
    const a = BODY[i - 1], b = BODY[i], m = (q) => q[3] + (q[4] - q[3]) * 0.55;
    for (const e of [-1, 1]) { const Q = [[P(e * a[1] * 0.94, a[3], a[0]), P(e * b[1] * 0.94, b[3], b[0]), P(e * b[1], m(b), b[0]), P(e * a[1], m(a), a[0])], [P(e * a[1], m(a), a[0]), P(e * b[1], m(b), b[0]), P(e * b[2], b[4], b[0]), P(e * a[2], a[4], a[0])]]; for (const q of Q) { if (e > 0) q.reverse(); p.quad(...q, { col, ...L }); } }
    p.quad(P(-a[2], a[4], a[0]), P(-b[2], b[4], b[0]), P(b[2], b[4], b[0]), P(a[2], a[4], a[0]), { col, ...L });
  }
  for (const [q, f] of [[BODY[0], -1], [BODY[BODY.length - 1], 1]]) { const k = [P(-q[1], q[3], q[0]), P(q[1], q[3], q[0]), P(q[2], q[4], q[0]), P(-q[2], q[4], q[0])]; if (f < 0) k.reverse(); p.quad(...k, { col: BK, ...L }); }
  for (let i = 1; i < CAB.length; i++) { const a = CAB[i - 1], b = CAB[i], glass = i === 1 || i === 4; p.quad(P(-a[2], a[1], a[0]), P(-b[2], b[1], b[0]), P(b[2], b[1], b[0]), P(a[2], a[1], a[0]), { col: glass ? GL : col, ...L }); for (const e of [-1, 1]) { const w = (d) => 0.8, k = [P(e * w(a[0]), 0.9, a[0]), P(e * w(b[0]), 0.9, b[0]), P(e * b[2], b[1], b[0]), P(e * a[2], a[1], a[0])]; if (e > 0) k.reverse(); p.quad(...k, { col: GL, ...L }); } }
  for (const e of [-1, 1]) for (const d of [-0.36, 0.52]) p.bar(P(e * 0.8, 0.9, d + 0.02), P(e * 0.6, 1.39, d * 0.5 - 0.08), 0.05, { col, ...L });
  for (const e of [-1, 1]) for (const d of [-1.3, 1.28]) { const o = P(e * 0.76, 0.31, d); for (const [r, w, k, bb] of [[0.31, 0.2, BK, p], [0.2, 0.215, [0.5, 0.5, 0.5], g]]) { bb.sheet(18, 1, (u, v) => { const a = u * 6.2832; return { p: P(e * (0.76 + (v - 0.5) * w), 0.31 + Math.sin(a) * r, d + Math.cos(a) * r), uv: [u, v], ...L }; }, { col: k, flip: true }); for (let i = 0; i < 18; i++) { const a = i / 18 * 6.2832, b = (i + 1) / 18 * 6.2832, X = e * (0.76 + w / 2), q = [P(X, 0.31, d), P(X, 0.31 + Math.sin(a) * r, d + Math.cos(a) * r), P(X, 0.31 + Math.sin(b) * r, d + Math.cos(b) * r), P(X, 0.31, d)]; if (e > 0) q.reverse(); bb.quad(...q, { col: k, ...L }); } } void o; }
  for (const e of [-1, 1]) { p.box(...P(e * 0.52, 0.55, 2.1), 0.32, 0.13, 0.1, { yaw, col: [0.85, 0.87, 0.85], lamp: 0.9 }); p.box(...P(e * 0.56, 0.68, -2.11), 0.3, 0.14, 0.08, { yaw, col: [0.4, 0.01, 0.01], lamp: 0.9 }); p.box(...P(e * 0.86, 0.92, 0.72), 0.16, 0.1, 0.08, { yaw, col: BK, ...L }); }
  p.box(...P(0, 0.4, 2.13), 1.4, 0.12, 0.08, { yaw, col: BK, ...L }); p.box(...P(0, 0.45, -2.14), 0.5, 0.11, 0.03, { yaw, col: [0.75, 0.75, 0.72], ...L });
}
export const COLS = [[0.8, 0.8, 0.79], [0.85, 0.52, 0.02], [0.78, 0.78, 0.77], [0.35, 0.37, 0.39], [0.85, 0.52, 0.02], [0.05, 0.09, 0.17], [0.8, 0.8, 0.79], [0.09, 0.09, 0.1]];
export function build(ctx) { const B = new Bufs(); car(B, 0, 0, 0, COLS[1]); return B.meshes(mats(ctx), new Group()); }
