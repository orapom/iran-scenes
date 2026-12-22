// How saffron is picked (photos 09 to 12): squatting deep on both feet, squatting with a hand on the bucket's rim, kneeling
// on the heels, or bent low over soft knees; always one hand in the flowers at the ground. Added to the people library's
// table of poses under names of the scene's own; the library's poses stay as they are. Model space as in the library's
// pose.js: metres, y up, the person faces +z, side s = +1 is their left.
import { Vector3, Group } from 'three';
import { POSES, OUTFITS, BODIES, makePeople } from '../../lib/people.js';
import { skeleton } from '../../lib/people/pose.js';
import { build as headscarf } from './headscarf.js';

export const meta = {
  id: 'saffron-fields/pick-poses', name: { fa: 'حالت‌های چیدن', en: 'Picking poses' }, kind: 'person', place: 'saffron-fields',
  made: 'code', size: { w: 3.6, d: 1, h: 1.05 }, sources: ['NOTES.md'], budget: { tris: 80000 },
};
const V = (x, y, z) => new Vector3(x, y, z), N = (x, y, z) => V(x, y, z).normalize();
const K = (b) => (b.thigh + b.shin) / 0.88;   // the body's legs against a man's
// the hand in the flowers: fingers down and forward, closing round a tube just over the soil
const reach = (b, s, x, z, y = 0.15) => ({ wrist: V(x, y, z), pole: V(s, 0.35, -0.5), dir: N(-s * 0.25, -0.75, 0.6), n: N(-s * 0.7, -0.2, -0.6), curl: 1.05, still: true });
// the other hand, loosely closed on what it has picked, by the knee
const hold = (b, sk, s) => ({ wrist: V(s * 0.15 * K(b), 0.33 * K(b), sk.sh[s].z + 0.27 * K(b)), pole: V(s, 0.15, -0.5), dir: N(-s * 0.5, -0.3, 0.7), n: N(-s * 0.4, 0.75, -0.3), curl: 0.95, still: true });

function squat(rim) {
  return {
    seated: true,
    torso: (b) => ({ y: 0.245 * K(b), off: [0, 0, -0.17 * K(b)], pelvis: [0.42, 0, 0], spine: [0.36, 0.14], neck: 0, head: [0.02, rim ? -0.12 : -0.1, 0] }),
    limbs: (b, sk) => {
      const legs = {}, k = K(b);
      // both feet flat, one a little ahead; the ankles stay clear of the seat: the library's leg creases when a knee closes further
      for (const s of [1, -1]) legs[s] = { ankle: V(s * 0.135 * k, b.ankleH, (s > 0 ? 0.11 : 0.15) * k), pole: N(s * 0.42, 0.55, 1), dir: N(s * 0.3, 0, 1), up: V(0, 1, 0) };
      return { legs, arms: (q) => ({
        [-1]: reach(b, -1, -0.06, q.sh[-1].z + 0.27 * k),
        1: rim ? { wrist: V(0.4 * k, 0.335, q.sh[1].z + 0.12), pole: V(1, 0.75, -0.8), dir: N(0.25, -0.35, 0.8), n: N(0, -1, -0.2), curl: 0.6, still: true } : hold(b, q, 1),
      }) };
    },
  };
}
const kneel = {
  seated: true,
  torso: (b) => ({ y: 0.27 * K(b), off: [0, 0, -0.17 * K(b)], pelvis: [0.55, 0, 0], spine: [0.34, 0.14], neck: 0, head: [0.0, -0.08, 0] }),
  limbs: (b, sk) => {
    const legs = {}, k = K(b);
    for (const s of [1, -1]) legs[s] = { ankle: V(s * 0.1 * k, b.ankleH * 1.05, -0.24 * k), pole: N(s * 0.3, -1, 1), dir: N(s * 0.05, -0.8, -0.6), up: N(0, 0.6, -0.8) };
    return { legs, arms: (q) => ({
      [-1]: reach(b, -1, -0.07, q.sh[-1].z + 0.25 * k, 0.14),
      1: { wrist: V(0.13, 0.24, q.sh[1].z + 0.2 * k), pole: V(1, 0, -0.6), dir: N(-0.55, -0.25, 0.75), n: N(-0.4, 0.75, -0.3), curl: 0.95, still: true },
    }) };
  },
};
const bend = {
  seated: true,
  torso: (b) => ({ y: 0.76 * K(b), off: [0, 0, -0.2 * K(b)], pelvis: [1.12, 0, 0], spine: [0.42, 0.2], neck: -0.1, head: [0.05, -0.1, 0] }),
  limbs: (b, sk) => {
    const legs = {}, k = K(b);
    for (const s of [1, -1]) legs[s] = { ankle: V(s * 0.15 * k, b.ankleH, (s > 0 ? 0.09 : -0.07) * k), pole: N(s * 0.25, 0, 1), dir: N(s * 0.25, 0, 1), up: V(0, 1, 0) };
    return { legs, arms: (q) => ({
      [-1]: reach(b, -1, -0.1, q.sh[-1].z + 0.12, 0.19),
      1: { wrist: q.knee[1].clone().add(V(0.0, 0.09, 0.05)), pole: V(1, 0.2, -0.5), dir: N(-0.15, -0.75, 0.6), n: N(0, -0.4, -1), curl: 0.55, still: true },
    }) };
  },
};
export const PICKING = { saffronSquat: squat(false), saffronSquatRim: squat(true), saffronKneel: kneel, saffronBend: bend };
for (const [k, p] of Object.entries(PICKING)) POSES[k] ??= p;
// dresses of the scene's own, from the library's garments: a hip-long tunic (a knee-long skirt tears over a knee bent this far) and a
// knee-long coat for kneeling, both for a woman with the scene's own headscarf (headscarf.js); a jumper with a wound head cloth (photo 12)
OUTFITS.saffronTunic ??= { bodies: { woman: 1 }, parts: ['manteauShort', 'trousers'] };
OUTFITS.saffronCoat ??= { bodies: { woman: 1 }, parts: ['manteau', 'trousers'] };
OUTFITS.saffronTurban ??= { bodies: { man: 1 }, parts: ['longsleeve', 'trousers', 'turban'] };

// where a hand's closed fingers are, in the person's own space: side -1 the right (picking), 1 the left
export function palm(body, pose, s) {
  const b = BODIES[body], q = skeleton(b, pose), h = q.hand[s];
  return { at: q.wrist[s].clone().addScaledVector(h.dir, b.hand.len * 0.5).addScaledVector(h.n, 0.022), dir: h.dir, n: h.n };
}

export function build() {
  const g = new Group(), names = Object.keys(PICKING);
  const c = makePeople({ palette: 'village', seed: 5, move: false, still: true, lod: { fixed: 'near' }, points: names.map((pose, i) => ({ x: (i - 1.5) * 1.1, y: 0, z: 0, rot: 0.6, scale: 1, pose, outfit: i % 2 ? 'shirt' : 'saffronTunic', body: i % 2 ? 'man' : 'woman' })) });
  g.add(c.group); names.forEach((pose, i) => { if (i % 2) return; const h = headscarf({ pose, seed: i + 1 }); h.position.x = (i - 1.5) * 1.1; h.rotation.y = 0.6; g.add(h); }); return g;
}
