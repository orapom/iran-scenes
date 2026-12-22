// Donkeys and a few camels of the 1920s, waiting with their loads in the caravanserai's court, before its coffee-shop and by the mouth of
// the coppersmiths' lane, with straw and dung on the ground. That goods came on pack animals is certain for a town without motor
// roads until then; how many stood here, and where, is INFERRED. The animals themselves are those built for the Bishapur scene.
import { Group } from 'three';
import { Bufs } from './geo.js';
import { mats } from './mats.js';
import { rng } from '../../tex.js';
import { SERAI } from './serai.js';
import { mouth } from './square.js';
import { herd } from '../bishapur/city/animal.js';
import { DONKEY } from '../bishapur/city/donkey.js';
import { CAMEL } from '../bishapur/city/camel.js';
export const meta = {
  id: 'kazerun-bazaar/pack-animals', name: { fa: 'خر و شتر بارکش', en: 'Pack donkeys and camels' }, kind: 'animal', place: 'kazerun-bazaar', made: 'code',
  size: { w: 40, d: 60, h: 2.3 }, sources: ['places/kazerun-bazaar/NOTES.md#the-old-bazaar'], budget: { tris: 90000 },
};
const S = (a, b) => { const c = Math.cos(SERAI.yaw), s = Math.sin(SERAI.yaw); return [SERAI.x + a * c + b * s, SERAI.z - a * s + b * c]; };
// in the caravanserai's frame: x right, z out of its front; turn, scale, loaded, tone
const D = [[-8.2, -7.6, 0.4, 1, 0, 0.9], [-6.9, -7.9, -0.2, 0.96, 0, 1.05], [-5.5, -7.4, 0.2, 1.02, 1, 0.8], [7.6, 3.4, -2.3, 1, 1, 0.95], [8.6, 1.7, -1.9, 0.94, 0, 1.1], [4.6, -1.6, -1.6, 0.97, 0, 0.75], [9.4, 24.5, 2.2, 1, 1, 0.9], [11, 25.6, 1.9, 0.98, 1, 1.05], [-10.5, 27, -0.6, 1, 0, 0.8]];
const C = [[-9.3, 0.2, 1.3, 1, 1, 0.95], [-9.2, 3.4, 1.7, 0.97, 1, 1.05], [14.5, 28, -2.4, 1, 1, 0.9]];
const Q = [[-6.9, 3.1, 1.9, 1, 1, 0.9], [-8.1, 4.4, 1.5, 0.96, 0, 1.05]];   // by the coppersmiths' mouth
const ROT = Math.atan2(mouth(0, 1)[0] - mouth(0, 0)[0], mouth(0, 1)[1] - mouth(0, 0)[1]);
const at = (L, f, turn) => L.map(([x, z, t, s, l, k]) => { const p = f(x, z); return [p[0], 0, p[1], turn + t, s, l, k]; });
export const animalPosts = () => [...at(D, S, SERAI.yaw), ...at(Q, mouth, ROT)].map((a) => [a[0], a[2], 0.45]).concat(at(C, S, SERAI.yaw).map((a) => [a[0], a[2], 0.8]));
export function packAnimals(M) {
  const g = new Group(), d = at(D, S, SERAI.yaw).concat(at(Q, mouth, ROT)), c = at(C, S, SERAI.yaw), H = [herd(DONKEY, d), herd(CAMEL, c, 30)], B = new Bufs(), r = rng(77); g.name = 'pack-animals';
  for (const [i, a] of [...d, ...c].entries()) {
    for (let k = 0; k < 26; k++) { const q = r() * 6.283, l = 0.5 + r() * 1.3, x = a[0] + Math.sin(a[3]) * 0.8 + Math.cos(q) * l, z = a[2] + Math.cos(a[3]) * 0.8 + Math.sin(q) * l, t = r() * 6.283, w = 0.05 + r() * 0.1; B.of('cloth').bar([x, 0.012, z], [x + Math.cos(t) * w, 0.016 + r() * 0.02, z + Math.sin(t) * w], 0.008, { col: [0.62, 0.48, 0.2] }); }   // straw
    if (i % 2) for (let k = 0; k < 9; k++) B.of('house').lathe(a[0] - Math.sin(a[3]) * 1.15 + (r() - 0.5) * 0.35, 0, a[2] - Math.cos(a[3]) * 1.15 + (r() - 0.5) * 0.35, [[0.03, 0], [0.036, 0.02], [0.02, 0.045], [0.002, 0.05]], 6, { col: [0.17, 0.12, 0.06] });
  }
  B.meshes(M, g); g.traverse((o) => { o.userData.noCollide = true; }); g.add(...H); g.userData.near = (cam) => H.forEach((h) => h.userData.near(cam)); return g;
}
export function build(ctx) { const o = new Group(), g = packAnimals(mats(ctx)); g.position.set(-SERAI.x, 0, -SERAI.z); o.add(g); return o; }
