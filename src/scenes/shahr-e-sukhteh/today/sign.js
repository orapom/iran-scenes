// The site's boards: an ochre panel on two posts. What is written on them is not known to us, so the panels stay plain.
import { BoxGeometry, Group, Mesh, MeshLambertMaterial } from 'three';
import { bounced } from '../land/light.js';
export const meta = { id: 'shahr-e-sukhteh/sign', name: { fa: 'تابلوی محوطه', en: 'Site board' }, kind: 'prop', place: 'shahr-e-sukhteh', made: 'code', size: { w: 1.3, d: 0.08, h: 1.9 }, sources: ['src/scenes/shahr-e-sukhteh/PLAN.md#today'], budget: { tris: 60 } };
export function build() {
  const G = new Group(), w = bounced(new MeshLambertMaterial({ color: '#8d6c48' })), p = bounced(new MeshLambertMaterial({ color: '#c9a66a' })), add = (m, x, y, z, a, b, c) => { const q = new Mesh(new BoxGeometry(a, b, c), m); q.position.set(x, y, z); q.castShadow = true; G.add(q); };
  for (const s of [-0.55, 0.55]) add(w, s, 0.85, 0, 0.07, 2.1, 0.07); add(p, 0, 1.45, 0.02, 1.2, 0.75, 0.035); for (const y of [1.06, 1.84]) add(w, 0, y, 0.03, 1.3, 0.05, 0.06); G.name = 'sign'; return G;
}
