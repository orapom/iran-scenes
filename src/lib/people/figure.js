// One person as a geometry: the body parts that show and the clothes over them, for a body, an outfit and a pose, at
// a level of detail ('near' within ~15 m, 'far' beyond). Clothes are separate layered shells with their own folds; what
// a garment hides is not built at all (a chador hides everything but the face and the hand that holds it).
import { Vector3, Quaternion } from 'three';
import { Geo, SLOT, SW, loft, tube, drape, ell, sm, lerp, bump } from './mesh.js';
import { BODIES, torsoSec, legProf, armProf } from './body.js';
import { skeleton } from './pose.js';
import { OUTFITS } from './outfits.js';
import { hand, phone, shoe, sandal } from './extremities.js';

const V = (x = 0, y = 0, z = 0) => new Vector3(x, y, z);
const X = V(1, 0, 0), Y = V(0, 1, 0), Z = V(0, 0, 1);
export const WALK_AMP = 0.4;   // radians each way, the longest stride (gait.js)
const DRAPE_AMP = 0.17;         // the stride a walker's cloth is cut for; the shader swings it along with the legs beyond that

const LOD = {
  near: { limbN: 12, limbS: 16, torN: 24, torS: 18, headLat: 30, headLon: 40, drapeN: 60, drapeHead: 20, drapeBody: 22, fingers: true, handN: 8, ear: true },
  mid: { limbN: 9, limbS: 8, torN: 16, torS: 11, headLat: 18, headLon: 24, drapeN: 36, drapeHead: 10, drapeBody: 12, fingers: false, handN: 6, ear: true, lean: true },
  tiny: { limbN: 4, limbS: 2, torN: 6, torS: 4, headLat: 4, headLon: 6, drapeN: 10, drapeHead: 2, drapeBody: 3, fingers: false, handN: 3, ear: false, lean: true, tiny: true },
  far: { limbN: 5, limbS: 4, torN: 8, torS: 6, headLat: 6, headLon: 8, drapeN: 14, drapeHead: 3, drapeBody: 5, fingers: false, handN: 4, ear: false, lean: true },
};

// rings of a tube between arc lengths s0 and s1, with rings put exactly at both ends
function clip(R, s0, s1) {
  const at = (s) => {
    let i = 0; while (i < R.length - 2 && R[i + 1].s < s) i++;
    const A = R[i], B = R[i + 1], f = Math.min(1, Math.max(0, (s - A.s) / (B.s - A.s || 1)));
    return { c: A.c.clone().lerp(B.c, f), t: A.t.clone().lerp(B.t, f).normalize(), v: A.v.clone().lerp(B.v, f).normalize(), s, r: R.prof ? (th) => R.prof(s, th) : f < 0.5 ? A.r : B.r };
  };
  s1 = Math.min(s1, R[R.length - 1].s);
  const out = R.filter((x) => x.s > s0 + 1e-3 && x.s < s1 - 1e-3);
  if (s0 > 1e-3) out.unshift(at(s0)); else out.unshift(R[0]);
  out.push(at(s1));
  return out;
}
// a cheap, fixed "random" for folds, so each variant has its own creases
const wav = (a, b, s) => Math.sin(a * 1.0 + s) * 0.6 + Math.sin(a * 2.3 - b * 1.7 + s * 2.1) * 0.3 + Math.sin(a * 4.1 + b * 3.3 - s) * 0.1;

