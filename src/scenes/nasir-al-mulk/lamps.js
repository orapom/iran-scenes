// The copper lamps of the prayer hall (Nasir al-Mulk; r01, r04, r11): a wide shallow dish, 0.74 m across and only 0.17 m
// deep, a low upright rim pierced and embossed all round, a flat underside with rings of beads and a raised boss, dark
// with age; hung by four thin rods that run up to one point under the vault. One per bay down each side aisle. By night
// six small bulbs stand in the dish, just over its rim: their light goes up onto the vault, and through the piercing in small points (./light.js).
import { Group, Mesh, Vector2, Vector3, LatheGeometry, CylinderGeometry, TorusGeometry, CircleGeometry, SphereGeometry, MeshStandardMaterial, MeshBasicMaterial, InstancedMesh, Matrix4 } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { LAMPS, LAMP_Y } from './light.js';
import { HALL } from './layout.js';

export const meta = {
  id: 'nasir-al-mulk/lamp', name: { fa: 'چراغ مسی', en: 'Copper dish lamp' }, kind: 'prop', place: 'nasir-al-mulk', made: 'code',
  size: { w: 0.78, d: 0.78, h: 2.5 }, sources: ['SOURCES.md r01 r04 r11', 'NOTES.md#lamps'], budget: { tris: 3400 },
};
// the dish (r, y) about its rim's middle: boss, flat underside with two steps, the upright rim, its lip, the inside
const DISH = [[0, -0.115], [0.05, -0.112], [0.085, -0.095], [0.1, -0.082], [0.2, -0.078], [0.21, -0.068], [0.31, -0.06], [0.345, -0.04], [0.36, -0.012], [0.362, 0.045], [0.378, 0.055], [0.386, 0.066], [0.37, 0.07], [0.35, 0.05], [0.33, -0.02], [0, -0.05]];

export function build(ctx = {}, at = LAMPS) {
  const g = new Group(); g.name = 'lamps';
  const copper = new MeshStandardMaterial({ color: 0x8a5232, metalness: 0.62, roughness: 0.46 });
  const glow = new MeshBasicMaterial({ color: 0xffd9a0 });
  const top = HALL.CROWN_S - LAMP_Y - 0.02, parts = [new LatheGeometry(DISH.map(([r, y]) => new Vector2(r, y)), 40)], glass = [];
  for (const y of [-0.006, 0.04]) parts.push(new TorusGeometry(0.364, 0.006, 5, 40).rotateX(Math.PI / 2).translate(0, y, 0));
  for (const [r, n, s] of [[0.155, 18, 0.0085], [0.262, 30, 0.0085]]) for (let k = 0; k < n; k++) { const a = k / n * Math.PI * 2; parts.push(new SphereGeometry(s, 5, 4).translate(Math.cos(a) * r, r < 0.2 ? -0.08 : -0.066, Math.sin(a) * r)); }
  for (let k = 0; k < 4; k++) {
    const a = k / 4 * Math.PI * 2 + 0.4, from = new Vector3(Math.cos(a) * 0.36, 0.06, Math.sin(a) * 0.36), to = new Vector3(Math.cos(a) * 0.02, top, Math.sin(a) * 0.02), L = from.distanceTo(to);
    const m = new Matrix4().lookAt(to, from, new Vector3(1, 0, 0)); parts.push(new CylinderGeometry(0.0042, 0.0042, L, 5).rotateX(Math.PI / 2).applyMatrix4(m).translate((from.x + to.x) / 2, (from.y + to.y) / 2, (from.z + to.z) / 2));
  }
  parts.push(new CylinderGeometry(0.03, 0.045, 0.05, 10).translate(0, top, 0));
  // light: the bulbs' diffuser in the dish (seen only from above), the piercing in the rim as small points
  glass.push(new CircleGeometry(0.32, 24).rotateX(-Math.PI / 2).translate(0, -0.015, 0));
  for (let k = 0; k < 6; k++) { const a = (k + 0.5) / 6 * Math.PI * 2, x = Math.cos(a) * 0.29, z = Math.sin(a) * 0.29; glass.push(new SphereGeometry(0.03, 10, 8).scale(1, 1.25, 1).translate(x, 0.105, z)); parts.push(new CylinderGeometry(0.013, 0.016, 0.1, 6).translate(x, 0.03, z)); }   // six small bulbs just over the rim (est.: the dishes in the photos are unlit)
  for (let k = 0; k < 36; k++) { const a = k / 36 * Math.PI * 2; glass.push(new CircleGeometry(k % 3 ? 0.0055 : 0.011, 6).rotateY(Math.PI / 2 - a).translate(Math.cos(a) * 0.3645, 0.017, Math.sin(a) * 0.3645)); }
  const one = (list) => mergeGeometries(list.map((x) => { const y = x.index ? x.toNonIndexed() : x; y.deleteAttribute('uv'); return y; }));
  for (const [geo, mat, name] of [[one(parts), copper, 'lamp-copper'], [one(glass), glow, 'lamp-glass']]) {
    const im = new InstancedMesh(geo, mat, at.length); at.forEach((p, i) => im.setMatrixAt(i, new Matrix4().makeTranslation(p.x, p.y, p.z)));
    im.name = name; im.castShadow = mat === copper; im.userData.noCollide = true; g.add(im);
  }
  g.userData = { brass: copper, glow };
  return g;
}
