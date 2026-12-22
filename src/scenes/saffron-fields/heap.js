// A heap of picked flowers, for the buckets and the sack: simple flowers from afar, fuller ones when you stand by it.
import { Group, InstancedMesh, Object3D, Color, Vector3 } from 'three';
import { hash } from './shade.js';
import { flowerGeometry, flowerMaterial } from './flower.js';

export const meta = {
  id: 'saffron-fields/heap', name: { fa: 'گل‌های چیده', en: 'Heap of picked flowers' }, kind: 'prop', place: 'saffron-fields',
  made: 'code', size: { w: 0.3, d: 0.3, h: 0.1 }, sources: ['NOTES.md'], budget: { tris: 45000 },
};
let mat; const NEAR = 4;
// at(a, b, i): where a flower lies, from two numbers in 0..1
export function build({ seed = 1, count = 80, at = (a, b) => [0.12 * Math.sqrt(a) * Math.cos(b * 6.283), 0.03, 0.12 * Math.sqrt(a) * Math.sin(b * 6.283)] } = {}) {
  mat ??= flowerMaterial();
  const g = new Group(), o = new Object3D(), c = new Color(), w = new Vector3(), ms = [1, 2].map((l) => new InstancedMesh(flowerGeometry(0.6, 23, l), mat, count));
  for (let i = 0; i < count; i++) {
    o.position.set(...at(hash(i, seed, 1), hash(i, seed, 2), i)); o.rotation.set(hash(i, seed, 4) * 6, hash(i, seed, 5) * 6, 1.2); o.scale.setScalar(0.85); o.updateMatrix();
    const k = 0.75 + 0.45 * hash(i, seed, 6); c.setRGB(k, k * 0.95, k); for (const m of ms) { m.setMatrixAt(i, o.matrix); m.setColorAt(i, c); }
  }
  ms[0].visible = false; for (const m of ms) { m.castShadow = true; g.add(m); }
  g.userData.update = (t, dt, cam) => { if (!cam) return; const near = g.getWorldPosition(w).distanceTo(cam.position) < NEAR; ms[0].visible = near; ms[1].visible = !near; };
  return g;
}
