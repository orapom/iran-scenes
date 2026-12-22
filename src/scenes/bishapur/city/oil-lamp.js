// A small clay oil lamp on a wooden bracket: an open bowl with a pinched spout. By the doors of the complete city; its flame and light are
// lamplight.js. That lamps hung there is a supposition. Unit: the bowl 1 across, the wall 1 behind its middle (-z).
import { BufferGeometry, Float32BufferAttribute, InstancedMesh, MeshStandardMaterial, Mesh, Object3D } from 'three';
import { Geo } from './geo.js';
import { shadeHue } from './animal.js';
export const meta = {
  id: 'bishapur/oil-lamp', name: { fa: 'چراغ روغنی سفالی بر تاقچهٔ چوبی', en: 'Clay oil lamp on a bracket' },
  kind: 'prop', place: 'bishapur', made: 'code',
  size: { w: 0.12, d: 0.19, h: 0.07 }, sources: ['places/bishapur/NOTES.md#the-complete-city'], budget: { tris: 70 },
};
const CLAY = [0.5, 0.33, 0.22], WOOD = [0.27, 0.19, 0.12];
function geo() {
  const G = new Geo(); G.lathe(0, 0, 0, [[0.22, -0.28], [0.47, -0.04], [0.5, 0.09]], CLAY, 8); G.lathe(0, 0, 0, [[0.5, 0.09], [0.4, 0.02], [0.001, -0.02]], CLAY.map((v) => v * 0.3), 8);
  G.quad([-0.17, 0.08, 0.42], [0.17, 0.08, 0.42], [0.07, 0.12, 0.78], [-0.07, 0.12, 0.78], [0, 1, 0], CLAY.map((v) => v * 0.6)); G.quad([-0.17, -0.06, 0.42], [0.17, -0.06, 0.42], [0.07, 0.12, 0.78], [-0.07, 0.12, 0.78], [0, -1, 0.5], CLAY);
  G.box(-0.42, -0.42, -1.05, 0.42, -0.28, 0.5, WOOD, 'b'); G.quad([-0.08, -0.42, 0.3], [0.08, -0.42, 0.3], [0.08, -1.25, -0.95], [-0.08, -1.25, -0.95], [0, -1, 1], WOOD);
  const g = new BufferGeometry(); for (const [k, a] of [['position', G.P], ['normal', G.N], ['color', G.C]]) g.setAttribute(k, new Float32BufferAttribute(a, 3)); return g;
}
const mat = () => shadeHue(new MeshStandardMaterial({ vertexColors: true, roughness: 0.9 }));
// at: [x, y, z, radius of the bowl, turn about y] each
export function oilLamps(at) { const m = new InstancedMesh(geo(), mat(), at.length), o = new Object3D(); at.forEach(([x, y, z, k, r], i) => { o.position.set(x, y, z); o.rotation.set(0, r, 0); o.scale.setScalar(k * 2); o.updateMatrix(); m.setMatrixAt(i, o.matrix); }); m.name = 'city-oil-lamps'; m.computeBoundingSphere(); return m; }
export function build() { const m = new Mesh(geo(), mat()); m.scale.setScalar(0.12); return m; }
