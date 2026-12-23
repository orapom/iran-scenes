// One person as a geometry: the body parts that show and the clothes over them, for a body, an outfit and a pose, at
// a level of detail ('near' within ~15 m, 'far' beyond). Clothes are separate layered shells with their own folds; what
// a garment hides is not built at all (a chador hides everything but the face and the hand that holds it).
import { Vector3, Quaternion } from 'three';
import { Geo, SLOT, SW, loft, tube, drape, ell, sm, lerp, bump } from './mesh.js';
import { BODIES, torsoSec, legProf, armProf } from './body.js';
import { skeleton } from './pose.js';
import { OUTFITS } from './outfits.js';
import { hand, phone, shoe, sandal } from './extremities.js';
import { buildHead, ear, faceOf, skinAt } from './head.js';
import { trunkField, scarf, chador as chadorCloth, lap, collar, cloak, FRONT } from './cloth.js';

const V = (x = 0, y = 0, z = 0) => new Vector3(x, y, z);
const X = V(1, 0, 0), Y = V(0, 1, 0), Z = V(0, 0, 1);
export const WALK_AMP = 0.4;   // radians each way, the longest stride (gait.js)
const DRAPE_AMP = 0.17;         // the stride a walker's cloth is cut for; the shader swings it along with the legs beyond that

const LOD = {
  close: { limbN: 16, limbS: 20, torN: 32, torS: 24, head: [64, 66], drapeN: 72, drapeHead: 20, drapeBody: 26, fingers: true, handN: 8, ear: true, close: true },   // within reach (crowd.js: about 5 m)
  near: { limbN: 12, limbS: 15, torN: 22, torS: 15, head: [38, 38], drapeN: 48, drapeHead: 16, drapeBody: 18, fingers: true, handN: 6, ear: true },
  mid: { limbN: 9, limbS: 8, torN: 16, torS: 11, head: [24, 26], drapeN: 36, drapeHead: 10, drapeBody: 12, fingers: false, handN: 6, ear: true, lean: true },
  tiny: { limbN: 4, limbS: 2, torN: 6, torS: 4, headLat: 4, headLon: 6, drapeN: 10, drapeHead: 2, drapeBody: 3, fingers: false, handN: 3, ear: false, lean: true, tiny: true },
  far: { limbN: 5, limbS: 4, torN: 8, torS: 6, headLat: 6, headLon: 8, drapeN: 14, drapeHead: 3, drapeBody: 5, fingers: false, handN: 4, ear: false, lean: true },
};

// rings of a tube between arc lengths s0 and s1, with rings put exactly at both ends
function clip(R, s0, s1, step = 0) {
  const at = (s) => {
    let i = 0; while (i < R.length - 2 && R[i + 1].s < s) i++;
    const A = R[i], B = R[i + 1], f = Math.min(1, Math.max(0, (s - A.s) / (B.s - A.s || 1)));
    return { c: A.c.clone().lerp(B.c, f), t: A.t.clone().lerp(B.t, f).normalize(), v: A.v.clone().lerp(B.v, f).normalize(), s, r: R.prof ? (th) => R.prof(s, th) : f < 0.5 ? A.r : B.r };
  };
  s1 = Math.min(s1, R[R.length - 1].s);
  const out = R.filter((x) => x.s > Math.max(s0, step ? 0.17 : 0) + 1e-3 && x.s < s1 - 1e-3); if (step) for (let q = 0.17; q > 0.01; q -= step) out.unshift(at(q));
  if (s0 > 1e-3) out.unshift(at(s0)); else out.unshift(R[0]);
  out.push(at(s1));
  return out;
}
// a cheap, fixed "random" for folds, so each variant has its own creases
const ZERO = [0, 0, 0, 0];
const wav = (a, b, s) => Math.sin(a * 1.0 + s) * 0.6 + Math.sin(a * 2.3 - b * 1.7 + s * 2.1) * 0.3 + Math.sin(a * 4.1 + b * 3.3 - s) * 0.1;

