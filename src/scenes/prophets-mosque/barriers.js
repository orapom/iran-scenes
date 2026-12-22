// The folding crowd barriers along the foot of the south front (day02, day10, night04, night06): 2 m panels about
// 1.1 m high, a white steel frame round a green mesh sheet, set end to end in a slightly zigzag line 8 m in front of
// the portico, with a few gaps where people pass.
import { BoxGeometry, InstancedMesh, Object3D } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { K, tag } from './surface.js';
import { OTT } from './plan.js';

export const meta = {
  id: 'prophets-mosque/barriers', name: { fa: 'نرده‌های تاشو', en: 'The crowd barriers' }, kind: 'prop', place: 'prophets-mosque', made: 'code',
  size: { w: 2, d: 0.5, h: 1.1 }, sources: ['places/prophets-mosque/NOTES.md#barriers'], budget: { tris: 20000 },
};

function panel() {
  const G = [], b = (w, h, d, x, y, z, k) => { const g = new BoxGeometry(w, h, d); g.translate(x, y, z); G.push(tag(g, k)); };
  b(1.9, 0.8, 0.02, 0, 0.62, 0, K.FENCE);
  b(2.0, 0.05, 0.05, 0, 1.06, 0, K.STEEL); b(2.0, 0.05, 0.05, 0, 0.2, 0, K.STEEL);
  for (const x of [-0.98, 0.98]) b(0.05, 1.1, 0.05, x, 0.55, 0, K.STEEL);
  for (const x of [-0.98, 0.98]) b(0.08, 0.04, 0.5, x, 0.02, 0, K.STEEL);
  for (let i = 1; i < 7; i++) b(0.025, 0.9, 0.03, -0.98 + i * 0.28, 0.6, 0.02, K.STEEL);
  return mergeGeometries(G);
}

export function barriers(mat) {
  const P = [], z0 = OTT.zS + 8.5;
  for (let x = OTT.x0 + 1; x < OTT.x1 + 14; x += 1.95) {
    if (Math.abs(x - 6) < 2.5 || Math.abs(x + 20) < 1.5 || Math.abs(x - 30) < 1.5) continue;
    P.push([x, z0 + (Math.floor((x - OTT.x0) / 1.95) % 2 ? 0.25 : -0.25), (Math.floor((x - OTT.x0) / 1.95) % 2 ? 0.2 : -0.2)]);
  }
  const im = new InstancedMesh(panel(), mat, P.length), o = new Object3D();
  P.forEach(([x, z, r], i) => { o.position.set(x, 0, z); o.rotation.y = r; o.updateMatrix(); im.setMatrixAt(i, o.matrix); });
  im.castShadow = true; im.receiveShadow = true;
  return im;
}

// alone, in the scene's own frame
import { partU, partRoot } from './surface.js';
export function build() { const U = partU(); const o = barriers(U.mat); return partRoot(U, o); }
