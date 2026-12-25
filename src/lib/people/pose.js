// Poses: a skeleton for a body in a pose. The torso bends along its length (pelvis, lower back, chest), the head and
// neck turn, and the limbs reach their targets by two-bone IK (hip-knee-ankle, shoulder-elbow-wrist) with a pole that
// says where the knee or elbow points. Model space: metres, y up, the person faces +z, their left is +x (side s = +1),
// the ground is y = 0 under them (for `sitLedge`, y = 0 is the top of the ledge they sit on).
import { Vector3, Quaternion, Euler } from 'three';
import { sm } from './mesh.js';
import { brow } from './head.js';
import { addPoses } from './pose-more.js';

const V = (x = 0, y = 0, z = 0) => new Vector3(x, y, z);
const qe = (x = 0, y = 0, z = 0) => new Quaternion().setFromEuler(new Euler(x, y, z, 'YXZ'));
const nrm = (x, y, z) => V(x, y, z).normalize();

// two-bone IK: from a toward c with bone lengths l1, l2, the middle joint bending toward `pole` (a direction)
export function ik(a, c, l1, l2, pole) {
  const d = c.clone().sub(a); let L = d.length();
  const dir = d.normalize(); L = Math.min(L, (l1 + l2) * 0.9995); L = Math.max(L, Math.abs(l1 - l2) + 1e-3);
  const x = (l1 * l1 - l2 * l2 + L * L) / (2 * L), h = Math.sqrt(Math.max(0, l1 * l1 - x * x));
  const p = pole.clone().addScaledVector(dir, -pole.dot(dir)).normalize();
  return { mid: a.clone().addScaledVector(dir, x).addScaledVector(p, h), end: a.clone().addScaledVector(dir, L) };
}

// ---------------------------------------------------------------- the poses
// torso: { y (pelvis centre height), off: [x,y,z], pelvis: [pitch, yaw, roll], spine: [lower, upper], neck, head: [pitch, yaw, roll] }
// limbs(b, sk) → { legs: { [s]: { ankle, pole, dir, up } }, arms: { [s]: { wrist, pole, dir?, n, curl, still? } } }
// Pitch > 0 bends forward. Hands: dir = where the fingers point, n = the way the palm faces, curl 0 (flat) .. 1 (fist).
const standY = (b, k = 0.985) => b.ankleH + k * (b.thigh + b.shin) + b.pelvisUp;
const hangArm = (b, sk, s, fwd = 0.03, out0 = 0.045, k = 0.965, out = out0 + (sk.wide ? 0.034 : 0)) => ({   // (wide: over a skirt)
  wrist: sk.sh[s].clone().add(V(s * out, -(b.upper + b.fore) * k, fwd)), pole: V(s * 0.25, 0, -1), n: nrm(-s, 0, -0.35), curl: 0.6, relax: true,
});
const standLegs = (b, sk, spread = 1.04, toe = 0.13) => {
  const legs = {};
  for (const s of [1, -1]) legs[s] = { ankle: V(s * b.hipHalf * spread, b.ankleH, 0.02), pole: V(0, 0, 1), dir: nrm(s * toe, 0, 1), up: V(0, 1, 0) };
  return legs;
};
// a woman in a chador holds it closed under her chin with her left hand
const holdChador = (b, sk, o, s = 1) => ({
  wrist: sk.neckBase.clone().add(o?.drape === 1 ? V(s * 0.09, -0.24, 0.145) : V(s * 0.075, -0.15, 0.115)), pole: V(s * 0.75, -1, -0.15), dir: nrm(-s * 0.8, 0.62, 0.18), n: V(-s * 0.25, 0, -1), curl: 1.45, grip: true, fist: true, holds: true, still: true,
});
// under a chador (drape 1..3, see cloth.js): one arm bent across the waist, both folded, or both hands met in front
const across = (b, sk, s, y, z = 0.17) => ({ wrist: sk.Pc.clone().add(V(s * 0.045, b.T * y, z * b.H / 1.62)), pole: V(s * 0.7, -0.7, -0.4), dir: nrm(-s, 0.1, 0.2), n: V(0, 0, -1), curl: 0.8, still: true, under: true });
const chadorArms = (b, sk, o, stand) => (o.drape === 1 ? { 1: holdChador(b, sk, o), [-1]: across(b, sk, -1, 0.34) } : o.drape === 2 ? { 1: across(b, sk, 1, 0.42, 0.19), [-1]: across(b, sk, -1, 0.36) } : o.drape === 3 ? { 1: across(b, sk, 1, 0.24, 0.2), [-1]: across(b, sk, -1, 0.26, 0.2) } : stand);

