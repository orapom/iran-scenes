// The twenty tall lamp masts of the white western court (satellite picture of 26 Sept 2025: feet to about 2 m; their heads stand 15 m east of
// their feet there, so about 31 m high at its lean): a pole and a ring of floodlights. No photo of one was found: the head is a guess.
import { CylinderGeometry, TorusGeometry, BoxGeometry, InstancedMesh, Group, Matrix4, MeshLambertMaterial, MeshStandardMaterial } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
export const meta = {
  id: 'medina/west-masts', name: { fa: 'تیرهای بلند چراغ صحن باختری', en: 'The tall lamp masts of the western court' }, kind: 'prop', place: 'prophets-mosque', made: 'code', size: { w: 158, d: 262, h: 31.6 },
  sources: ['places/prophets-mosque/NOTES.md#open-land'], budget: { tris: 8000 },
};
const AT = [[70, 243], [98, 336], [285, 239], [378, 283], [503, 247], [502, 377], [482, 441], [502, 508], [70, 508], [97, 653], [302, 647], [503, 652], [365, 756], [501, 794], [97, 785], [193, 801], [62, 934], [222, 941], [363, 936], [502, 935]].map(([a, b]) => [-500 + (a - 112) / 2.8, -400 + (b - 197) / 2.82]);
export function westMasts() {
  const G = new Group(), m = new Matrix4(), ring = Array.from({ length: 10 }, (_, i) => i / 10 * Math.PI * 2), H = 31;
  const pole = mergeGeometries([new CylinderGeometry(0.16, 0.42, H, 8).translate(0, H / 2, 0), new CylinderGeometry(0.9, 0.9, 1, 8).translate(0, 0.5, 0), new TorusGeometry(1.9, 0.09, 5, 20).rotateX(Math.PI / 2).translate(0, H, 0), new BoxGeometry(3.8, 0.12, 0.12).translate(0, H, 0), new BoxGeometry(0.12, 0.12, 3.8).translate(0, H, 0), ...ring.map((a) => new BoxGeometry(0.6, 0.45, 0.3).translate(0, H, 2.05).rotateY(a))]);
  const glass = mergeGeometries(ring.map((a) => new BoxGeometry(0.5, 0.34, 0.06).rotateX(0.7).translate(0, H - 0.12, 2.24).rotateY(a))), lit = new MeshStandardMaterial({ color: '#dfe3e6', emissive: '#f2f6ff', emissiveIntensity: 0 });
  for (const [g, mat] of [[pole, new MeshLambertMaterial({ color: '#8d9194' })], [glass, lit]]) { const o = new InstancedMesh(g, mat, AT.length); AT.forEach(([x, z], i) => o.setMatrixAt(i, m.makeTranslation(x, 0, z))); o.userData.noCollide = o.userData.noReflect = true; G.add(o); }
  return { group: G, lit: (v) => { lit.emissiveIntensity = 7 * v; } };
}
export function build() { return westMasts().group; }
