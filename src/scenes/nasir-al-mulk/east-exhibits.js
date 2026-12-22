// The east prayer hall as it is now, partly an exhibition (Nasir al-Mulk; the photo in p02): along the aisles wooden stands with a
// round-headed lattice top holding framed pictures (made up, about the building: tex/boards.js), low planters with leafy pot plants beside the pillars, pendant
// lamps with three glass globes under the vaults, a short wooden stair with a rail against the outer wall.
import { Group, InstancedMesh, Matrix4, CylinderGeometry, SphereGeometry, TorusGeometry, MeshStandardMaterial, MeshBasicMaterial } from 'three';
import { bayGeo, box, Parts } from './arch.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { glassPatch, lightUniforms } from './light.js';
import * as lattice from './mat/lattice.js';
import * as panel from './panel.js';
import { boardTex } from './tex/boards.js';
import { woodDoorMat } from './door.js';
import { shell, material } from './plants/foliage.js';
import { DEPTH } from './east-recesses.js';
import { SITE } from './layout.js';

export const meta = {
  id: 'nasir-al-mulk/east-exhibits', name: { fa: 'اثاث شبستان شرقی', en: 'East hall furnishings' }, kind: 'prop', place: 'nasir-al-mulk', made: 'code',
  size: { w: 31, d: 7.4, h: 4.6 }, sources: ['SOURCES.md p02', 'NOTES.md#east-wing'], budget: { tris: 14000 },
};
export function build(ctx = {}) {
  const C = SITE.CY, E = SITE.EAST, F = C.y + 0.02, g = new Group(), P = new Parts(), U = ctx.U || lightUniforms(), pw = (C.x1 - C.x0) / 8, v0 = C.z0 - E.back - E.wall, v1 = v0 - E.hallIn, wood = woodDoorMat(), xs = Array.from({ length: 8 }, (_, i) => C.x1 - (i + 0.5) * pw), plants = [], lamps = []; let shown = 0;
  // the stands: a panel 0.95 x 2.2 m on two feet, the picture frame on its face, the lattice in its head
  const stand = (x, z, s) => { P.add(wood, bayGeo(-0.48, 0.48, 0.25, 1.75, 0.05).translate(x, F, z - 0.025), box(0.96, 0.25, 0.4, x, F, z)); const hd = bayGeo(-0.48, 0.48, 1.75, 1.78, 0.05).translate(x, F, z - 0.025); P.add(wood, hd); P.add(lattice.build(), new CylinderGeometry(0.44, 0.44, 0.03, 24, 1, false, Math.PI / 2, Math.PI).rotateX(Math.PI / 2).translate(x, F + 1.78, z)); P.add(wood, new TorusGeometry(0.455, 0.03, 6, 24, Math.PI).translate(x, F + 1.78, z)); const k = shown++ % 3; panel.picture(P, 'board-' + k, () => boardTex(k), box(0.62, 0.88, 0.02, x, F + 0.72, z + s * 0.035), x - 0.31, 0.62, F + 0.72, 0.88, { sky: 0.5 }); P.add(wood, box(0.7, 0.04, 0.035, x, F + 1.6, z + s * 0.035), box(0.7, 0.04, 0.035, x, F + 0.68, z + s * 0.035), ...[-1, 1].map((e) => box(0.04, 0.96, 0.035, x + e * 0.33, F + 0.68, z + s * 0.035))); };
  xs.forEach((x, i) => { if (i % 2 === 0 && i !== 2) stand(x + 0.9, v1 + 0.55, 1); if (i % 2) stand(x - 0.9, (v0 + v1) / 2 + 0.75, 1); for (const z of [v1 + 0.75, (v0 + v1) / 2 - 0.62]) plants.push([x - pw / 2 + (i === 7 ? 0.9 : 0.55), z]); for (const s of [-1, 1]) lamps.push([x, (v0 + v1) / 2 + s * E.hallIn / 4]); });
  for (const [x, z] of plants) P.add(wood, box(0.62, 0.34, 0.34, x, F, z));
  // the wooden stair against the outer wall (in the fourth bay's recess), five steps to a shut hatch-like door
  const wallZ = v1 - DEPTH[3], sx = xs[3] - 1.2, sz = wallZ + 0.62; for (let k = 0; k < 5; k++) P.add(wood, box(0.3, 0.2 * (k + 1), 1.0, sx + k * 0.28, F, sz)); for (const z of [sz + 0.5]) { for (let k = 0; k < 6; k++) P.add(wood, box(0.045, 0.9, 0.045, sx - 0.1 + k * 0.28, F + 0.2 * Math.min(k + 1, 5), z)); P.add(wood, box(1.75, 0.06, 0.07, 0, 0, 0).rotateZ(Math.atan2(0.2, 0.28)).translate(sx + 0.58, F + 1.62, z)); }
  P.add(wood, box(1.0, 1.9, 0.06, sx + 1.25, F + 1.0, wallZ + 0.04)); g.add(P.build('exhibits'));
  const leaf = new InstancedMesh(shell(90, [0.3, 0.26, 0.24], 0.52, 0.2, { seed: 4, lo: -0.4, inner: 0.35, tilt: 0.7, color: (R) => { const b = 0.7 + R() * 0.6; return [0.1 * b, 0.22 * b, 0.07 * b]; } }), material('geranium'), plants.length); plants.forEach(([x, z], i) => leaf.setMatrixAt(i, new Matrix4().makeRotationY(i * 1.7).setPosition(x, F, z))); leaf.name = 'exhibit-plants'; leaf.userData.noCollide = true;
  const metal = glassPatch(new MeshStandardMaterial({ color: 0x6a5434, metalness: 0.6, roughness: 0.4 }), U, { key: 'pendant', out: true, sky: 0.5 }), bulb = new MeshBasicMaterial({ color: 0xffe2b0 }), rod = [new CylinderGeometry(0.008, 0.008, 1.9, 6).translate(0, 0.95, 0), new SphereGeometry(0.05, 10, 8)], gl = [];
  for (let k = 0; k < 3; k++) { const a = k / 3 * Math.PI * 2; rod.push(new CylinderGeometry(0.008, 0.008, 0.3, 5).rotateZ(Math.PI / 2).translate(0.15, 0, 0).rotateY(a)); gl.push(new SphereGeometry(0.075, 14, 10).translate(0.3, -0.05, 0).rotateY(a)); }
  for (const [geo, mat, n] of [[mergeGeometries(rod), metal, 'pendant'], [mergeGeometries(gl), bulb, 'pendant-globes']]) { const im = new InstancedMesh(geo, mat, lamps.length); lamps.forEach(([x, z], i) => im.setMatrixAt(i, new Matrix4().makeTranslation(x, F + 3.35, z))); im.name = n; im.userData.noCollide = true; g.add(im); }
  g.add(leaf); g.userData = { bulb }; g.name = 'east-exhibits'; return g;
}
