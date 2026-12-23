// The gravel path along the foot of the plaza's north wall, from the top of the walk to the metal stair (satellite picture; nc-big-cave-people-stair.jpg).
import { Mesh, BufferGeometry, BufferAttribute } from 'three';
import { along, lengthOf } from './kit.js';
import { bed } from './bed-material.js';
import { GRAVEL } from './site.js';
import { vn3 } from './noise.js';
import { groundY } from './field.js';
export const meta = {
  id: 'tang-e-tikab/gravel-path', name: { fa: 'راه شنی پای میدانگاه', en: 'Gravel path below the plaza wall' }, kind: 'terrain', place: 'tang-e-tikab', made: 'code',
  size: { w: 45, d: 20, h: 2.8 }, sources: ['places/tang-e-tikab/NOTES.md#plan'], budget: { tris: 1500 },
};
export function build(ctx) {
  const L = lengthOf(GRAVEL), T = L + 2.6, n = Math.ceil(T / 0.5), P = [], B = [], I = [], D = [1.75, 1.2, 0.4, -0.4, -1.2, -2.0, -2.9, -3.7];   // on its north side it runs out over the ground to the rock's foot
  for (let i = 0; i <= n; i++) { const s = T * i / n, q = along(GRAVEL, Math.min(s, L - 0.001)), o = Math.max(0, s - L); D.forEach((d, j) => { const out = d < -1.5, e = d > 1.5 || d < -3.5, w = d + (e ? 0.25 * vn3(s * 0.7, d, 1) : 0), x = q[0] + q[3] * o - q[4] * w, z = q[1] + q[4] * o + q[3] * w; P.push(x, out ? groundY(x, z) + (e ? -0.1 : 0.13) : q[2] + (e ? -0.14 : 0.07 + 0.02 * vn3(x, 1, z)), z); B.push(0.3, out ? 0.7 : 0.3, 0.15); if (i && j) { const a = P.length / 3 - 1, b = a - 1, c = a - D.length, f = c - 1; I.push(a, b, c, c, b, f); } }); }
  const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(new Float32Array(P), 3)); g.setAttribute('aBed', new BufferAttribute(new Float32Array(B), 3)); g.setIndex(I); g.computeVertexNormals(); const N = g.attributes.normal; if (N.getY(8) < 0) { I.reverse(); g.setIndex(I); g.computeVertexNormals(); }
  const m = new Mesh(g, bed(ctx)); m.receiveShadow = true; m.renderOrder = 0.6; return m;
}
