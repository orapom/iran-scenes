// The great gilt lamp standards of the newer courts: a gold column that opens like a palm into eight curved arms, each
// with a cup of light, in two tiers (photo of the Razavi courtyard); and the plain two-armed posts of the basts.
import { CatmullRomCurve3, CylinderGeometry, Group, InstancedMesh, LatheGeometry, Matrix4, SphereGeometry, TubeGeometry, Vector2, Vector3 } from 'three';
import { mats } from './mats.js';
import { box, merge } from './geo.js';
export const meta = {
  id: 'imam-reza-shrine/lamp-standard', name: { fa: 'چراغ‌پایهٔ طلایی', en: 'Gilt lamp standard' }, kind: 'prop', place: 'imam-reza-shrine', made: 'code',
  size: { w: 5, d: 5, h: 13 }, sources: ['src/scenes/imam-reza-shrine/PLAN.md#courtyards'], budget: { tris: 3200 },
};
let GRAND = null, POST = null;
const grand = () => (GRAND ||= (() => { const m = [new LatheGeometry([[0.9, 0], [0.9, 0.5], [0.55, 0.7], [0.5, 1.5], [0.32, 1.7], [0.24, 2.2], [0.2, 8.4], [0.3, 8.6], [0.18, 8.9], [0.15, 11], [0.02, 11.4]].map(([a, b]) => new Vector2(a, b)), 14)], l = [];
  for (const [y, R, n, h] of [[8.5, 2.3, 8, 1.7], [10.6, 1.5, 6, 1.5]]) for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2 + (n === 6 ? 0.3 : 0), c = Math.cos(a), s = Math.sin(a), at = (r, q) => new Vector3(c * r, y + q, s * r); m.push(new TubeGeometry(new CatmullRomCurve3([at(0.1, -0.2), at(R * 0.35, 0.35), at(R * 0.75, h * 0.55), at(R, h)]), 8, 0.06, 5, false), new CylinderGeometry(0.2, 0.07, 0.24, 8).translate(c * R, y + h + 0.08, s * R)); l.push(new SphereGeometry(0.17, 8, 6).translate(c * R, y + h + 0.28, s * R)); }
  return [merge(m), merge(l)]; })());
const post = () => (POST ||= [merge([new CylinderGeometry(0.09, 0.14, 7, 8).translate(0, 3.5, 0), new CylinderGeometry(0.32, 0.4, 0.7, 10).translate(0, 0.35, 0), box(-0.9, 0.9, 6.5, 6.6, -0.04, 0.04)]), merge([-0.9, 0.9, 0].map((x) => new SphereGeometry(0.24, 10, 8).translate(x, x ? 6.85 : 7.3, 0)))]);
export function lamps(K, G, at, posts, big) {
  const [g, l] = big ? grand() : post(), M = new Matrix4(); [[g, big ? K.gold : K.dark], [l, K.lampGlass]].forEach(([q, m], j) => { const a = new InstancedMesh(q, m, at.length); at.forEach(([x, z], i) => a.setMatrixAt(i, M.makeTranslation(x, 0, z))); a.computeBoundingSphere(); a.castShadow = !j; a.userData.noCollide = true; G.add(a); }); for (const [x, z] of at) posts.push([x, z, big ? 0.95 : 0.35]);
}
export function build(ctx) { const G = new Group(); G.name = meta.id; lamps(mats(ctx), G, [[0, 0]], [], true); return G; }
