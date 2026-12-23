// A mastiff sitting on a low block, one of two alike that lay stored in the vestibule of the Apadana's south-eastern tower and may once have flanked its door (the 1953 report, p. 73, fig. 46). Its bulk, collar, folded ears and
// paws are modelled here from what a sitting mastiff is; the find's own outline is not copied. The size (1.05 m with the block) is a judgement (A).
import { BoxGeometry, CylinderGeometry, SphereGeometry, TorusGeometry } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { dye } from './harem-furniture.js';

const STONE = 0xa19d93;
export function mastiff() {
  const L = [], add = (g, k = 1) => L.push(dye(g, STONE, (x, y, z, ny) => k * (0.86 + 0.14 * ny + 0.04 * Math.sin(x * 41 + z * 37) * Math.sin(y * 43)))), ell = (p, s, r = [0, 0, 0], k = 1) => add(new SphereGeometry(1, 18, 12).scale(...s).rotateX(r[0]).rotateY(r[1]).rotateZ(r[2]).translate(...p), k);
  // a limb from a to b, a tapering round between two balls
  const limb = (a, b, r0, r1) => { const d = [0, 1, 2].map((i) => b[i] - a[i]), l = Math.hypot(...d); add(new CylinderGeometry(r1, r0, l, 18, 4, true).rotateX(Math.acos(d[1] / l)).rotateY(Math.atan2(d[0], d[2])).translate(...a.map((v, i) => v + d[i] / 2))); for (const [p, r] of [[a, r0], [b, r1]]) add(new SphereGeometry(r, 18, 12).translate(...p)); };
  add(new BoxGeometry(0.44, 0.14, 0.74).translate(0, 0.07, 0.02), 0.95);
  ell([0, 0.4, -0.1], [0.165, 0.3, 0.19], [0.5, 0, 0]); ell([0, 0.56, 0.08], [0.16, 0.2, 0.15], [0.2, 0, 0]); ell([0, 0.27, -0.18], [0.18, 0.15, 0.17]);   // back, chest, rump
  for (const s of [-1, 1]) { ell([s * 0.13, 0.27, -0.12], [0.075, 0.135, 0.17], [-0.3, 0, 0]); ell([s * 0.145, 0.175, 0.04], [0.045, 0.04, 0.14]); limb([s * 0.095, 0.5, 0.13], [s * 0.095, 0.2, 0.2], 0.062, 0.043); ell([s * 0.095, 0.172, 0.24], [0.05, 0.036, 0.075]); for (const q of [-1, 0, 1]) ell([s * 0.095 + q * 0.027, 0.165, 0.3], [0.016, 0.025, 0.025]); }
  limb([0, 0.64, 0.05], [0, 0.8, 0.12], 0.115, 0.1); add(new TorusGeometry(0.112, 0.017, 8, 26).rotateX(Math.PI / 2 + 0.35).translate(0, 0.735, 0.09), 1.12);   // neck, collar
  ell([0, 0.89, 0.13], [0.105, 0.1, 0.12]); ell([0, 0.86, 0.25], [0.066, 0.06, 0.09]); ell([0, 0.822, 0.25], [0.058, 0.034, 0.075]); ell([0, 0.885, 0.335], [0.025, 0.02, 0.018], [0, 0, 0], 0.8);   // skull, muzzle, jaw, nose
  for (const s of [-1, 1]) { ell([s * 0.1, 0.9, 0.09], [0.024, 0.07, 0.045], [0.15, 0, s * 0.35]); ell([s * 0.046, 0.915, 0.226], [0.016, 0.013, 0.012], [0, 0, 0], 0.7); ell([s * 0.045, 0.935, 0.216], [0.03, 0.012, 0.02]); ell([s * 0.045, 0.84, 0.27], [0.028, 0.042, 0.05]); }
  limb([0, 0.19, -0.3], [0.16, 0.17, -0.2], 0.03, 0.022); return mergeGeometries(L);
}
export const meta = {
  id: 'persepolis-site/tower-mastiff', name: { fa: 'تندیس سگ نگهبان برج', en: 'The tower\'s mastiff' }, kind: 'statue', place: 'persepolis-site', made: 'code',
  size: { w: 0.44, d: 0.74, h: 1.0 }, sources: ['places/persepolis-site/NOTES.md#the-soldiers-quarters-the-towers-and-the-stores'], budget: { tris: 60000 },
};
export async function build() { const { Mesh, MeshStandardMaterial } = await import('three'); return new Mesh(mastiff(), new MeshStandardMaterial({ vertexColors: true, roughness: 0.8 })); }