// from afar (beyond about 60 m): a head, a body with the garment's outline, legs and arms that swing; about 100 triangles
function dotFigure(spec, b, of) {
  const P = new Set(of.parts), pose = spec.pose || 'stand', ch = P.has('chador') || P.has('chadorPattern'), sk = skeleton(b, pose, { hold: !!of.hold && pose === 'stand' }), g = new Geo(), low = sk.seated || pose === 'ruku';
  const hipY = (sk.hip[1].y + sk.hip[-1].y) / 2, kneeY = (sk.knee[1].y + sk.knee[-1].y) / 2, shY = (sk.sh[1].y + sk.sh[-1].y) / 2, elbY = (sk.elbow[1].y + sk.elbow[-1].y) / 2;
  const main = P.has('chadorPattern') ? SLOT.PATTERN : P.has('jacket') || P.has('coat') || P.has('aba') ? SLOT.ACC : SLOT.TOP, len = ch || P.has('robe') || P.has('gown') ? 0.94 : P.has('izar') ? 0.84 : P.has('manteau') || P.has('kameez') || P.has('kilt') || P.has('coat') ? 0.54 : 0;
  const cs = (P2) => [Math.max(-1, Math.min(1, P2.x / 0.09)), SW.CLOTH, hipY, Math.min(1, Math.max(0, (hipY - P2.y) / hipY)) * 0.9], ring = (c, w, f, k, t = Y) => ({ c, t, v: Z, r: ell(w, f, k) });
  const sh = sk.spine(0.84), hip = sk.spine(0), up = (q) => Y.clone().applyQuaternion(q), R = [], sw = b.shoulder + (ch ? 0.1 : 0.035);
  if (!low && len) { const y = Math.max(0.04, hipY * (1 - len)); R.push(ring(V(0, y, 0), ch ? 0.25 : 0.2, ch ? 0.2 : 0.17, ch ? 0.21 : 0.17)); if (ch) R.push(ring(V(0, hipY * 1.12, 0.02), 0.265, 0.2, 0.16)); else R.push(ring(hip.c, 0.19, 0.14, 0.15)); }
  else if (low) { const k = sk.knee[1].clone().add(sk.knee[-1]).multiplyScalar(0.5), w = Math.abs(sk.knee[1].x - sk.knee[-1].x) / 2 + 0.08; R.push({ c: k, t: hip.c.clone().sub(k).normalize(), v: Y, r: ell(w, 0.1, 0.09) }, { ...ring(hip.c, 0.19, 0.14, 0.15), t: up(hip.q) }); }
  else R.push(ring(hip.c, 0.17, 0.12, 0.13));
  R.push({ ...ring(sh.c, sw, 0.12, 0.12), t: up(sh.q), v: Z.clone().applyQuaternion(sh.q) }, { ...ring(sk.neckTop, ch ? 0.1 : 0.06, ch ? 0.1 : 0.06, ch ? 0.12 : 0.07), t: up(sk.qN) });
  loft(g, R, 6, { slot: main, sw: (i, q) => (low ? ZERO : cs(q)), closeStart: true });
  const cover = ch ? main : P.has('scarf') ? SLOT.ACC : P.has('cap') || P.has('turban') ? SLOT.ACC2 : SLOT.HAIR, H = b.head, q = sk.qH, at = (y) => V(0, y, 0).applyQuaternion(q).add(sk.head), e = ch ? 0.02 : 0.006;
  loft(g, [[-0.95, 0.5], [-0.1, 1], [0.5, 0.95], [0.97, 0.4]].map(([y, w]) => ({ c: at(y * H.hh), t: up(q), v: Z.clone().applyQuaternion(q), r: ell(H.hw * w + e, H.hd * w * 0.95, H.hd * w + e) })), 6, { slot: (i) => (i.k >= 2 || Math.cos(i.th) < 0.3 ? cover : SLOT.SKIN), closeEnd: true });
  for (const s of [1, -1]) {
    if (!ch) { const sl = P.has('tshirt') || P.has('rida') ? SLOT.SKIN : main, A = [[sk.sh[s], 0.055, SW.ARM], [sk.elbow[s], 0.045, SW.ARM], [sk.wrist[s], 0.036, SW.FORE], [sk.wrist[s].clone().addScaledVector(sk.hand[s].dir, 0.14), 0.02, SW.FORE]]; loft(g, A.map(([c, r], i) => ({ c, t: (A[i + 1] || A[i])[0].clone().sub((A[i + 1] ? A[i] : A[i - 1])[0]).normalize(), v: Z, r: () => r })), 3, { slot: (i) => (i.k > 2 ? SLOT.SKIN : i.k > 1 ? sl : main), sw: (i) => (sk.hand[s].still ? ZERO : [s, A[Math.min(3, Math.max(0, i.k))][2], shY, elbY]) }); }
    const sl = P.has('shorts') || P.has('kilt') || P.has('izar') || P.has('bare') ? SLOT.SKIN : SLOT.BOTTOM, L = len < 0.9 && !low ? [[sk.hip[s], 0.085, SW.THIGH], [sk.knee[s], 0.06, SW.THIGH], [sk.ankle[s], 0.045, SW.SHIN]] : low ? [[sk.knee[s], 0.07, 0], [sk.ankle[s], 0.045, 0]] : [];
    if (L.length) loft(g, L.map(([c, r], i) => ({ c, t: (L[i + 1] || L[i])[0].clone().sub((L[i + 1] ? L[i] : L[i - 1])[0]).normalize(), v: Z, r: () => r })), 4, { slot: sl, sw: (i) => (low ? ZERO : [s, L[Math.min(L.length - 1, Math.max(0, i.k))][2], hipY, kneeY]) });
    const f = sk.ankle[s], d = sk.foot[s].dir, a = g.v(f.clone().addScaledVector(d, 0.19).add(V(0, -0.055, 0)), SLOT.SHOE, 1, undefined, low ? ZERO : [s, SW.FOOT, hipY, kneeY]), z = (x, y, k) => g.v(f.clone().addScaledVector(d, k).add(V(x, y, 0)), SLOT.SHOE, 1, undefined, low ? ZERO : [s, SW.FOOT, hipY, kneeY]), p = z(-0.04, -0.06, -0.05), u = z(0.04, -0.06, -0.05), t = z(0, 0.03, -0.03);
    g.t(p, u, a); g.t(a, u, t); g.t(a, t, p); g.t(p, t, u);
  }
  const geo = g.build(); geo.userData = { legLen: hipY, height: sk.head.y + b.head.hh, seated: sk.seated, walk: sk.walk }; return geo;
}

