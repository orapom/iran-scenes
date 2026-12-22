// The great fountain basin of the Jomhouri courtyard: a grey granite pool with round bays on its four sides, a mound of
// flowers in the middle and jets of water (photo jom0).
import { AdditiveBlending, CylinderGeometry, Group, LatheGeometry, Mesh, MeshBasicMaterial, Shape, ShapeGeometry, SphereGeometry, Vector2, ExtrudeGeometry } from 'three';
import { mats } from './mats.js';
export const meta = {
  id: 'imam-reza-shrine/fountain', name: { fa: 'حوض و فوارهٔ صحن جمهوری', en: 'Fountain basin of the Jomhouri courtyard' }, kind: 'prop', place: 'imam-reza-shrine', made: 'code',
  size: { w: 18, d: 11, h: 6 }, sources: ['src/scenes/imam-reza-shrine/PLAN.md#courtyards'], budget: { tris: 9000 },
};
function outline(w, d, r, s = 0) { // a rectangle with a half round standing out of the middle of each side
  const S = new Shape(), X = w / 2 - s, Z = d / 2 - s, R = r - s; S.moveTo(-X, -Z); S.lineTo(-R, -Z); S.absarc(0, -Z, R, Math.PI, 0, false); S.lineTo(X, -Z); S.lineTo(X, -R * 0.8); S.absarc(X, 0, R * 0.8, -Math.PI / 2, Math.PI / 2, false); S.lineTo(X, Z); S.lineTo(R, Z); S.absarc(0, Z, R, 0, Math.PI, false); S.lineTo(-X, Z); S.lineTo(-X, R * 0.8); S.absarc(-X, 0, R * 0.8, Math.PI / 2, -Math.PI / 2, false); S.closePath(); return S;
}
let JET = null;
export function fountain(K, { w, d }) {
  const G = new Group(), r = d * 0.28, S = outline(w, d, r), up = (g, y) => g.rotateX(-Math.PI / 2).translate(0, y, 0), kerb = outline(w, d, r); kerb.holes.push(outline(w, d, r, 0.5)); void S;
  JET ||= new MeshBasicMaterial({ color: '#dfeef2', transparent: true, opacity: 0.35, depthWrite: false, blending: AdditiveBlending });
  const add = (g, m, o = {}) => { const q = new Mesh(g, m); q.castShadow = q.receiveShadow = !o.jet; if (o.jet) q.userData.noCollide = true; G.add(q); };
  add(up(new ExtrudeGeometry(kerb, { depth: 0.85, bevelEnabled: true, bevelSize: 0.08, bevelThickness: 0.08, bevelSegments: 2, curveSegments: 20 }), 0), K.grey); add(up(new ShapeGeometry(outline(w, d, r, 0.45), 20), 0.62), K.water);
  add(new SphereGeometry(1.5, 20, 8, 0, 7, 0, Math.PI / 2).scale(1.2, 0.5, 1).translate(0, 0.6, 0), K.leaf); const jet = (x, z, h, k) => { const p = []; for (let i = 0; i <= 14; i++) { const t = i / 14; p.push(new Vector2(0.03 + k * t * t, 0.6 + h * (1 - (1 - t) ** 2))); } for (let i = 1; i <= 10; i++) { const t = i / 10; p.push(new Vector2(0.03 + k * (1 + t * 0.9), 0.6 + h * (1 - t * t))); } add(new LatheGeometry(p, 14).translate(x, 0, z), JET, { jet: 1 }); add(new CylinderGeometry(0.02, 0.06, h, 6).translate(x, 0.6 + h / 2, z), JET, { jet: 1 }); };
  jet(0, 0, 5.2, 0.55); for (const [x, z] of [[-w / 2, 0], [w / 2, 0], [0, -d / 2], [0, d / 2]]) jet(x, z, 1.5, 0.5); return G;
}
export function build(ctx) { const G = fountain(mats(ctx), { w: 16, d: 9 }); G.name = meta.id; return G; }
