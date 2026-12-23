// Lamps on poles along the village lanes, by night: a sodium-warm and a few white ones, each with its pool of light on the ground. No photo of the villages by night was
// found; poles about 45 m apart are assumed. Today only.
import { BufferAttribute, CircleGeometry, Color, CylinderGeometry, Group, InstancedMesh, MeshBasicMaterial, MeshLambertMaterial, Object3D, SphereGeometry } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { STREETS, h2 } from './plan.js';
export const meta = {
  id: 'bishapur/village-lamp', name: { fa: 'چراغ کوچه‌های روستا', en: 'Village lane lamp' }, kind: 'prop', place: 'bishapur', made: 'code', size: { w: 1.4, d: 0.2, h: 6.2 }, sources: ['places/bishapur/NOTES.md#the-valley-floor'], budget: { tris: 6000 },
};
export const places = () => { const L = []; for (const P of STREETS) { let run = 20; for (let i = 1; i < P.length; i++) { const [a, b] = P[i - 1], [u, v] = P[i], l = Math.hypot(u - a, v - b); while (run < l) { const t = run / l, s = 3.4; L.push([a + (u - a) * t - (v - b) / l * s, b + (v - b) * t + (u - a) / l * s, Math.atan2((v - b), -(u - a)) + Math.PI / 2]); run += 45; } run -= l; } } return L; };
export function make(list, land) {
  const G = new Group(), o = new Object3D(), c = new Color(), n = list.length, pole = new CylinderGeometry(0.045, 0.075, 6, 7), arm = new CylinderGeometry(0.03, 0.03, 1.2, 5); pole.translate(0, 3, 0); arm.rotateZ(Math.PI / 2); arm.translate(0.6, 5.95, 0); G.name = 'village-lamps';
  const glow = new MeshBasicMaterial({ color: 0x8c8a80 }), pool = new CircleGeometry(1, 28), A = new Float32Array(pool.attributes.position.count * 3); pool.rotateX(-Math.PI / 2); for (let i = 0; i < A.length / 3; i++) A.fill(i ? 0 : 1, i * 3, i * 3 + 3); pool.setAttribute('color', new BufferAttribute(A, 3));
  const light = new MeshBasicMaterial({ vertexColors: true, transparent: true, blending: 2, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -8, opacity: 0 }), P = new InstancedMesh(mergeGeometries([pole, arm]), new MeshLambertMaterial({ color: 0x6b6a66 }), n), H = new InstancedMesh(new SphereGeometry(0.13, 8, 6), glow, n), Q = new InstancedMesh(pool, light, n);
  list.forEach(([x, z, a], i) => { const y = land(x, z), C = Math.cos(a), S = Math.sin(a), lx = x + C * 1.2, lz = z - S * 1.2; o.scale.setScalar(1); o.rotation.set(0, a, 0); o.position.set(x, y - 0.1, z); o.updateMatrix(); P.setMatrixAt(i, o.matrix); o.position.set(lx, y + 5.8, lz); o.updateMatrix(); H.setMatrixAt(i, o.matrix); const e = 4, nx = (land(lx - e, lz) - land(lx + e, lz)) / (2 * e), nz = (land(lx, lz - e) - land(lx, lz + e)) / (2 * e); o.rotation.set(-nz, 0, nx * -1); o.rotation.set(nz, 0, -nx); o.position.set(lx, land(lx, lz) + 0.4, lz); o.scale.setScalar(13); o.updateMatrix(); Q.setMatrixAt(i, o.matrix); const w = h2(i, 5) < 0.65; Q.setColorAt(i, c.setRGB(w ? 0.7 : 0.55, w ? 0.5 : 0.56, w ? 0.28 : 0.54)); H.setColorAt(i, c.setRGB(1, w ? 0.72 : 0.95, w ? 0.4 : 0.9)); });
  for (const m of [P, H, Q]) { m.userData.noCollide = true; m.frustumCulled = false; G.add(m); } Q.visible = false; Q.renderOrder = 3;
  G.userData.applyColors = (night) => { const on = Math.max(0, Math.min(1, (night - 0.3) / 0.5)); Q.visible = on > 0.02; light.opacity = on; glow.color.setRGB(0.3 + 2.4 * on, 0.3 + 2.4 * on, 0.28 + 2.4 * on); }; return G;
}
export function build() { const g = make([[0, 0, 0]], () => 0); g.userData.applyColors(1); return g; }