export function personGeometry(spec) {
  const b = BODIES[spec.body] || BODIES.man, of = OUTFITS[spec.outfit] || OUTFITS.shirt, Q = LOD[spec.lod || 'near'];
  const parts = new Set(of.parts);
  if (spec.lod === 'dot') return dotFigure(spec, b, of);
  const pose = spec.pose || 'stand', wearsChador = parts.has('chador') || parts.has('chadorPattern'), va = (spec.seed ?? 1) - 1;
  // the ways of wearing a chador, by variant: two of each, the second mirrored
  const canMirror = wearsChador && /^(stand|walk|phone|prayStand|sitCross|sitLedge)$/.test(pose), mirror = canMirror && va % 2 === 1, drapeK = wearsChador && /^(stand|walk)$/.test(pose) ? (va >> 1) % 4 : 0;
  const sk = skeleton(b, pose, { hold: !!of.hold && /^(stand|walk|phone|holdChild)$/.test(pose), drape: drapeK });
  const g = new Geo(), seed = (spec.seed ?? 1) * 1.7;
  const LF = (gg, r, n, o = {}) => loft(gg, r, n, Q.lean ? { capN: 1, ...o } : o);
  const hipY = (sk.hip[1].y + sk.hip[-1].y) / 2, kneeY = (sk.knee[1].y + sk.knee[-1].y) / 2, shY = (sk.sh[1].y + sk.sh[-1].y) / 2;
  const elbY = (sk.elbow[1].y + sk.elbow[-1].y) / 2;
  const chador = wearsChador, upright = !/^(ruku|sujud)$/.test(sk.pose);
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
  const armRings = (s, ease, s0 = 0, s1 = 99, step = 0) => {   // step: extra rings that close together below the shoulder
    const mid = sk.sh[s].clone().lerp(sk.wrist[s], 0.5), back = sk.elbow[s].clone().sub(mid);
    const f = back.lengthSq() > 1e-4 ? back.normalize().negate() : Z.clone();
    const start = sk.sh[s].clone().add(V(-s * 0.01, 0.0, 0));
    const r = tube([start, sk.elbow[s], sk.wrist[s]], (sv, th) => armProf(b, sv, th, ease(sv, th)), f, Q.limbS);
    return clip(r, s0, s1, step);
  };
  const armSw = (s) => (info) => (sk.hand[s].still ? [0, 0, 0, 0] : [s, (info.ring.s ?? 0) < b.upper ? SW.ARM : SW.FORE, shY, elbY]);
  const torRings = (t0, t1, n, rfn, dense = 0) => {   // dense: how much closer the rings lie toward the shoulders
    const out = [];
    for (let i = 0; i <= n; i++) {
      const f = i / n, t = lerp(t0, t1, f + dense * f * (1 - f)), { c, q } = sk.spine(t);
      out.push({ c, t: Y.clone().applyQuaternion(q), v: Z.clone().applyQuaternion(q), s: t, r: rfn(t) });
    }
    return out;
  };
  // a garment's torso: the body's sections plus ease, hanging straight below the hips
  const garmentSec = (t, ease) => {
    const a = torsoSec(b, t), h = torsoSec(b, 0);
    return (th) => (t < 0 ? Math.max(a(th), h(th) * (1 - 0.1 * -t)) : a(th)) + ease(t, th);
  };

  const F = { g, b, sk, Q, seed, headSwY, hipY, field: null };

  // ------------------------------------------------------------ head, face, hair
  const k = b.head.hh / 0.118, maleHair = b.sex === 'm', girlHair = spec.body === 'girl' && !wraps;
  const hairT = (maleHair || girlHair) && !parts.has('cap') && !parts.has('turban') ? (girlHair ? 0.011 : 0.008) : 0;
  const headLocal = (p) => headDeform(p, k, hairT, girlHair);
  const toWorld = (p) => p.clone().applyQuaternion(sk.qH).add(sk.head);
  {
    const sex = b.sex, S = faceOf(sex, b.age, va), style = hairT ? { t: girlHair ? 0.011 : Q.ear ? 0.0105 : 0.009, long: girlHair, locks: Q.fingers } : null;
    const [lat, lon] = Q.head || [Q.headLat, Q.headLon];
    buildHead(g, { k, S, hair: style, lat, lon, put: toWorld, sw: headSw() });
    if (Q.ear && !wraps) for (const s of [1, -1]) ear(g, { s, k, put: toWorld, sw: headSw(), fine: Q.close ? 2 : 1 });
  }
  // neck
  {
    const a = sk.neckBase.clone().add(V(0, -0.04, -0.005).applyQuaternion(sk.qN)), c = sk.neckTop.clone().add(V(0, 0.035, -0.012).applyQuaternion(sk.qH));
    const nr = b.neckR;
    LF(g, tube([a, c], () => 0, Z.clone().applyQuaternion(sk.qN), Math.max(3, Q.limbS >> 2)).map((r) => ({ ...r, r: ell(nr[0], nr[1], nr[2]) })), Q.limbN + 2, { slot: chador ? SLOT.TOP : SLOT.SKIN, sw: (i, P) => headSwY(P) });
  }

  // ------------------------------------------------------------ hands and feet
  const handsShown = new Set();
  for (const s of [1, -1]) {
    const h = sk.hand[s];
    const show = !chador || (h.holds && of.hold) || (drapeK === 3) || h.phone || sk.pose === 'sujud' || (h.still && !h.under); if (parts.has('aba') && /^(stand|walk)$/.test(sk.pose)) continue;   // under the cloak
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
  const shirtLike = (o) => {   // { t0, ease, slot, sleeves: 'long'|'short', sleeveEase, front: FRONT.*, collarH }
    const sE = o.sleeveEase ?? 0.012, field = Q.tiny ? null : trunkField(b, sk, { ease: (t) => o.ease + 0.004 + (o.box ?? 0) * bump(t, 0.26, 0.2), armEase: () => sE + 0.002, t0: Math.max(-0.1, o.t0) });
    F.field = field;
    // trunk and sleeves are one skin at the shoulder: points near where they meet are put on the smooth union of both, and move together
    const reachTo = o.sleeves === 'short' ? 0.4 : 0.75, join = (P, trunk) => { if (!field) return P; const A = field.arm[1](P), B = field.arm[-1](P), m = A[0] < B[0] ? A : B; if (m[0] < 0.075 && m[1] < b.upper * reachTo) { const w = sm(-0.036, -0.017, field.d(P)) * (1 - sm(b.upper * reachTo * 0.66, b.upper * reachTo, m[1])); if (w > 0) { field.snap(P, w, 2); if (w > 0.98) P.nrm = field.normal(P); if (trunk && m[0] < 0.004) P.addScaledVector(field.normal(P), -0.0018); } } return P; };
    const swJoint = (P) => { if (!field || !sk.walk) return ZERO; const A = field.arm[1](P), B = field.arm[-1](P), s = A[0] < B[0] ? 1 : -1, m = s > 0 ? A : B; if (sk.hand[s].still) return ZERO; const w = sm(0.0, 0.15, m[1]) * sm(0.05, 0.0, m[0]); return w > 0 ? [s * w, SW.ARM, shY, elbY] : ZERO; };
    const tr = torRings(o.t0, 0.985, Q.torS, (t) => garmentSec(t, (tt, th) => o.ease + 0.004 + (o.box ?? 0) * bump(tt, 0.26, 0.2) + fold(tt, th, o.fold ?? 1) + (tt < 0.25 && o.t0 < 0 && o.t0 !== hemT ? 0.034 * sm(0.22, -0.06, tt) * (0.4 + 0.6 * Math.abs(Math.sin(th))) : 0)), Q.ear ? 0.5 : 0);
    const nr = b.neckR, top = sk.neckBase.clone().add(V(0, o.collarH ?? 0.03, 0).applyQuaternion(sk.qN));   // the band round the neck
    tr.push({ c: top, t: Y.clone().applyQuaternion(sk.qN), v: Z.clone().applyQuaternion(sk.qN), s: 1.06, r: ell(nr[0] + 0.007, nr[1] + 0.009, nr[2] + 0.008) });
    const feat = (info) => [Math.sin(info.th) * info.rad, info.ring.s * 0.5 + (o.front ?? 0), Math.cos(info.th) * info.rad];
    if (!Q.lean) LF(g, [{ ...tr[0], c: tr[0].c.clone().addScaledVector(tr[0].t, 0.006), k: 0.9 }, tr[0]], Q.torN, { slot: o.slot, ao: 0.5, feat });
    LF(g, tr, Q.torN, { slot: o.slot, feat, sw: (i, P) => swJoint(P), deform: (P, info) => (info.ring.s > 0.5 && info.ring.s < 0.97 ? join(P, true) : P), ao: (info) => 1 - 0.09 * Math.max(0, -wav(info.th * 3, info.ring.s * 9, seed)) });
    if (!Q.lean) { const e = tr[tr.length - 1]; LF(g, [e, { ...e, c: e.c.clone().addScaledVector(e.t, -0.012), k: 0.9 }], Q.torN, { slot: o.slot, ao: 0.55, feat, sw: headSwY ? (i, P) => ZERO : ZERO }); }
    if (o.sleeves) for (const s of [1, -1]) {
      const L = b.upper + b.fore, end = o.sleeves === 'short' ? b.upper * 0.45 : L - 0.012;
      const rings = armRings(s, (sv, th) => sE * (o.sleeves === 'long' ? lerp(1, o.front === FRONT.SHIRT ? 0.3 : 0.62, sm(L - 0.085, L - 0.05, sv)) : 1) + (o.sleeves === 'long' ? 0.006 * sv / L * (1 - 0.8 * sm(L - 0.085, L - 0.05, sv)) : 0.004) + creaseArm(sv, th, L) + 0.0025 * wav(th * 2, sv * 30, seed + s), 0, end, Q.fingers ? 0.02 : Q.ear ? 0.035 : 0), afeat = (i) => [Math.sin(i.th) * 0.05, 5 + (i.ring.s ?? 0), Math.cos(i.th) * 0.05];
      const sw = (info, P) => { const q = armSw(s)(info); if ((info.ring.s ?? 0) < b.upper * 0.75 && field && sk.walk) { const j = swJoint(P); return j[1] ? j : ZERO; } return q; };
      LF(g, rings, Q.limbN, { slot: o.slot, sw, feat: afeat, deform: (P, info) => ((info.ring.s ?? 0) < b.upper * 0.75 ? join(P) : P), capStart: 0.014, capN: Q.lean ? (Q.ear ? 3 : 1) : 5 });
      const last = rings[rings.length - 1];   // the cuff turned in, so the sleeve has an edge
      if (!Q.lean) LF(g, [last, { ...last, c: last.c.clone().addScaledVector(last.t, -0.004), k: 0.82 }], Q.limbN, { slot: o.slot, sw: armSw(s), ao: 0.55, feat: afeat });
    }
  };
  // creases of a sleeve: bunched in the bend of the elbow, a few long pulls below the shoulder, slack above the cuff
  const creaseArm = (sv, th, L) => (Q.ear ? 0.0055 * Math.sin(sv * 82 + th * 1.5 + seed) * bump(sv, b.upper, 0.055) * (0.6 - 0.4 * Math.cos(th)) + 0.003 * Math.sin(sv * 60 - th * 2 + seed * 2) * bump(sv, L - 0.05, 0.05) + 0.003 * Math.sin(sv * 34 + th * 2.5) * bump(sv, b.upper * 0.5, 0.08) : 0);
  const trousers = (o) => {   // { slot, ease, to: 'ankle'|'knee' }
    LF(g, torRings(-0.16, 0.14, Math.max(3, Q.torS >> 2), (t) => garmentSec(t, () => o.ease * 0.45)), Q.torN, { slot: o.slot, closeStart: true });
    for (const s of [1, -1]) {
      const L = b.thigh + b.shin, end = o.to === 'knee' ? b.thigh + 0.05 : L + 0.005;
      const rings = legRings(s, (sv, th) => o.ease + 0.012 * sv / L + 0.004 * Math.sin(sv * 55 + th * 3 + seed) * (bump(sv, b.thigh, 0.07) + bump(sv, L - 0.03, 0.05)) + 0.003 * wav(th * 2, sv * 20, seed - s), 0.0, end);
      LF(g, rings, Q.limbN, { slot: o.slot, sw: legSw(s), capStart: sk.seated || sk.pose === 'ruku' ? 0.012 : 0.05, feat: (i) => [Math.sin(i.th) * 0.07, 2 + (i.ring.s ?? 0), Math.cos(i.th) * 0.07], ao: (info) => 1 - 0.2 * bump(info.ring.s ?? 0, b.thigh, 0.05) * Math.max(0, -Math.cos(info.th)) });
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
    if (sk.seated || sk.pose === 'ruku') { lap(F, { slot: o.slot, to: o.to, ease: o.ease + 0.006 }); return; }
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
      shape: !o.wrap ? (th, y, r) => { const u = sm(top, top - 0.09, y); if (u >= 1) return r; const f = sk.spine(0.12 - (top - y) / b.T); return lerp(garmentSec(0.12 - (top - y) / b.T, () => o.ease + 0.0005)(th), r, u); } : (th, y, r) => { const a = th > Math.PI ? th - 2 * Math.PI : th; return r + 0.013 * sm(-0.62, -0.5, a) * (1 - sm(1.2, 2.6, a)); },
      after: o.wrap ? (p, th, y) => { p.y += sm(top - 0.3, bot, y) * (0.035 * Math.exp(-((((th > Math.PI ? th - 2 * Math.PI : th) + 0.55) / 0.3) ** 2)) + 0.014 * Math.sin(th * 2 + seed)); return p; } : o.open ? (p, th, y) => { const a = Math.abs(th > Math.PI ? th - 2 * Math.PI : th); if (a < 0.12 && y < top - 0.15) p.lerp(V(c.x, y, c.z), 0.06); return p; } : undefined,
    });
  };

  const hemT = sk.seated || sk.pose === 'ruku' ? -0.04 : 0.1;   // the body of a long garment ends where its skirt begins
  if (parts.has('shirt')) shirtLike({ t0: -0.08, ease: 0.013, slot: SLOT.TOP, sleeves: 'long', front: FRONT.SHIRT, box: 0.014, collarH: 0.012 });
  if (parts.has('tshirt')) shirtLike({ t0: -0.07, ease: 0.012, slot: SLOT.TOP, sleeves: 'short', collarH: 0.012 });
  if (parts.has('longsleeve')) shirtLike({ t0: -0.06, ease: 0.012, slot: SLOT.TOP, sleeves: 'long', collarH: 0.015 });
  if (parts.has('jacket')) {
    shirtLike({ t0: -0.2, ease: 0.026, slot: SLOT.ACC, sleeves: 'long', sleeveEase: 0.02, front: FRONT.JACKET, box: 0.016, collarH: 0.012 });
  }
  if (parts.has('coat')) {
    shirtLike({ t0: hemT, ease: 0.03, slot: SLOT.ACC, sleeves: 'long', sleeveEase: 0.024, front: b.sex === 'm' ? FRONT.COAT : FRONT.MANTEAU, collarH: 0.03, fold: 1.4 });
    skirt({ slot: SLOT.ACC, to: 0.5, ease: 0.035, loose: 0.55, open: true });
  }
  if (parts.has('manteau')) {
    shirtLike({ t0: hemT, ease: 0.018, slot: SLOT.TOP, sleeves: 'long', sleeveEase: 0.016, collarH: 0.02, front: FRONT.MANTEAU });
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
    shirtLike({ t0: hemT, ease: 0.02, slot: SLOT.TOP, sleeves: parts.has('aba') && /^(stand|walk)$/.test(sk.pose) ? null : 'long', sleeveEase: 0.018, collarH: 0.02 });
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
  if (Q.fingers && (parts.has('shirt') || parts.has('jacket') || (parts.has('coat') && !parts.has('scarf')))) collar(F, { slot: SLOT.TOP });
  if (Q.fingers && !parts.has('scarf') && (parts.has('jacket') || parts.has('coat'))) collar(F, { slot: SLOT.ACC, big: true });
  if (parts.has('trousers')) trousers({ slot: SLOT.BOTTOM, ease: 0.016, to: 'ankle' });
  if (parts.has('shorts')) trousers({ slot: SLOT.BOTTOM, ease: 0.02, to: 'knee' });

  if (parts.has('aba')) {   // the cloak: from the shoulders to mid-shin, open down the front
    F.clothSw = clothSw; cloak(F, { slot: SLOT.ACC, pts: bodyPts({ ease: 0.035, legEase: 0.06, head: false }), bot: Math.max(0.05, kneeY * 0.45) });
  }
  if (parts.has('cap')) {   // a white skullcap
    // a close cap: the skull's own shape a few millimetres out, down to a line a little lower behind
    const S = faceOf(b.sex, b.age, 0), n = Q.fingers ? 9 : Q.tiny ? 2 : 4, N = Q.fingers ? 30 : Math.max(7, Q.headLon ?? 14), rings = Array.from({ length: n + 1 }, (_, i) => { const f = i / n; return { c: V(0, lerp(0.046, 0.1165, Math.sin(f * 1.5708)), 0), t: Y, v: Z, s: f, r: () => 0.01 }; });
    LF(g, rings, N, { slot: SLOT.ACC2, sw: headSw(), closeEnd: true, deform: (P, i) => { const y = i.ring.c.y - (1 - i.ring.s) * 0.016 * (1 - Math.cos(i.th)) / 2, p = skinAt(y, i.th, S), l = Math.hypot(p.x, p.y, p.z) || 1; return toWorld(p.multiplyScalar(k * (1 + (0.0055 + (Q.lean ? 0.004 : 0) + 0.002 * (1 - i.ring.s)) / l))); } });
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
  if (parts.has('scarf')) scarf(F, { field: F.field });
  F.clothSw = clothSw;
  if (chador && upright) {
    const pts = bodyPts({ ease: drapeK === 3 ? 0.036 : 0.02, legEase: drapeK === 3 ? 0.05 : 0.03, hands: drapeK === 2 || !of.hold }), lowest = Math.min(...pts.map((p) => p.y)), held = [1, -1].find((s) => sk.hand[s].holds);
    if (drapeK === 3) {   // open: what is worn under it
      const q = Q.close ? 1 : 0; shirtLike({ t0: 0.1, ease: 0.012, slot: SLOT.BOTTOM, sleeves: 'long', sleeveEase: 0.012, collarH: 0.02 }); skirt({ slot: SLOT.BOTTOM, to: 0.62, ease: 0.016, legEase: 0.03, loose: 0.5 });
      if (Q.ear) scarf(F, { slot: SLOT.TOP, field: F.field });
    }
    if (!Q.tiny) for (const s of [1, -1]) LF(g, legRings(s, () => 0.02, b.thigh * 1.25, 99), Q.limbN, { slot: SLOT.BOTTOM, sw: legSw(s) });   // the trousers in the gap over the shoes
    chadorCloth(F, { slot: parts.has('chadorPattern') ? SLOT.PATTERN : SLOT.TOP, pts, drape: drapeK, hold: held ? sk.wrist[held].clone().addScaledVector(sk.hand[held].dir, b.hand.len * 0.5) : null, bot: sk.pose === 'sitLedge' ? lowest + 0.1 : sk.seated ? 0.012 : 0.07 });
  }
  if (chador && !upright) {   // the chador: one bell of cloth from the crown to the ankles, the face open, held closed under the chin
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
  if (mirror) g.mirror();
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
