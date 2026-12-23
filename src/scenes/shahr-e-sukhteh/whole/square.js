// The square south of Building 1, before the gateway of its court: what is being done there on a June morning. All of it ours (D): new mud bricks
// of 40 x 20 x 10 cm laid out to dry, corn on reed mats, jars and reeds put down by the wall. Nothing is known of the ground here in 2500 BC.
import { Group, Mesh } from 'three';
import { Mud, Stuff, hash } from './mesh.js';
import { jar, bowl, WARE } from './things/jars.js';
import { basket, bundles, quern } from './things/stores.js';
export function square(G, mats) {
  const M = new Mud(), S = new Stuff(), R = new Stuff(), g = new Group(), y = (x, z) => G.height(x, z), sit = (x, z, r) => Math.min(y(x, z), y(x + r, z), y(x - r, z), y(x, z + r), y(x, z - r)) - 0.012, turn = -0.13; g.name = 'square';
  const brick = (x, z, t, h = 0.1, up = 0) => { M.tone = 0.25 + 0.5 * hash(x, z); M.box(x, z, 0.4, 0.2, t, y(x, z) + up - 0.02, y(x, z) + up + h, { ao: 0.95, foot: 0.7 }); };
  for (let j = 0; j < 8; j++) for (let i = 0; i < 7; i++) { if (j > 5 && i > 3 + hash(j, 2) * 3) continue; const u = i * 0.62, v = j * 0.42, c = Math.cos(turn), s = Math.sin(turn); brick(254.3 + u * c - v * s, -457.6 + u * s + v * c, turn + (hash(i, j) - 0.5) * 0.14); }
  for (let j = 0; j < 4; j++) for (let i = 0; i < 7 - j; i++) brick(253.4 + i * 0.02, -460.2 + i * 0.27 + j * 0.13, 0.05 + (hash(i, j) - 0.5) * 0.08, 0.2, j * 0.2);
  M.tone = 0.5;
  for (const [x, z, t, a, b, corn] of [[264.4, -455.6, 0.25, 1.2, 0.8, 1], [266.6, -458.2, 0.05, 1.2, 0.8, 1], [258.6, -454.7, -0.3, 1.1, 0.75, 0]]) {
    const c = Math.cos(t), s = Math.sin(t), h = Math.max(...[[-a, -b], [a, -b], [a, b], [-a, b], [0, 0]].map(([p, q]) => y(x + p * c - q * s, z + p * s + q * c))) + 0.02; R.mat([[[-a, -b], [a, -b], [a, b], [-a, b]].map(([p, q]) => [x + p * c - q * s, z + p * s + q * c])], h, true, 1.05, [196, 178, 142], t); for (let k = R.P.length - 12; k < R.P.length; k += 3) R.P[k + 1] = y(R.P[k], R.P[k + 2]) + 0.03;
    if (corn) for (let k = 0; k < 2; k++) S.lathe(x + (k - 0.5) * 0.9 * c, y(x + (k - 0.5) * 0.9 * c, z + (k - 0.5) * 0.9 * s) + 0.0, z + (k - 0.5) * 0.9 * s, [[0.5 - k * 0.12, 0], [0.42 - k * 0.1, 0.05], [0.24, 0.12 - k * 0.02], [0.08, 0.17 - k * 0.03], [0.005, 0.18 - k * 0.03]], [206, 170, 104], 0.98, { sides: 16, tile: 0.25 });
  }
  for (const [x, z, k, w, p] of [[264.1, -462.3, 0.95, 0, 1], [265.0, -462.2, 0.82, 4, 0], [264.6, -461.4, 0.6, 0, 1], [265.9, -462.5, 0.9, 3, 0], [256.6, -461.6, 0.88, 0, 0], [255.8, -461.3, 0.7, 4, 0], [268.9, -457.3, 0.55, 0, 1]]) jar(S, x, sit(x, z, k * 0.17), z, k, WARE[w], 1, !!p);
  bowl(S, 259.1, y(259.1, -454.4) + 0.03, -454.4, 1.3, WARE[0], 1, true); basket(S, 258.3, y(258.3, -454.9) + 0.02, -454.9, 1.1, 1); basket(S, 271.3, y(271.3, -457.6), -457.6, 1.25, 1); quern(S, 266.3, y(266.3, -457.2), -457.2, 0.8, 1);
  bundles(S, 253.1, y(253.1, -461.4), -461.4, -0.12, 1, 9); bundles(S, 268.6, y(268.6, -463.1), -463.1, -0.15, 1, 7);
  for (const [B, m] of [[M, mats.mud], [S, mats.stuff], [R, mats.reed], [S.shade, mats.shade]]) { const o = new Mesh(B.geometry(), m); o.castShadow = m === mats.mud || m === mats.stuff; o.receiveShadow = true; g.add(o); } return g;
}
