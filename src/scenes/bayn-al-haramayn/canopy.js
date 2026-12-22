// The covers of the plaza's sides: two long low halls between the palm rows, with vaulted roofs of white ribbed metal on teal beams
// and posts with stone bases (p24, p10). The stalls in front of them are in stalls.js.
import { BoxGeometry, BufferGeometry, CylinderGeometry, Float32BufferAttribute, Group, InstancedMesh, Object3D } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { materials } from './mats.js';
import { HALLS, RY, uv } from './plaza-plan.js';

export const meta = {
  id: 'bayn-al-haramayn/canopy', name: { fa: 'سایه‌بان‌های بلند', en: 'The two long canopies' },
  kind: 'building-part', place: 'bayn-al-haramayn', made: 'code', size: { w: 152, d: 8.6, h: 5.6 }, sources: ['plaza-plan.js', 'NOTES.md'], budget: { tris: 60000 },
};

// one roof bay, 1 module long: an arched sheet with rounded ribs running over it
function vault(L, w, eave, top, ribs = 12, seg = 12) {
  const P = [], I = [], cols = ribs * 3, R = (w * w / 4 + (top - eave) ** 2) / (2 * (top - eave)), a = Math.asin(w / 2 / R);
  for (let i = 0; i <= cols; i++) for (let j = 0; j <= seg; j++) {
    const t = -a + 2 * a * j / seg, r = R + (i % 3 ? 0.07 : 0); P.push(-L / 2 + L * i / cols, top - R + r * Math.cos(t), r * Math.sin(t));
    if (i && j) { const q = i * (seg + 1) + j; I.push(q - seg - 2, q - seg - 1, q - 1, q - 1, q - seg - 1, q); }
  }
  const g = new BufferGeometry().setAttribute('position', new Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); return g;
}
const box = (w, h, d, x, y, z) => new BoxGeometry(w, h, d).translate(x, y, z);

export function build(ctx) {
  const { M } = materials(ctx), g = new Group(), o = new Object3D(), posts = []; g.name = 'canopies';
  const inst = (geo, mat, list, name, shadow = true) => {
    const m = new InstancedMesh(geo, mat, list.length); list.forEach(([u, d, turn = 0], i) => { const [x, z] = uv(u, d); o.position.set(x, 0, z); o.rotation.y = RY + turn; o.updateMatrix(); m.setMatrixAt(i, o.matrix); });
    m.name = name; m.castShadow = shadow; m.receiveShadow = true; m.userData.noCollide = true; g.add(m);
  };
  for (const [k, H] of HALLS.entries()) {
    const n = 24, L = (H.u1 - H.u0) / n, list = Array.from({ length: n }, (_, i) => [H.u0 + (i + 0.5) * L, H.d]), e = H.eave, w = H.w;
    inst(vault(L, w, e, H.top), M.metal, list, 'hall-roof-' + k);
    const steel = [], stone = [];
    for (const s of [-1, 1]) {
      steel.push(box(L, 0.34, 0.16, 0, e - 0.2, s * (w / 2 - 0.05)), box(0.3, e - 1, 0.3, -L / 2, (e - 1) / 2 + 0.9, s * (w / 2 - 0.35)));
      stone.push(box(0.56, 0.8, 0.56, -L / 2, 0.4, s * (w / 2 - 0.35)), box(0.66, 0.1, 0.66, -L / 2, 0.85, s * (w / 2 - 0.35)));
    }
    for (const y of [e - 0.2, e + 0.55]) steel.push(box(0.12, 0.14, y > e ? w * 0.7 : w, -L / 2, y, 0));      // the truss: tie, collar, struts
    for (const z of [-0.28, 0, 0.28]) steel.push(box(0.09, z ? 0.75 : 1.4, 0.09, -L / 2, e + (z ? 0.15 : 0.5), z * w));
    inst(mergeGeometries(steel), M.teal, list, 'hall-steel-' + k); inst(mergeGeometries(stone), M.stone, list, 'hall-stone-' + k);
    const blades = [0, 1, 2].map((i) => box(1.3, 0.02, 0.16, 0.65, 0, 0).rotateY(i * 2.094)); 
    inst(mergeGeometries([...blades, new CylinderGeometry(0.12, 0.12, 0.16, 8), box(0.03, 0.9, 0.03, 0, 0.45, 0)]).translate(0, e - 0.75, 0), M.canopy, list, 'hall-fans', false);
    inst(mergeGeometries([-1, 1].map((s) => box(1.25, 0.06, 0.16, 0, e - 0.32, s * w * 0.25))), M.tube, list, 'hall-lamps', false);
    for (const [u, d] of list) for (const s of [-1, 1]) posts.push([...uv(u - L / 2, d + s * (w / 2 - 0.35)), 0.3]);
  }
  g.userData.posts = posts; return g;
}
