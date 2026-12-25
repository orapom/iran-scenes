// More poses, added to the table in pose.js: working near the ground (as pickers in a saffron field do), standing with folded arms, with a bag, against a
// wall, taking a photo with the phone held up, carrying on the head, leading an animal. Same space as pose.js.
//   squatPick, squatRim (a hand on a bucket's rim, 0.33 m high, 0.4 m to the left), kneelPick, bendPick: the right hand in the flowers at the ground
//   armsFolded, holdBag (a bag's handles in the right hand), phoneUp, carryTray (both hands), lead (left
//   hand forward on a halter, 0.98 m up, 0.42 m ahead), leanWall (points only: a wall 0.27 m behind the middle)
import { Vector3 } from 'three';

const V = (x = 0, y = 0, z = 0) => new Vector3(x, y, z), N = (x, y, z) => V(x, y, z).normalize(), K = (b) => (b.thigh + b.shin) / 0.88, h = (b) => b.H / 1.75;
export function addPoses(POSES, { standLegs, hangArm, standY }) {
  const reach = (b, s, x, z, y = 0.15) => ({ wrist: V(x, y, z), pole: V(s, 0.35, -0.5), dir: N(-s * 0.25, -0.75, 0.6), n: N(-s * 0.7, -0.2, -0.6), curl: 1.0, pinch: true, still: true });
  const hold = (b, sk, s) => ({ wrist: V(s * 0.15 * K(b), 0.33 * K(b), sk.sh[s].z + 0.27 * K(b)), pole: V(s, 0.15, -0.5), dir: N(-s * 0.5, -0.3, 0.7), n: N(-s * 0.4, 0.75, -0.3), curl: 0.95, still: true });
  const squat = (rim, own) => ({
    seated: true,
    torso: (b) => ({ y: 0.245 * K(b), off: [0, 0, -0.17 * K(b)], pelvis: [0.42, 0, 0], spine: [0.36, 0.14], neck: 0, head: [0.02, rim ? -0.12 : -0.1, 0] }),
    limbs: (b, sk) => {
      const legs = {}, k = K(b); for (const s of [1, -1]) legs[s] = { ankle: V(s * 0.135 * k, b.ankleH, (s > 0 ? 0.11 : 0.15) * k), pole: N(s * 0.42, 0.55, 1), dir: N(s * 0.3, 0, 1), up: V(0, 1, 0) };
      return { legs, arms: own ? (q) => own(b, q) : (q) => ({ [-1]: reach(b, -1, -0.06, q.sh[-1].z + 0.27 * k), 1: rim ? { wrist: V(0.4 * k, 0.335, q.sh[1].z + 0.12), pole: V(1, 0.75, -0.8), dir: N(0.25, -0.35, 0.8), n: N(0, -1, -0.2), curl: 0.6, still: true } : hold(b, q, 1) }) };
    },
  });
  const kneel = (own) => ({
    seated: true, torso: (b) => ({ y: 0.27 * K(b), off: [0, 0, -0.17 * K(b)], pelvis: [0.55, 0, 0], spine: [0.34, 0.14], neck: 0, head: [0, -0.08, 0] }),
    limbs: (b) => { const legs = {}, k = K(b); for (const s of [1, -1]) legs[s] = { ankle: V(s * 0.1 * k, b.ankleH * 1.05, -0.24 * k), pole: N(s * 0.3, -1, 1), dir: N(s * 0.05, -0.8, -0.6), up: N(0, 0.6, -0.8) }; return { legs, arms: own ? (q) => own(b, q) : (q) => ({ [-1]: reach(b, -1, -0.07, q.sh[-1].z + 0.25 * k, 0.14), 1: { wrist: V(0.13, 0.24, q.sh[1].z + 0.2 * k), pole: V(1, 0, -0.6), dir: N(-0.55, -0.25, 0.75), n: N(-0.4, 0.75, -0.3), curl: 0.95, still: true } }) }; },
  });
  const up = (torso, arms, legs) => ({ torso: () => ({ head: [0.06, 0, 0], ...torso }), limbs: (b, sk) => ({ legs: legs ? legs(b, sk) : standLegs(b, sk), arms: arms(b, sk) }) });
  const folded = (b, sk, s) => ({ wrist: sk.spine(0.56).c.clone().add(V(-s * (s > 0 ? 0.05 : 0.06), s > 0 ? 0.012 : -0.028, (s > 0 ? 0.205 : 0.175) * h(b))), pole: V(s, -0.55, 0.1), dir: N(-s, s > 0 ? 0.16 : 0.15, s > 0 ? -0.42 : -0.3), n: s > 0 ? N(-0.42 * s, 0, -1) : V(0, 0, -1), curl: s > 0 ? 0.85 : 0.35, still: true });
  Object.assign(POSES, {
    squatPick: squat(false), squatRim: squat(true),
    kneelPick: kneel(),
    bendPick: {
      seated: true, low: false, torso: (b) => ({ y: 0.76 * K(b), off: [0, 0, -0.2 * K(b)], pelvis: [1.12, 0, 0], spine: [0.42, 0.2], neck: -0.1, head: [0.05, -0.1, 0] }),
      limbs: (b) => { const legs = {}, k = K(b); for (const s of [1, -1]) legs[s] = { ankle: V(s * 0.15 * k, b.ankleH, (s > 0 ? 0.09 : -0.07) * k), pole: N(s * 0.25, 0, 1), dir: N(s * 0.25, 0, 1), up: V(0, 1, 0) }; return { legs, arms: (q) => ({ [-1]: reach(b, -1, -0.1, q.sh[-1].z + 0.12, 0.19), 1: { wrist: q.knee[1].clone().add(V(0, 0.09, 0.05)), pole: V(1, 0.2, -0.5), dir: N(-0.15, -0.75, 0.6), n: N(0, -0.4, -1), curl: 0.55, still: true } }) }; },
    },
    armsFolded: up({ spine: [-0.03, 0.02] }, (b, sk) => ({ 1: folded(b, sk, 1), [-1]: folded(b, sk, -1) }), (b, sk) => standLegs(b, sk, 1.25, 0.2)),
    holdBag: up({ pelvis: [0, 0, -0.03], head: [0.05, 0.25, 0] }, (b, sk) => ({ 1: hangArm(b, sk, 1), [-1]: { ...hangArm(b, sk, -1, 0.02, 0.07, 0.99), curl: 1.25 } }), (b, sk) => { const l = standLegs(b, sk, 1.15, 0.2); l[1].ankle.z = 0.09; return l; }),
    phoneUp: up({ spine: [-0.04, -0.04], head: [-0.08, -0.1, 0] }, (b, sk) => ({ 1: hangArm(b, sk, 1), [-1]: { wrist: sk.neckBase.clone().add(V(-0.12, 0.09 * h(b), 0.36 * h(b))), pole: V(-1, -0.9, 0), dir: N(0.15, 1, 0.12), n: N(0.1, 0.1, -1), curl: 0.6, phone: true, still: true } }), (b, sk) => standLegs(b, sk, 1.2, 0.18)),
    carryTray: up({ spine: [-0.05, -0.02] }, (b, sk) => { const a = {}; for (const s of [1, -1]) a[s] = { wrist: sk.spine(0.32).c.clone().add(V(s * 0.17, 0, 0.3 * h(b))), pole: V(s * 0.5, -1, -0.4), dir: N(-s * 0.25, 0.05, 1), n: V(0, 1, 0), curl: 0.25, still: true }; return a; }),
    lead: up({ head: [0.04, 0.12, 0] }, (b, sk) => ({ 1: { wrist: V(0.24 * h(b), 0.98 * h(b), 0.42 * h(b)), pole: V(1, -0.8, -0.3), dir: N(-0.1, 0.05, 1), n: V(-1, 0, 0), curl: 1.2, still: true }, [-1]: hangArm(b, sk, -1) })),
    // a lance upright before the body: both hands closed round its shaft, one above the other; with a shield: the right hand on the lance, the left behind the shield's middle.
    // shaft: [x, z] where it stands, shield: its middle, for a man of 1.75 m (achaemenid.js draws them for outfits that carry them; a scene may set its own there)
    lance: { ...up({ head: [0.03, 0, 0] }, (b, sk) => Object.fromEntries([1, -1].map((s) => [s, { wrist: V(s * 0.052, s > 0 ? 1.20 : 1.08, 0.285).multiplyScalar(h(b)), pole: V(s, -0.9, -0.5), dir: N(-s * 0.30, 0.02, 1), n: N(-s, 0, -0.25), curl: 1.25, fist: true, still: true }]))), shaft: [0, 0.37] },
    shieldLance: { ...up({ head: [0.03, 0, 0] }, (b, sk) => ({ [-1]: { wrist: V(-0.226, 1.16, 0.265).multiplyScalar(h(b)), pole: V(-1, -0.9, -0.4), dir: N(0.18, 0.02, 1), n: N(1, 0, -0.2), curl: 1.25, fist: true, still: true }, 1: { wrist: V(0.225, 0.95, 0.235).multiplyScalar(h(b)), pole: V(1, -0.7, -0.6), dir: N(-0.75, 0, 0.6), n: N(-0.2, 0, 1), curl: 1.2, fist: true, still: true } })), shaft: [-0.185, 0.35], shield: [0.17, 0.93, 0.345] },
    // just standing: hands clasped before the body, hands behind the back, a hand in a trouser pocket, a hand on the hip
    handsFront: up({ spine: [0, 0.02] }, (b, sk) => Object.fromEntries([1, -1].map((s) => [s, { wrist: sk.Pc.clone().add(V(s * 0.062, 0.035 * h(b) + (s > 0 ? 0.012 : 0), (s > 0 ? 0.198 : 0.176) * h(b))), pole: V(s, -0.1, -0.75), dir: N(-s, -0.55, 0.12), n: N(0, -0.15, -1), curl: 0.7, still: true }]))),
    handsBack: up({ spine: [0.01, 0.01] }, (b, sk) => Object.fromEntries([1, -1].map((s) => [s, { wrist: sk.Pc.clone().add(V(s * 0.066, 0.05 * h(b) + (s > 0 ? 0.014 : 0), (s > 0 ? -0.182 : -0.158) * h(b))), pole: V(s, 0, -0.55), dir: N(-s, -0.5, -0.1), n: N(0, 0.1, s > 0 ? 1 : -1), curl: 0.75, still: true }]))),
    pocket: up({}, (b, sk) => ({ 1: hangArm(b, sk, 1), [-1]: { wrist: sk.Pc.clone().add(V(-0.198, 0.025, 0.055).multiplyScalar(h(b))), pole: V(-1, 0, -0.9), dir: N(0.22, -1, 0.16), n: N(1, 0, -0.1), curl: 0.2, still: true, hid: true } })),
    onHip: up({}, (b, sk) => ({ [-1]: hangArm(b, sk, -1), 1: { wrist: sk.spine(0.13).c.clone().add(V(0.228, 0.01, -0.012).multiplyScalar(h(b))), pole: V(1, 0, -0.5), dir: N(-0.42, -0.42, 0.9), n: N(-0.9, -0.1, -0.42), curl: 0.8, still: true } })),
    leanWall: { torso: (b) => ({ y: standY(b, 0.965), off: [0, 0, -0.1], pelvis: [-0.13, 0, 0], spine: [0.05, 0.06], head: [0.12, 0.2, 0] }), limbs: (b, sk) => { const l = standLegs(b, sk, 1.1, 0.15); l[1].ankle.z = 0.12; l[-1].ankle.set(-b.hipHalf, b.ankleH + 0.3 * h(b), -0.17); l[-1].dir = N(-0.05, -1, 0.2); l[-1].up = N(0, 0.2, 1); return { legs: l, arms: { 1: hangArm(b, sk, 1, 0.05), [-1]: folded(b, sk, -1) } }; } },
  });
  POSES.staff = { ...POSES.lead, limbs: (b, sk) => { const l = POSES.lead.limbs(b, sk); l.arms[1].fist = true; return l; }, shaft: [0.208, 0.515] };   // a staff in the left hand (an usher)
  // at work on the ground, squatting or kneeling, both hands at one point before the body, 0.1 m up: `workPoint(body, pose)` (pose.js) says where. The hands move a little:
  // hammer (the left hand holds the piece, the right strikes), drill (a stick rolled between both hands, or a bow), quern (both hands push the upper stone to and fro)
  const fist = (s, x, y, z, more) => ({ wrist: V(x, y, z), pole: V(s, 0.2, -0.6), curl: 1.2, fist: true, still: true, ...more });
  const WORKS = {
    Hammer: { rate: 6, up: 1, amp: { [-1]: 0.06, 1: 0 }, hands: (b, q, z, y) => ({ [-1]: fist(-1, -0.085, y + 0.19, z - 0.05, { dir: N(0.45, -0.45, 0.8), n: N(0.7, 0.6, 0) }), 1: fist(1, 0.085, y + 0.045, z - 0.06, { dir: N(-0.65, -0.35, 0.6), n: N(-0.4, -0.8, 0), fist: false, pinch: true }) }) },
    Drill: { rate: 7.5, up: 0, amp: { [-1]: 0.028, 1: -0.028 }, hands: (b, q, z, y) => Object.fromEntries([1, -1].map((s) => [s, { wrist: V(s * 0.035, y + 0.2, z - 0.085), pole: V(s, 0.1, -0.4), dir: N(-s * 0.05, -0.05, 1), n: V(-s, 0, 0), curl: 0.12, still: true }])) },
    Quern: { rate: 2.4, up: 0, amp: { [-1]: 0.075, 1: 0.075 }, hands: (b, q, z, y) => Object.fromEntries([1, -1].map((s) => [s, { wrist: V(s * 0.075, y + 0.085, z - 0.07), pole: V(s, 0.35, -0.4), dir: N(-s * 0.12, -0.35, 1), n: N(0, -1, -0.35), curl: 0.6, still: true }])) },
  };
  const Y0 = 0.1;
  for (const [k, W] of Object.entries(WORKS)) {
    const own = (dz) => (b, q) => W.hands(b, q, q.sh[1].z + dz * K(b), Y0), work = (base) => ({ rate: W.rate, up: W.up, amp: W.amp, base });
    POSES[`squat${k}`] = { ...squat(false, own(0.3)), work: work('squat') };
    POSES[`kneel${k}`] = { ...kneel(own(0.27)), work: work('kneel') };
  }
  for (const k of ['carryTray', 'lead', 'holdBag', 'staff', 'lance', 'shieldLance']) POSES[`walk${k[0].toUpperCase()}${k.slice(1)}`] = { ...POSES[k], walk: true };
}
