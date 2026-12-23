// What stands on the skyline east of the bazaar (com-view-of-kazerun-18): the hill with planted trees and a lattice mast about 1.3 km off, and
// a pair of banded brick minarets. The hill is in the elevation data; the bearings are read off the photo (NOTES.md#skyline). Today only.
import { Group, InstancedMesh, IcosahedronGeometry, MeshLambertMaterial, Matrix4, Quaternion, Vector3, Color } from 'three';
import { Bufs } from './geo.js';
import { mats } from './mats.js';
import { rng } from '../../tex.js';

export const meta = {
  id: 'kazerun-bazaar/skyline', name: { fa: 'تپهٔ درخت‌دار، دکل و دو منارهٔ آجری', en: 'Wooded hill, mast and two brick minarets' }, kind: 'terrain', place: 'kazerun-bazaar', made: 'code',
  size: { w: 1200, d: 900, h: 120 }, sources: ['places/kazerun-bazaar/NOTES.md#skyline'], budget: { tris: 30000 },
};
const BRICK = [0.5, 0.33, 0.16], PALE = [0.6, 0.47, 0.28];
export function minaret(B, x, z, H = 35) {   // a tapering shaft with a turning band, two balconies, a small dome and its rod
  const K = B.of('paint'), o = (col) => ({ col, sky: 1, lamp: 0.05 });
  K.lathe(x, 0, z, [[2.0, 0], [1.75, H * 0.35], [1.6, H * 0.62]], 14, o(PALE)); K.lathe(x, H * 0.62, z, [[1.6, 0], [2.15, 1.1], [2.15, 2.0], [1.95, 2.0], [1.4, 2.1], [1.25, H * 0.17]], 14, o(BRICK)); K.lathe(x, H * 0.79, z, [[1.25, 0], [1.75, 0.8], [1.75, 1.5], [1.0, 1.6], [0.9, H * 0.1], [1.05, H * 0.11], [0.75, H * 0.14], [0.2, H * 0.175], [0.03, H * 0.21]], 14, o([0.55, 0.36, 0.13]));
  for (let k = 0; k < 2; k++) for (let i = 0; i < 64; i++) { const f = (j) => { const t = j / 64, y = H * (0.05 + 0.55 * t), r = 1.98 - 0.36 * t, a = t * 22 + k * 3.14; return [x + Math.cos(a) * r, y, z + Math.sin(a) * r]; }; K.bar(f(i), f(i + 1), 0.24, o(BRICK)); }
}
export function skyline(M, lift) {
  const g = new Group(), B = new Bufs(), r = rng(91), L = []; g.name = 'skyline';
  let top = [0, -1e9, 0]; for (let e = 1050; e < 1750; e += 25) for (let s = -60; s < 420; s += 25) { const y = lift(e, s); if (y > top[1]) top = [e, y, s]; }
  const K = B.of('metal'), H = 46, leg = (i, y) => { const a = i * 1.571 + 0.4, R = 2.6 - 2.0 * y / H; return [top[0] + Math.cos(a) * R, top[1] - 1 + y, top[2] + Math.sin(a) * R]; };
  for (let y = 0, k = 0; y < H - 0.1; y += 3.3, k++) { const o = { col: k % 4 < 2 ? [0.5, 0.09, 0.06] : [0.6, 0.6, 0.58], lamp: 0.05 }; for (let i = 0; i < 4; i++) { K.bar(leg(i, y), leg(i, Math.min(H, y + 3.3)), 0.5, o); K.bar(leg(i, y), leg((i + 1) % 4, Math.min(H, y + 3.3)), 0.3, o); } }
  minaret(B, 516, -286); minaret(B, 524, -271);
  for (let i = 0; i < 4200 && L.length < 900; i++) { const e = 1000 + r() * 800, s = -120 + r() * 620, y = lift(e, s); if (y < 14 + r() * 26 || Math.hypot(e - top[0], s - top[2]) > 480) continue; const k = 3 + r() * 4.5, t = r(); L.push([new Matrix4().compose(new Vector3(e, y + k * 0.55, s), new Quaternion().setFromAxisAngle(new Vector3(0, 1, 0), r() * 6), new Vector3(k * (0.7 + r() * 0.4), k * (0.8 + r() * 0.5), k * (0.7 + r() * 0.4))), new Color().setRGB(0.13 + t * 0.08, 0.155 + t * 0.06, 0.075 + t * 0.03)]); }
  const trees = new InstancedMesh(new IcosahedronGeometry(1, 0), new MeshLambertMaterial({ flatShading: true }), L.length); L.forEach(([m, c], i) => { trees.setMatrixAt(i, m); trees.setColorAt(i, c); }); trees.frustumCulled = false; trees.name = 'trees on the hill';
  B.meshes(M, g); g.traverse((m) => { m.castShadow = false; m.userData.noCollide = true; }); g.add(trees); return g;
}
export function build(ctx) { const g = new Group(), B = new Bufs(); minaret(B, 0, 0); return B.meshes(mats(ctx), g); }
