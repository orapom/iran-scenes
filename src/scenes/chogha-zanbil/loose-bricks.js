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
const HEAPS = [['SW', 42.0, 44.4, 6, 35, 900], ['SW', 38.4, 40, 9, 31, 420], ['SW', 42.4, 46, -42, -10, 380], ['SE', 42.4, 45.5, -29, -17, 800], ['SE', 27, 30, -20, 30, 500], ['NW', 42, 45, -42, 42, 900], ['NE', 41, 45, -40, 40, 700], ['NE', 35, 38, -35, 35, 400], ['SW', 20, 30, 5, 30, 90]];
const world = (k, s, d) => (k === 'SW' ? [s, d] : k === 'SE' ? [d, -s] : k === 'NE' ? [-s, -d] : [-d, s]);

export function looseMaterial(lit = 1) {
  const m = new MeshStandardMaterial({ color: 0xffffff, roughness: 1 });
  m.onBeforeCompile = (sh) => { addUniforms(sh); sh.fragmentShader = hazeFrag(sh.fragmentShader.replace('#include <common>', `#include <common>\n${HEAD}`).replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>\n  totalEmissiveRadiance += diffuseColor.rgb * vec3(${(0.40 * lit).toFixed(3)}, ${(0.22 * lit).toFixed(3)}, ${(0.09 * lit).toFixed(3)}) * uNight;`)); };
  m.customProgramCacheKey = () => `cz-loose-${lit}`; return m;   // (`lit`: how much of the lamps' light reaches them at night)
}
export function brickInstances(list, seed = 5, dust = 0, lit = 1) {   // list: [x, y, z, size 0..1, tone 0..1]
  const R = rng(seed), g = new BoxGeometry(0.34, 0.1, 0.2, 2, 1, 1), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const f = (Math.sin(p.getX(i) * 91.7 + p.getY(i) * 37.1 + p.getZ(i) * 53.3) * 43758.5) % 1; p.setXYZ(i, p.getX(i) * (0.92 + 0.12 * f), p.getY(i) * (0.85 + 0.2 * f), p.getZ(i) * (0.9 + 0.14 * f)); } g.computeVertexNormals();
  const im = new InstancedMesh(g, looseMaterial(lit), list.length), o = new Object3D(), c = new Color();
  list.forEach(([x, y, z, k, t], i) => { o.position.set(x, y, z); o.rotation.set((R() - 0.5) * 1.1, R() * 6.28, (R() - 0.5) * 0.9); const s = 0.35 + 0.85 * k; o.scale.set(s, 0.7 + 0.4 * k, s); o.updateMatrix(); im.setMatrixAt(i, o.matrix); im.setColorAt(i, c.setRGB(0.36 + 0.2 * t + 0.09 * dust, 0.20 + 0.14 * t + 0.115 * dust, 0.12 + 0.1 * t + 0.105 * dust)); });
  im.castShadow = im.receiveShadow = true; im.computeBoundingSphere(); return im;
}
export function bricks() {
  const R = rng(91), L = [];
  for (const [k, d0, d1, s0, s1, n] of HEAPS) for (let i = 0; i < n; i++) { const f = R() * R(), [x, z] = world(k, s0 + (s1 - s0) * R(), d0 + (d1 - d0) * f); L.push([x, height(x, z) + 0.02, z, R(), R()]); }
  const m = brickInstances(L); m.name = 'loose-bricks'; return m;
}
// fields of broken brick on the plain, lying close in patches a few metres wide (photo r41, and the foreground of r27); each one's place is inferred
const FIELDS = [[149.5, 148.5, 5.2, 1250], [145, 157, 2.6, 330], [181, 194, 8, 1300], [171, 188, 6, 600], [186, 183, 4, 300]];
export function fields({ L }) {
  const R = rng(733), P = [], F = [...FIELDS]; for (let i = 0; i < 26; i++) { const a = R() * 6.28, d = 112 + R() * 110; F.push([Math.cos(a) * d, Math.sin(a) * d, 2 + R() * 4, 40 + R() * 90]); }
  for (const [x, z, r, n] of F) { const w = R() * 3; for (let i = 0; i < n; i++) { const a = R() * 6.28, q = r * Math.sqrt(R()) * (1 + 0.3 * Math.sin(a * 3 + w) + 0.18 * Math.sin(a * 7 + w * 2)) * (R() < 0.12 ? 1.5 : 1), X = x + Math.cos(a) * q * 1.3, Z = z + Math.sin(a) * q; P.push([X, L.height(X, Z) + 0.012, Z, R() * R() * 0.75 - 0.12, R()]); } }
  const m = brickInstances(P, 12, 0.85, 0); m.name = 'brick-fields'; m.castShadow = false; return m;
}
// slabs and clods of the mud-brick core, broken off and tilted along the edges the rain has cut into the mound (photo w36)
export function slabs() {
  const R = rng(417), g = new BoxGeometry(1, 0.42, 0.95, 3, 2, 2), p = g.attributes.position, L = [];
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), f = Math.sin(x * 9.1 + z * 13.7 + y * 5) * 0.09, e = Math.max(Math.abs(x) * 2, Math.abs(z) / 0.35); p.setXYZ(i, x * (1 + f), y * (1.1 - 0.35 * e) + f * 0.4, z * (1 - f)); } g.computeVertexNormals();
  for (let i = 0; i < 26000 && L.length < 1100; i++) {
    const x = (R() - 0.5) * 52, z = (R() - 0.5) * 52, h = height(x, z), dx = (height(x + 0.5, z) - height(x - 0.5, z)), dz = (height(x, z + 0.5) - height(x, z - 0.5)), s = Math.hypot(dx, dz);
    if (h < 14 || s < 0.45 || s > 2.8 || (x * 0.75 + z * 0.65 > -2 && R() < 0.75)) continue; const n = 3 + Math.floor(R() * 7); for (let k = 0; k < n; k++) { const e = (k - n / 2) * 0.5 + (R() - 0.5) * 0.12, o = (R() - 0.5) * 0.16 + (R() < 0.2 ? R() * 1.2 : 0), u = x - dz / s * e - dx / s * o, w = z + dx / s * e - dz / s * o; L.push([u, Math.round(height(u, w) / 0.4) * 0.4 * 0.5 + height(u, w) * 0.5, w, 0.36 + 0.42 * R() ** 3, Math.atan2(-dz, dx)]); }
  }
  const im = new InstancedMesh(g, looseMaterial(0.3), L.length), o = new Object3D(), c = new Color();
  L.forEach(([x, y, z, k, a], i) => { const lie = R() < 0.92; o.position.set(x, y - (lie ? 0.27 : 0.2) * k, z); o.rotation.set((R() - 0.5) * (lie ? 0.16 : 0.7), a + (R() - 0.5) * (lie ? 0.5 : 1.4), lie ? 0.05 + R() * 0.14 : 0.2 + R() * 0.55, 'YXZ');   // (most still lie in their beds, half sunk: w36)
    o.scale.set(k, k * (0.8 + R() * 0.6), k * (0.8 + R() * 0.5)); o.updateMatrix(); im.setMatrixAt(i, o.matrix); const t = R(); im.setColorAt(i, c.setRGB(0.48 + 0.13 * t, 0.335 + 0.11 * t, 0.215 + 0.085 * t)); });
  im.name = 'mound-slabs'; im.castShadow = im.receiveShadow = true; im.computeBoundingSphere(); return im;
}
export function build() { return brickInstances(Array.from({ length: 40 }, (_, i) => [Math.sin(i * 2.4) * 0.12 * i ** 0.6, 0.05, Math.cos(i * 2.4) * 0.12 * i ** 0.6, (i * 0.37) % 1, (i * 0.61) % 1])); }
