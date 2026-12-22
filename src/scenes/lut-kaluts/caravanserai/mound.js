// The earth heaped over the caravanserai's vaulted room, seen from outside as a long low mound against the west wall
// (satellite picture; n22, left of the near tower). Open over the two holes in the vault.
import { BufferGeometry, Float32BufferAttribute, Mesh } from 'three';
import { BC, VAULT as V, LEVEL, moundAt } from './plan.js';
import { simplex2, fbm2 } from '../noise.js';
import { landMaterial } from '../material.js';

export const meta = {
  id: 'lut-kaluts/caravanserai-mound', name: { fa: 'تپهٔ خاکی روی اتاق طاق‌دار', en: 'Earth mound over the vaulted room' }, kind: 'terrain', place: 'lut-kaluts', made: 'code',
  size: { w: 11, d: 18, h: 2.7 }, sources: ['places/lut-kaluts/NOTES.md#the-caravanserai'], budget: { tris: 14000 },
};
const n1 = simplex2(401);
export function mound(material) {
  const nu = 72, no = 104, o0 = V.depth + V.back - 0.08, U = (i) => -6.2 + 12.4 * i / nu, O = (j) => o0 + Math.max(0, j - 1) * (V.len + 6.6) / (no - 1), pos = [], mat = [], idx = [], z1 = V.depth + V.back, zE = z1 + V.len;
  const H = (u, o) => { const p = BC.at(V.u + u, o), m = moundAt(...p); return m > 0 ? m + Math.abs(fbm2(n1, u * 0.5, o * 0.4, 4)) * 0.3 * Math.min(1, m) : -0.4; };
  for (let j = 0; j <= no; j++) for (let i = 0; i <= nu; i++) { const u = U(i), o = O(j), p = BC.at(V.u + u, o); pos.push(p[0], LEVEL + (j ? H(u, o) : Math.abs(u) < 0.62 ? 1.75 : -0.5), p[1]); mat.push(1, 0, 0, 0); }
  const hole = (u, o) => Math.hypot((u - 0.12) / 0.5, (o - z1 - V.bay + 0.1) / 0.42) < 1 || Math.hypot(u / 0.2, (o - zE + 1.3) / 0.19) < 1;
  for (let j = 0; j < no; j++) for (let i = 0; i < nu; i++) { if (hole((U(i) + U(i + 1)) / 2, (O(j) + O(j + 1)) / 2)) continue; const a = j * (nu + 1) + i, b = a + 1, c = a + nu + 1, d = c + 1; idx.push(a, b, c, b, d, c); }
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(pos, 3)); g.setAttribute('aMat', new Float32BufferAttribute(mat, 4)); g.setIndex(idx); g.computeVertexNormals();
  if (g.attributes.normal.getY(Math.floor(no / 2) * (nu + 1) + nu / 2) < 0) { for (let i = 0; i < idx.length; i += 3) { const t = idx[i]; idx[i] = idx[i + 1]; idx[i + 1] = t; } g.setIndex(idx); g.computeVertexNormals(); }
  const m = new Mesh(g, material); m.name = 'caravanserai-mound'; m.castShadow = m.receiveShadow = true; return m;
}
export function build() { const m = mound(landMaterial()), p = BC.at(V.u, 8); m.position.set(-p[0], -LEVEL, -p[1]); return m; }
