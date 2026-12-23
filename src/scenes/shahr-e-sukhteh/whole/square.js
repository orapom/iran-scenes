// The square south of Building 1, before the gateway of its court: what is being done there on a June morning. All of it ours (D): new mud bricks
// of 40 x 20 x 10 cm laid out to dry, corn on reed mats, jars and reeds put down by the wall. Nothing is known of the ground here in 2500 BC.
import { Group, Mesh } from 'three';
import { Mud, Stuff, hash } from './mesh.js';
import { jar, bowl, WARE } from './things/jars.js';
import { basket, bundles, quern } from './things/stores.js';
// what lies on the ground there and is not walked over: [name, x, z, turn, half its width, half its depth] (gen/check-walkers.mjs)
const MATS = [[264.4, -455.6, 0.25, 1.2, 0.8, 1], [266.6, -458.2, 0.05, 1.2, 0.8, 1], [258.6, -454.7, -0.3, 1.1, 0.75, 0]];
export const THINGS = [...MATS.map(([x, z, t, a, b, corn]) => [corn ? 'corn' : 'mat', x, z, t, a, b]), ['bricks', 256.35, -456.4, -0.13, 2.1, 1.65], ['stack', 253.45, -459.2, 0, 0.25, 1], ['mud', 256.55, -459.4, 0, 0.95, 0.75], ['fire', 263.6, -457.4, 0, 0.5, 0.5], ['mould', 258.55, -457.9, 0, 0.3, 0.8], ['jars', 264.9, -462.1, 0, 1.2, 0.8]];
export function square(G, mats) {
  const M = new Mud(), S = new Stuff(), R = new Stuff(), g = new Group(), y = (x, z) => G.height(x, z), sit = (x, z, r) => Math.min(y(x, z), y(x + r, z), y(x - r, z), y(x, z + r), y(x, z - r)) - 0.012, turn = -0.13; g.name = 'square';
  const brick = (x, z, t, h = 0.1, up = 0) => { M.tone = 0.25 + 0.5 * hash(x, z); M.box(x, z, 0.4, 0.2, t, y(x, z) + up - 0.02, y(x, z) + up + h, { ao: 0.95, foot: 0.7 }); };
  for (let j = 0; j < 8; j++) for (let i = 0; i < 7; i++) { if (j > 5 && i > 3 + hash(j, 2) * 3) continue; const u = i * 0.62, v = j * 0.42, c = Math.cos(turn), s = Math.sin(turn); brick(254.3 + u * c - v * s, -457.6 + u * s + v * c, turn + (hash(i, j) - 0.5) * 0.14); }
  for (let j = 0; j < 4; j++) for (let i = 0; i < 7 - j; i++) brick(253.4 + i * 0.02, -460.2 + i * 0.27 + j * 0.13, 0.05 + (hash(i, j) - 0.5) * 0.08, 0.2, j * 0.2);
  M.tone = 0.5;
  // the brick maker's place: a pit of wet mud with chopped straw, the wooden mould, the last bricks still dark; the evening's fire place, ringed with broken brick
  const blot = (x, z, a, b, dark, n = 18) => { const o = M.n; M.v(x, y(x, z) + 0.02, z, 0, 1, 0, dark, 0, 1); for (let i = 0; i <= n; i++) { const w = i / n * 6.2832, e = 1 + 0.16 * Math.sin(w * 3 + x) + 0.1 * Math.sin(w * 5), X = x + Math.cos(w) * a * e, Z = z + Math.sin(w) * b * e; M.v(X, y(X, Z) + 0.022, Z, 0, 1, 0, dark, 0, 1); if (i) M.I.push(o, o + i + 1, o + i); } };
  blot(256.55, -459.4, 0.95, 0.75, 0.42); for (let i = 0; i < 3; i++) { M.tone = 0; M.box(258.55, -458.35 + i * 0.36, 0.4, 0.2, -0.13, y(258.55, -458) - 0.02, y(258.55, -458) + 0.1, { ao: 0.62, foot: 0.7, coat: 0 }); } M.tone = 0.5;
  { const X = 258.55, Z = -457.26, h = y(X, Z); for (const [a, b, w, d] of [[-0.215, 0, 0.03, 0.26], [0.215, 0, 0.03, 0.26], [0, -0.115, 0.42, 0.03], [0, 0.115, 0.56, 0.03]]) S.board(X + a, h + 0.05, Z + b, w, 0.11, d, 0, [104, 78, 50], 1); }
  blot(263.6, -457.4, 0.46, 0.44, 0.2, 14); for (let i = 0; i < 9; i++) { const w = i * 0.698, X = 263.6 + Math.cos(w) * 0.5, Z = -457.4 + Math.sin(w) * 0.5; M.box(X, Z, 0.2, 0.13, -w + 1.57, y(X, Z) - 0.03, y(X, Z) + 0.09, { ao: 0.8 }); } for (let i = 0; i < 5; i++) S.pole([263.6 + Math.cos(i * 1.26) * 0.34, y(263.6, -457.4) + 0.05, -457.4 + Math.sin(i * 1.26) * 0.34], [263.6, y(263.6, -457.4) + 0.12, -457.4], 0.028, [60, 46, 34], 1, { sides: 6, cap: 1 });
  bundles(S, 266.3, y(266.3, -455.9), -455.9, 0.5, 1, 5, 1);
  for (const [x, z, t, a, b, corn] of MATS) {
    const c = Math.cos(t), s = Math.sin(t), h = Math.max(...[[-a, -b], [a, -b], [a, b], [-a, b], [0, 0]].map(([p, q]) => y(x + p * c - q * s, z + p * s + q * c))) + 0.02; R.mat([[[-a, -b], [a, -b], [a, b], [-a, b]].map(([p, q]) => [x + p * c - q * s, z + p * s + q * c])], h, true, 1.05, [196, 178, 142], t); for (let k = R.P.length - 12; k < R.P.length; k += 3) R.P[k + 1] = y(R.P[k], R.P[k + 2]) + 0.03;
    if (corn) for (let k = 0; k < 2; k++) S.lathe(x + (k - 0.5) * 0.9 * c, y(x + (k - 0.5) * 0.9 * c, z + (k - 0.5) * 0.9 * s) + 0.0, z + (k - 0.5) * 0.9 * s, [[0.5 - k * 0.12, 0], [0.42 - k * 0.1, 0.05], [0.24, 0.12 - k * 0.02], [0.08, 0.17 - k * 0.03], [0.005, 0.18 - k * 0.03]], [206, 170, 104], 0.98, { sides: 16, tile: 0.25 });
  }
  for (const [x, z, k, w, p] of [[264.1, -462.3, 0.95, 0, 1], [265.0, -462.2, 0.82, 4, 0], [264.6, -461.4, 0.6, 0, 1], [265.9, -462.5, 0.9, 3, 0], [256.6, -461.6, 0.88, 0, 0], [255.8, -461.3, 0.7, 4, 0], [268.9, -457.3, 0.55, 0, 1]]) jar(S, x, sit(x, z, k * 0.17), z, k, WARE[w], 1, !!p);
  bowl(S, 259.1, y(259.1, -454.4) + 0.03, -454.4, 1.3, WARE[0], 1, true); basket(S, 258.3, y(258.3, -454.9) + 0.02, -454.9, 1.1, 1); basket(S, 271.3, y(271.3, -457.6), -457.6, 1.25, 1); quern(S, 266.3, y(266.3, -457.2), -457.2, 0.8, 1);
  bundles(S, 253.1, y(253.1, -461.4), -461.4, -0.12, 1, 9); bundles(S, 268.6, y(268.6, -463.1), -463.1, -0.15, 1, 7);
  for (const [B, m] of [[M, mats.mud], [S, mats.stuff], [R, mats.reed], [S.shade, mats.shade]]) { const o = new Mesh(B.geometry(), m); o.castShadow = m === mats.mud || m === mats.stuff; o.receiveShadow = true; g.add(o); } return g;
}
