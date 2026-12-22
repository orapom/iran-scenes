// Along the walks: buff stone benches (two blocks and a slab, w01, c36) and wooden takhts under the trees (c36, c32).
import { InstancedMesh, Group, MeshStandardMaterial, Object3D, CylinderGeometry } from 'three';
import { stoneTextures } from '../tex.js';
import { WALK, ZF } from '../layout.js';
import { box, merge, finish, WORLD } from '../geom.js';
import { litPatch } from '../kahgel.js';
import { shared } from '../context.js';

export const meta = {
  id: 'dowlatabad-garden/furniture', name: { fa: 'نیمکت‌ها و تخت‌ها', en: 'Benches and takhts' }, kind: 'prop', place: 'dowlatabad-garden', made: 'code',
  size: { w: 24, d: 30, h: 0.9 }, sources: ['refs w01, c36, c32'], budget: { tris: 6000 },
};
export const BENCHES = [-1, 1].flatMap((s) => [-31.6, -29.2, -26.4, -23.4, -16, -13, -5, -2].map((z) => [s * (WALK.d + 0.55), z, Math.PI / 2]));
export const TAKHTS = [[-13.4, -29.5, 0.1], [-16.2, -26.5, 1.5], [13.6, -36.5, 0], [-15.2, -39.5, 1.57], [15.4, -41, 1.57]];
export function build(ctx) {
  const { U } = shared(ctx), G = new Group(), o = new Object3D(), st = stoneTextures(256);
  const put = (g, m, L) => { const im = new InstancedMesh(g, m, L.length); L.forEach(([x, z, a], i) => { o.position.set(x, 0, z); o.rotation.set(0, a, 0); o.updateMatrix(); im.setMatrixAt(i, o.matrix); }); im.castShadow = im.receiveShadow = true; G.add(im); };
  const bm = new MeshStandardMaterial({ color: 0xb8a284, roughness: 0.9, map: st.map }); litPatch(bm, U, 'bench', 0.4);
  put(finish(merge([box(-0.78, -0.5, 0, 0.42, -0.2, 0.2), box(0.5, 0.78, 0, 0.42, -0.2, 0.2), box(-0.95, 0.95, 0.42, 0.52, -0.25, 0.25)]), WORLD, 1), bm, BENCHES);
  const wm = new MeshStandardMaterial({ color: 0x9a7448, roughness: 0.8 }); litPatch(wm, U, 'takht', 0.5);
  const P = [box(-1.05, 1.05, 0.38, 0.46, -0.75, 0.75)]; for (const x of [-1, 1]) for (const z of [-0.7, 0.7]) P.push(box(x - 0.045, x + 0.045, 0, 0.86, z - 0.045, z + 0.045));
  P.push(box(-1, 1, 0.76, 0.82, 0.67, 0.73)); for (const x of [-1, 1]) P.push(box(x - 0.03, x + 0.03, 0.76, 0.82, -0.7, 0.7)); for (let k = 1; k < 10; k++) { const c = new CylinderGeometry(0.022, 0.022, 0.32, 6).toNonIndexed(); c.deleteAttribute('uv'); P.push(c.translate(-1 + k * 0.2, 0.62, 0.7)); }
  put(merge(P), wm, TAKHTS); return G;
}
