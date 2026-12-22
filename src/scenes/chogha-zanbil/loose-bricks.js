// Broken brick lying about on the ruin: heaps at the feet of the torn facings, on the terraces and slopes. Real bricks of the
// place (37 x 37 x 10 cm and halves of them), instanced.
import { InstancedMesh, BoxGeometry, Object3D, Float32BufferAttribute, Color, MeshStandardMaterial } from 'three';
import { rng } from '../../tex.js';
import { height } from './core-today.js';
import { addUniforms, hazeFrag, HEAD } from './shade.js';

export const meta = {
  id: 'chogha-zanbil/loose-bricks', name: { fa: 'آجرهای ریخته', en: 'Fallen bricks' }, kind: 'prop', place: 'chogha-zanbil', made: 'code',
  size: { w: 0.37, d: 0.37, h: 0.1 }, sources: ['NOTES.md#materials'], budget: { tris: 60000 },
};
// strips where they lie thick: side axis, d0..d1, s0..s1, how many, how steeply they stand
const HEAPS = [['SW', 42.0, 44.4, 6, 35, 900], ['SW', 38.4, 40, 9, 31, 420], ['SW', 42.4, 46, -42, -10, 380], ['SE', 42.4, 45.5, -29, -17, 800], ['SE', 27, 30, -20, 30, 500], ['NW', 42, 45, -42, 42, 900], ['NE', 41, 45, -40, 40, 700], ['NE', 35, 38, -35, 35, 400], ['SW', 20, 30, 5, 30, 220]];
const world = (k, s, d) => (k === 'SW' ? [s, d] : k === 'SE' ? [d, -s] : k === 'NE' ? [-s, -d] : [-d, s]);

export function looseMaterial() {
  const m = new MeshStandardMaterial({ color: 0xffffff, roughness: 1 });
  m.onBeforeCompile = (sh) => { addUniforms(sh); sh.fragmentShader = hazeFrag(sh.fragmentShader.replace('#include <common>', `#include <common>\n${HEAD}`)); };
  return m;
}
export function brickInstances(list, seed = 5) {   // list: [x, y, z, size 0..1, tone 0..1]
  const R = rng(seed), g = new BoxGeometry(0.34, 0.1, 0.2, 2, 1, 1), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const f = (Math.sin(p.getX(i) * 91.7 + p.getY(i) * 37.1 + p.getZ(i) * 53.3) * 43758.5) % 1; p.setXYZ(i, p.getX(i) * (0.92 + 0.12 * f), p.getY(i) * (0.85 + 0.2 * f), p.getZ(i) * (0.9 + 0.14 * f)); } g.computeVertexNormals();
  const im = new InstancedMesh(g, looseMaterial(), list.length), o = new Object3D(), c = new Color();
  list.forEach(([x, y, z, k, t], i) => { o.position.set(x, y, z); o.rotation.set((R() - 0.5) * 1.1, R() * 6.28, (R() - 0.5) * 0.9); const s = 0.35 + 0.85 * k; o.scale.set(s, 0.7 + 0.4 * k, s); o.updateMatrix(); im.setMatrixAt(i, o.matrix); im.setColorAt(i, c.setRGB(0.36 + 0.2 * t, 0.20 + 0.14 * t, 0.12 + 0.1 * t)); });
  im.castShadow = im.receiveShadow = true; im.computeBoundingSphere(); return im;
}
export function bricks() {
  const R = rng(91), L = [];
  for (const [k, d0, d1, s0, s1, n] of HEAPS) for (let i = 0; i < n; i++) { const f = R() * R(), [x, z] = world(k, s0 + (s1 - s0) * R(), d0 + (d1 - d0) * f); L.push([x, height(x, z) + 0.02, z, R(), R()]); }
  const m = brickInstances(L); m.name = 'loose-bricks'; return m;
}
export function build() { return brickInstances(Array.from({ length: 40 }, (_, i) => [Math.sin(i * 2.4) * 0.12 * i ** 0.6, 0.05, Math.cos(i * 2.4) * 0.12 * i ** 0.6, (i * 0.37) % 1, (i * 0.61) % 1])); }
