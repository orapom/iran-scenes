// The plazas west, north and east of the mosque: white marble paving to the surveyed outline, and the fields of prayer carpets laid
// in rows round the Kaaba, as the photos show them between prayers (gates-07, 14, 31).
import { Group, Mesh, Shape, ShapeGeometry, Float32BufferAttribute, Matrix4 } from 'three';
import { Kit, onWall } from './kit.js';
import { PLAZA_WEST, PLAZA_NORTH, PLAZA_EAST, MASTS } from './survey.js';
import { free } from './bounds.js';
import { gateMaterials, hookNight } from './materials.js';

export const meta = {
  id: 'masjid-al-haram/plaza', name: { fa: 'میدان‌های پیرامون مسجد', en: 'The plazas' }, kind: 'terrain', place: 'masjid-al-haram', made: 'code',
  size: { w: 801, d: 810, h: 0.1 }, sources: ['places/masjid-al-haram/notes/gates.md#plazas'], budget: { tris: 12000 },
};
// carpet fields: [radius from, to, bearing in the local frame from, to (degrees, 180 = -x, 270 = -z)]
export const FIELDS = [[287, 322, 171, 178], [286, 330, 186, 196], [286, 318, 200, 210], [398, 438, 262, 269], [398, 438, 272, 279], [400, 436, 246, 253], [400, 436, 288, 295], [222, 262, -13, 3], [262, 292, -20, -13], [236, 262, 6, 14]];
const NEAR = (x, z) => MASTS.some(([a, b]) => Math.hypot(a - x, b - z) < 2.5);

export function build(ctx) {
  const mats = gateMaterials(ctx), G = new Group(); G.name = 'plaza'; G.userData.ground = [];
  // the squares, and the floor of the King Abdullah gate's porch, which lies past the mataf floor's own reach
  for (const P of [PLAZA_WEST, PLAZA_EAST, ...PLAZA_NORTH, [[-14, -384.5], [18, -384.5], [18, -364], [-14, -364]]]) {
    const s = new Shape(); P.forEach(([x, z], i) => (i ? s.lineTo(x, -z) : s.moveTo(x, -z)));
    const g = new ShapeGeometry(s); g.setAttribute('color', new Float32BufferAttribute(new Float32Array(g.attributes.position.count * 3).fill(1), 3)); g.rotateX(-Math.PI / 2);
    const m = new Mesh(g, mats.paving); m.position.y = P.length === 4 ? 0.012 : 0.02; m.receiveShadow = true; m.name = 'paving'; G.add(m); G.userData.ground.push(m);
  }
  const list = [], rows = [], up = new Matrix4();
  for (const [r0, r1, a0, a1] of FIELDS) for (let r = r0; r <= r1; r += 2.35) {
    const n = Math.floor((a1 - a0) * Math.PI / 180 * r / 1.22);
    for (let i = 0; i < n; i++) { const a = a0 * Math.PI / 180 + (i + 0.5) * 1.22 / r, x = r * Math.cos(a), z = r * Math.sin(a); if (!free(x, z, 1.4) || NEAR(x, z)) continue; list.push(up.copy(onWall(x, z, -Math.cos(a), -Math.sin(a))).clone()); rows.push([x, z, a]); }
  }
  const k = new Kit(); k.quad('carpet', [-0.605, 0.035, 0.6], [0.605, 0.035, 0.6], [0.605, 0.035, -0.6], [-0.605, 0.035, -0.6], '#fff', [[0, 1], [1, 1], [1, 0], [0, 0]]);
  k.into(G, mats, { list, name: 'carpets', shadow: false }); G.userData.rows = rows; return hookNight(G, ctx);
}
