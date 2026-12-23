// The Gate of Darius (four columns, niched hall) with the king's two statues before its inner door, and the outer gate's
// columns on the Royal City side. The southern statue was found in place without its head; its twin, the heads and the
// crowns are inferred.
import { Mesh, Group, InstancedMesh, Matrix4 } from 'three';
import { Geo } from './geo.js';
import { GATE, PROP } from './plan.js';
import { darius, join, part } from './sculpt.js';
import { squareBase } from './column.js';
import { surf } from './materials.js';
import { standalone } from './env.js';
export const meta = { id: 'apadana-of-susa/gate', name: { fa: 'دروازهٔ داریوش و پیکرهٔ او', en: 'Gate of Darius and his statue' }, kind: 'building', place: 'apadana-of-susa', made: 'code', size: { w: 28, d: 40, h: 16 }, sources: ['NOTES.md#gate'], budget: { tris: 90000 } };
const flute = (a) => 1 - 0.045 * (1 - Math.abs(Math.cos(a * 18)) ** 0.7);
function post(H, r) { const g = new Geo(); g.tint(1, 1, 1); g.taper(-1.15, 0, -1.15, 1.15, 0.35, 1.15, 0.02); g.lathe(0, 0, [[0.95 * r / 0.6, 0.35], [1.0 * r / 0.6, 0.5], [0.95 * r / 0.6, 0.66], [r, 0.74]], 32); const pr = []; for (let k = 0; k <= 6; k++) pr.push([r * (1 - 0.1 * k / 6), 0.72 + (H - 2.32) * k / 6]); g.lathe(0, 0, pr, 108, flute); const y = H - 1.62; g.lathe(0, 0, [[r * 0.9, y], [r * 1.05, y + 0.1], [r * 0.95, y + 0.2], [r * 1.25, y + 0.62], [r * 1.3, y + 0.7]], 32); g.box(-r * 1.9, y + 0.7, -0.42, r * 1.9, y + 1.15, 0.42, ''); g.box(-r * 2.5, y + 1.15, -0.42, r * 2.5, y + 1.64, 0.42, ''); return g; }
export function build(env) {
  env = standalone(env, 'complete');
  const G = new Group(), M = new Matrix4(), lime = surf(env.u, { tex: 'limestone', tile: [2.2, 2.2], tri: true, stain: 0.12, color: 0xe9e2d2 }); G.name = 'gate';
  const set = (H, r, P, n) => { const m = new InstancedMesh(post(H, r).build(), lime, P.length); P.forEach(([x, z], k) => m.setMatrixAt(k, M.makeTranslation(x, 0.02, z))); m.castShadow = m.receiveShadow = true; m.name = n; m.userData.noCollide = true; m.computeBoundingSphere(); G.add(m); env.posts.push(...P.map(([x, z]) => [x, z, 1.1])); };
  set(12.6, 0.62, [-4.6, 4.6].flatMap((a) => [-4.6, 4.6].map((b) => [GATE.x + a, GATE.z + b])), 'gate-columns'); set(8.6, 0.48, [-3.6, 3.6].flatMap((a) => [-12.6, 12.6].map((b) => [PROP.x + a, PROP.z + b])), 'outer-gate-columns');
  const w = new Geo(), n = new Geo(); w.tint(0.9, 0.85, 0.8); for (const b of [-4.6, 4.6]) w.box(GATE.x - 10.8, 12.45, GATE.z + b - 0.4, GATE.x + 10.8, 13, GATE.z + b + 0.4, ''); for (const b of [-12.6, 12.6]) w.box(PROP.x - 12, 8.5, PROP.z + b - 0.4, PROP.x + 12, 9.02, PROP.z + b + 0.4, '');
  // tall niches in the gate hall's walls, framed by a double step
  n.tint(1, 1, 1); for (const s of [-1, 1]) for (const a of [-8, -4.6, 4.6, 8]) { const z = GATE.z + s * 10.6; for (const [q, d] of [[1.0, 0.10], [0.72, 0.05]]) { const z0 = s > 0 ? z - d : z, z1 = s > 0 ? z : z + d; n.box(GATE.x + a - q - 0.16, 1.1, z0, GATE.x + a - q, 7.6, z1, ''); n.box(GATE.x + a + q, 1.1, z0, GATE.x + a + q + 0.16, 7.6, z1, ''); n.box(GATE.x + a - q - 0.16, 7.6, z0, GATE.x + a + q + 0.16, 7.8, z1, ''); } }
  const mw = new Mesh(w.build(), surf(env.u, { tex: 'wood', tile: [1.6, 0.8], color: 0xffe2c4 })), mn = new Mesh(n.build(), surf(env.u, { tex: 'plaster', tile: [2, 2], color: 0xf4e8d2 })); mw.castShadow = true; for (const m of [mw, mn]) { m.receiveShadow = true; m.userData.noCollide = true; G.add(m); }
  // the statues: on the palace side of the passage, facing the palace; grey-green stone, on inscribed bases (left plain here)
  const g = join([darius(0)]), sm = surf(env.u, { tex: 'limestone', tile: [1.2, 1.2], tri: true, ao: true, color: 0xa3a79c, stain: 0.1, rough: 0.7, bump: 0.35 }), b = new Geo(); b.tint(1, 1, 1);
  for (const s of [-1, 1]) { const x = 156.6, z = GATE.z + s * 4.4, m = new Mesh(g, sm); m.position.set(x, 0.53, z); m.rotation.y = -Math.PI / 2; m.castShadow = m.receiveShadow = true; m.name = 'darius'; G.add(m); b.taper(x - 0.92, 0, z - 0.55, x + 0.55, 0.53, z + 0.55, 0.0); }
  const bm = new Mesh(b.build(), surf(env.u, { tex: 'limestone', tile: [1.2, 1.2], tri: true, color: 0xa3a79c, rough: 0.7 })); bm.castShadow = bm.receiveShadow = true; G.add(bm); return G;
}
