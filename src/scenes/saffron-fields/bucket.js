// A picker's plastic bucket, 28 cm high, heaped with picked saffron flowers (what the reference photos show).
import { Group, Mesh, MeshStandardMaterial, LatheGeometry, TorusGeometry, InstancedMesh, Object3D, Vector2, Color, DoubleSide } from 'three';
import { hash } from './shade.js';
import { flowerGeometry, flowerMaterial } from './flower.js';

export const meta = {
  id: 'saffron-fields/bucket', name: { fa: 'سطل گل', en: 'Flower bucket' }, kind: 'prop', place: 'saffron-fields',
  made: 'code', size: { w: 0.3, d: 0.3, h: 0.28 }, sources: ['NOTES.md'], budget: { tris: 30000 },
};
export function build({ seed = 1, fill = 80, color = '#d8452f' } = {}) {
  const g = new Group(), pl = new MeshStandardMaterial({ color, roughness: 0.45, side: DoubleSide });
  g.add(new Mesh(new LatheGeometry([[0, 0.004], [0.104, 0.004], [0.108, 0.012], [0.134, 0.235], [0.143, 0.236], [0.146, 0.275], [0.151, 0.28], [0.146, 0.282], [0.142, 0.27]].map(([x, y]) => new Vector2(x, y)), 40), pl));
  const h = new Mesh(new TorusGeometry(0.15, 0.0025, 6, 40, Math.PI), new MeshStandardMaterial({ color: '#9a9a96', roughness: 0.4, metalness: 0.7 })); h.position.y = 0.262; h.rotation.x = 1.75; g.add(h);
  const m = new InstancedMesh(flowerGeometry(0.6, 23, 1), flowerMaterial(), fill), o = new Object3D(), c = new Color();
  for (let i = 0; i < fill; i++) {
    const r = 0.115 * Math.sqrt(hash(i, seed, 1)), a = hash(i, seed, 2) * 6.283; o.position.set(Math.cos(a) * r, 0.24 + 0.05 * (1 - (r / 0.12) ** 2), Math.sin(a) * r);
    o.rotation.set(hash(i, seed, 4) * 6, hash(i, seed, 5) * 6, 1.2); o.scale.setScalar(0.85); o.updateMatrix(); m.setMatrixAt(i, o.matrix); const w = 0.8 + 0.4 * hash(i, seed, 6); m.setColorAt(i, c.setRGB(w, w * 0.95, w));
  }
  g.add(m); g.traverse((q) => { q.castShadow = true; }); return g;
}
