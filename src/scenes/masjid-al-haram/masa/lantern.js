// The great gilt lantern that hangs in each well over the rock: an eight-sided lamp house with a glowing glass, a ring
// of eight small lanterns round it, on a long rod with gilt balls (masa-16, masa-31).
import { Group, CylinderGeometry, SphereGeometry, TorusGeometry } from 'three';
import { SAFA, MARWA } from './survey.js';
import { merge, repeat } from './geo.js';

export const meta = {
  id: 'masjid-al-haram/masa-lantern', name: { fa: 'چلچراغ صفا و مروه', en: 'The lantern over the rock' }, kind: 'prop', place: 'masjid-al-haram', made: 'code',
  size: { w: 3.2, d: 3.2, h: 30 }, sources: ['places/masjid-al-haram/notes/masa.md#lamps'], budget: { tris: 5000 },
};
const cy = (a, b, h, x, y, z, n = 8) => { const g = new CylinderGeometry(a, b, h, n); g.translate(x, y, z); return g; };
export function build({ I }) {
  const G = new Group(); G.name = 'masa-lantern'; const go = [], gl = [], y = 8.6;
  go.push(cy(0.025, 0.025, 28.5, 0, y + 17, 0, 5), cy(0.5, 0.62, 0.14, 0, y, 0), cy(0.62, 0.5, 0.16, 0, y + 1.7, 0), cy(0.1, 0.52, 0.55, 0, y + 2.05, 0), cy(0.3, 0.12, 0.4, 0, y - 0.25, 0));
  for (const [yy, r] of [[2.6, 0.15], [3.2, 0.11], [4.2, 0.18]]) { const b = new SphereGeometry(r, 10, 8); b.translate(0, y + yy, 0); go.push(b); }
  gl.push(cy(0.52, 0.46, 1.5, 0, y + 0.85, 0));
  for (let i = 0; i < 8; i++) { const a = (i + 0.5) / 8 * Math.PI * 2, c = Math.cos(a), s = Math.sin(a); go.push(cy(0.03, 0.03, 1.6, c * 0.53, y + 0.85, s * 0.53, 5)); const b = i / 8 * Math.PI * 2, x = Math.cos(b) * 1.4, z = Math.sin(b) * 1.4; go.push(cy(0.17, 0.14, 0.07, x, y - 0.02, z), cy(0.04, 0.18, 0.2, x, y + 0.52, z)); gl.push(cy(0.13, 0.12, 0.38, x, y + 0.22, z)); }
  const t = new TorusGeometry(1.4, 0.05, 6, 8); t.rotateX(Math.PI / 2); t.rotateY(Math.PI / 8 * 0); t.translate(0, y - 0.08, 0); go.push(t);
  const at = [[SAFA.s + 1.5, 0, SAFA.t + 1], [MARWA.s - 1.5, 0, MARWA.t - 1]];
  G.add(repeat(merge(go), I.gold, at, 'lantern-gilt'), repeat(merge(gl), I.glowWarm, at, 'lantern-glass'));
  return G;
}
