// The one room of the service building that can be entered. NOTHING IS KNOWN of the inside: this is a guess (D), a plain municipal office of the
// kind: a glazed aluminium door standing open, terrazzo tiles, a painted dado, a desk with a chair behind it and two before, a steel cupboard, a row of
// joined seats, an empty notice board, two tube lamps, a radiator under the window.
import { Group } from 'three';
import { shared } from '../context.js';
import { Mould } from '../geom.js';
import { ROOM as R } from '../layout.js';
import { stuff } from './materials.js';

export const meta = {
  id: 'bagh-e-nazar/service-room', name: { fa: 'اتاق دفتر (حدسی)', en: 'Office room (a guess)' }, kind: 'building-part', place: 'bagh-e-nazar', made: 'code',
  size: { w: 6.6, d: 5.2, h: 3.2 }, sources: ['places/bagh-e-nazar/NOTES.md#service-building'], budget: { tris: 9000 },
};
function chair(M, x, z, rot, seat, back = 0.86) {
  const c = Math.cos(rot), s = Math.sin(rot), y = R.y, at = (a, h, b) => [x + a * c + b * s, y + h, z - a * s + b * c], leg = '#3b3d3e';
  M.turned(x, z, -rot, 0.44, 0.43, y + 0.42, y + 0.47, seat); const [bx, , bz] = at(0, 0, -0.21); M.turned(bx, bz, -rot, 0.42, 0.045, y + 0.56, y + back, seat);
  for (const a of [-0.19, 0.19]) { M.tube([[...at(a, 0, 0.19), 0.011], [...at(a, 0.43, 0.19), 0.011]], 6, leg).tube([[...at(a, 0, -0.22), 0.011], [...at(a, 0.43, -0.2), 0.011], [...at(a, back - 0.04, -0.23), 0.011]], 6, leg).tube([[...at(a * 1.2, 0.43, 0.17), 0.011], [...at(a * 1.2, 0.65, 0.15), 0.013], [...at(a * 1.2, 0.65, -0.21), 0.013]], 6, leg); }
}
export function build(ctx) {
  const S = shared(ctx), M = stuff(S), G = new Group(), W = new Mould(), F = new Mould(), L = new Mould(), D = new Mould(), P = new Mould(), { x0, x1, z0, z1, y, h } = R, t = y + h, wall = '#d9d3c2', dado = '#9fae9d';
  // floor of 0.3 m terrazzo tiles, ceiling, three walls with a painted dado and a skirting
  F.quad([x0, y, z1 + 0.32], [x1, y, z1 + 0.32], [x1, y, z0], [x0, y, z0], '#a8a294'); for (let x = x0 + 0.3; x < x1; x += 0.3) F.quad([x - 0.003, y + 0.001, z1], [x + 0.003, y + 0.001, z1], [x + 0.003, y + 0.001, z0], [x - 0.003, y + 0.001, z0], '#7f7a6e'); for (let z = z0 + 0.3; z < z1; z += 0.3) F.quad([x0, y + 0.001, z + 0.003], [x1, y + 0.001, z + 0.003], [x1, y + 0.001, z - 0.003], [x0, y + 0.001, z - 0.003], '#7f7a6e');
  W.quad([x0 - 0.3, t, z0 - 0.4], [x1 + 0.3, t, z0 - 0.4], [x1 + 0.3, t, z1], [x0 - 0.3, t, z1], '#d2d0d8'); for (const [a, b, c] of [[y + 0.1, y + 1.2, dado], [y + 1.2, t + 0.12, wall], [y, y + 0.1, '#6d675c']]) W.quad([x0, a, z0], [x1, a, z0], [x1, b, z0], [x0, b, z0], c).quad([x0, a, z1], [x0, a, z0], [x0, b, z0], [x0, b, z1], c).quad([x1, a, z0], [x1, a, z1], [x1, b, z1], [x1, b, z0], c);
  // the door: frame, a pane over it, the leaf swung inwards; an inner door to the rest of the house, shut
  const [d0, d1] = R.door, al = '#c9ccc9', top = 3.05; for (const x of [d0, d1 - 0.05]) D.box(x, x + 0.05, y, top, z1 + 0.08, z1 + 0.14, al); for (const q of [2.42, top - 0.05]) D.box(d0, d1, q, q + 0.05, z1 + 0.08, z1 + 0.14, al, { bottom: true }); P.quad([d0, 2.47, z1 + 0.11], [d1, 2.47, z1 + 0.11], [d1, top, z1 + 0.11], [d0, top, z1 + 0.11], '#5c6b6c');
  { const x = d0 + 0.07, a = z1 + 0.06, b = z1 - 0.94; for (const [p, q] of [[a, a - 0.08], [b + 0.08, b]]) D.box(x, x + 0.04, y + 0.01, 2.4, q, p, al); for (const [p, q] of [[y + 0.01, y + 0.3], [y + 0.98, y + 1.06], [2.32, 2.4]]) D.box(x, x + 0.04, p, q, b, a, al, { bottom: true }); P.quad([x + 0.02, y + 0.3, a], [x + 0.02, y + 0.3, b], [x + 0.02, 2.32, b], [x + 0.02, 2.32, a], '#5c6b6c'); D.tube([[x + 0.05, y + 1.0, b + 0.05, 0.01], [x + 0.1, y + 1.0, b + 0.05, 0.01], [x + 0.1, y + 1.0, b + 0.17, 0.01]], 6, '#8d8f8e'); }
  W.box(x1 - 1.9, x1 - 0.9, y, y + 2.12, z0, z0 + 0.05, '#8c7a5e').box(x1 - 1.82, x1 - 0.98, y, y + 2.05, z0 + 0.05, z0 + 0.065, '#b9a27a').tube([[x1 - 1.72, y + 1.02, z0 + 0.06, 0.01], [x1 - 1.72, y + 1.02, z0 + 0.11, 0.01], [x1 - 1.6, y + 1.02, z0 + 0.11, 0.01]], 6, '#8d8f8e');
  // the desk across the far left, papers, a telephone, the chairs
  const dx = x0 + 1.75, dz = z0 + 1.35, wood = '#8a6440'; W.box(dx - 0.8, dx + 0.8, y + 0.72, y + 0.75, dz - 0.38, dz + 0.38, wood, { bottom: true }).box(dx - 0.76, dx + 0.76, y + 0.22, y + 0.72, dz + 0.3, dz + 0.32, '#7a5838').box(dx - 0.78, dx - 0.36, y + 0.05, y + 0.72, dz - 0.36, dz + 0.3, '#7a5838').box(dx + 0.74, dx + 0.78, y, y + 0.72, dz - 0.36, dz + 0.34, '#7a5838');
  for (let i = 0; i < 3; i++) W.box(dx - 0.76, dx - 0.38, y + 0.09 + i * 0.21, y + 0.28 + i * 0.21, dz - 0.375, dz - 0.36, wood); for (const [a, b, c, k] of [[0.05, 0.02, 0.02, '#ddd9cc'], [0.12, -0.05, 0.028, '#d3d6d2'], [-0.48, 0.1, 0.05, '#b9b3a0']]) W.turned(dx + a, dz + b, 0.1 + a, 0.21, 0.3, y + 0.75, y + 0.75 + c, k); W.turned(dx + 0.52, dz - 0.06, 0.3, 0.17, 0.21, y + 0.75, y + 0.79, '#33363a').turned(dx + 0.48, dz - 0.06, 0.3, 0.045, 0.2, y + 0.8, y + 0.83, '#2a2c2f').lathe(dx - 0.2, dz - 0.18, [[0.035, y + 0.75], [0.04, y + 0.86], [0.034, y + 0.86], [0.03, y + 0.77], [0.001, y + 0.77]], '#7c8f9c', 10);
  chair(W, dx - 0.02, dz - 0.72, 0, '#2f3336', 1.05); chair(W, dx - 0.4, dz + 0.95, Math.PI - 0.25, '#3f5566'); chair(W, dx + 0.45, dz + 1.0, Math.PI + 0.2, '#3f5566');
  // the steel cupboard, the joined seats along the right wall, the board, a clothes hook rail, the radiator
  W.box(x0 + 0.05, x0 + 0.95, y + 0.06, y + 1.85, z0 + 0.02, z0 + 0.45, '#8f9691').box(x0 + 0.495, x0 + 0.505, y + 0.1, y + 1.82, z0 + 0.45, z0 + 0.453, '#4e5351').box(x0 + 0.54, x0 + 0.56, y + 0.95, y + 1.08, z0 + 0.45, z0 + 0.475, '#3c403f'); for (let i = 0; i < 5; i++) W.box(x0 + 0.14, x0 + 0.42, y + 1.55 + i * 0.03, y + 1.56 + i * 0.03, z0 + 0.45, z0 + 0.453, '#5b615e');
  for (let i = 0; i < 4; i++) { const z = z0 + 1.2 + i * 0.56; W.turned(x1 - 0.42, z, Math.PI / 2, 0.47, 0.42, y + 0.42, y + 0.45, '#b7692f').turned(x1 - 0.18, z, Math.PI / 2, 0.45, 0.035, y + 0.52, y + 0.84, '#b7692f').tube([[x1 - 0.32, y + 0.42, z, 0.014], [x1 - 0.16, y + 0.5, z, 0.014], [x1 - 0.16, y + 0.78, z, 0.014]], 6, '#3b3d3e'); } W.box(x1 - 0.45, x1 - 0.4, y + 0.36, y + 0.41, z0 + 0.95, z0 + 3.1, '#3b3d3e', { bottom: true }); for (const z of [z0 + 1.1, z0 + 2.95]) W.box(x1 - 0.65, x1 - 0.15, y, y + 0.03, z - 0.02, z + 0.02, '#3b3d3e').box(x1 - 0.44, x1 - 0.41, y, y + 0.38, z - 0.02, z + 0.02, '#3b3d3e');
  W.box(x0 + 1.5, x0 + 2.9, y + 1.3, y + 2.2, z0, z0 + 0.03, '#9a7d52').box(x0 + 1.55, x0 + 2.85, y + 1.35, y + 2.15, z0 + 0.03, z0 + 0.032, '#5d7a62'); for (const [a, b] of [[1.7, 1.5], [2.15, 1.62], [2.5, 1.45]]) W.box(x0 + a, x0 + a + 0.21, y + b, y + b + 0.3, z0 + 0.032, z0 + 0.034, '#d9d6cb');
  for (let i = 0; i < 12; i++) W.box(37.1 + i * 0.1, 37.18 + i * 0.1, y + 0.12, y + 0.68, z1 - 0.16, z1 - 0.05, '#cfcbbd'); W.lathe(x1 - 0.35, z1 - 0.35, [[0.12, y], [0.15, y + 0.3], [0.14, y + 0.3], [0.11, y + 0.02], [0.001, y + 0.02]], '#5b6f7c', 12);
  // tube lamps
  for (const z of [z0 + 1.5, z1 - 1.5]) { W.box(x0 + 2.6, x0 + 3.9, t - 0.07, t - 0.005, z - 0.08, z + 0.08, '#c9c8c0', { bottom: true }); for (const q of [-0.045, 0.045]) L.tube([[x0 + 2.65, t - 0.09, z + q, 0.014], [x0 + 3.85, t - 0.09, z + q, 0.014]], 7, '#f3f1e6'); }
  const fm = F.mesh(M.room, { name: 'room-floor' }), wm = W.mesh(M.room, { name: 'room' }), lm = L.mesh(M.glow, { cast: false, name: 'tubes' }), dm = D.mesh(M.paint, { name: 'door' }), pm = P.mesh(M.pane, { cast: false, receive: false, name: 'door-glass' }); pm.renderOrder = 3; G.add(fm, wm, lm, dm, pm);
  S.lamps.push({ x: 36, z: -77.5, r: 6, k: 0.7 }); G.userData.floors = [fm]; G.userData.solids = [wm, dm]; return G;
}
