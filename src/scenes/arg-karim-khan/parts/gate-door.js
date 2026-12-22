// The two leaves of the entrance gate, standing open inward: heavy upright planks, dark and worn, rows of big domed iron
// studs in pairs, two strap bands, a knocker plate on each leaf and the outline of the small wicket in one (r0149).
import { Group, Mesh, InstancedMesh, SphereGeometry, TorusGeometry, CylinderGeometry, Matrix4, MeshStandardMaterial } from 'three';
import { rng, noise2 } from '../../../tex.js';
import { canvas, texture } from '../materials/canvas.js';
import { nightGlow } from '../materials/night-glow.js';
import { bar, merge } from './window-kit.js';

export const meta = {
  id: 'arg-karim-khan/gate-door', name: { fa: 'لت‌های در ورودی', en: 'Entrance gate leaves' },
  kind: 'building-part', place: 'arg-karim-khan', made: 'code', size: { w: 1.34, d: .14, h: 3.08 },
  sources: ['inventory #9: r0149'], budget: { tris: 9000 },
};
function oldWood() {
  const g = canvas(256, 1024), r = rng(9501), n = noise2(9503, 32), im = g.createImageData(256, 1024);
  for (let y = 0; y < 1024; y++) for (let x = 0; x < 256; x++) { const p = (y * 256 + x) * 4, u = x / 8, v = y / 128, f = n(u * 3 % 32, v * 2), s = Math.pow(Math.max(0, n(u * 2 % 32, v + 7) - .6) * 2.6, 2), l = .72 + .5 * f + .16 * (n(u / 4, v * 2) - .5) + .08 * (r() - .5) - .7 * Math.min(1, s); im.data[p] = 104 * l; im.data[p + 1] = 72 * l; im.data[p + 2] = 54 * l; im.data[p + 3] = 255; }
  g.putImageData(im, 0, 0); return nightGlow(new MeshStandardMaterial({ map: texture(g), roughness: .78 }), { wash: .35 });
}
const W = 1.34, H = 3.06;
export function build(ctx, scene = false) {
  const root = new Group(); root.name = 'Gate leaves'; const wood = oldWood(), iron = nightGlow(new MeshStandardMaterial({ color: 0x3b3633, roughness: .5, metalness: .4 }), { wash: .3 });
  // one leaf in its own frame: hinge at x = 0, width along X, face at z = 0 looking out
  const planks = [], r = rng(9511); for (let i = 0; i < 5; i++) planks.push(bar(i * W / 5 + .004, .03, (i + 1) * W / 5 - .004, H, -.004 * Math.floor(r() * 3), .07));
  for (const y of [.3, 1.45, 2.72]) planks.push(bar(.02, y, W - .02, y + .16, -.075, .06));
  planks.push(bar(W - .05, .03, W + .02, H, .025, .1));                                             // the meeting stile
  const wicket = [bar(.22, .55, .245, 1.75, .012, .02), bar(1.0, .55, 1.025, 1.75, .012, .02), bar(.22, .55, 1.025, .575, .012, .02), bar(-.012, 0, .012, .5, .012, .02).rotateZ(-.95).translate(.22, 1.75, 0), bar(-.012, 0, .012, .5, .012, .02).rotateZ(.95).translate(1.02, 1.75, 0)];
  const straps = [.42, 2.62].map((y) => bar(.0, y - .03, W * .94, y + .03, .012, .014));
  const knocker = [bar(.98, 1.42, 1.12, 1.66, .016, .016), new TorusGeometry(.07, .013, 6, 18).translate(1.05, 1.47, .035).toNonIndexed(), new CylinderGeometry(.012, .012, .05, 6).rotateX(Math.PI / 2).translate(1.05, 1.55, .03).toNonIndexed()];
  const studs = []; for (const y of [.24, .58, 1.12, 1.9, 2.44, 2.8]) for (let i = 0; i < 5; i++) for (const o of [-.055, .055]) studs.push([(i + .5) * W / 5 + o, y]);
  // in the scene the leaves stand open along the passage; alone, one leaf is shown from the front
  const at = scene ? [-1, 1].map((s) => new Matrix4().makeRotationY(-s * Math.PI / 2).setPosition(s * 1.17, 0, s > 0 ? 61.08 : 62.42)) : [new Matrix4()];
  const woods = [], irons = [];
  at.forEach((m, k) => { woods.push(...planks.map((g) => g.clone().applyMatrix4(m))); if (k === 0) woods.push(...wicket.map((g) => g.clone().applyMatrix4(m))); irons.push(...[...straps, ...knocker].map((g) => g.clone().applyMatrix4(m))); });
  const add = (o, name) => { o.name = name; o.castShadow = o.receiveShadow = true; root.add(o); };
  add(new Mesh(merge(woods), wood), 'gate planks'); add(new Mesh(merge(irons), iron), 'gate iron');
  const dome = new SphereGeometry(.036, 10, 5, 0, Math.PI * 2, 0, Math.PI / 2).rotateX(Math.PI / 2), im = new InstancedMesh(dome, iron, studs.length * at.length); let i = 0;
  for (const m of at) for (const [x, y] of studs) im.setMatrixAt(i++, m.clone().multiply(new Matrix4().makeTranslation(x, y, 0)));
  im.frustumCulled = false; add(im, 'gate studs');
  root.userData.applyColors = (col, n) => { wood.userData.setNight(n); iron.userData.setNight(n); };
  return root;
}