export const POSES = {
  stand: {
    torso: () => ({ head: [0.06, 0, 0] }),
    limbs: (b, sk, o) => ({ legs: standLegs(b, sk), arms: chadorArms(b, sk, o, { 1: o.hold ? holdChador(b, sk) : hangArm(b, sk, 1), [-1]: hangArm(b, sk, -1) }) }),
  },
  walk: {   // the neutral stance; the shader swings legs and arms (a stride is drawn even when still)
    walk: true,
    torso: () => ({ y: -0.004, spine: [0.04, 0], head: [0.04, 0, 0] }),
    limbs: (b, sk, o) => ({ legs: standLegs(b, sk, 0.92, 0.08), arms: chadorArms(b, sk, o, { 1: o.hold ? holdChador(b, sk) : hangArm(b, sk, 1, 0.05, 0.042, 0.955), [-1]: hangArm(b, sk, -1, 0.05, 0.042, 0.955) }) }),
  },
  phone: {
    torso: () => ({ spine: [0.02, 0.06], neck: 0.25, head: [0.42, 0, 0] }),
    limbs: (b, sk, o) => ({
      legs: standLegs(b, sk, 1.15, 0.18),
      arms: {
        1: o.hold ? holdChador(b, sk) : hangArm(b, sk, 1),
        [-1]: { wrist: sk.neckBase.clone().add(V(-0.06, -0.3 * b.T / 0.5, 0.26 * b.H / 1.75)), pole: V(-1, -0.8, -0.4), dir: nrm(0.25, 0.55, 1), n: nrm(0.15, 0.75, -0.6), curl: 0.55, phone: true },
      },
    }),
  },
  prayStand: {   // qiyam: upright, head bowed, arms straight at the sides
    torso: () => ({ neck: 0.12, head: [0.3, 0, 0] }),
    limbs: (b, sk) => ({ legs: standLegs(b, sk, 1.0, 0.05), arms: { 1: hangArm(b, sk, 1, 0.06, 0.03), [-1]: hangArm(b, sk, -1, 0.06, 0.03) } }),
  },
  ruku: {   // bowing: the back level, hands on the knees, legs straight
    torso: (b) => ({ y: standY(b, 0.975) - 0.02, off: [0, 0, -0.1], pelvis: [1.0, 0, 0], spine: [0.35, 0.12], neck: -0.05, head: [0.05, 0, 0] }),
    limbs: (b, sk) => {
      const legs = standLegs(b, sk, 1.05, 0.05);
      for (const s of [1, -1]) legs[s].ankle.z = 0.04;
      return { legs, arms: (sk2) => ({ 1: onKnee(b, sk2, 1), [-1]: onKnee(b, sk2, -1) }) };
    },
  },
  sujud: {   // prostration: forehead, palms, knees and toes on the ground (prostrate, below, finds the bend that brings them there)
    seated: true, floor: true,
    torso: (b) => prostrate(b),
    limbs: (b, sk) => {
      const legs = {}, arms = {}, dir = nrm(0, -1, -0.16), up = nrm(0, -0.16, 1), bend = 1.22, foot = { dir, up, bend };
      const h = -Math.min(...[0, 0.5, 1].map((x) => soleAt(b, foot, b.foot.len * (0.76 + 0.24 * x)).p.y)) + 0.004;   // the ankle: as high as the foot on its toes lifts it
      for (const s of [1, -1]) {
        const K = V(sk.hip[s].x, KNEE(b), sk.hip[s].z + b.thigh * Math.sin(LEAN)), y = h - K.y;   // the knee under the hip and a little before it
        legs[s] = { ankle: V(s * b.hipHalf * 0.96, h, K.z - Math.sqrt(b.shin * b.shin - y * y)), pole: V(0, -0.3, 1), dir, up, bend };
        const k = b.hand.len / 0.19;   // the palms flat on the ground beside the face
        arms[s] = { wrist: V(s * (b.shoulder + 0.075 * k), b.hand.th * 0.5 + 0.0055 * k, BOW * b.H / 1.75 - 0.105 * k - (b.age === 'child' ? 0.01 : 0)), pole: V(s * 0.42, 1.2, -0.9), dir: nrm(-s * 0.16, 0, 1), n: V(0, -1, 0), curl: 0 };
      }
      return { legs, arms };
    },
  },
  sitCross: {   // on the ground, legs crossed, hands on the knees
    seated: true,
    torso: () => ({ y: 0.115, pelvis: [-0.08, 0, 0], spine: [0.16, 0.08], neck: 0.05, head: [0.12, 0, 0] }),
    limbs: (b, sk) => {
      const legs = {}, L = b.thigh + b.shin;
      for (const s of [1, -1]) legs[s] = { ankle: V(-s * 0.1 * L / 0.88, 0.055 + (s > 0 ? 0 : 0.03), 0.3 * L / 0.88 + (s > 0 ? 0 : 0.05)), pole: nrm(s, 0.25, 0.55), dir: nrm(-s, -0.15, 0.35), up: nrm(s * 0.6, 0.5, 0.5) };
      return { legs, arms: (sk2) => ({ 1: onKnee(b, sk2, 1, 0.07, sk2.lap), [-1]: onKnee(b, sk2, -1, 0.07, sk2.lap) }) };
    },
  },
  sitLedge: {   // sitting on a ledge (y = 0 is its top), thighs forward, shins hanging, hands on the thighs
    seated: true,
    torso: () => ({ y: 0.1, pelvis: [-0.1, 0, 0], spine: [0.18, 0.08], neck: 0.05, head: [0.1, 0, 0] }),
    limbs: (b, sk) => {
      const legs = {};
      for (const s of [1, -1]) legs[s] = { ankle: V(s * b.hipHalf * 1.25, sk.hip[s].y - 0.03 - b.shin, b.thigh * 0.97 + 0.04), pole: nrm(0, 1, 1), dir: nrm(s * 0.12, -0.25, 1), up: nrm(0, 1, 0.25) };
      const arms = {};
      for (const s of [1, -1]) arms[s] = { wrist: sk.hip[s].clone().add(V(s * 0.005, 0.11, 0.24 * b.thigh / 0.45)), pole: V(s * 0.5, 0, -1), dir: nrm(0, -0.35, 1), n: V(0, -1, 0), curl: 0.5 };
      return { legs, arms };
    },
  },
  lean: {   // leaning on a railing in front (its top 1.0 m high, 0.42 m ahead), forearms on it
    torso: (b) => ({ y: standY(b, 0.97), off: [0, 0, -0.06], pelvis: [0.18, 0, 0], spine: [0.22, 0.12], neck: -0.1, head: [-0.08, 0.15, 0] }),
    limbs: (b, sk) => {
      const legs = standLegs(b, sk, 1.08, 0.15);
      legs[1].ankle.z = -0.1; legs[-1].ankle.set(-0.02, b.ankleH + 0.02, 0.02); legs[-1].dir = nrm(0.3, -0.5, 1);
      const arms = {}, top = Math.min(1.0, b.H * 0.6) + 0.02;
      for (const s of [1, -1]) arms[s] = { wrist: V(s * 0.08, top + 0.03, 0.47), pole: V(s * 0.6, -1, -0.2), dir: nrm(-s, 0, 0.6), n: V(0, -1, 0), curl: 0.6 };
      return { legs, arms };
    },
  },
  holdChild: {   // an adult walking or standing with a child on their left, holding its right hand
    torso: () => ({ head: [0.1, 0.25, 0] }),
    limbs: (b, sk, o) => ({
      legs: standLegs(b, sk),
      arms: { 1: { wrist: V(0.3, 0.74, 0.06), pole: V(1, 0, -0.6), dir: nrm(0.35, -1, 0.1), n: V(1, 0, 0), curl: 0.75, still: true }, [-1]: o.hold ? holdChador(b, sk, o, -1) : hangArm(b, sk, -1) },
    }),
  },
  holdParent: {   // a child, its right hand up in its parent's left hand (the parent 0.44 m to its right)
    torso: () => ({ head: [-0.1, -0.2, 0] }),
    limbs: (b, sk) => ({ legs: standLegs(b, sk), arms: { 1: hangArm(b, sk, 1), [-1]: { wrist: V(-0.13, 0.77, 0.07), pole: V(-1, -0.3, -0.5), dir: nrm(-0.3, 1, 0.1), n: V(-1, 0, 0), curl: 0.75, still: true } } }),
  },
};
// ---------------------------------------------------------------- forehead to the ground
// where the forehead comes down before the person's own point, on a man of 1.75 m; how high it rests: on the top of a clay tablet
export const BOW = 0.53, REST = 0.02;
const FACE = 1.87, LEAN = 0.14, KNEE = (b) => 0.05 * b.legR + 0.009;   // the head's turn from upright (the brow lowest, the nose just clear); the thigh's lean; the knee's middle above the ground
const BENT = new WeakMap();
function prostrate(b) {
  if (BENT.has(b)) return BENT.get(b);
  const p = 1.72, pel = [p, 0, 0], hipY = KNEE(b) + b.thigh * Math.cos(LEAN), y = hipY + b.pelvisUp * Math.cos(p) + 0.012 * Math.sin(p), B = brow(b);
  const tor = (x) => { const lower = 0.55 * x, upper = 0.45 * x, neck = -0.16, rest = p + lower + upper + b.stoop + neck + b.neckFwd * 0.2; return { y, off: [0, 0, 0], pelvis: pel, spine: [lower, upper], neck, head: [FACE - rest, 0, 0] }; };
  const low = (T) => { const f = frames(b, T); return B.map((q) => q.clone().applyQuaternion(f.qH).add(f.head)).reduce((m, q) => (q.y < m.y ? q : m)); };
  let lo = -0.6, hi = 1.6; for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2; if (low(tor(m)).y > REST) lo = m; else hi = m; }
  const T = tor((lo + hi) / 2); T.off = [0, 0, (b.age === 'child' ? BOW * b.H / 1.75 : BOW) - low(T).z]; BENT.set(b, T); return T;
}
// a clay tablet's place before someone at prayer, metres along the way they face (times the person's scale): under the forehead, or where it will come down
export const tabletAt = (b, pose) => (pose === 'sujud' ? (b.age === 'child' ? BOW * b.H / 1.75 : BOW) : (/^(prayStand|ruku)$/.test(pose) ? 0.95 * (b.age === 'child' ? b.H / 1.75 : 1) : null));
// the sole of a foot, from the back of the heel forward: the point `x` metres along it (from the ankle), and the foot's own directions there. `bend`: the toes turned up from the ball
export function soleAt(b, foot, x) {
  const { dir, up, bend = 0 } = foot, k = b.foot.len / 0.265, p = V().addScaledVector(up, -b.ankleH * 0.98).addScaledVector(dir, -0.055 * k), B = b.foot.len * 0.7, r = 0.02 * k;
  if (!bend || x <= B) return { p: p.addScaledVector(dir, x), d: dir.clone(), u: up.clone() };
  const L = r * bend, a = Math.min(bend, (x - B) / r), at = (q) => dir.clone().multiplyScalar(Math.cos(q)).addScaledVector(up, Math.sin(q)), nm = (q) => up.clone().multiplyScalar(Math.cos(q)).addScaledVector(dir, -Math.sin(q));
  p.addScaledVector(dir, B).addScaledVector(up, r).addScaledVector(nm(a), -r); if (x > B + L) p.addScaledVector(at(bend), x - B - L);
  return { p, d: at(a), u: nm(a) };
}
const PALM_IN = (s) => V(-s, 0, 0);
Object.assign(POSES, {
  talk: {   // speaking: one forearm raised with the hand open, the other arm hanging, the weight on one leg
    torso: () => ({ pelvis: [0, 0.08, 0.02], spine: [0.02, 0.02], head: [0.05, -0.14, 0.03] }),
    limbs: (b, sk) => { const legs = standLegs(b, sk, 1.12, 0.24); legs[1].ankle.z = 0.1; return { legs, arms: { 1: hangArm(b, sk, 1), [-1]: { wrist: sk.sh[-1].clone().add(V(-0.05, -0.2 * b.H / 1.75, 0.27 * b.H / 1.75)), pole: V(-0.7, -1, -0.5), dir: nrm(0.1, 0.35, 1), n: nrm(0.7, 0.7, 0), curl: 0.3, still: true } } }; },
  },
  worship: {   // both forearms raised before the face, palms to each other
    torso: () => ({ spine: [0.03, 0.02], head: [0.04, 0, 0] }),
    limbs: (b, sk) => ({ legs: standLegs(b, sk, 0.95, 0.08), arms: Object.fromEntries([1, -1].map((s) => [s, { wrist: sk.neckBase.clone().add(V(s * 0.15, -0.02, 0.3 * b.H / 1.75)), pole: V(s * 0.5, -1, -0.3), dir: nrm(0, 1, 0.2), n: PALM_IN(s), curl: 0.12, still: true }])) }),
  },
  carry: {   // a load held before the body in both hands: its middle at 0.6 of the height, 0.3 m ahead
    torso: () => ({ spine: [-0.05, -0.03], head: [0.08, 0, 0] }),
    limbs: (b, sk) => ({ legs: standLegs(b, sk, 1.05, 0.12), arms: Object.fromEntries([1, -1].map((s) => [s, { wrist: V(s * 0.17, b.H * 0.575, 0.25 * b.H / 1.75), pole: V(s * 0.6, -0.4, -1), dir: nrm(-s * 0.25, -0.1, 1), n: nrm(-s, 0.35, 0), curl: 0.3, still: true }])) }),
  },
  headLoad: {   // a load on the head, steadied by one hand
    torso: () => ({ head: [-0.03, 0, 0] }),
    limbs: (b, sk) => ({ legs: standLegs(b, sk), arms: { 1: hangArm(b, sk, 1), [-1]: { wrist: sk.head.clone().add(V(-0.19, 0.15 * b.H / 1.75, 0.02)), pole: V(-1, 0.1, 0.3), dir: nrm(0.35, 1, 0), n: V(1, 0, 0), curl: 0.25, still: true } } }),
  },
});
POSES.walkChild = { ...POSES.holdChild, walk: true };
POSES.walkParent = { ...POSES.holdParent, walk: true };
POSES.walkCarry = { ...POSES.carry, walk: true }; POSES.walkHeadLoad = { ...POSES.headLoad, walk: true };
addPoses(POSES, { standLegs, hangArm, standY });
// (lap: with cloth over the knees the hands lie on it, a little higher and further back)
const onKnee = (b, sk, s, up = 0.06, lap = false) => ({ wrist: sk.knee[s].clone().add(V(-s * (lap ? 0.045 : 0.02), up + (lap ? 0.045 : 0), lap ? -0.005 : 0.04)), pole: V(s * 0.4, 0, -1), dir: lap ? nrm(-s * 0.25, -0.42, 0.85) : nrm(0, -0.8, 0.6), n: nrm(0, -0.4, -1), curl: 0.55 });

