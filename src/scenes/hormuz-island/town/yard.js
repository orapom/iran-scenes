// The red yard over the beach and its life (n07, d01-d05, the photos of the stalls): a long open shelter of poles roofed with
// palm matting, souvenir tables under shade cloth, and the island's red, blue and green cargo three-wheelers with a canopy.
import { BoxGeometry, CylinderGeometry, InstancedMesh, Mesh, MeshStandardMaterial, Object3D, Color, Group, Float32BufferAttribute, DoubleSide } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const meta = {
  id: 'hormuz-island/three-wheeler', name: { fa: 'سه‌چرخهٔ مسافربر', en: 'Passenger three-wheeler' }, kind: 'prop', place: 'hormuz-island', made: 'code',
  size: { w: 3.5, d: 1.3, h: 2.1 }, sources: ['places/hormuz-island/NOTES.md#town'], budget: { tris: 900 },
};
const tint = (g, c) => { const f = g.index ? g.toNonIndexed() : g; f.deleteAttribute('uv'); const n = f.attributes.position.count, a = new Float32Array(n * 3), k = new Color(c); for (let i = 0; i < n; i++) k.toArray(a, i * 3); f.setAttribute('color', new Float32BufferAttribute(a, 3)); return f; };
const box = (w, h, d, x, y, z, c = '#ffffff') => tint(new BoxGeometry(w, h, d).translate(x, y, z), c);
export function trike() {   // front +x; white takes the paint
  const G = [box(1.95, 0.42, 1.2, -0.55, 0.78, 0), box(1.85, 0.1, 1.1, -0.55, 0.6, 0, '#30302f'), box(1.75, 0.12, 0.32, -0.55, 1.02, 0.42, '#7a2a28'), box(1.75, 0.12, 0.32, -0.55, 1.02, -0.42, '#7a2a28'), box(2.0, 0.05, 1.3, -0.55, 2.05, 0), box(2.0, 0.14, 0.03, -0.55, 1.97, 0.65), box(2.0, 0.14, 0.03, -0.55, 1.97, -0.65),
    box(0.9, 0.2, 0.3, 0.85, 0.85, 0), box(0.7, 0.12, 0.34, 0.65, 1.0, 0, '#1f1f20'), box(0.25, 0.34, 0.26, 1.32, 1.0, 0), box(0.06, 0.05, 0.75, 1.2, 1.22, 0, '#2a2a2c'), box(0.5, 0.35, 0.3, 0.8, 0.5, 0, '#4a4a4c')];
  for (const x of [-1.45, 0.35]) for (const z of [-0.6, 0.6]) G.push(tint(new CylinderGeometry(0.02, 0.02, 1.15, 6).translate(x, 1.5, z), '#b8b8b8'));
  G.push(tint(new CylinderGeometry(0.03, 0.03, 0.85, 6).rotateZ(0.42).translate(1.42, 0.75, 0), '#a8a8aa'), tint(new CylinderGeometry(0.1, 0.1, 0.08, 12).rotateZ(Math.PI / 2).translate(1.47, 1.02, 0), '#f4f0e0'));
  for (const [x, z, r] of [[1.62, 0, 0.29], [-1.0, 0.58, 0.29], [-1.0, -0.58, 0.29]]) G.push(tint(new CylinderGeometry(r, r, 0.11, 18).rotateX(Math.PI / 2).translate(x, r, z), '#1d1c1c'), tint(new CylinderGeometry(0.14, 0.14, 0.12, 10).rotateX(Math.PI / 2).translate(x, r, z), '#9a9a9a'));
  return mergeGeometries(G);
}
export function yard(K) {
  const g = new Group(), o = new Object3D(), c = new Color(), mat = new MeshStandardMaterial({ vertexColors: true, roughness: 0.7 }), y = (e, n) => K.land(-n, -e);
  const T = [[38, 22, 0.3], [43, 24, 0.35], [48, 25.5, 0.2], [64, 28, 0.1], [70, 27, 0.25], [90, 23, 0.6], [20, 16, 1.4], [-4, 40, 1.9], [-3, 45, 1.8], [-1400, 6480, 0.6], [-1212, 6530, 1.7], [-1190, 7205, 0.4], [-1040, 7250, 1.0]];
  const m = new InstancedMesh(trike(), mat, T.length); T.forEach(([e, n, a], i) => { o.position.set(-n, y(e, n), -e); o.rotation.set(0, a, 0); o.updateMatrix(); m.setMatrixAt(i, o.matrix); m.setColorAt(i, c.set(['#b3282a', '#b3282a', '#2a4f8c', '#b3282a', '#2f6e4c'][i % 5])); }); m.castShadow = true; m.frustumCulled = false; g.add(m);
  // the shelter: two rows of poles, beams, a roof of mats; tables along the yard's sea side
  const G = [], at = (e, n, f) => { const h = y(e, n), q = f(); for (const b of Array.isArray(q) ? q : [q]) G.push(b.rotateY(0.18).translate(-n, h, -e)); };
  at(22, 4, () => { const L = []; for (let i = 0; i < 6; i++) for (const x of [-2, 2]) L.push(tint(new CylinderGeometry(0.06, 0.07, 2.7, 7).translate(x, 1.3, -6 + i * 2.4), '#6e4c3a')); L.push(box(4.8, 0.09, 13, 0, 2.68, 0, '#a8906a'), box(0.1, 0.12, 13, -2, 2.6, 0, '#5a3f30'), box(0.1, 0.12, 13, 2, 2.6, 0, '#5a3f30'), box(0.08, 1.6, 12, -2.05, 0.9, 0, '#7c4a3c')); return L; });
  const goods = ['#e8e2d4', '#c94f3f', '#3f7f9a', '#d8b24a', '#7a4a7a', '#efe9dc', '#4f8a5a'];
  for (let i = 0; i < 9; i++) at(36 + i * 6.2, -2 + 1.5 * Math.sin(i * 0.9) + i * 0.7, () => { const L = [box(0.95, 0.06, 2.2, 0, 0.78, 0, '#8a6a50')]; for (const x of [-0.4, 0.4]) for (const z of [-1, 1]) L.push(box(0.06, 0.78, 0.06, x, 0.39, z, '#6a4c38')); for (let k = 0; k < 26; k++) { const h = 0.08 + 0.2 * ((k * 37 + i * 13) % 10) / 10; L.push(box(0.07, h, 0.07, -0.36 + ((k * 7) % 9) * 0.09, 0.81 + h / 2, -0.95 + (k % 13) * 0.158, goods[(k * 5 + i) % 7])); } if (i % 2 === 0) { for (const z of [-1.25, 1.25]) L.push(box(0.05, 2.3, 0.05, -0.8, 1.15, z, '#6a4c38'), box(0.05, 2.1, 0.05, 0.9, 1.05, z, '#6a4c38')); L.push(box(1.9, 0.03, 2.7, 0.05, 2.22, 0, ['#5f7f86', '#c8bca4', '#8a4a40'][i % 3])); } return L; });
  const s = new Mesh(mergeGeometries(G), new MeshStandardMaterial({ vertexColors: true, roughness: 0.95, side: DoubleSide })); s.castShadow = s.receiveShadow = true; g.add(s); return g;
}
export function build() { const m = new Mesh(trike(), new MeshStandardMaterial({ vertexColors: true, roughness: 0.7, color: '#b3282a' })); m.castShadow = true; return m; }
