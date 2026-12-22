// The great gilt lamp standards of the newer courts: a slim gilt post with four rods round it that opens,
// twice, into six straight arms rising outward to flat lamp heads (photo of the Razavi courtyard, 2020); and the plain two-armed posts of the basts.
import { CylinderGeometry, Group, InstancedMesh, Matrix4, SphereGeometry } from 'three';
import { mats } from './mats.js';
import { box, merge } from './geo.js';
export const meta = {
  id: 'imam-reza-shrine/lamp-standard', name: { fa: 'چراغ‌پایهٔ طلایی', en: 'Gilt lamp standard' }, kind: 'prop', place: 'imam-reza-shrine', made: 'code',
  size: { w: 5, d: 5, h: 13 }, sources: ['src/scenes/imam-reza-shrine/PLAN.md#courtyards'], budget: { tris: 3200 },
};
let GRAND = null, POST = null;
const grand = () => (GRAND ||= (() => { const m = [box(-0.55, 0.55, 0, 0.7, -0.55, 0.55), box(-0.42, 0.42, 0.7, 1.0, -0.42, 0.42), new CylinderGeometry(0.17, 0.2, 7.6, 8).translate(0, 4.7, 0), new CylinderGeometry(0.1, 0.13, 3.4, 8).translate(0, 10.1, 0)], l = [];
  for (let i = 0; i < 4; i++) { const a = (i + 0.5) * Math.PI / 2; m.push(new CylinderGeometry(0.045, 0.045, 7.4, 6).translate(Math.cos(a) * 0.3, 4.7, Math.sin(a) * 0.3)); } for (const y of [1.6, 4.6, 8.3]) m.push(new CylinderGeometry(0.38, 0.38, 0.12, 8).translate(0, y, 0));
  for (const [y, R, n, o] of [[8.4, 2.1, 6, 0], [11.6, 1.8, 6, 0.5]]) for (let i = 0; i < n; i++) { const t = (i + o) / n * Math.PI * 2, put = (g) => g.rotateY(-t).translate(0, y, 0), up = 1.35, len = Math.hypot(R, up);
    m.push(put(new CylinderGeometry(0.045, 0.075, len, 5).rotateZ(-Math.atan2(R, up)).translate(R / 2, up / 2, 0)), put(box(R - 0.12, R + 0.62, up - 0.03, up + 0.07, -0.17, 0.17).rotateZ(0.06))); l.push(put(box(R + 0.02, R + 0.55, up - 0.07, up - 0.03, -0.13, 0.13).rotateZ(0.06))); }
  return [merge(m), merge(l)]; })());
const post = () => (POST ||= [merge([new CylinderGeometry(0.09, 0.14, 7, 8).translate(0, 3.5, 0), new CylinderGeometry(0.32, 0.4, 0.7, 10).translate(0, 0.35, 0), box(-0.9, 0.9, 6.5, 6.6, -0.04, 0.04)]), merge([-0.9, 0.9, 0].map((x) => new SphereGeometry(0.24, 10, 8).translate(x, x ? 6.85 : 7.3, 0)))]);
export function lamps(K, G, at, posts, big) {
  const [g, l] = big ? grand() : post(), M = new Matrix4(); [[g, big ? K.gold : K.dark], [l, K.lampGlass]].forEach(([q, m], j) => { const a = new InstancedMesh(q, m, at.length); at.forEach(([x, z], i) => a.setMatrixAt(i, M.makeTranslation(x, 0, z))); a.computeBoundingSphere(); a.castShadow = !j; a.userData.noCollide = true; G.add(a); }); for (const [x, z] of at) posts.push([x, z, big ? 0.95 : 0.35]);
}
export function build(ctx) { const G = new Group(); G.name = meta.id; lamps(mats(ctx), G, [[0, 0]], [], true); return G; }
