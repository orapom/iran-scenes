// The single lantern (p2-raw06, p2-ott03): a white glass jar, lit from within, with a row of small ornaments and a blue knob, on three chains with blue beads from a gilt cap. Origin: the foot of the glass.
import { SphereGeometry, CylinderGeometry, Vector3, Quaternion } from 'three';
import { O, tag, oldSurface, dress } from './surface.js';
import { at, lathe, merge } from '../kit.js';
import { knob } from './chandelier.js';
export const meta = {
  id: 'prophets-mosque/old-lantern', name: { fa: 'فانوس آویز', en: 'Hanging lantern' }, kind: 'prop', place: 'prophets-mosque', made: 'code', size: { w: 0.36, d: 0.36, h: 1.6 },
  sources: ['places/prophets-mosque/NOTES.md#old-lamps'], budget: { tris: 1400 },
};
export function lantern(fine) {
  const s = fine ? 20 : 8, G = [lathe([[0.075, 0], [0.135, 0.05], [0.16, 0.13], [0.162, 0.16]], s, O.ENAMEL), lathe([[0.162, 0.16], [0.155, 0.30], [0.158, 0.42], [0.175, 0.46]], s, O.BULB), knob(0.04, -0.03, fine ? 10 : 5), lathe([[0.18, 0.455], [0.18, 0.475], [0.155, 0.49]], s, O.GOLD), lathe([[0.10, 1.32], [0.10, 1.28], [0.02, 1.40], [0.012, 3.4]], fine ? 12 : 5, O.GOLD)];
  { const g = G[0], u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setY(i, 0.51 + 0.13 * u.getY(i)); }
  if (fine) for (let q = 0; q < 3; q++) { const t = q * 2.094, a = new Vector3(Math.sin(t) * 0.17, 0.47, Math.cos(t) * 0.17), b = new Vector3(Math.sin(t) * 0.09, 1.30, Math.cos(t) * 0.09), d = b.clone().sub(a), c = new CylinderGeometry(0.006, 0.006, d.length(), 4, 1, true); c.applyQuaternion(new Quaternion().setFromUnitVectors(new Vector3(0, 1, 0), d.clone().normalize())); G.push(tag(at(c, (a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2), O.GOLD)); for (const f of [0.3, 0.6]) G.push(tag(at(new SphereGeometry(0.022, 7, 5), a.x + d.x * f, a.y + d.y * f, a.z + d.z * f), O.BLUE)); }
  return merge(G);
}
// alone
import { Mesh } from 'three';
import { partU, partRoot } from '../surface.js';
export function build() { const U = partU(); return partRoot(U, new Mesh(at(lantern(true), 0, 0.2, 0), dress(oldSurface(U)))); }