export function personGeometry(spec) {
  const b = BODIES[spec.body] || BODIES.man, of = OUTFITS[spec.outfit] || OUTFITS.shirt, Q = LOD[spec.lod || 'near'];
  const parts = new Set(of.parts);
  const sk = skeleton(b, spec.pose || 'stand', { hold: !!of.hold && /^(stand|walk|phone|holdChild)$/.test(spec.pose || 'stand') });
  const g = new Geo(), seed = (spec.seed ?? 1) * 1.7;
  const LF = (gg, r, n, o = {}) => loft(gg, r, n, Q.lean ? { capN: 1, ...o } : o);
  const hipY = (sk.hip[1].y + sk.hip[-1].y) / 2, kneeY = (sk.knee[1].y + sk.knee[-1].y) / 2, shY = (sk.sh[1].y + sk.sh[-1].y) / 2;
  const elbY = (sk.elbow[1].y + sk.elbow[-1].y) / 2;
  const chador = parts.has('chador') || parts.has('chadorPattern');
  const wraps = chador || parts.has('scarf');

  // ------------------------------------------------------------ limbs as tubes (for the body or clothes over it)
  const legRings = (s, ease, s0 = 0, s1 = 99) => {
    const front = sk.knee[s].clone().sub(sk.hip[s].clone().lerp(sk.ankle[s], 0.5));
    const f = front.lengthSq() > 1e-4 ? front.normalize() : Z.clone();
    const r = tube([sk.hip[s], sk.knee[s], sk.ankle[s].clone().addScaledVector(sk.ankle[s].clone().sub(sk.knee[s]).normalize(), 0.01)], (sv, th) => legProf(b, sv, th, ease(sv, th)), f, Q.limbS);
    return clip(r, s0, s1);
  };
  // the head and what sits on it, and the neck and cloth below it by half: `w` of the way with the head as it turns
  const headSw = (w = 1) => [0, SW.HEAD + w, sk.neckBase.y + 0.02, sk.neckBase.z];
  const headSwY = (P) => headSw(sm(sk.neckBase.y - 0.03, sk.neckTop.y + 0.03, P.y));
  const legSw = (s) => (info, P) => [s, (info.ring.s ?? 0) < b.thigh ? SW.THIGH : SW.SHIN, hipY, kneeY];
  const armRings = (s, ease, s0 = 0, s1 = 99) => {
    const mid = sk.sh[s].clone().lerp(sk.wrist[s], 0.5), back = sk.elbow[s].clone().sub(mid);
    const f = back.lengthSq() > 1e-4 ? back.normalize().negate() : Z.clone();
    const start = sk.sh[s].clone().add(V(-s * 0.01, 0.0, 0));
    const r = tube([start, sk.elbow[s], sk.wrist[s]], (sv, th) => armProf(b, sv, th, ease(sv, th)), f, Q.limbS);
    return clip(r, s0, s1);
  };
  const armSw = (s) => (info) => (sk.hand[s].still ? [0, 0, 0, 0] : [s, (info.ring.s ?? 0) < b.upper ? SW.ARM : SW.FORE, shY, elbY]);
  const torRings = (t0, t1, n, rfn) => {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = lerp(t0, t1, i / n), { c, q } = sk.spine(t);
      out.push({ c, t: Y.clone().applyQuaternion(q), v: Z.clone().applyQuaternion(q), s: t, r: rfn(t) });
    }
    return out;
  };
  // a garment's torso: the body's sections plus ease, hanging straight below the hips
  const garmentSec = (t, ease) => {
    const a = torsoSec(b, t), h = torsoSec(b, 0);
    return (th) => (t < 0 ? Math.max(a(th), h(th) * (1 - 0.1 * -t)) : a(th)) + ease(t, th);
  };

  // ------------------------------------------------------------ head, face, hair
  const k = b.head.hh / 0.118, maleHair = b.sex === 'm', girlHair = spec.body === 'girl' && !wraps;
  const hairT = (maleHair || girlHair) && !parts.has('cap') ? (girlHair ? 0.011 : 0.008) : 0;
  const headLocal = (p) => headDeform(p, k, hairT, girlHair);
  const toWorld = (p) => p.clone().applyQuaternion(sk.qH).add(sk.head);
  {
    const { hw, hh, hd } = b.head, rings = [], L = Q.headLat;
    for (let i = 1; i < L; i++) {
      const ph = (i / L) * Math.PI, y = -Math.cos(ph) * hh, sc = Math.sin(ph);
      rings.push({ c: V(0, y, 0), t: Y, v: Z, r: (th) => ell(hw, hd, hd * 1.04)(th) * sc });
    }
    const feat = new Map();
    LF(g, rings, Q.headLon, {
      closeStart: true, closeEnd: true, slot: SLOT.HEAD, sw: headSw(),
      deform: (P, info) => { const l = headLocal(P); info.l = l; return toWorld(l); },
      feat: (info) => [info.l.x / k, info.l.y / k, info.l.z / k],
    });
    if (Q.ear && !wraps) for (const s of [1, -1]) {   // ears
      const er = [];
      for (let i = 0; i <= 6; i++) {
        const a = i / 6, y = lerp(-0.03, 0.03, a) * k, sc = Math.sin(Math.max(0.15, a) * Math.PI) ** 0.6;
        er.push({ c: V(s * (hw * 0.93), y + 0.002, -0.012 * k + 0.006 * (a - 0.5)), t: Y, v: Z, r: (th) => ell(0.012 * k, 0.017 * k, 0.014 * k)(th) * sc });
      }
      LF(g, er.map((r) => ({ ...r, c: r.c })), 8, {
        closeStart: true, closeEnd: true, slot: SLOT.SKIN, ao: (info) => 0.85, sw: headSw(),
        deform: (P) => { const l = P.clone(); l.x += s * Math.max(0, (Math.abs(l.x) - hw * 0.93)) * 0.6; return toWorld(l); },
      });
    }
  }
  // neck
  if (!chador) {
    const a = sk.neckBase.clone().add(V(0, -0.04, -0.005).applyQuaternion(sk.qN)), c = sk.neckTop.clone().add(V(0, 0.035, -0.012).applyQuaternion(sk.qH));
    const nr = b.neckR;
    LF(g, tube([a, c], () => 0, Z.clone().applyQuaternion(sk.qN), Math.max(3, Q.limbS >> 2)).map((r) => ({ ...r, r: ell(nr[0], nr[1], nr[2]) })), Q.limbN + 2, { slot: SLOT.SKIN, sw: (i, P) => headSwY(P) });
  }

  // ------------------------------------------------------------ hands and feet
  const handsShown = new Set();
  for (const s of [1, -1]) {
    const h = sk.hand[s];
    const show = !chador || (s === 1 && of.hold && sk.wrist[1].z > 0.05 && sk.pose !== 'holdChild') || h.phone || sk.pose === 'sujud' || h.still;
    if (show) { hand(g, b, sk, s, Q, armSw(s)); handsShown.add(s); }
    if (h.phone) phone(g, b, sk, s);
  }
  for (const s of [1, -1]) (parts.has('sandals') && !sk.seated ? sandal : shoe)(g, b, sk, s, Q, [s, sk.seated ? SW.SHIN : SW.FOOT, hipY, kneeY], parts.has('bare') ? SLOT.SKIN : SLOT.SHOE);

  // ------------------------------------------------------------ bare arms and legs
  const sleeve = parts.has('tshirt') || parts.has('gown') ? 'short' : chador ? 'none' : 'long';
  if (sleeve === 'short') for (const s of [1, -1]) LF(g, armRings(s, () => 0, b.upper * 0.35, 99), Q.limbN, { slot: SLOT.SKIN, sw: armSw(s) });
  if (parts.has('shorts')) for (const s of [1, -1]) LF(g, legRings(s, () => 0, b.thigh * 0.9, 99), Q.limbN, { slot: SLOT.SKIN, sw: legSw(s) });

  // ------------------------------------------------------------ clothes
  const fold = (t, th, a = 1) => a * (0.004 * wav(th * 3, t * 9, seed) + 0.003 * wav(th * 7, t * 23, seed + 1));
  const shirtLike = (o) => {   // { t0, ease, slot, sleeves: 'long'|'short', sleeveEase, open (V of shirt showing), collar }
    const tr = torRings(o.t0, 1.0, Q.torS, (t) => garmentSec(t, (tt, th) => o.ease + 0.004 + fold(tt, th, o.fold ?? 1) + (tt < 0.25 && o.t0 < 0 ? 0.034 * sm(0.22, -0.06, tt) * (0.4 + 0.6 * Math.abs(Math.sin(th))) : 0)));
    // a collar up the neck
    const nr = b.neckR, top = sk.neckBase.clone().add(V(0, o.collarH ?? 0.03, 0).applyQuaternion(sk.qN));
    tr.push({ c: top, t: Y.clone().applyQuaternion(sk.qN), v: Z.clone().applyQuaternion(sk.qN), s: 1.06, r: ell(nr[0] + 0.012, nr[1] + 0.014, nr[2] + 0.012) });
    if (!Q.lean) LF(g, [{ ...tr[0], c: tr[0].c.clone().addScaledVector(tr[0].t, 0.006), k: 0.9 }, tr[0]], Q.torN, { slot: o.slot, ao: 0.5 });
    LF(g, tr, Q.torN, {
      slot: (info) => {
        if (!o.open) return o.slot;
        const t = info.ring.s, a = Math.abs(info.th > Math.PI ? info.th - 2 * Math.PI : info.th);
        return a < o.open(t) ? o.openSlot : o.slot;
      },
      deform: (P, info) => {
        if (o.open) { const t = info.ring.s, a = Math.abs(info.th > Math.PI ? info.th - 2 * Math.PI : info.th); const w = 1 - sm(o.open(t) - 0.08, o.open(t) + 0.02, a); if (w > 0) P.addScaledVector(info.v, -0.012 * w * Math.cos(info.th)); }
        return P;
      },
      ao: (info) => 1 - 0.25 * sm(0.2, -0.15, info.ring.s) * 0 - 0.18 * Math.max(0, -wav(info.th * 3, info.ring.s * 9, seed)) * 0.5,
    });
    if (o.sleeves) for (const s of [1, -1]) {
      const L = b.upper + b.fore, end = o.sleeves === 'short' ? b.upper * 0.45 : L - 0.012;
      const rings = armRings(s, (sv, th) => (o.sleeveEase ?? 0.012) + 0.006 * sv / L + 0.004 * Math.sin(sv * 70 + th * 2 + seed) * bump(sv, b.upper, 0.06) + 0.0025 * wav(th * 2, sv * 30, seed + s), 0, end);
      LF(g, rings, Q.limbN, { slot: o.slot, sw: armSw(s), capStart: 0.036 * (b.armR + 0.2), capN: Q.lean ? (Q.ear ? 3 : 1) : 5 });
      // the cuff turned in, so the sleeve has an edge
      const last = rings[rings.length - 1];
      if (!Q.lean) LF(g, [last, { ...last, c: last.c.clone().addScaledVector(last.t, -0.004), k: 0.82 }], Q.limbN, { slot: o.slot, sw: armSw(s), ao: 0.55 });
    }
  };
  const trousers = (o) => {   // { slot, ease, to: 'ankle'|'knee' }
    LF(g, torRings(-0.16, 0.14, Math.max(3, Q.torS >> 2), (t) => garmentSec(t, () => o.ease * 0.45)), Q.torN, { slot: o.slot, closeStart: true });
    for (const s of [1, -1]) {
      const L = b.thigh + b.shin, end = o.to === 'knee' ? b.thigh + 0.05 : L + 0.005;
      const rings = legRings(s, (sv, th) => o.ease + 0.012 * sv / L + 0.004 * Math.sin(sv * 55 + th * 3 + seed) * (bump(sv, b.thigh, 0.07) + bump(sv, L - 0.03, 0.05)) + 0.003 * wav(th * 2, sv * 20, seed - s), 0.0, end);
      LF(g, rings, Q.limbN, { slot: o.slot, sw: legSw(s), capStart: 0.05, ao: (info) => 1 - 0.2 * bump(info.ring.s ?? 0, b.thigh, 0.05) * Math.max(0, -Math.cos(info.th)) });
      const last = rings[rings.length - 1];
      if (!Q.lean) LF(g, [last, { ...last, c: last.c.clone().addScaledVector(last.t, -0.005), k: 0.82 }], Q.limbN, { slot: o.slot, sw: legSw(s), ao: 0.5 });
    }
  };
  // body points to drape cloth over (torso, arms, legs, head); walking adds the legs at both ends of a stride
  const bodyPts = (o = {}) => {
    const pts = [], add = (rings, every = 1) => { for (const r of rings) for (let j = 0; j < 12; j += every) { const th = (j / 12) * Math.PI * 2, u = V().crossVectors(r.t, r.v).normalize(), v = V().crossVectors(u, r.t); const rad = r.r(th) * (r.k ?? 1); pts.push(r.c.clone().addScaledVector(u, Math.sin(th) * rad).addScaledVector(v, Math.cos(th) * rad)); } };
    const e = o.ease ?? 0.01;
    if (o.torso !== false) add(torRings(o.t0 ?? -0.15, 1, 16, (t) => garmentSec(t, () => e)));
    if (o.arms !== false) for (const s of [1, -1]) add(armRings(s, () => e, 0, o.armTo ?? 99));
    if (o.legs !== false) for (const s of [1, -1]) {
      const lr = legRings(s, () => (o.legEase ?? e));
      add(lr);
      if (sk.walk) for (const a of [DRAPE_AMP, -DRAPE_AMP]) {
        const c = Math.cos(s * a), sn = Math.sin(s * a);
        const rot = (p) => { const dy = p.y - hipY, dz = p.z; return V(p.x, hipY + c * dy + sn * dz, -sn * dy + c * dz); };
        add(lr.map((r) => ({ ...r, c: rot(r.c), t: rot(r.c.clone().add(r.t)).sub(rot(r.c)), v: rot(r.c.clone().add(r.v)).sub(rot(r.c)) })));
      }
    }
    if (o.head !== false) {   // the head with hair, as a cloud of points
      const { hw, hh, hd } = b.head;
      for (let i = 0; i < 22; i++) for (let j = 0; j < 24; j++) {
        const ph = (i / 22) * Math.PI, th = (j / 24) * Math.PI * 2;
        const p = V(Math.sin(ph) * Math.sin(th) * hw * 1.04, -Math.cos(ph) * hh, Math.sin(ph) * Math.cos(th) * hd * 1.02);
        pts.push(toWorld(headDeform(p, k, 0)));
      }
      const nr = b.neckR[0];
      for (let i = 0; i <= 4; i++) for (let j = 0; j < 8; j++) { const th = (j / 8) * Math.PI * 2; pts.push(sk.neckBase.clone().lerp(sk.neckTop, i / 4).add(V(Math.sin(th) * nr, 0, Math.cos(th) * nr))); }
    }
    for (const s of [1, -1]) if (o.hands !== false) pts.push(sk.wrist[s].clone().addScaledVector(sk.hand[s].dir, b.hand.len * 0.45));
    return pts;
  };
  const faceWin = (top, bot, w = 0.063) => ({ H: sk.head, ax: X.clone().applyQuaternion(sk.qH), ay: Y.clone().applyQuaternion(sk.qH), az: Z.clone().applyQuaternion(sk.qH), w: w * k, top: top * k, bot: bot * k, back: 0.025 * k });
  // cloth lies on the crown of the head: points above the brow are put on an egg a little larger than the skull
  const HX = X.clone().applyQuaternion(sk.qH), HY = Y.clone().applyQuaternion(sk.qH), HZ = Z.clone().applyQuaternion(sk.qH);
  const crown = (p) => {
    const l = p.clone().sub(sk.head), x = l.dot(HX), y = l.dot(HY), z = l.dot(HZ), w = sm(0.0, 0.05, y - (z > 0 ? 0.062 * k : 0)); if (w <= 0) return p;
    const e = Math.hypot(x / (b.head.hw + 0.018), y / (b.head.hh + 0.016), z / (b.head.hd + 0.02)); return p.lerp(sk.head.clone().addScaledVector(l, 1 / e), w);
  };
  const crownTop = () => sk.head.clone().addScaledVector(HY, b.head.hh + 0.016);
  const ringsY = (top, mid, bot, nHead, nBody, head = false) => {
    const ys = [];
    for (let i = 0; i < nHead; i++) ys.push(lerp(top, mid, head ? (i / nHead) ** 1.6 : i / nHead));
    for (let i = 0; i <= nBody; i++) ys.push(lerp(mid, bot, (i / nBody) ** 1.08));
    return ys;
  };
  const clothSw = (wt) => (P, y) => [Math.min(1, Math.max(-1, P.x / 0.09)), SW.CLOTH, hipY, Math.min(1, Math.max(0, (hipY - y) / hipY)) * wt];
  // a skirt (manteau, coat, robe): drape over the hips and legs while upright; along the thighs when seated or bent
  const skirt = (o) => {   // { slot, to (fraction of the leg, 0 hip .. 1 ankle), ease, loose, open (front slit) }
    if (sk.seated || sk.pose === 'ruku') {
      for (const s of [1, -1]) {
        const end = Math.min(b.thigh + b.shin, (b.thigh + b.shin) * o.to);
        const rings = legRings(s, (sv, th) => o.ease * 1.8 + 0.02 * sv + 0.004 * wav(th * 3, sv * 15, seed + s), 0, end);
        LF(g, rings, Q.limbN, { slot: o.slot, capStart: 0.06, sw: legSw(s) });
      }
      return;
    }
    const pts = bodyPts({ arms: false, head: false, hands: false, t0: -0.15, ease: o.ease, legEase: o.legEase ?? o.ease });
    const top = sk.spine(0.12).c.y, bot = Math.max(0.03, lerp(hipY, 0, o.to));
    const ys = []; const n = Q.drapeBody;
    for (let i = 0; i <= n; i++) ys.push(lerp(top, bot, i / n));
    const c = sk.spine(0.1).c;
    drape(g, pts.filter((p) => p.y <= top + 0.02), {
      N: Q.drapeN >> 1, ys, cx: c.x, cz: c.z, openTop: true, margin: o.wrap ? (y) => 0.01 - 0.022 * (1 - sm(top - 0.02, top - 0.16, y)) : () => 0.01, loose: (y) => o.loose * sm(top, top - 0.25, y), band: 0.04,
      pleat: { depth: (y) => 0.035 * sm(top - 0.1, bot, y), seed },
      slot: o.hem ? (th, y) => (y < bot + o.hem ? SLOT.ACC : o.slot) : () => o.slot, sw: clothSw(0.95),
      // a wrapped cloth (ihram): its outer end lies over the front, and the hem runs a little uneven
      shape: o.wrap ? (th, y, r) => { const a = th > Math.PI ? th - 2 * Math.PI : th; return r + 0.013 * sm(-0.62, -0.5, a) * (1 - sm(1.2, 2.6, a)); } : undefined,
      after: o.wrap ? (p, th, y) => { p.y += sm(top - 0.3, bot, y) * (0.035 * Math.exp(-((((th > Math.PI ? th - 2 * Math.PI : th) + 0.55) / 0.3) ** 2)) + 0.014 * Math.sin(th * 2 + seed)); return p; } : o.open ? (p, th, y) => { const a = Math.abs(th > Math.PI ? th - 2 * Math.PI : th); if (a < 0.12 && y < top - 0.15) p.lerp(V(c.x, y, c.z), 0.06); return p; } : undefined,
    });
  };

  const hemT = sk.seated || sk.pose === 'ruku' ? -0.1 : 0.1;   // the body of a long garment ends where its skirt begins
  if (parts.has('shirt')) shirtLike({ t0: -0.08, ease: 0.013, slot: SLOT.TOP, sleeves: 'long' });
  if (parts.has('tshirt')) shirtLike({ t0: -0.07, ease: 0.012, slot: SLOT.TOP, sleeves: 'short', collarH: 0.012 });
  if (parts.has('longsleeve')) shirtLike({ t0: -0.06, ease: 0.012, slot: SLOT.TOP, sleeves: 'long', collarH: 0.015 });
  if (parts.has('jacket')) {
    shirtLike({ t0: -0.2, ease: 0.026, slot: SLOT.ACC, sleeves: 'long', sleeveEase: 0.02, open: (t) => 0.95 * sm(0.5, 0.97, t), openSlot: SLOT.TOP, collarH: 0.035 });
  }
  if (parts.has('coat')) {
    shirtLike({ t0: -0.12, ease: 0.03, slot: SLOT.ACC, sleeves: 'long', sleeveEase: 0.024, open: b.sex === 'm' ? (t) => 0.5 * sm(0.62, 0.98, t) : null, openSlot: SLOT.TOP, collarH: 0.05, fold: 1.4 });
    skirt({ slot: SLOT.ACC, to: 0.5, ease: 0.035, loose: 0.55, open: true });
  }
  if (parts.has('manteau')) {
    shirtLike({ t0: hemT, ease: 0.018, slot: SLOT.TOP, sleeves: 'long', sleeveEase: 0.016, collarH: 0.02 });
    skirt({ slot: SLOT.TOP, to: 0.55, ease: 0.018, legEase: 0.032, loose: 0.45, open: true });
  }
  if (parts.has('manteauShort')) {
    shirtLike({ t0: -0.1, ease: 0.016, slot: SLOT.TOP, sleeves: 'long', sleeveEase: 0.014 });
    skirt({ slot: SLOT.TOP, to: 0.3, ease: 0.02, loose: 0.4 });
  }
  if (parts.has('kameez')) {
    shirtLike({ t0: hemT, ease: 0.024, slot: SLOT.TOP, sleeves: 'long', sleeveEase: 0.022, collarH: 0.018, fold: 1.5 });
    skirt({ slot: SLOT.TOP, to: 0.52, ease: 0.022, legEase: 0.042, loose: 0.5 });
  }
  if (parts.has('robe')) {
    shirtLike({ t0: hemT, ease: 0.02, slot: SLOT.TOP, sleeves: 'long', sleeveEase: 0.018, collarH: 0.02 });
    skirt({ slot: SLOT.TOP, to: 0.93, ease: 0.02, loose: 0.6 });
  }
  // ancient dress (from Elamite statues and reliefs): a close gown with half sleeves and a long skirt with a fringed hem; a kilt
  if (parts.has('gown')) {
    shirtLike({ t0: hemT, ease: 0.013, slot: SLOT.TOP, sleeves: 'short', sleeveEase: 0.007, collarH: 0.004 });
    skirt({ slot: SLOT.TOP, to: b.sex === 'f' ? 0.985 : 0.93, ease: 0.018, legEase: b.sex === 'f' ? 0.055 : 0.03, loose: b.sex === 'f' ? 0.85 : 0.6, hem: 0.1 });
  }
  if (parts.has('kilt')) {
    LF(g, torRings(0.02, 1, Q.torS, (t) => torsoSec(b, t)), Q.torN, { slot: SLOT.SKIN });
    for (const s of [1, -1]) {
      LF(g, armRings(s, (sv) => 0.012 * bump(sv, 0.03, 0.07), 0, 99), Q.limbN, { slot: SLOT.SKIN, sw: armSw(s), capStart: 0.045 });
      if (!sk.seated) LF(g, legRings(s, () => 0, b.thigh * 0.75, 99), Q.limbN, { slot: SLOT.SKIN, sw: legSw(s) });
    }
    skirt({ slot: SLOT.TOP, to: 0.56, ease: 0.02, legEase: 0.035, loose: 0.5, hem: 0.06 });
  }
  if (parts.has('sash')) LF(g, torRings(0.07, 0.21, 3, (t) => garmentSec(t, () => 0.03)), Q.torN, { slot: SLOT.ACC2, closeStart: true, closeEnd: true });
  if (parts.has('fillet')) {   // a band round the hair
    const { hw, hh, hd } = b.head; LF(g, [0.042, 0.05, 0.062, 0.07].map((y, i) => ({ c: V(0, y * k, -0.006), t: Y, v: Z, r: (th) => ell(hw + 0.017, hd + 0.01, hd + 0.02)(th) * Math.sqrt(1 - (y * k / (hh * 1.2)) ** 2) * (i % 3 ? 1.02 : 0.97) })), Q.fingers ? 28 : Q.ear ? 16 : 8, { slot: SLOT.ACC2, sw: headSw(), deform: (P) => toWorld(P.applyAxisAngle(X, -0.12)) });
  }
  if (parts.has('coiffure')) {   // a woman's hair rolled round the head
    const { hw, hh, hd } = b.head, n = Q.fingers ? 12 : Q.ear ? 8 : 4, rings = [], up = [0.006, 0.017, 0.02, 0.016, 0.01, 0.006];
    for (let i = 0; i <= n; i++) { const f = i / n, y = lerp(0.028, 1.08 * hh, f), k5 = f * 4.999, u = lerp(up[Math.floor(k5)], up[Math.floor(k5) + 1], k5 % 1); rings.push({ c: V(0, y, -0.01), t: Y, v: Z, r: (th) => ell(hw + u, hd + u * 0.55, hd + u * 1.15)(th) * Math.sqrt(Math.max(0.05, 1 - (y / (hh * 1.13)) ** 2)) ** 0.8 + (Q.ear ? 0.0022 * Math.sin(th * 14 + y * 60) : 0) }); }
    LF(g, rings, Q.fingers ? 44 : Q.ear ? 20 : 8, { slot: SLOT.HAIR, sw: headSw(), closeEnd: true, deform: (P) => toWorld(P.applyAxisAngle(X, -0.24)), ao: (i) => (Q.ear ? 0.84 + 0.16 * Math.sin(i.th * 14 + i.ring.c.y * 60) : 1) });
    if (Q.ear) LF(g, tube([toWorld(V(0, -0.02, -hd * 0.95)), toWorld(V(0, -0.075, -hd * 1.1)), toWorld(V(0, -0.11, -hd * 0.9))], (s) => 0.034 * bump(s, 0.05, 0.05) + 0.012, Y, 8), Q.limbN, { slot: SLOT.HAIR, sw: headSw(), capStart: 0.015, capEnd: 0.02 });
  }
  if (parts.has('beard') && Q.ear) {   // a long beard, cut square
    const w = [0.05, 0.056, 0.05, 0.043, 0.038], y = [-0.05, -0.08, -0.112, -0.145, -0.17]; LF(g, w.map((r, i) => ({ c: V(0, y[i] * k, (0.036 + 0.005 * i) * k), t: Y.clone().negate(), v: Z, r: (th) => ell(r * k, 0.042 * k, 0.03 * k)(th) * (1 + 0.05 * Math.sin(th * 11 + i * 2)) })), Q.fingers ? 22 : 12, { slot: SLOT.HAIR, sw: headSw(), closeEnd: true, deform: (P) => toWorld(P), ao: (i) => 0.86 + 0.14 * Math.sin(i.th * 11 + i.ring.c.y * 90) });
  }
  if (parts.has('izar')) skirt({ slot: SLOT.TOP, to: 0.84, ease: 0.026, loose: 0.42, wrap: true });   // ihram: the wrap, waist to mid-shin
  if (parts.has('izar') && !sk.seated) for (const s of [1, -1]) LF(g, legRings(s, () => 0, (b.thigh + b.shin) * 0.62, 99), Q.limbN, { slot: SLOT.SKIN, sw: legSw(s) });   // the shins below it
  if (parts.has('rida')) {   // ihram: the shoulder cloth. In tawaf (idtiba) it goes under the right arm and over the left
    // shoulder; at all other times ('ridaBoth', and every pose but walking and standing) it covers both shoulders.
    const idt = !parts.has('ridaBoth') && (sk.pose === 'walk' || sk.pose === 'stand'), bent = sk.pose === 'ruku' || sk.pose === 'sujud';
    const from = b.upper * 0.5;   // the bare arms, below the cloth (s = -1 is the figure's right)
    for (const s of [1, -1]) if (!(idt && s === -1)) LF(g, armRings(s, () => 0, from, 99), Q.limbN, { slot: SLOT.SKIN, sw: armSw(s) });
    if (bent) shirtLike({ t0: -0.02, ease: 0.024, slot: SLOT.TOP, sleeves: 'short', sleeveEase: 0.03, collarH: 0.01, fold: 1.6 });
    else {
      if (idt) {   // the skin it leaves bare: the chest, the shoulder (rounded into the arm) and the right arm
        LF(g, torRings(0.3, 1, Q.torS, (t) => torsoSec(b, t)), Q.torN, { slot: SLOT.SKIN });
        LF(g, armRings(-1, (sv) => 0.012 * bump(sv, 0.03, 0.07), 0, 99), Q.limbN, { slot: SLOT.SKIN, sw: armSw(-1), capStart: 0.045 });
      }
      else if (Q.ear) LF(g, torRings(0.55, 1, Math.max(3, Q.torS >> 1), (t) => torsoSec(b, t)), Q.torN, { slot: SLOT.SKIN });   // the chest in the opening
      const pts = bodyPts({ arms: false, legs: false, head: false, hands: false, t0: 0.1, ease: 0.02 });
      for (const s of idt ? [1] : [1, -1]) for (const r of armRings(s, () => 0.012, 0, b.upper * 0.55)) for (let j = 0; j < 8; j++) {   // over the upper arm
        const th = (j / 8) * Math.PI * 2, u = V().crossVectors(r.t, r.v).normalize(), v = V().crossVectors(u, r.t), rad = r.r(th);
        pts.push(r.c.clone().addScaledVector(u, Math.sin(th) * rad).addScaledVector(v, Math.cos(th) * rad));
      }
      for (const r of torRings(0, 0.34, 6, (t) => garmentSec(t, () => 0.043))) for (let j = 0; j < 16; j++) { const th = (j / 16) * Math.PI * 2, u = V().crossVectors(r.t, r.v).normalize(), rad = r.r(th); pts.push(r.c.clone().addScaledVector(u, Math.sin(th) * rad).addScaledVector(r.v, Math.cos(th) * rad)); }   // clear of the wrap below
      const top = sk.neckBase.y + 0.005, bot = hipY + (idt ? 0.0 : 0.03), c = sk.neckBase.clone().lerp(sk.Pc, 0.55);
      const ys = []; for (let i = 0; i <= Q.drapeBody; i++) ys.push(lerp(top, bot, i / Q.drapeBody));
      const vee = (th) => (Q.ear ? top : 9) - 0.24 * Math.max(0, 1 - Math.abs((th > Math.PI ? th - 2 * Math.PI : th) + 0.05) / 0.68);
      // idtiba's upper edge: from below the right armpit up to the left side of the neck
      const xN = sk.neckBase.x + b.neckR[0] * 0.6, xR = sk.neckBase.x - 0.2, yR = shY - 0.2;
      const edge = (x) => lerp(yR, top, Math.min(1, Math.max(0, (x - xR) / (xN - xR))));
      drape(g, pts.filter((p) => p.y <= top + 0.03 && p.y >= bot - 0.05), {
        N: Q.fingers ? Q.drapeN : Q.ear ? 30 : Q.drapeN >> 1, ys, cx: c.x, cz: c.z, openTop: true, margin: () => 0.014, loose: (y) => 0.42 * sm(top, top - 0.2, y), band: 0.03,
        pleat: { depth: (y) => 0.045 * sm(top - 0.05, bot, y), seed: seed + 11 }, sw: clothSw(0.3),
        // over both shoulders the two ends meet in front in a V, the left one over the right
        slot: () => SLOT.TOP,
        shape: (th, y, r) => { const a = th > Math.PI ? th - 2 * Math.PI : th; if (idt) return r; const e = -0.75 * sm(top - 0.2, bot, y); return r + 0.015 * sm(e - 0.12, e, a) * (1 - sm(1.0, 2.2, a)); },
        after: idt ? (p, th, y) => { const f = sm(shY - 0.25, bot, y); p.y += f * (-0.06 * Math.sin(th) - 0.025 * Math.cos(2 * th + 1) + 0.01 * Math.sin(5 * th + seed)) ; const e = edge(p.x); if (p.y > e) { const d = p.y - e, k = Math.min(0.75, d * 5); p.y = e - d * 0.1; p.x = lerp(p.x, c.x, k); p.z = lerp(p.z, c.z, k); } return p; } : (p, th, y) => { p.y += sm(shY - 0.3, bot, y) * (0.05 * Math.cos(th - 0.8) - 0.03 * Math.sin(2 * th) + 0.012 * Math.sin(5 * th + seed)); const e = vee(th), d = p.y - e; if (d > 0) { const k = Math.min(0.8, d * 6); p.y = e - d * 0.1; p.x = lerp(p.x, c.x, k); p.z = lerp(p.z, c.z, k); } return p; },
      });
    }
  }
  if (parts.has('trousers')) trousers({ slot: SLOT.BOTTOM, ease: 0.016, to: 'ankle' });
  if (parts.has('shorts')) trousers({ slot: SLOT.BOTTOM, ease: 0.02, to: 'knee' });

  if (parts.has('aba')) {   // the cloak: from the shoulders to mid-shin, open down the front
    const pts = bodyPts({ ease: 0.035, legEase: 0.06, head: false });
    const top = sk.neckBase.y + 0.01, bot = Math.max(0.05, kneeY * 0.45);
    const c = sk.neckBase.clone().lerp(sk.Pc, 0.5);
    const ys = ringsY(top, shY - 0.08, bot, Math.max(3, Q.drapeHead >> 1), Q.drapeBody);
    drape(g, pts.filter((p) => p.y <= top + 0.03), {
      N: Q.drapeN, ys, cx: c.x, cz: c.z, openTop: true, margin: (y) => (y > shY - 0.05 ? 0.014 : 0.03), loose: (y) => 0.85 * sm(shY + 0.02, shY - 0.15, y), band: 0.05,
      pleat: { depth: (y) => 0.05 * sm(shY - 0.1, bot, y), seed: seed + 5 },
      slot: (th) => { const a = Math.abs(th > Math.PI ? th - 2 * Math.PI : th); return a < 0.16 ? SLOT.TOP : SLOT.ACC; },
      after: (p, th, y) => { const a = Math.abs(th > Math.PI ? th - 2 * Math.PI : th); const w = 1 - sm(0.12, 0.2, a); if (w > 0) p.lerp(V(c.x, y, c.z), 0.14 * w * sm(top, top - 0.12, y)); return p; },
      sw: clothSw(0.8),
    });
  }
  if (parts.has('cap')) {   // a white skullcap
    const { hw, hh, hd } = b.head, rings = [];
    for (let i = 0; i <= 6; i++) { const ph = lerp(1.15, 0.12, i / 6), y = Math.cos(ph) * hh * 1.0, sc = Math.sin(ph); rings.push({ c: V(0, y + 0.004, -0.004), t: Y, v: Z, r: (th) => ell(hw + 0.012, hd + 0.011, hd + 0.015)(th) * sc }); }
    LF(g, rings, Q.fingers ? 24 : Math.max(8, Q.headLon >> 1), { slot: SLOT.ACC2, sw: headSw(), closeEnd: true, deform: (P) => toWorld(P.applyAxisAngle(X, -0.25)) });
  }
  if (parts.has('turban')) {   // a head cloth wound round in slanting turns over a cap
    const { hw, hh, hd } = b.head, rings = [], n = Q.fingers ? 14 : Q.ear ? 9 : 4, up = [0.022, 0.036, 0.04, 0.034, 0.02, 0.004];
    for (let i = 0; i <= n; i++) { const f = i / n, y = lerp(0.03, 1.13 * hh, f), k5 = f * 4.999, u = lerp(up[Math.floor(k5)], up[Math.floor(k5) + 1], k5 % 1), sc = Math.sqrt(Math.max(0.06, 1 - (y / (hh * 1.16)) ** 2)); rings.push({ c: V(0, y, -0.006), t: Y, v: Z, r: (th) => ell(hw + u, hd + u * 0.8, hd + u)(th) * sc ** 0.75 + (Q.ear ? 0.0045 * Math.sin(y * 170 + 2.2 * Math.sin(th + 0.5) + th) : 0) }); }
    LF(g, rings, Q.fingers ? 32 : Q.ear ? 18 : 8, { slot: SLOT.ACC2, sw: headSw(), closeEnd: true, deform: (P) => toWorld(P.applyAxisAngle(X, -0.2)), ao: (i) => (Q.ear ? 0.86 + 0.14 * Math.sin(i.ring.c.y * 170 + 2.2 * Math.sin(i.th + 0.5) + i.th) : 1) });
  }
  if (girlHair) {   // a ponytail
    const a = toWorld(V(0, 0.03, -b.head.hd * 0.95)), m = toWorld(V(0, -0.06, -b.head.hd * 1.15)), e = toWorld(V(0, -0.17, -b.head.hd * 1.05));
    LF(g, tube([a, m, e], (s) => 0.022 * (1 - 0.6 * s / 0.24) + 0.004, Y, 8), Q.limbN, { slot: SLOT.HAIR, sw: headSw(), capStart: 0.02, capEnd: 0.03 });
  }
  if (parts.has('scarf')) {   // a headscarf: a hood over the hair that falls to the shoulders, longer in front
    const pts = bodyPts({ arms: false, legs: false, hands: false, t0: 0.82, ease: 0.008 }).filter((p) => p.y > sk.neckBase.y - 0.14);
    for (const p of pts) if (p.distanceTo(sk.head) < 0.2) p.addScaledVector(p.clone().sub(sk.head).normalize(), 0.012);   // hair under it
    const top = sk.head.y + b.head.hh * 1.06, bot = sk.neckBase.y - 0.1;
    const ys = ringsY(top, sk.neckTop.y - 0.01, bot, Q.drapeHead, Math.max(3, Q.drapeBody >> 2), true);
    drape(g, pts, {
      N: Q.drapeN, ys, cx: sk.head.x, cz: sk.head.z - 0.01, margin: (y) => (y > sk.neckTop.y ? 0.006 : 0.014), loose: (y) => sm(sk.neckTop.y + 0.03, sk.neckTop.y - 0.06, y) * 0.75, band: 0.012,
      pleat: { depth: (y) => 0.03 * sm(sk.neckTop.y, bot, y), seed: seed + 3 },
      topAt: crownTop(), face: faceWin(0.078, -0.128, 0.064), slot: () => SLOT.ACC, sw: (P) => headSwY(P),
      after: (p, th, y, kk) => { p = crown(p); if (kk >= ys.length - 3) { const c = Math.cos(th); p.y -= (c > 0 ? 0.09 * c * c : 0.03 * c * c) * (kk - ys.length + 4) / 3; } return p; },
    });
  }
  if (chador) {   // the chador: one bell of cloth from the crown to the ankles, the face open, held closed under the chin
    const pts = bodyPts({ ease: 0.012, legEase: 0.02 });
    const top = Math.max(...pts.map((p) => p.y)) + 0.012;
    const lowest = Math.min(...pts.map((p) => p.y));
    const bot = sk.pose === 'sitLedge' ? lowest + 0.1 : sk.seated ? 0.012 : Math.max(0.025, lowest + 0.02);
    const mid = Math.min(top - 0.05, sk.neckBase.y - 0.05);
    const ys = ringsY(top, mid, bot, Q.drapeHead + 4, Q.drapeBody, true);
    const c = sk.pose === 'ruku' || sk.pose === 'sujud' ? sk.Pc.clone().lerp(sk.neckBase, 0.5) : sk.head.clone().lerp(sk.Pc, 0.35);
    const hands = [...handsShown].map((s) => sk.wrist[s].clone().addScaledVector(sk.hand[s].dir, b.hand.len * 0.5));
    const pattern = parts.has('chadorPattern');
    drape(g, pts, {
      N: Q.drapeN, ys, cx: c.x, cz: c.z, margin: (y) => (y > sk.neckTop.y ? 0.01 : y > shY - 0.1 ? 0.018 : 0.026 + 0.045 * sm(hipY, bot, y) ** 1.5),
      loose: (y) => (y > sk.neckTop.y ? 0.4 : 1), band: 0.012,
      pleat: { depth: (y) => 0.11 * sm(shY + 0.05, bot, y) ** 0.8, seed: seed + 7 },
      topAt: crownTop(), face: faceWin(0.066, -0.125, 0.062), hands,
      slot: () => (pattern ? SLOT.PATTERN : SLOT.TOP),
      after: (p, th, y) => { const a = th > Math.PI ? th - 2 * Math.PI : th; if (Math.abs(a) < 0.08 && y < sk.neckBase.y - 0.1 && !sk.seated) p.lerp(V(c.x, y, c.z), 0.025); return crown(p); },
      sw: (P, y) => (P.y > sk.neckBase.y - 0.03 ? headSwY(P) : clothSw(0.8)(P, y)),
    });
  }
  const geo = g.build();
  geo.userData = { legLen: hipY, height: sk.head.y + b.head.hh, seated: sk.seated, walk: sk.walk };
  return geo;
}

