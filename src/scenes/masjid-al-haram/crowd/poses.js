// Three poses of the Haram the shared library does not have, given to it as any pose is described there
// (src/lib/people/pose.js): arms raised to the wall of the Kaaba, palms on the kiswa (f07-889481, f07-162692), and
// hands open before the chest in supplication (dua);
// and leaning at a rail. They only add names of their own: 'haramReach', 'haramDua', 'haramRail'.
import { Vector3 } from 'three';
import { POSES } from '../../../lib/people.js';

const V = (x, y, z) => new Vector3(x, y, z), N = (x, y, z) => V(x, y, z).normalize();
const legs = (b) => { const o = {}; for (const s of [1, -1]) o[s] = { ankle: V(s * b.hipHalf * 1.05, b.ankleH, 0.02), pole: V(0, 0, 1), dir: N(s * 0.12, 0, 1), up: V(0, 1, 0) }; return o; };
POSES.haramReach = {
  torso: () => ({ spine: [0.05, -0.04], head: [-0.12, 0, 0] }),
  limbs: (b, sk) => { const arms = {}; for (const s of [1, -1]) arms[s] = { wrist: sk.sh[s].clone().add(V(s * 0.05, 0.4 * b.H / 1.75 + (s > 0 ? 0 : 0.06), 0.27)), pole: V(s, -0.5, 0.1), dir: N(0, 1, 0.12), n: V(0, 0, 1), curl: 0.1, still: true }; return { legs: legs(b), arms }; },
};
POSES.haramDua = {
  torso: () => ({ neck: 0.08, head: [0.12, 0, 0] }),
  limbs: (b, sk) => { const arms = {}; for (const s of [1, -1]) arms[s] = { wrist: sk.sh[s].clone().add(V(-s * 0.09, -0.2, 0.27)), pole: V(s * 0.8, -1, -0.3), dir: N(-s * 0.1, 0.75, 0.6), n: N(-s * 0.15, 0.5, -0.8), curl: 0.3, still: true }; return { legs: legs(b), arms }; },
};
// leaning at a gallery's rail (its top 1.2 m up, 0.36 m ahead), forearms on it, looking down at the court (arcades-22, -23)
POSES.haramRail = {
  torso: () => ({ off: [0, 0, -0.05], pelvis: [0.1, 0, 0], spine: [0.14, 0.06], head: [0.14, 0, 0] }),
  limbs: (b, sk) => { const arms = {}, l = legs(b); l[1].ankle.z = -0.12; l[-1].ankle.z = 0.05; for (const s of [1, -1]) arms[s] = { wrist: V(s * (s > 0 ? 0.05 : 0.11), 1.235, 0.36), pole: V(s, -1, -0.3), dir: N(-s, 0, 0.55), n: V(0, -1, 0), curl: 0.6, still: true }; return { legs: l, arms }; },
};
export const STANDING = new Set(['haramRail', 'walk', 'stand', 'prayStand', 'haramReach', 'haramDua']);
