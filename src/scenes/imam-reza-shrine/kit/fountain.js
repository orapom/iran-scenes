// The great fountain basin of the Jomhouri courtyard: a grey granite pool with round bays on its four sides, a mound of
// flowers in the middle and jets of water (photo jom0).
import { BufferGeometry, CanvasTexture, Color, ExtrudeGeometry, Float32BufferAttribute, Group, InstancedMesh, Matrix4, Mesh, MeshStandardMaterial, Points, PointsMaterial, Shape, ShapeGeometry, SphereGeometry } from 'three';
import { rng } from '../../../tex.js';
import { mats } from './mats.js';
export const meta = {
  id: 'imam-reza-shrine/fountain', name: { fa: 'حوض و فوارهٔ صحن جمهوری', en: 'Fountain basin of the Jomhouri courtyard' }, kind: 'prop', place: 'imam-reza-shrine', made: 'code',
  size: { w: 18, d: 11, h: 6 }, sources: ['src/scenes/imam-reza-shrine/PLAN.md#courtyards'], budget: { tris: 9000 },
};
function outline(w, d, r, s = 0) { // a rectangle with a half round standing out of the middle of each side
  const S = new Shape(), X = w / 2 - s, Z = d / 2 - s, R = r - s; S.moveTo(-X, -Z); S.lineTo(-R, -Z); S.absarc(0, -Z, R, Math.PI, 0, false); S.lineTo(X, -Z); S.lineTo(X, -R * 0.8); S.absarc(X, 0, R * 0.8, -Math.PI / 2, Math.PI / 2, false); S.lineTo(X, Z); S.lineTo(R, Z); S.absarc(0, Z, R, 0, Math.PI, false); S.lineTo(-X, Z); S.lineTo(-X, R * 0.8); S.absarc(-X, 0, R * 0.8, Math.PI / 2, -Math.PI / 2, false); S.closePath(); return S;
}
let JET = null; const BY_DAY = new Color('#e4eef2'), LIT = new Color('#a45cff'); export const setNight = (n) => { if (JET) JET.color.copy(BY_DAY).lerp(LIT, n * 0.85).multiplyScalar(1 + 0.6 * n); };   // violet lamps under the jets by night (jom7)
export function fountain(K, { w, d }) {
  const G = new Group(), r = d * 0.28, S = outline(w, d, r), up = (g, y) => g.rotateX(-Math.PI / 2).translate(0, y, 0), kerb = outline(w, d, r); kerb.holes.push(outline(w, d, r, 0.5)); void S;
  const add = (g, m) => { const q = new Mesh(g, m); q.castShadow = q.receiveShadow = true; G.add(q); };
  add(up(new ExtrudeGeometry(kerb, { depth: 0.85, bevelEnabled: true, bevelSize: 0.08, bevelThickness: 0.08, bevelSegments: 2, curveSegments: 20 }), 0), K.granite); add(up(new ShapeGeometry(outline(w, d, r, 0.45), 20), 0.62), K.water);
  // the mound: a low cone of flower pots, red, white and yellow over green (jom0)
  add(new SphereGeometry(1.5, 20, 8, 0, 7, 0, Math.PI / 2).scale(1.2, 0.5, 1).translate(0, 0.6, 0), K.leaf);
  { const n = 260, fl = new InstancedMesh(new SphereGeometry(0.075, 6, 5), new MeshStandardMaterial({ roughness: 0.8, emissive: '#2a221a', emissiveIntensity: 0.6 }), n), M = new Matrix4(), c = new Color(), R = rng(61); for (let i = 0; i < n; i++) { const a = R() * 6.283, e = R() ** 0.6, k = Math.sqrt(1 - e * e * 0.96); fl.setMatrixAt(i, M.makeTranslation(Math.cos(a) * 1.8 * e, 0.62 + 0.76 * k, Math.sin(a) * 1.5 * e)); fl.setColorAt(i, c.set(['#c8392f', '#e9e2d2', '#e0a52e', '#d86f8c'][Math.floor(R() * 4)])); } fl.userData.noCollide = true; G.add(fl); }
  // the water: drops thrown up and falling back (a tall jet in the middle, fans of thin arcs round about), drawn as soft
  // points along the arcs: still, as in a photograph
  const P = [], R = rng(7), arc = (x, z, h, sp, n, dots) => { for (let i = 0; i < n; i++) { const a = R() * 6.283, s = sp * (0.55 + 0.6 * R()), H = h * (0.72 + 0.33 * R()); for (let q = 0; q < dots; q++) { const t = (q + R()) / dots, u = t * 2 - 1; P.push(x + Math.cos(a) * s * t + (R() - 0.5) * 0.05, 0.62 + H * (1 - u * u), z + Math.sin(a) * s * t + (R() - 0.5) * 0.05); } } };
  arc(0, 0, 5.4, 0.8, 190, 40); arc(0, 0, 3.4, 0.5, 90, 28);
  // bell jets over the four round bays: a thin sheet of water opening from a nozzle; wicker baskets of flowers at the corners
  for (const [x, z] of [[-w / 2, 0], [w / 2, 0], [0, -d / 2], [0, d / 2]]) { for (let i = 0; i < 1500; i++) { const a = R() * 6.283, t = Math.sqrt(R()), q = 0.95 * t; P.push(x + Math.cos(a) * q, 1.45 + 0.32 * Math.sin(t * 2.2) - 0.95 * t ** 4, z + Math.sin(a) * q); } add(new SphereGeometry(0.06, 8, 6).scale(1, 7, 1).translate(x, 1.0, z), K.dark || K.granite); }
  { const wick = new MeshStandardMaterial({ color: '#b08a55', roughness: 0.95 }), n = 4 * 90, fl = new InstancedMesh(new SphereGeometry(0.06, 6, 5), new MeshStandardMaterial({ roughness: 0.8, emissive: '#2a221a', emissiveIntensity: 0.6 }), n), M = new Matrix4(), c = new Color(); let i = 0;
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const x = sx * w * 0.36, z = sz * d * 0.34; add(new SphereGeometry(1, 18, 6, 0, 7, Math.PI * 0.5, Math.PI * 0.3).scale(1.0, 0.65, 0.42).translate(x, 1.2, z), wick); add(new SphereGeometry(0.96, 16, 6, 0, 7, 0, Math.PI / 2).scale(1, 0.22, 0.4).translate(x, 1.16, z), K.leaf); for (let j = 0; j < 90; j++) { const a = R() * 6.283, e = R() ** 0.6; fl.setMatrixAt(i, M.makeTranslation(x + Math.cos(a) * 0.9 * e, 1.2 + 0.2 * Math.sqrt(1 - e * e * 0.9), z + Math.sin(a) * 0.37 * e)); fl.setColorAt(i++, c.set(['#c8392f', '#e9e2d2', '#dba03a', '#7d2f62'][Math.floor(R() * 4)])); } } G.add(fl); }
  for (const [x, z] of [[-w / 4, -d / 4], [w / 4, -d / 4], [-w / 4, d / 4], [w / 4, d / 4]]) arc(x, z, 1.25, 1.5, 42, 26);
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(P, 3)); const pts = new Points(g, JET ||= new PointsMaterial({ map: drop(), color: '#e4eef2', size: 0.11, transparent: true, opacity: 0.55, depthWrite: false })); pts.userData.noCollide = true; G.add(pts); for (const o of G.children) o.position.y -= 0.3; return G;   // the rim stands knee-high (jom0)
}
function drop() { const c = document.createElement('canvas'); c.width = c.height = 32; const g = c.getContext('2d'), q = g.createRadialGradient(16, 16, 0, 16, 16, 15); q.addColorStop(0, 'rgba(255,255,255,1)'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(0, 0, 32, 32); return new CanvasTexture(c); }
export function build(ctx) { const G = fountain(mats(ctx), { w: 16, d: 9 }); G.name = meta.id; return G; }
