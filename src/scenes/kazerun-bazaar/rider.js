// A man on the small motorcycle of the bazaar, as they pass through Shohada Square all day: the motorcycle of motorbike.js with a figure of the
// shared people library in a riding pose made here (hands on the grips, feet on the pegs).
import { Group, Vector3 } from 'three';
import { makePerson, POSES } from '../../lib/people.js';
import { Bufs } from './geo.js';
import { mats } from './mats.js';
import { draw } from './motorbike.js';
export const meta = {
  id: 'kazerun-bazaar/rider', name: { fa: 'موتورسوار', en: 'Motorcycle rider' }, kind: 'person', place: 'kazerun-bazaar', made: 'code',
  size: { w: 0.8, d: 1.95, h: 1.7 }, sources: ['places/kazerun-bazaar/NOTES.md#traffic'], budget: { tris: 14000 },
};
const V = (x, y, z) => new Vector3(x, y, z), N = (x, y, z) => V(x, y, z).normalize();
POSES.kzRide = {
  seated: true,
  torso: () => ({ y: 0.94, off: [0, 0, -0.32], pelvis: [0.06, 0, 0], spine: [0.16, 0.1], neck: -0.05, head: [-0.06, 0, 0] }),
  limbs: () => {
    const legs = {}, arms = {};
    for (const s of [1, -1]) {
      legs[s] = { ankle: V(s * 0.2, 0.36, -0.06), pole: N(s * 0.3, 0.35, 1), dir: N(s * 0.12, -0.05, 1), up: V(0, 1, 0) };
      arms[s] = { wrist: V(s * 0.32, 1.075, 0.19), pole: V(s, -0.5, -0.4), dir: N(-s * 0.05, -0.12, 1), n: N(0, -1, -0.1), curl: 1.2, still: true };
    }
    return { legs, arms };
  },
};
export function rider(M, { col, outfit = 'shirt', seed = 1 } = {}) {
  const g = new Group(), B = new Bufs(), man = makePerson({ rot: 0, pose: 'kzRide', outfit, seed, body: 'man', lod: 'near' });
  draw(B, 0, 0, 0, { col, stand: false });
  B.of('glow').box(0, 0.86, 0.6, 0.1, 0.1, 0.02, { col: [1, 0.97, 0.88], skip: '' }); B.of('glow').box(0, 0.67, -0.935, 0.08, 0.05, 0.02, { col: [0.8, 0.02, 0.01], skip: '' });
  B.of('slab').quad([-0.5, 0.016, 1.1], [0.5, 0.016, 1.1], [0.5, 0.016, -1.1], [-0.5, 0.016, -1.1], { uv: [[0, 0], [1, 0], [1, 1], [0, 1]] });
  B.meshes(M, g); g.add(man.group); g.traverse((m) => { m.userData.noCollide = true; m.castShadow = false; }); g.userData.man = man; return g;
}
export function build(ctx) { return rider(mats(ctx), { col: [0.03, 0.12, 0.3] }); }
