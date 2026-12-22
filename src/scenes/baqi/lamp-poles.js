// The tall lamp poles outside the north wall, from night-commons-2007: that photo's camera was solved from eight minarets (2.3 px), and the
// five poles seen over the wall set on a line 6 m outside it; tops at about 22 m by the same picture (one reads 17.6, further off). Two
// heads on a cross arm. Poles beyond the picture's edges are not known and not built.
import { CylinderGeometry, BoxGeometry, InstancedMesh, Group, Matrix4, MeshLambertMaterial, MeshStandardMaterial, Points, PointsMaterial, BufferGeometry, Float32BufferAttribute, CanvasTexture, AdditiveBlending } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { POLES } from './plan.js';
export const meta = {
  id: 'baqi/lamp-poles', name: { fa: 'تیرهای بلند چراغ', en: 'The tall lamp poles' }, kind: 'prop', place: 'baqi', made: 'code', size: { w: 230, d: 62, h: 22.6 },
  sources: ['places/baqi/NOTES.md#the-lamp-poles'], budget: { tris: 600 },
};
export function build() {
  const pole = mergeGeometries([new CylinderGeometry(0.13, 0.24, 22.6, 8).translate(0, 10.7, 0), new BoxGeometry(2.6, 0.12, 0.12).translate(0, 21.9, 0), ...[-1.25, 1.25].map((x) => new BoxGeometry(0.75, 0.22, 0.5).translate(x, 21.95, 0.1))]);
  const glass = mergeGeometries([-1.25, 1.25].map((x) => new BoxGeometry(0.62, 0.08, 0.42).translate(x, 21.81, 0.1)));
  const G = new Group(), lit = new MeshStandardMaterial({ color: '#d9dde0', emissive: '#eef4ff', emissiveIntensity: 0 }), m = new Matrix4();
  for (const [g, mat] of [[pole, new MeshLambertMaterial({ color: '#8d9194' })], [glass, lit]]) { const o = new InstancedMesh(g, mat, POLES.length); POLES.forEach(([x, z], i) => o.setMatrixAt(i, m.makeRotationY(-0.2).setPosition(x, 0, z))); o.userData.noCollide = true; G.add(o); }
  // their glare, as the photo shows it from across the ground
  const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), r = x.createRadialGradient(32, 32, 0, 32, 32, 32); for (const [t, a] of [[0, 1], [0.1, 0.8], [0.25, 0.22], [0.55, 0.05], [1, 0]]) r.addColorStop(t, `rgba(236,243,255,${a})`); x.fillStyle = r; x.fillRect(0, 0, 64, 64);
  const pg = new BufferGeometry(); pg.setAttribute('position', new Float32BufferAttribute(POLES.flatMap(([a, b]) => [a, 21.75, b + 0.2]), 3));
  const glare = new Points(pg, new PointsMaterial({ map: new CanvasTexture(c), size: 19, transparent: true, depthWrite: false, blending: AdditiveBlending, fog: false, opacity: 0 })); glare.visible = false; glare.userData.noReflect = true; G.add(glare);
  G.userData.applyColors = (col, night, lamp = night) => { lit.emissiveIntensity = 7 * lamp; glare.material.opacity = lamp; glare.visible = lamp > 0.01; }; return G;
}
