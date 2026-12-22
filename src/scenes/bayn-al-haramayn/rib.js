// The tall curved ribs along both sides of the open floor (p02, p24, p45): a slim gold pole, its upper half wound with light strips, bent towards the axis to a gold
// point; on each a short gold cross arm and a long white lamp, all lamps in one line; round white fans on every second stem. The strips glow green on ordinary nights (p39).
import { BoxGeometry, BufferGeometry, CapsuleGeometry, CatmullRomCurve3, ConeGeometry, CylinderGeometry, Float32BufferAttribute, Group, InstancedMesh, Object3D, Points, TubeGeometry, Vector3 } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { materials } from './mats.js';
import { HALLS, ROWS, RY, line, uv } from './plaza-plan.js';

export const meta = {
  id: 'bayn-al-haramayn/rib', name: { fa: 'قوس‌های طلایی', en: 'Curved gold ribs' },
  kind: 'prop', place: 'bayn-al-haramayn', made: 'code', size: { w: 6, d: 0.3, h: 9.4 }, sources: ['plaza-plan.js', 'NOTES.md'], budget: { tris: 50000 },
};

export function build(ctx) {
  const { M } = materials(ctx), g = new Group(), o = new Object3D(); g.name = 'ribs';
  const list = [1, -1].flatMap((s) => line(HALLS[0].u0, HALLS[0].u1, ROWS.ribs).map((u, i) => [uv(u, s * ROWS.rib), RY + (s > 0 ? 0 : Math.PI), i, s]));
  const pts = [[0, 0.5], [-0.1, 2.4], [0, 4.4], [0.7, 6.4], [2.2, 8.1], [4.1, 9.05], [6, 9.45]].map(([z, y]) => new Vector3(0, y, z)), all = new CatmullRomCurve3(pts);
  const part = (a, b) => new CatmullRomCurve3(Array.from({ length: 9 }, (_, i) => all.getPointAt(a + (b - a) * i / 8)));
  const add = (geo, mat, name, shadow, L = list) => { const m = new InstancedMesh(geo, mat, L.length); L.forEach(([[x, z], ry, , s], i) => { o.position.set(x, 0, z); o.rotation.y = ry; o.scale.set(s, 1, 1); o.updateMatrix(); m.setMatrixAt(i, o.matrix); }); m.name = name; m.castShadow = shadow; m.receiveShadow = true; m.userData.noCollide = true; g.add(m); };
  const arm = all.getPointAt(0.47), low = all.getPointAt(0.34), end = all.getPointAt(1), tan = all.getTangentAt(1);
  add(mergeGeometries([new TubeGeometry(part(0, 0.53), 14, 0.075, 8), new CylinderGeometry(0.11, 0.17, 0.55, 12).translate(0, 0.27, 0), new CylinderGeometry(0.1, 0.1, 0.1, 10).translate(0, 1.15, -0.03), new CylinderGeometry(0.085, 0.085, 0.1, 10).translate(0, 2.9, -0.08),
    new CylinderGeometry(0.035, 0.035, 0.9, 6).rotateX(Math.PI / 2).translate(0, low.y, low.z - 0.4), new CylinderGeometry(0.075, 0.075, 0.09, 8).rotateX(Math.PI / 2 - Math.atan2(tan.y, tan.z)).translate(0, end.y, end.z),
    new ConeGeometry(0.06, 0.28, 8).rotateX(Math.PI / 2 - Math.atan2(tan.y, tan.z)).translate(0, end.y + tan.y * 0.17, end.z + tan.z * 0.17)]), M.ribGold, 'ribs-low', true);
  add(new TubeGeometry(part(0.52, 1), 14, 0.062, 7), M.ribWrap, 'ribs-high', true);
  add(new CapsuleGeometry(0.085, 1.0, 3, 8).rotateZ(Math.PI / 2 - 0.12).scale(1, 0.55, 1).translate(0.1, arm.y + 0.12, arm.z + 0.12), M.tube, 'rib-lamps', false);
  const fans = list.filter(([, , i]) => i % 2 === 0), drum = (R, h, z) => new CylinderGeometry(R, R, h, 22).rotateX(Math.PI / 2).translate(0, 0, z);
  const place = (geo) => geo.rotateX(0.28).translate(0, 2.75, 0.36);
  add(place(drum(0.42, 0.3, 0)), M.canopy, 'fans', true, fans);
  add(place(mergeGeometries([drum(0.37, 0.02, 0.15), ...[0, 1, 2, 3].map((k) => new BoxGeometry(0.72, 0.015, 0.02).rotateZ(k * Math.PI / 4).translate(0, 0, 0.17)).map((b) => b)])), M.grille, 'fan-grilles', false, fans);
  // a soft green glow along the strips
  const X = [], v = new Vector3(), UP = new Vector3(0, 1, 0); for (const [[x, z], ry] of list) for (let i = 0; i < 10; i++) { all.getPointAt(0.52 + 0.47 * i / 9, v).applyAxisAngle(UP, ry); X.push(x + v.x, v.y, z + v.z); }
  const dots = new Points(new BufferGeometry().setAttribute('position', new Float32BufferAttribute(X, 3)), M.ledGlow); dots.name = 'rib-glow'; dots.userData.noCollide = true; g.add(dots);
  g.userData.posts = list.map(([[x, z]]) => [x, z, 0.2]); return g;
}
