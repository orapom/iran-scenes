// The statue's rock. Complete: the pedestal, 3 m wide, 5.4 m long and 1.3 m high, cut out of the cave's own floor (1817: 4 to 5 ft high), its worn
// upright sides here, its top part of the floor. Both eras: the chiselled stump on the vault right over the crown, seen by the travellers of 1840.
import { BoxGeometry, Group, Mesh } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { build as rock } from './rock.js';
import { shared } from './shared.js';
import { STATUE as S } from './plan.js';
export const meta = {
  id: 'shapur-cave/pedestal', name: { fa: 'سکوی تندیس و پارهٔ تراشیدهٔ سقف', en: 'Pedestal and the cut stump on the vault' }, kind: 'building-part', place: 'shapur-cave', made: 'code',
  size: { w: 3.1, d: 5.5, h: 1.5 }, sources: ['places/shapur-cave/NOTES.md#statue'], budget: { tris: 5000 },
};
const rough = (g, a) => { const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), n = Math.sin(x * 9 + z * 4 + y * 3) * Math.sin(y * 7 - x * 3 + z * 6); p.setXYZ(i, x + n * a, y + n * a * 0.6, z + n * a); } g.computeVertexNormals(); return g; };
export function build(ctx) {
  const g = new Group(), mat = rock(ctx, { kind: 'stone', color: 0xb1a692, bump: 0.6 }); g.name = 'pedestal';
  if (shared(ctx).era === 'complete') { const b = new Mesh(rough(new BoxGeometry(3.4, 1.7, 5.7, 20, 10, 34), 0.02), mat); b.position.set(S[0], S[1] - 0.87, S[2] + 0.65); g.add(b); }
  const s = new Mesh(rough(mergeGeometries([new BoxGeometry(1.15, 1.5, 0.95, 8, 8, 8), new BoxGeometry(1.45, 0.9, 1.2, 8, 6, 8).translate(0, 0.65, 0)]), 0.03), rock(ctx, { kind: 'stone', color: 0xd2c8b4, bump: 0.5, tone: 0.35 })); s.position.set(S[0] + 0.02, S[1] + (shared(ctx).era === 'complete' ? 8.62 : 8.42), S[2] - 0.15); s.userData.noCollide = true; g.add(s);
  return g;
}
