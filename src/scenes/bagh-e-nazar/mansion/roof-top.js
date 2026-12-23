// The roof of the mansion as a place to stand on: the surface one walks (unseen, it follows the mud of roof.js), what stops one there, and the things of such a roof: the stone roller that presses the mud after
// rain, with its wooden fork, a jar; and the ladder that leads up to the trap from the landing. All after custom in the province, not documented for this house (D).
import { Group, MeshBasicMaterial } from 'three';
import { contact } from '../contact.js';
import { Mould } from '../geom.js';
import { shared } from '../context.js';
import { jar, rod } from './goods.js';
import { stuff } from './plaster.js';
import { D, EAVE, STAIR, TOP, U, W0, W1, at } from './plan.js';
import { HATCH, roofAt, sag } from './roof.js';
import { TRAP } from './ceiling.js';
import { light as steps } from './stair.js';
import { Sheet } from './wall.js';

export const meta = {
  id: 'bagh-e-nazar/mansion-roof-top', name: { fa: 'روی بام کوشک (حدسی)', en: 'On the roof of the mansion (a guess)' }, kind: 'building-part', place: 'bagh-e-nazar', made: 'code',
  size: { w: 17, d: 8.6, h: 1.2 }, sources: ['places/bagh-e-nazar/NOTES.md#the-mansion-inside-after-a-related-house'], budget: { tris: 9000 },
};
const top = (s, d) => EAVE + 0.10 + sag(s, d) + roofAt(s, d), WOOD = [0.2, 0.135, 0.08], STONE = [0.42, 0.385, 0.33];
// the surface for the walker and the boxes that stop him: hut, hatch, roller
export function walk() {
  const F = new Sheet(), n = 60, m = 32, K = new Mould(), b = (s0, s1, d0, d1) => K.box(-s1, -s0, EAVE, EAVE + 1.4, d0, d1, '#fff', { bottom: true });
  F.grid(Array.from({ length: n + 1 }, (_, i) => Array.from({ length: m + 1 }, (_, j) => { const s = W0 - 0.3 + (W1 - W0 + 0.6) * i / n, d = -0.3 + (D + 0.6) * j / m; return { p: at(s, top(s, d), d), u: [s, d], c: [1, 1, 1] }; })), () => true, null);
  b(-7.85, -6.25, 0.4, 2.0); b(HATCH.s0, HATCH.s1, HATCH.d0, HATCH.d1); b(1.55, 2.75, 5.0, 5.75);
  const floor = F.mesh(new MeshBasicMaterial({ colorWrite: false, depthWrite: false }), { cast: false, receive: false, name: 'roof-walk' }), stop = K.mesh(new MeshBasicMaterial({ visible: false }), { cast: false, receive: false, name: 'roof-stops' }); return { floor, stop };
}
export function things() {
  const C = new Sheet(), T = new Sheet(), out = () => [0.95, 0], y = (s, d) => top(s, d) - 0.01;
  // the roller: a stone drum lying along s, turned a little, an iron pin at either end, a fork of poplar
  { const s = 2.15, d = 5.3, h = y(s, d) + 0.135, L = 0.42, c = Math.cos(0.12), k = Math.sin(0.12), P = (a, e = 0, v = 0) => [s + a * c - e * k, h + v, d + a * k + e * c], n = 32; const prof = [[-L, 0], [-L, 0.05], [-L + 0.01, 0.135], [-L + 0.035, 0.152], [-0.2, 0.158], [0, 0.155], [0.2, 0.158], [L - 0.035, 0.152], [L - 0.01, 0.135], [L, 0.05], [L, 0]];
    C.grid(prof.map(([a, r]) => Array.from({ length: n + 1 }, (_, i) => { const e = i / n * 6.28319, q = r * (1 + 0.012 * Math.sin(i * 2.1 + a * 9)); return { p: at(...P(a, Math.cos(e) * q, -Math.sin(e) * q)), u: [e * 0.15, a], c: STONE }; })), () => true, out);
    for (const e of [-1, 1]) { rod(T, P(e * (L - 0.02)), P(e * (L + 0.07)), 0.014, 0.012, [0.06, 0.055, 0.05], out); rod(T, P(e * (L + 0.05)), P(e * 0.1, 0.46, 0.02), 0.02, 0.018, WOOD, out); } rod(T, P(-0.12, 0.44, 0.02), P(0.12, 0.44, 0.02), 0.019, 0.019, WOOD, out); }
  jar(C, -5.7, 1.5, 0.6, y(-5.7, 1.5), out, [0.44, 0.29, 0.18]); // the shade under them, each at the height of its spot
  const shade = [[2.15, 5.2, 0.62, 0.36, -0.12, 1], [-5.7, 1.5, 0.2, 0.2, 0, 0.8]].map(([s, d, a, b, q, k]) => contact([[-s, d, a, b, q, k]], y(s, d) + 0.03)); return { C, T, shade };
}
// the ladder on the landing, against the wall beside the great room's door, 1.1 m of free way before it: two poles, a dozen rungs, up to a trap of boards between the ceiling's poles
export function ladder() {
  const T = new Sheet(), a = [-3.08, U], b = [-2.86, TOP + 0.02], P = (t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], d = [2.66, 3.04]; for (const e of d) rod(T, [P(0)[0], U, e], [P(1)[0], TOP + 0.02, e + (e < 2.8 ? 0.02 : -0.02)], 0.03, 0.024, WOOD, steps, 12);
  for (let i = 1; i < 13; i++) { const [s, y] = P(i / 13); rod(T, [s, y, d[0] - 0.03], [s, y + 0.006 * Math.sin(i * 3), d[1] + 0.03], 0.016, 0.0145, WOOD.map((v) => v * (0.9 + 0.2 * Math.sin(i * 5) ** 2)), steps, 8); }
  const { x0, x1, z0, z1 } = TRAP, y = TOP - 0.045; for (let i = 0; i < 5; i++) T.box(x0, x1, y, y + 0.03, z0 + (z1 - z0) * i / 5 + 0.004, z0 + (z1 - z0) * (i + 1) / 5 - 0.004, [0.19, 0.125, 0.07].map((v) => v * (0.85 + 0.3 * Math.sin(i * 2.7) ** 2)), { light: steps }); for (const [p, q, e, f] of [[x0 - 0.05, x1 + 0.04, z0 - 0.05, z0], [x0 - 0.05, x1 + 0.04, z1, z1 + 0.05], [x0 - 0.05, x0, z0, z1], [x1, x1 + 0.05, z0, z1]]) T.box(p, q, y - 0.055, y + 0.14, e, f, [0.13, 0.085, 0.05], { light: steps }); return T;
}
export function build(ctx) { const M = stuff(shared(ctx)), q = things(), g = new Group(); g.add(...q.shade, q.C.mesh(M.clayOut), q.T.mesh(M.wood), ladder().mesh(M.woodIn)); return g; }
