// One person as a geometry: the body parts that show and the clothes over them, for a body, an outfit and a pose, at
// a level of detail ('near' within ~15 m, 'far' beyond). Clothes are separate layered shells with their own folds; what
// a garment hides is not built at all (a chador hides everything but the face and the hand that holds it).
import { Vector3, Quaternion } from 'three';
import { Geo, SLOT, SW, loft, tube, drape, ell, sm, lerp, bump } from './mesh.js';
import { BODIES, torsoSec, legProf, armProf } from './body.js';
import { skeleton } from './pose.js';
import { OUTFITS } from './outfits.js';

const V = (x = 0, y = 0, z = 0) => new Vector3(x, y, z);
const X = V(1, 0, 0), Y = V(0, 1, 0), Z = V(0, 0, 1);
export const WALK_AMP = 0.4;   // radians each way, the leg swing a stride is drawn with (shader uses the same)

const LOD = {
  near: { limbN: 12, limbS: 16, torN: 24, torS: 18, headLat: 30, headLon: 40, drapeN: 60, drapeHead: 20, drapeBody: 22, fingers: true, handN: 8, ear: true },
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
      closeStart: true, closeEnd: true, slot: SLOT.HEAD,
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
        closeStart: true, closeEnd: true, slot: SLOT.SKIN, ao: (info) => 0.85,
        deform: (P) => { const l = P.clone(); l.x += s * Math.max(0, (Math.abs(l.x) - hw * 0.93)) * 0.6; return toWorld(l); },
      });
    }
  }
  // neck
  if (!chador) {
    const a = sk.neckBase.clone().add(V(0, -0.04, -0.005).applyQuaternion(sk.qN)), c = sk.neckTop.clone().add(V(0, 0.035, -0.012).applyQuaternion(sk.qH));
    const nr = b.neckR;
    LF(g, tube([a, c], () => 0, Z.clone().applyQuaternion(sk.qN), Math.max(3, Q.limbS >> 2)).map((r) => ({ ...r, r: ell(nr[0], nr[1], nr[2]) })), Q.limbN + 2, { slot: SLOT.SKIN });
  }

  // ------------------------------------------------------------ hands and feet
  const handsShown = new Set();
  for (const s of [1, -1]) {
    const h = sk.hand[s];
    const show = !chador || (s === 1 && of.hold && sk.wrist[1].z > 0.05 && sk.pose !== 'holdChild') || h.phone || sk.pose === 'sujud' || h.still;
    if (show) { hand(g, b, sk, s, Q, armSw(s)); handsShown.add(s); }
    if (h.phone) phone(g, b, sk, s);
  }
  for (const s of [1, -1]) shoe(g, b, sk, s, Q, legSw(s), parts.has('bare') ? SLOT.SKIN : SLOT.SHOE);

  // ------------------------------------------------------------ bare arms and legs
  const sleeve = parts.has('tshirt') ? 'short' : chador ? 'none' : 'long';
  if (sleeve === 'short') for (const s of [1, -1]) LF(g, armRings(s, () => 0, b.upper * 0.35, 99), Q.limbN, { slot: SLOT.SKIN, sw: armSw(s) });
  if (parts.has('shorts')) for (const s of [1, -1]) LF(g, legRings(s, () => 0, b.thigh * 0.9, 99), Q.limbN, { slot: SLOT.SKIN, sw: legSw(s) });

  // ------------------------------------------------------------ clothes
  const fold = (t, th, a = 1) => a * (0.004 * wav(th * 3, t * 9, seed) + 0.003 * wav(th * 7, t * 23, seed + 1));
  const shirtLike = (o) => {   // { t0, ease, slot, sleeves: 'long'|'short', sleeveEase, open (V of shirt showing), collar }
    const tr = torRings(o.t0, 1.0, Q.torS, (t) => garmentSec(t, (tt, th) => o.ease + 0.004 + fold(tt, th, o.fold ?? 1) + (tt < 0.25 ? 0.034 * sm(0.22, -0.06, tt) * (0.4 + 0.6 * Math.abs(Math.sin(th))) : 0)));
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
      LF(g, rings, Q.limbN, { slot: o.slot, sw: armSw(s), capStart: 0.018 * (b.armR + 0.3) });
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
      if (sk.walk) for (const a of [WALK_AMP, -WALK_AMP]) {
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
  const ringsY = (top, mid, bot, nHead, nBody) => {
    const ys = [];
    for (let i = 0; i < nHead; i++) ys.push(lerp(top, mid, i / nHead));
    for (let i = 0; i <= nBody; i++) ys.push(lerp(mid, bot, (i / nBody) ** 1.08));
    return ys;
  };
  const clothSw = (wt) => (P, y) => [Math.sign(P.x), SW.CLOTH, hipY, Math.min(1, Math.max(0, (hipY - y) / hipY)) * wt];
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
    const pts = bodyPts({ arms: false, head: false, hands: false, t0: -0.15, ease: o.ease, legEase: o.ease });
    const top = sk.spine(0.12).c.y, bot = Math.max(0.03, lerp(hipY, 0, o.to));
    const ys = []; const n = Q.drapeBody;
    for (let i = 0; i <= n; i++) ys.push(lerp(top, bot, i / n));
    const c = sk.spine(0.1).c;
    drape(g, pts.filter((p) => p.y <= top + 0.02), {
      N: Q.drapeN >> 1, ys, cx: c.x, cz: c.z, openTop: true, margin: () => 0.01, loose: (y) => o.loose * sm(top, top - 0.25, y), band: 0.04,
      pleat: { depth: (y) => 0.035 * sm(top - 0.1, bot, y), seed },
      slot: () => o.slot, sw: clothSw(0.75),
      after: o.open ? (p, th, y) => { const a = Math.abs(th > Math.PI ? th - 2 * Math.PI : th); if (a < 0.12 && y < top - 0.15) p.lerp(V(c.x, y, c.z), 0.06); return p; } : undefined,
    });
  };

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
    shirtLike({ t0: -0.1, ease: 0.018, slot: SLOT.TOP, sleeves: 'long', sleeveEase: 0.016, collarH: 0.02 });
    skirt({ slot: SLOT.TOP, to: 0.55, ease: 0.022, loose: 0.45, open: true });
  }
  if (parts.has('manteauShort')) {
    shirtLike({ t0: -0.1, ease: 0.016, slot: SLOT.TOP, sleeves: 'long', sleeveEase: 0.014 });
    skirt({ slot: SLOT.TOP, to: 0.3, ease: 0.02, loose: 0.4 });
  }
  if (parts.has('robe')) {
    shirtLike({ t0: -0.1, ease: 0.02, slot: SLOT.TOP, sleeves: 'long', sleeveEase: 0.018, collarH: 0.02 });
    skirt({ slot: SLOT.TOP, to: 0.93, ease: 0.03, loose: 0.6 });
  }
  if (parts.has('izar')) skirt({ slot: SLOT.TOP, to: 0.78, ease: 0.032, loose: 0.5 });   // ihram: the wrap, waist to mid-shin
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
      const pts = bodyPts({ arms: false, legs: false, head: false, hands: false, t0: 0.3, ease: 0.02 });
      for (const s of idt ? [1] : [1, -1]) for (const r of armRings(s, () => 0.014, 0, b.upper * 0.7)) for (let j = 0; j < 8; j++) {   // over the upper arm
        const th = (j / 8) * Math.PI * 2, u = V().crossVectors(r.t, r.v).normalize(), v = V().crossVectors(u, r.t), rad = r.r(th);
        pts.push(r.c.clone().addScaledVector(u, Math.sin(th) * rad).addScaledVector(v, Math.cos(th) * rad));
      }
      const top = sk.neckBase.y + 0.005, bot = hipY + 0.04, c = sk.neckBase.clone().lerp(sk.Pc, 0.55);
      const ys = []; for (let i = 0; i <= Q.drapeBody; i++) ys.push(lerp(top, bot, i / Q.drapeBody));
      // idtiba's upper edge: from below the right armpit up to the left side of the neck
      const xN = sk.neckBase.x + b.neckR[0] * 0.6, xR = sk.neckBase.x - 0.2, yR = shY - 0.2;
      const edge = (x) => lerp(yR, top, Math.min(1, Math.max(0, (x - xR) / (xN - xR))));
      drape(g, pts.filter((p) => p.y <= top + 0.03 && p.y >= bot - 0.05), {
        N: Q.drapeN >> 1, ys, cx: c.x, cz: c.z, openTop: true, margin: () => 0.016, loose: (y) => 0.5 * sm(top, top - 0.2, y), band: 0.03,
        pleat: { depth: (y) => 0.03 * sm(top - 0.05, bot, y), seed: seed + 11 }, slot: () => SLOT.TOP, sw: clothSw(0.3),
        after: idt ? (p) => { const e = edge(p.x); if (p.y > e) { const d = p.y - e, k = Math.min(0.75, d * 5); p.y = e - d * 0.1; p.x = lerp(p.x, c.x, k); p.z = lerp(p.z, c.z, k); } return p; } : undefined,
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
      sw: clothSw(0.4),
    });
  }
  if (parts.has('cap')) {   // a white skullcap
    const { hw, hh, hd } = b.head, rings = [];
    for (let i = 0; i <= 6; i++) { const ph = lerp(1.15, 0.12, i / 6), y = Math.cos(ph) * hh * 1.0, sc = Math.sin(ph); rings.push({ c: V(0, y + 0.004, -0.004), t: Y, v: Z, r: (th) => ell(hw + 0.006, hd + 0.004, hd + 0.01)(th) * sc }); }
    LF(g, rings, Q.headLon >> 1, { slot: SLOT.ACC2, closeEnd: true, deform: (P) => toWorld(P.applyAxisAngle(X, -0.25)) });
  }
  if (girlHair) {   // a ponytail
    const a = toWorld(V(0, 0.03, -b.head.hd * 0.95)), m = toWorld(V(0, -0.06, -b.head.hd * 1.15)), e = toWorld(V(0, -0.17, -b.head.hd * 1.05));
    LF(g, tube([a, m, e], (s) => 0.022 * (1 - 0.6 * s / 0.24) + 0.004, Y, 8), Q.limbN, { slot: SLOT.HAIR, capStart: 0.02, capEnd: 0.03 });
  }
  if (parts.has('scarf')) {   // a headscarf: a hood over the hair that falls to the shoulders, longer in front
    const pts = bodyPts({ arms: false, legs: false, hands: false, t0: 0.82, ease: 0.008 }).filter((p) => p.y > sk.neckBase.y - 0.14);
    for (const p of pts) if (p.distanceTo(sk.head) < 0.2) p.addScaledVector(p.clone().sub(sk.head).normalize(), 0.012);   // hair under it
    const top = sk.head.y + b.head.hh * 1.06, bot = sk.neckBase.y - 0.1;
    const ys = ringsY(top, sk.neckTop.y - 0.01, bot, Q.drapeHead, Math.max(3, Q.drapeBody >> 2));
    drape(g, pts, {
      N: Q.drapeN, ys, cx: sk.head.x, cz: sk.head.z - 0.01, margin: (y) => (y > sk.neckTop.y ? 0.006 : 0.014), loose: (y) => sm(sk.neckTop.y + 0.03, sk.neckTop.y - 0.06, y) * 0.75, band: 0.012,
      pleat: { depth: (y) => 0.03 * sm(sk.neckTop.y, bot, y), seed: seed + 3 },
      face: faceWin(0.078, -0.128, 0.064), slot: () => SLOT.ACC,
      after: (p, th, y, kk) => { if (kk >= ys.length - 3) { const c = Math.cos(th); p.y -= (c > 0 ? 0.09 * c * c : 0.03 * c * c) * (kk - ys.length + 4) / 3; } return p; },
    });
  }
  if (chador) {   // the chador: one bell of cloth from the crown to the ankles, the face open, held closed under the chin
    const pts = bodyPts({ ease: 0.012, legEase: 0.02 });
    const top = Math.max(...pts.map((p) => p.y)) + 0.012;
    const lowest = Math.min(...pts.map((p) => p.y));
    const bot = sk.pose === 'sitLedge' ? lowest + 0.1 : sk.seated ? 0.012 : Math.max(0.025, lowest + 0.02);
    const mid = Math.min(top - 0.05, sk.neckBase.y - 0.05);
    const ys = ringsY(top, mid, bot, Q.drapeHead + 4, Q.drapeBody);
    const c = sk.pose === 'ruku' || sk.pose === 'sujud' ? sk.Pc.clone().lerp(sk.neckBase, 0.5) : sk.head.clone().lerp(sk.Pc, 0.35);
    const hands = [...handsShown].map((s) => sk.wrist[s].clone().addScaledVector(sk.hand[s].dir, b.hand.len * 0.5));
    const pattern = parts.has('chadorPattern');
    drape(g, pts, {
      N: Q.drapeN, ys, cx: c.x, cz: c.z, margin: (y) => (y > sk.neckTop.y ? 0.01 : y > shY - 0.1 ? 0.018 : 0.028 + 0.07 * sm(hipY, bot, y) ** 1.5),
      loose: (y) => (y > sk.neckTop.y ? 0.4 : 1), band: 0.012,
      pleat: { depth: (y) => 0.11 * sm(shY + 0.05, bot, y) ** 0.8, seed: seed + 7 },
      face: faceWin(0.066, -0.125, 0.062), hands,
      slot: () => (pattern ? SLOT.PATTERN : SLOT.TOP),
      after: (p, th, y) => { const a = th > Math.PI ? th - 2 * Math.PI : th; if (Math.abs(a) < 0.08 && y < sk.neckBase.y - 0.1 && !sk.seated) p.lerp(V(c.x, y, c.z), 0.025); return p; },
      sw: clothSw(0.45),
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

// a hand: palm, four fingers in three bends and a thumb (near), or a mitt with a thumb (far)
function hand(g, b, sk, s, Q, sw) {
  const h = sk.hand[s], w0 = sk.wrist[s], d = h.dir, n = h.n, sc = b.hand.len / 0.19;
  const across = V().crossVectors(d, n).normalize().multiplyScalar(-s);   // toward the thumb
  const pl = b.hand.len * 0.46, hw = b.hand.w * 0.5, th = b.hand.th * 0.5;
  const swv = sw({ ring: { s: 99 } });
  const ring = (c, t, v, r) => ({ c, t, v, r });
  const palm = [];
  for (let i = 0; i <= 4; i++) {
    const a = i / 4, c = w0.clone().addScaledVector(d, a * pl).addScaledVector(n, -0.003);
    const wd = lerp(hw * 0.72, hw, sm(0, 0.6, a)), tk = lerp(th * 1.05, th * 0.9, a);
    palm.push(ring(c, d, n, (t) => ell(wd, tk, tk, 3)(t)));
  }
  if (!Q.fingers) {   // a mitt: the palm continues into curled fingers
    const c = h.curl, tip = [];
    let p = palm[4].c.clone(), dir = d.clone();
    for (let i = 1; i <= (Q.lean ? 1 : 3); i++) { const a = c * 0.7 * i * (Q.lean ? 2 : 1); dir = d.clone().multiplyScalar(Math.cos(a)).addScaledVector(n, Math.sin(a)); p = p.clone().addScaledVector(dir, b.hand.len * 0.17); tip.push(ring(p, dir, n.clone().multiplyScalar(Math.cos(a)).addScaledVector(d, -Math.sin(a)), (t) => ell(hw * 0.95, th * 0.85, th * 0.85, 3)(t))); }
    loft(g, Q.lean ? [palm[0], palm[4], ...tip] : [...palm, ...tip], Q.handN, { slot: SLOT.SKIN, sw: swv, capStart: 0.01, capEnd: 0.012, capN: Q.lean ? 1 : 3 });
  } else {
    loft(g, palm, Q.handN + 2, { slot: SLOT.SKIN, sw: swv, capStart: 0.012, capEnd: 0.008 });
    const lens = [0.074, 0.083, 0.078, 0.062], rad = [0.0088, 0.0088, 0.0083, 0.0074];
    for (let f = 0; f < 4; f++) {
      const off = (1.5 - f) * hw * 0.5 * 0.86;
      let p = w0.clone().addScaledVector(d, pl * (f === 0 || f === 3 ? 0.96 : 1)).addScaledVector(across, off);
      const pts = [p.clone()], cu = h.curl * (0.85 + f * 0.06);
      let dir = d.clone().addScaledVector(across, (1.5 - f) * 0.02).normalize();
      const L = lens[f] * sc;
      for (let i = 0; i < 3; i++) {
        const a = cu * (i === 0 ? 0.55 : 0.75);
        dir = dir.clone().multiplyScalar(Math.cos(a)).addScaledVector(n, Math.sin(a)).normalize();
        p = p.clone().addScaledVector(dir, L * [0.45, 0.32, 0.25][i]); pts.push(p.clone());
      }
      const r0 = rad[f] * sc;
      loft(g, tube(pts, (sv) => r0 * (1 - 0.22 * sv / L), n, 6), Q.handN - 2, { slot: SLOT.SKIN, sw: swv, capEnd: r0 * 0.9 });
    }
    // the thumb
    let p = w0.clone().addScaledVector(d, pl * 0.25).addScaledVector(across, hw * 0.75).addScaledVector(n, th * 0.6);
    const pts = [p.clone()];
    let dir = d.clone().multiplyScalar(0.75).addScaledVector(across, 0.3).addScaledVector(n, 0.4 + h.curl * 0.35).normalize();
    for (let i = 0; i < 2; i++) { p = p.clone().addScaledVector(dir, (i ? 0.03 : 0.04) * sc); pts.push(p.clone()); dir = dir.clone().addScaledVector(n, 0.3 * h.curl).addScaledVector(across, -0.25).normalize(); }
    loft(g, tube(pts, (sv) => 0.011 * sc * (1 - 0.25 * sv / 0.07), n, 5), Q.handN - 2, { slot: SLOT.SKIN, sw: swv, capEnd: 0.009 * sc });
    return;
  }
  if (Q.lean) return;
  // the mitt's thumb
  const tp = w0.clone().addScaledVector(d, pl * 0.3).addScaledVector(across, hw * 0.8).addScaledVector(n, th * 0.5);
  const te = tp.clone().addScaledVector(d, 0.045 * sc).addScaledVector(across, 0.02 * sc).addScaledVector(n, 0.02 * sc);
  loft(g, tube([tp, te], () => 0.01 * sc, n, 2), Q.handN, { slot: SLOT.SKIN, sw: swv, capEnd: 0.008 });
}

// a phone in the hand, its screen toward the face
function phone(g, b, sk, s) {
  const h = sk.hand[s], c = sk.wrist[s].clone().addScaledVector(h.dir, b.hand.len * 0.55).addScaledVector(h.n, 0.016);
  const along = h.dir.clone(), up = h.n.clone();
  const r = [];
  for (let i = 0; i <= 1; i++) r.push({ c: c.clone().addScaledVector(along, (i - 0.5) * 0.15), t: along, v: up, r: ell(0.036, 0.0045, 0.0045, 8) });
  loft(g, r, 16, { slot: (info) => (Math.cos(info.th) > 0.5 ? SLOT.SCREEN : SLOT.PHONE), closeStart: true, closeEnd: true });
}

// a shoe: heel, collar, instep and toe, a darker sole underneath
function shoe(g, b, sk, s, Q, sw, slot) {
  const d = sk.foot[s].dir, up = sk.foot[s].up.clone().addScaledVector(d, -sk.foot[s].up.dot(d)).normalize();
  const L = b.foot.len, W = b.foot.w, sc = L / 0.265;
  const heel = sk.ankle[s].clone().addScaledVector(up, -b.ankleH * 0.98).addScaledVector(d, -0.055 * sc);
  const H = (a) => (a < 0.25 ? lerp(0.07, 0.088, a / 0.25) : a < 0.5 ? lerp(0.088, 0.066, (a - 0.25) / 0.25) : a < 0.85 ? lerp(0.066, 0.04, (a - 0.5) / 0.35) : lerp(0.04, 0.03, (a - 0.85) / 0.15)) * sc;
  const Wd = (a) => (a < 0.3 ? lerp(0.68, 0.8, a / 0.3) : a < 0.72 ? lerp(0.8, 1, (a - 0.3) / 0.42) : lerp(1, 0.86, (a - 0.72) / 0.28)) * W * 0.5;
  const rings = [], n = Q.fingers ? 10 : 3;
  for (let i = 0; i <= n; i++) { const a = i / n, h = H(a); rings.push({ c: heel.clone().addScaledVector(d, a * L).addScaledVector(up, h / 2), t: d, v: up, s: a, r: ell(Wd(a), h / 2, h / 2, 2.6) }); }
  const swv = sw({ ring: { s: 99 } });
  loft(g, rings, Q.fingers ? 14 : 5, { slot: (info) => (Math.cos(info.th) < -0.72 ? SLOT.SOLE : slot), capStart: 0.025 * sc, capEnd: 0.03 * sc, capN: Q.lean ? 1 : 3, sw: swv });
}
