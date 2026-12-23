// The work of the city as the body does it: added to the people library's own table of poses under names of this scene (shs...), so that nothing in the library
// changes. Same space as src/lib/people/pose.js: metres, the person faces +z, the left is +x (s = 1), the right hand is s = -1. Each pose brings the hands to the
// tool drawn by held.js. Squatting men sit on their heels with the knees well apart; the woman with the load is the bronze of the site (nomination file p. 106):
// the left hand steadies the vessel, the right lies on the breast. The other postures are the common ones of the work (ours).
import { Group, Mesh, MeshLambertMaterial, Vector3 } from 'three';
import { POSES } from '../../../../lib/people/pose.js';
import { geometryFor } from '../../../../lib/people/crowd.js';
export const meta = { id: 'shahr-e-sukhteh/work-poses', name: { fa: 'حالت‌های کار', en: 'Postures of work' }, kind: 'person', place: 'shahr-e-sukhteh', made: 'code', size: { w: 0.8, d: 0.9, h: 1.7 }, sources: ['places/shahr-e-sukhteh/NOTES.md#dress'], budget: { tris: 9000 } };
const V = (x, y, z) => new Vector3(x, y, z), N = (x, y, z) => V(x, y, z).normalize(), K = (b) => b.H / 1.75;
// a hand at a point: where the fingers point, how closed
const hand = (b, s, x, y, z, d = [-s * 0.2, -0.6, 0.7], n = [-s, 0.1, -0.2], curl = 0.9, pole = [s, -0.1, -0.5]) => ({ wrist: V(x, y, z).multiplyScalar(K(b)), pole: V(...pole), dir: N(...d), n: N(...n), curl, still: true });
const FIST = 1.1, squat = (torso, arms) => ({
  seated: true, torso: (b) => ({ y: 0.25 * K(b), off: [0, 0, -0.17 * K(b)], pelvis: [0.5, 0, 0], spine: [0.42, 0.16], neck: -0.05, head: [0.0, 0, 0], ...torso }),
  limbs: (b, sk) => { const legs = {}, k = K(b); for (const s of [1, -1]) legs[s] = { ankle: V(s * 0.19 * k, b.ankleH, (s > 0 ? 0.08 : 0.12) * k), pole: N(s * 0.62, 0.55, 0.9), dir: N(s * 0.55, 0, 1), up: V(0, 1, 0) }; return { legs, arms: (q) => arms(b, q, sk) }; } });
const kneel = (torso, arms) => ({
  seated: true, torso: (b) => ({ y: 0.27 * K(b), off: [0, 0, -0.17 * K(b)], pelvis: [0.6, 0, 0], spine: [0.36, 0.14], neck: -0.05, head: [0.02, 0, 0], ...torso }),
  limbs: (b) => { const legs = {}, k = K(b); for (const s of [1, -1]) legs[s] = { ankle: V(s * 0.1 * k, b.ankleH * 1.05, -0.24 * k), pole: N(s * 0.35, -1, 1), dir: N(s * 0.05, -0.8, -0.6), up: N(0, 0.6, -0.8) }; return { legs, arms: (q) => arms(b, q) }; } });
