// A burial being made ready in the pit of two parts: someone lies on the right side with drawn-up knees, wholly wrapped in cloth, on a reed mat; vessels stand at the
// feet and behind the bricks; the family is by. So the reports describe it: bodies wrapped in cloth, mats below, quilts over them, 20-40 vessels, food in bowls
// (nomination file pp. 67-69, report 3 pp. 32-60). Beside the shaft of the next grave lie the goods of a man like the one of grave 731, on a mat.
import { Group, Matrix4, Mesh, MeshLambertMaterial, Quaternion, Vector3 } from 'three';
import { jar, bowl, beaker, WARE } from '../things/jars.js';
import { basket } from '../things/stores.js';
import { Stuff, lin } from '../mesh.js';
import { TEN } from './places.js';
import * as goblet from '../../finds/goat-goblet.js';
import * as game from '../../finds/game-of-twenty.js';
import * as alabaster from '../../finds/alabaster.js';
export const meta = { id: 'shahr-e-sukhteh/burial', name: { fa: 'آماده کردن یک خاک‌سپاری', en: 'A burial being made ready' }, kind: 'prop', place: 'shahr-e-sukhteh', made: 'code', size: { w: 1.6, d: 1.4, h: 0.5 }, sources: ['places/shahr-e-sukhteh/NOTES.md#graves'], budget: { tris: 5000 } };
const LINEN = lin([222, 210, 184]), LINEN2 = lin([204, 188, 158]), CORD = lin([140, 112, 78]);
export function wrapped(S, x, y, z, k = 1) {   // head to the north; a bundle of cloth: no limb or face shows
  const L = (P, r, c) => { for (let i = 1; i < P.length; i++) S.pole([x + P[i - 1][0] * k, y + P[i - 1][1] * k, z + P[i - 1][2] * k], [x + P[i][0] * k, y + P[i][1] * k, z + P[i][2] * k], r[i - 1] * k, c, 1, { r2: r[i] * k, sides: 12, cap: 3, tile: 0.75 }); };
  L([[0.02, 0.1, -0.56], [0.0, 0.12, -0.44], [0, 0.14, -0.28], [-0.02, 0.15, -0.02], [-0.04, 0.15, 0.16]], [0.07, 0.115, 0.165, 0.15, 0.165], LINEN); L([[-0.02, 0.13, 0.14], [0.26, 0.11, -0.04], [0.36, 0.1, -0.05]], [0.155, 0.105, 0.07], LINEN); L([[0.33, 0.09, -0.03], [0.12, 0.08, 0.36], [0.16, 0.07, 0.47]], [0.095, 0.07, 0.04], LINEN2); L([[0.08, 0.13, -0.26], [0.22, 0.1, -0.3]], [0.1, 0.06], LINEN2);
  for (const [v, r] of [[-0.36, 0.15], [-0.14, 0.168], [0.08, 0.166]]) for (let i = 0; i < 12; i++) { const a = i / 12 * 6.2832, b = (i + 1) / 12 * 6.2832, p = (w) => [x + (Math.cos(w) * r - 0.01) * k, y + (0.14 + Math.sin(w) * r) * k, z + v * k]; S.pole(p(a), p(b), 0.006 * k, CORD, 1, { sides: 5 }); }   // cords round it
}
export function burial(k, H) {
  const { S, R } = k, g = TEN[1], q = TEN[2], y = H(g.x + g.a + 0.5, g.z) - g.d + 0.015, folk = [], w = (x, z, r, pose, body, outfit, o = {}) => folk.push({ x, z, rot: r, pose, body, outfit, ...o });
  R.mat([[[g.x - 0.78, g.z - 0.6], [g.x - 0.02, g.z - 0.66], [g.x - 0.02, g.z + 0.62], [g.x - 0.74, g.z + 0.58]]], y + 0.012, true, 0.75, [186, 166, 128], 0); wrapped(S, g.x - 0.5, y + 0.015, g.z, 0.95);
  for (const [u, v, f] of [[0.42, -0.42, 0], [0.62, -0.2, 1], [0.36, -0.1, 1], [0.7, 0.12, 0], [0.42, 0.22, 1], [0.58, 0.4, 2], [0.32, 0.48, 2], [-0.12, 0.45, 1], [-0.14, -0.5, 2]]) f === 0 ? jar(S, g.x + u, y, g.z + v, 0.3, WARE[u > 0.5 ? 3 : 0], 0.75, true) : f === 1 ? bowl(S, g.x + u, y, g.z + v, 0.8, WARE[0], 0.75, true) : beaker(S, g.x + u, y, g.z + v, 1.3, WARE[3], 0.75, true);
  // those who are by: quiet, close together; one kneels at the edge, one brings a bowl of food, an old man speaks
  w(g.x - 1.75, g.z - 0.15, 1.5, 'kneelPick', 'woman', 'gown'); w(g.x - 0.9, g.z + 1.85, 2.75, 'stand', 'woman', 'gown'); w(g.x - 0.25, g.z + 2.05, 3.05, 'stand', 'man', 'gownMan'); w(g.x + 0.45, g.z + 1.95, -2.8, 'stand', 'girl', 'gownGirl'); w(g.x + 1.05, g.z + 2.2, -2.7, 'carry', 'woman', 'gown', { load: 'basket' }); w(g.x - 0.5, g.z - 1.75, 0.15, 'worship', 'oldman', 'gownMan'); w(g.x - 1.55, g.z - 1.5, 0.6, 'stand', 'man', 'kilt'); w(g.x - 2.1, g.z + 1.5, 2.2, 'stand', 'oldwoman', 'gown');
  // the goods for the next grave, on a mat beside its shaft
  const X = q.x - 0.2, Z = q.z + 1.75, h = (a, b) => H(X + a, Z + b) + 0.024, E = [[-0.95, -0.5], [0.95, -0.5], [0.95, 0.5], [-0.95, 0.5]], o = R.P.length; R.mat([E.map(([a, b]) => [X + a, Z + b])], 0, true, 1.05, [196, 178, 142], 0); for (let i = o; i < R.P.length; i += 3) R.P[i + 1] = H(R.P[i], R.P[i + 2]) + 0.022;
  for (const [u, v, f] of [[0.35, 0.2, 1], [0.62, 0.05, 1], [0.72, 0.32, 0], [0.5, -0.25, 2], [0.78, -0.22, 2]]) f === 0 ? jar(S, X + u, h(u, v), Z + v, 0.32, WARE[4], 1, true) : f === 1 ? bowl(S, X + u, h(u, v), Z + v, 1, WARE[0], 1, true) : beaker(S, X + u, h(u, v), Z + v, 1.4, WARE[0], 1, true); basket(S, X - 0.75, h(-0.75, 0.28), Z + 0.28, 0.7, 1); w(X + 0.15, Z + 1.35, 3.0, 'kneelPick', 'man', 'gownMan');
  const G = new Group(); G.name = 'goods-of-731'; const put = (m, u, v, r) => { m.applyMatrix4(new Matrix4().compose(new Vector3(X + u, h(u, v), Z + v), new Quaternion().setFromAxisAngle(new Vector3(0, 1, 0), r), new Vector3(1, 1, 1))); m.traverse((e) => { if (e.isMesh) e.castShadow = e.receiveShadow = true; }); G.add(m); }; put(goblet.build(), 0.12, -0.05, 0.4); put(game.build(), -0.42, -0.05, 0.12); put(alabaster.mortar(1, 2), 0.2, 0.32, 0); G.visible = false; return { goods: G, folk, at: [X, Z] };
}
export function build() { const S = new Stuff(); wrapped(S, 0, 0, 0); return new Mesh(S.geometry(), new MeshLambertMaterial({ vertexColors: true })); }