// where the hands of someone at work (squatHammer ... kneelQuern) meet, in the figure's own frame at scale 1; and how far a hand is from its place at a moment (s: 1 left, -1 right), for tools that go with it
export function workPoint(b, pose) { const sk = skeleton(b, pose), k = (b.thigh + b.shin) / 0.88; return new Vector3(0, 0.1, sk.sh[1].z + (POSES[pose].work.base === 'squat' ? 0.3 : 0.27) * k); }
export function workMove(pose, s, t, phase = 0) { const W = POSES[pose].work, d = W.amp[s] * Math.sin(phase + t * W.rate); return W.up ? new Vector3(0, d, 0) : new Vector3(0, 0, d); }

// ---------------------------------------------------------------- the skeleton
function frames(b, tor) {   // trunk, neck and head of a body, bent as `tor` says
  const T = b.T;
  const Pc = V(0, tor.y ?? standY(b), 0); if (tor.y !== undefined && tor.y < 0.0) Pc.y = standY(b) + tor.y;
  if (tor.off) Pc.add(V(...tor.off));
  const pel = tor.pelvis || [0, 0, 0], sp = tor.spine || [0, 0];
  const qP = qe(pel[0], pel[1], pel[2]);
  const bend = (t) => sp[0] * sm(0.1, 0.42, t) + sp[1] * sm(0.42, 0.82, t) + b.stoop * sm(0.45, 0.95, t);
  // the spine as a table of points and frames, t = -0.2 .. 1 in steps of 0.02
  const tab = [];
  for (let i = 0; i <= 60; i++) {
    const t = -0.2 + i * 0.02, q = qP.clone().multiply(qe(bend(Math.max(0, t)), 0, 0));
    tab.push({ t, q });
  }
  const p0 = 10;   // index of t = 0
  tab[p0].c = Pc.clone();
  for (let i = p0 + 1; i < tab.length; i++) tab[i].c = tab[i - 1].c.clone().add(V(0, 0.02 * T, 0).applyQuaternion(tab[i - 1].q.clone().slerp(tab[i].q, 0.5)));
  for (let i = p0 - 1; i >= 0; i--) tab[i].c = tab[i + 1].c.clone().add(V(0, -0.02 * T, 0).applyQuaternion(qP));
  const spine = (t) => {
    const x = Math.min(59.999, Math.max(0, (t + 0.2) / 0.02)), i = Math.floor(x), f = x - i, A = tab[i], B = tab[i + 1];
    return { c: A.c.clone().lerp(B.c, f), q: A.q.clone().slerp(B.q, f) };
  };
  const top = spine(1), sh = {}, hip = {};
  const shT = spine(0.86);
  for (const s of [1, -1]) {
    sh[s] = shT.c.clone().add(V(s * b.shoulder * 0.885, -0.021 * T / 0.5, -0.012).applyQuaternion(shT.q));
    hip[s] = Pc.clone().add(V(s * b.hipHalf, -b.pelvisUp, 0.012).applyQuaternion(qP));
  }
  const qN = top.q.clone().multiply(qe((tor.neck || 0) + b.neckFwd, 0, 0));
  const neckBase = top.c.clone(), neckTop = neckBase.clone().add(V(0, b.neck, 0).applyQuaternion(qN));
  const hd = tor.head || [0, 0, 0];
  const qH = qN.clone().multiply(qe(hd[0] - b.neckFwd * 0.8, hd[1], hd[2]));
  const head = neckTop.clone().add(V(0, b.head.hh * 0.5, 0.012).applyQuaternion(qH));
  return { Pc, qP, spine, neckBase, neckTop, qN, qH, head, sh, hip };
}
export function skeleton(b, poseName, opt = {}) {
  const P = POSES[poseName] || POSES.stand, { Pc, qP, spine, neckBase, neckTop, qN, qH, head, sh, hip } = frames(b, P.torso(b));
  const sk = { b, pose: poseName, P, Pc, qP, spine, neckBase, neckTop, qN, qH, head, sh, hip, knee: {}, ankle: {}, foot: {}, elbow: {}, wrist: {}, hand: {}, lap: !!opt?.lap, wide: !!opt?.wide };
  const lim = P.limbs(b, sk, opt);
  for (const s of [1, -1]) {
    const L = lim.legs[s], r = ik(hip[s], L.ankle, b.thigh, b.shin, L.pole);
    sk.knee[s] = r.mid; sk.ankle[s] = r.end; sk.foot[s] = { dir: L.dir.clone().normalize(), up: L.up.clone().normalize(), bend: L.bend || 0 };
  }
  const arms = typeof lim.arms === 'function' ? lim.arms(sk) : lim.arms;
  for (const s of [1, -1]) {
    const A = arms[s], r = ik(sh[s], A.wrist, b.upper, b.fore, A.pole);
    sk.elbow[s] = r.mid; sk.wrist[s] = r.end;
    const fdir = r.end.clone().sub(r.mid).normalize();
    const dir = (A.dir || fdir).clone().normalize();
    const n = A.n.clone().addScaledVector(dir, -A.n.dot(dir)).normalize();
    sk.hand[s] = { dir, n, curl: A.curl ?? 0.4, still: !!A.still, phone: !!A.phone, holds: !!A.holds, under: !!A.under, pinch: !!A.pinch, grip: !!A.grip, fist: !!A.fist, relax: !!A.relax, hid: !!A.hid };
  }
  sk.seated = !!P.seated; sk.floor = !!P.floor; sk.walk = !!P.walk;
  return sk;
}