const cross = (torso, arms) => ({ ...POSES.sitCross, torso: (b) => ({ ...POSES.sitCross.torso(b), ...torso }), limbs: (b, sk) => { const L = POSES.sitCross.limbs(b, sk, {}); return { legs: L.legs, arms: (q) => ({ ...(typeof L.arms === 'function' ? L.arms(q) : L.arms), ...arms(b, q) }) }; } });
const upright = (torso, arms, more = {}) => ({ ...more, torso: () => ({ head: [0.06, 0, 0], ...torso }), limbs: (b, sk, o) => { const L = POSES.stand.limbs(b, sk, o || {}); return { legs: L.legs, arms: { ...L.arms, ...arms(b, sk) } }; } });
const near = (q, s, x, y, z, o) => ({ ...o, wrist: q.neckBase.clone().add(V(s * x, y, z)) });
const load = (b, sk) => ({ [-1]: { wrist: sk.spine(0.72).c.clone().add(V(-0.02, 0, 0.135 * K(b))), pole: V(-1, -0.7, 0.1), dir: N(1, 0.25, 0.05), n: V(0, 0, -1), curl: 0.2, still: true }, 1: { wrist: sk.head.clone().add(V(0.2, 0.15 * K(b), 0.02)), pole: V(1, 0.1, 0.3), dir: N(-0.35, 1, 0), n: V(-1, 0, 0), curl: 0.25, still: true } });
export const WORK = {
  shsMouldPick: squat({ pelvis: [0.6, 0, 0], spine: [0.48, 0.2], neck: -0.15 }, (b) => ({ 1: hand(b, 1, 0.21, 0.16, 0.46, [-0.1, -0.5, 0.8]), [-1]: hand(b, -1, -0.21, 0.16, 0.46, [0.1, -0.5, 0.8]) })),
  shsCutPick: squat({ pelvis: [0.66, 0, 0], spine: [0.48, 0.18], neck: -0.12 }, (b) => ({ 1: hand(b, 1, 0.13, 0.15, 0.44, [-0.5, -0.5, 0.6]), [-1]: hand(b, -1, -0.1, 0.2, 0.42, [0.1, -0.6, 0.7], undefined, FIST) })),
  shsChipPick: squat({}, (b) => ({ 1: hand(b, 1, 0.1, 0.36, 0.44, [-0.4, -0.7, 0.3], undefined, FIST), [-1]: hand(b, -1, -0.15, 0.54, 0.4, [0.35, -0.1, 0.8], undefined, FIST) })),
  shsDrillPick: squat({ pelvis: [0.4, 0, 0], head: [0.12, 0, 0] }, (b) => ({ 1: hand(b, 1, 0.07, 0.63, 0.42, [-0.35, 0, 0.8], [0, -1, 0], 0.4, [1, 0.2, -0.3]), [-1]: hand(b, -1, -0.3, 0.4, 0.4, [0.2, 0, 1], undefined, FIST) })),
  shsPotPick: squat({ pelvis: [0.4, 0, 0], head: [0.1, 0, 0] }, (b) => ({ 1: hand(b, 1, 0.15, 0.42, 0.44, [-0.3, -0.1, 0.9], [-1, 0, 0], 0.35), [-1]: hand(b, -1, -0.15, 0.45, 0.44, [0.3, -0.1, 0.9], [1, 0, 0], 0.35) })),
  shsStirPick: squat({ pelvis: [0.42, 0, 0] }, (b, q) => ({ 1: { wrist: q.knee[1].clone().add(V(-0.03, 0.08, 0.05)), pole: V(1, 0.3, -0.5), dir: N(0, -0.6, 0.7), n: N(0, -0.4, -1), curl: 0.5, still: true }, [-1]: hand(b, -1, -0.09, 0.5, 0.42, [0.2, -0.2, 0.8], undefined, FIST) })),
  shsGrindPick: kneel({ pelvis: [0.78, 0, 0], spine: [0.42, 0.16], neck: -0.12 }, (b) => ({ 1: hand(b, 1, 0.09, 0.23, 0.4, [-0.2, -0.45, 0.9], [0, -1, -0.3], 0.5), [-1]: hand(b, -1, -0.09, 0.23, 0.4, [0.2, -0.45, 0.9], [0, -1, -0.3], 0.5) })),
  shsWeavePick: kneel({ pelvis: [0.72, 0, 0], spine: [0.4, 0.16] }, (b) => ({ 1: hand(b, 1, 0.17, 0.25, 0.42, [-0.3, -0.3, 0.9], [0, -1, 0], 0.45), [-1]: hand(b, -1, -0.12, 0.27, 0.46, [0.2, -0.5, 0.9], [0, -1, 0], 0.8) })),
  shsReapPick: { ...POSES.bendPick, torso: (b) => ({ ...POSES.bendPick.torso(b), pelvis: [0.95, 0, 0], y: 0.8 * K(b) }), limbs: (b, sk) => ({ legs: POSES.bendPick.limbs(b, sk).legs, arms: () => ({ 1: hand(b, 1, 0.14, 0.46, 0.55, [-0.6, -0.3, 0.6], undefined, FIST), [-1]: hand(b, -1, -0.12, 0.3, 0.5, [0.5, -0.5, 0.6], undefined, FIST) }) }) },
  shsSpinSit: cross({ head: [0.16, -0.1, 0] }, (b) => ({ 1: hand(b, 1, 0.33, 0.56, 0.26, [-0.1, 0.8, 0.3], undefined, FIST, [1, -0.8, -0.3]), [-1]: hand(b, -1, -0.13, 0.52, 0.38, [0.35, -0.1, 0.8], undefined, 0.8, [-1, -0.6, -0.4]) })),
  shsEatSit: cross({ spine: [0.24, 0.12], head: [0.18, 0, 0] }, (b, q) => ({ 1: hand(b, 1, 0.1, 0.36, 0.27, [-0.8, 0.05, 0.6], [0, 1, 0], 0.3, [1, -0.7, -0.3]), [-1]: near(q, -1, 0.085, 0.045, 0.2, { pole: V(-1, -1, -0.2), dir: N(0.5, 0.45, -0.35), n: N(0.3, 0.3, -1), curl: 0.8, still: true }) })),
  shsSpin: upright({ head: [0.16, -0.12, 0] }, (b) => ({ 1: hand(b, 1, 0.31, 1.16, 0.27, [-0.1, 0.8, 0.3], undefined, FIST, [1, -0.9, -0.3]), [-1]: hand(b, -1, -0.12, 1.16, 0.36, [0.35, -0.1, 0.8], undefined, 0.8, [-1, -0.8, -0.3]) })),
  shsHaul: upright({ pelvis: [0.16, 0, 0], spine: [0.2, 0.1] }, (b) => ({ 1: hand(b, 1, 0.1, 0.86, 0.46, [-0.2, -0.1, 1], undefined, FIST), [-1]: hand(b, -1, -0.1, 0.82, 0.34, [0.2, -0.1, 1], undefined, FIST) })),
  shsJar: upright({ head: [-0.03, 0, 0] }, load),
  walkShsJar: { ...POSES.walkHeadLoad, limbs: (b, sk, o) => ({ ...POSES.walkHeadLoad.limbs(b, sk, o || {}), arms: load(b, sk) }) },
};
Object.assign(POSES, WORK);
export function build() { const g = new Group(), m = new MeshLambertMaterial({ color: '#c8b694' }); Object.keys(WORK).forEach((k, i) => { const o = new Mesh(geometryFor('man', 'kilt', k, 'near', 0), m); o.position.set((i % 5) * 1.1, 0, Math.floor(i / 5) * 1.3); g.add(o); }); return g; }