// the head: an ellipsoid shaped into a skull, jaw and face (brow, eye sockets, nose, cheekbones, lips, chin), in the
// head's own frame scaled to a man's head (k), with hair standing off the scalp by hairT
const HAIR_FRONT = [[0, 0.064], [0.7, 0.05], [1.25, 0.034], [1.5, 0.036], [1.9, -0.025], [2.4, -0.06], [Math.PI, -0.068]];
export function hairline(th, long) {
  const a = Math.abs(th); let i = 0;
  while (i < HAIR_FRONT.length - 2 && a > HAIR_FRONT[i + 1][0]) i++;
  const [a0, y0] = HAIR_FRONT[i], [a1, y1] = HAIR_FRONT[i + 1];
  const y = y0 + (y1 - y0) * Math.min(1, Math.max(0, (a - a0) / (a1 - a0)));
  return long ? Math.min(y, a > 1.6 ? -0.11 : y) : y;
}
export function headDeform(p, k, hairT = 0, long = false) {
  let x = p.x / k, y = p.y / k, z = p.z / k;
  const ax = Math.abs(x);
  // the jaw narrows toward the chin; the back of the skull tucks in over the nape
  const low = sm(-0.005, -0.105, y);
  x *= 1 - 0.16 * low * sm(-0.07, 0.05, z);
  if (y < -0.085) y = -0.085 + (y + 0.085) * 0.6;   // a squarer chin, not a point
  if (z < 0) { const nb = sm(-0.02, -0.11, y); z *= 1 - 0.35 * nb; x *= 1 - 0.12 * nb; }
  if (y < -0.07) z += 0.02 * sm(-0.07, -0.118, y) * sm(-0.02, 0.04, z) * 0;   // (kept for tuning)
  if (z > 0) {
    const fz = 0.09 - 2.4 * x * x - (y < -0.06 ? 0.4 * (y + 0.06) ** 2 : 0);
    if (z > fz) z = fz + (z - fz) * 0.25;
    z -= 0.013 * sm(0.045, 0.115, y) * (1 - ax / 0.08);                                                   // the forehead slopes back
    z += 0.0065 * Math.exp(-(((ax - 0.03) / 0.028) ** 2 + ((y - 0.031) / 0.011) ** 2));                    // brow ridge
    z -= 0.010 * Math.exp(-(((ax - 0.032) / 0.0135) ** 2 + ((y - 0.012) / 0.0105) ** 2));                 // eye sockets
    z += 0.0048 * Math.exp(-(((ax - 0.032) / 0.0095) ** 2 + ((y - 0.011) / 0.0068) ** 2));                // the eyeballs
    const prot = y > 0.03 ? 0 : y > 0.012 ? 0.005 * (0.03 - y) / 0.018 : y > -0.028 ? lerp(0.006, 0.025, (0.012 - y) / 0.04) : y > -0.04 ? lerp(0.025, 0.009, (-0.028 - y) / 0.012) : y > -0.046 ? lerp(0.009, 0, (-0.04 - y) / 0.006) : 0;
    const wN = lerp(0.0075, 0.0145, sm(0.02, -0.036, y));
    z += prot * Math.exp(-((x / wN) ** 2));                                                                 // nose
    z += 0.0055 * Math.exp(-(((ax - 0.0135) / 0.006) ** 2 + ((y + 0.036) / 0.0065) ** 2));                // nostril wings
    z += 0.0055 * Math.exp(-(((ax - 0.046) / 0.016) ** 2 + ((y + 0.006) / 0.016) ** 2));                 // cheekbones
    z += 0.0058 * Math.exp(-(((y + 0.0515) / 0.0085) ** 2)) * Math.exp(-((x / 0.024) ** 4));               // lips
    z -= 0.0022 * Math.exp(-(((y + 0.0535) / 0.0022) ** 2)) * Math.exp(-((x / 0.021) ** 4));               // the line of the mouth
    z -= 0.003 * Math.exp(-(((y + 0.069) / 0.007) ** 2)) * Math.exp(-((x / 0.02) ** 2));                  // under the lower lip
    z += 0.007 * Math.exp(-(((y + 0.094) / 0.014) ** 2)) * Math.exp(-((x / 0.026) ** 2));                 // the chin
  }
  if (hairT > 0) {
    const th = Math.atan2(x, z), hl = hairline(th, long);
    const m = sm(hl - 0.004, hl + 0.012, y);
    if (m > 0) { const l = Math.hypot(x, y * 0.7, z) || 1; const d = hairT / k * m * (1 + 0.25 * sm(0.0, 0.1, y)); x += (x / l) * d; y += (y * 0.7 / l) * d; z += (z / l) * d; }
  }
  return new Vector3(x * k, y * k, z * k);
}
