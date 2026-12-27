// The orchards of the valley: evergreen trees in rows, each field where the satellite picture has a planted one (plan.js). They are drawn as oranges: a guide names citrus
// orchards by the shrine of Seyed Hossein next to the valley; for the valley itself no source was found. A low round dark tree branching close to the ground; between the fields low banks of gathered stones (scree.js).
import { Group } from 'three';
import { broadGeo } from '../gorge/broadleaf.js';
import { grove } from '../gorge/willow.js';
import { done } from '../gorge/impostor.js';
import { block, farm, treesIn } from './plan.js';
import { stand } from './stand.js';
export const meta = {
  id: 'bishapur/valley-orchard', name: { fa: 'باغ‌های دره', en: 'Orchards of the valley' }, kind: 'tree', place: 'bishapur', made: 'code',
  size: { w: 4.6, d: 4.6, h: 3.4 }, sources: ['places/bishapur/NOTES.md#the-valley-floor', 'satellite picture z17', 'view-out-plain', 'stairs-up'], budget: { tris: 700000 },
};
export function* steps({ far, era, land, free, yards = [] }) {
  const F = farm(era), S = yield* stand({ far, name: 'valley-orchard', make: (k) => broadGeo(67 + k * 7, 0.52, 1.35), wide: 2.55, tall: 3.3, col: [0.115, 0.148, 0.105], max: [260, 9000], reach: [34, 640], dry: 0.1 }), B = new Map();
  const get = (a, b) => { const k = a + ',' + b; let L = B.get(k); if (!L) { L = treesIn(F, a, b, free); for (const q of L) q[5] = land(q[0], q[1]); B.set(k, L); if (B.size > 500) B.delete(B.keys().next().value); } return L; };
  const Y = []; yards.forEach(([x, z, t], i) => { Y.push([x, z, 0.8 + 0.7 * t, t * 37, 0.9 + 0.3 * t, land(x, z)]); if (i % 3) { const u = x + 7.5 * Math.cos(i * 2.4), v = z + 7.5 * Math.sin(i * 2.4); if (free(u, v)) Y.push([u, v, 1.1 + 0.8 * ((i * 0.37) % 1), i * 1.7, 0.85 + 0.2 * t, land(u, v)]); } }); yield;
  return { group: S.group, *set(x, z) { const [a, b] = block(x, z), L = [Y]; for (let i = -6; i <= 6; i++) for (let j = -6; j <= 6; j++) if (i * i + j * j < 38) { L.push(get(a + i, b + j)); yield; } yield* S.set(L, x, z); } };
}
export function build() { const G = new Group(); G.add(grove([[0, 0, 0, 2.05, 3.3, 0.115, 0.165, 0.058]], { make: (k) => broadGeo(67 + k, 0.52, 1.35), name: 'valley-orchard' })); done(); return G; }
