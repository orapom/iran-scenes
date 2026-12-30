// One person as a geometry: the body parts that show and the clothes over them, for a body, an outfit and a pose, at
// a level of detail ('near' within ~15 m, 'far' beyond). Clothes are separate layered shells with their own folds; what
// a garment hides is not built at all (a chador hides everything but the face and the hand that holds it).
import { Vector3, Quaternion } from 'three';
import { Geo, SLOT, SW, loft, tube, drape, ell, sm, lerp, bump } from './mesh.js';
import { BODIES, torsoSec, legProf, armProf, sleeveProf } from './body.js';
import { skeleton } from './pose.js';
import { OUTFITS } from './outfits.js';
import { hand, phone, shoe, sandal } from './extremities.js';
import { foot as unshod, FEET } from './feet.js';
import { buildHead, ear, faceOf, neckOut, skinAt } from './head.js';
import { woolHat, kolah, bushyHair, veil, streamers } from './headgear.js';
import { feltHat, ruband } from './fars.js';
import { robeFolds, wideSleeves, flutedHat, twistedBand, feltCap, squareBeard, lance, staff, quiver, bowCase, shield } from './achaemenid.js';
import { openOf } from './thin.js';
import { shoulderNet, shoulderZone, sink } from './shoulder.js';
import { trunkField, scarf, chador as chadorCloth, lap, wrapLap, collar, cloak, tent, FRONT } from './cloth.js';

const V = (x = 0, y = 0, z = 0) => new Vector3(x, y, z);
const X = V(1, 0, 0), Y = V(0, 1, 0), Z = V(0, 0, 1);
export const WALK_AMP = 0.4;   // radians each way, the longest stride (gait.js)
const DRAPE_AMP = 0.17;         // the stride a walker's cloth is cut for; the shader swings it along with the legs beyond that

const LOD = {
  close: { limbN: 16, limbS: 20, torN: 32, torS: 24, head: [68, 78], drapeN: 72, drapeHead: 20, drapeBody: 26, fingers: true, handN: 8, ear: true, close: true },   // within reach (crowd.js: about 5 m)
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
  const out = R.filter((x) => x.s > Math.max(s0, step ? 0.17 : 0) + 1e-3 && x.s < s1 - 1e-3); if (step) for (let q = 0.17; q > 0.01; q -= step) if (q < s1 - 0.004) out.unshift(at(q));   // (a short sleeve ends before that)
  if (s0 > 1e-3) out.unshift(at(s0)); else out.unshift(R[0]);
  out.push(at(s1));
  return out;
}
// a cheap, fixed "random" for folds, so each variant has its own creases
const ZERO = [0, 0, 0, 0], ARMED = { stand: 1, holdBag: 1, phone: 1, talk: 1, pocket: 1, onHip: 1, phoneUp: 1 };   // (poses whose hanging arm the shader moves a little: stance.js)
const wav = (a, b, s) => Math.sin(a * 1.0 + s) * 0.6 + Math.sin(a * 2.3 - b * 1.7 + s * 2.1) * 0.3 + Math.sin(a * 4.1 + b * 3.3 - s) * 0.1;

// from afar (beyond about 60 m): a head, a body with the garment's outline, legs and arms that swing; about 100 triangles
function dotFigure(spec, b, of) {
  const P = new Set(of.parts), pose = spec.pose || 'stand', ch = P.has('chador') || P.has('chadorPattern'), sk = skeleton(b, pose, { hold: !!of.hold && pose === 'stand' }), g = new Geo(), low = sk.seated || pose === 'ruku';
  const hipY = (sk.hip[1].y + sk.hip[-1].y) / 2, kneeY = (sk.knee[1].y + sk.knee[-1].y) / 2, shY = (sk.sh[1].y + sk.sh[-1].y) / 2, elbY = (sk.elbow[1].y + sk.elbow[-1].y) / 2;
  const main = P.has('chadorPattern') ? SLOT.PATTERN : P.has('jacket') || P.has('coat') || P.has('aba') ? SLOT.ACC : SLOT.TOP, len = ch || P.has('robe') || (P.has('gown') && !P.has('knee')) || P.has('longTunic') || P.has('courtRobe') ? 0.94 : P.has('izar') ? 0.84 : P.has('manteau') || P.has('tunic') || P.has('kameez') || P.has('kilt') || P.has('coat') || P.has('knee') ? 0.54 : 0;
  const cs = (P2) => [Math.max(-1, Math.min(1, P2.x / 0.09)), SW.CLOTH, hipY, Math.min(1, Math.max(0, (hipY - P2.y) / hipY)) * 0.9], ring = (c, w, f, k, t = Y) => ({ c, t, v: Z, r: ell(w, f, k) });
  if (ch && sk.floor) {   // prostrate under a chador: the cloth is all there is to see
    const P2 = []; for (const [c, r] of [[sk.head, 0.12], [sk.neckBase, 0.09], [sk.spine(0.7).c, 0.13], [sk.spine(0.35).c, 0.12], [sk.Pc, 0.14], ...[1, -1].flatMap((s) => [[sk.sh[s], 0.06], [sk.elbow[s], 0.05], [sk.wrist[s], 0.03], [sk.hip[s], 0.11], [sk.knee[s], 0.06], [sk.ankle[s], 0.05]])]) for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; P2.push(V(c.x + Math.sin(a) * r, c.y, c.z + Math.cos(a) * r), V(c.x + Math.sin(a) * r * 0.6, c.y + r * 0.8, c.z + Math.cos(a) * r * 0.6)); }
    tent({ g, b, sk, Q: LOD.tiny, seed: 1, clothSw: () => () => ZERO }, { slot: main, pts: P2, bot: 0.012 }); const geo = g.build(); geo.userData = { legLen: hipY, height: sk.head.y + b.head.hh, seated: true, walk: false }; return geo;
  }
  const sh = sk.spine(0.84), hip = sk.spine(0), up = (q) => Y.clone().applyQuaternion(q), R = [], sw = b.shoulder + (ch ? 0.1 : 0.035);
  if (!low && len) { const y = Math.max(0.04, hipY * (1 - len)); R.push(ring(V(0, y, 0), ch ? 0.25 : 0.2, ch ? 0.2 : 0.17, ch ? 0.21 : 0.17)); if (ch) R.push(ring(V(0, hipY * 1.12, 0.02), 0.265, 0.2, 0.16)); else R.push(ring(hip.c, 0.19, 0.14, 0.15)); }
  else if (low) { const k = sk.knee[1].clone().add(sk.knee[-1]).multiplyScalar(0.5), w = Math.abs(sk.knee[1].x - sk.knee[-1].x) / 2 + 0.08; R.push({ c: k, t: hip.c.clone().sub(k).normalize(), v: Y, r: ell(w, 0.1, 0.09) }, { ...ring(hip.c, 0.19, 0.14, 0.15), t: up(hip.q) }); }
  else R.push(ring(hip.c, 0.17, 0.12, 0.13));
  R.push({ ...ring(sh.c, sw, 0.12, 0.12), t: up(sh.q), v: Z.clone().applyQuaternion(sh.q) }, { ...ring(sk.neckTop, ch ? 0.1 : 0.06, ch ? 0.1 : 0.06, ch ? 0.12 : 0.07), t: up(sk.qN) });
  loft(g, R, 6, { slot: main, sw: (i, q) => (low ? ZERO : cs(q)), closeStart: true });
  const cover = ch ? main : P.has('scarf') || P.has('hood') || P.has('kolah') || P.has('pointedCap') || P.has('fluted') || P.has('feltCap') || P.has('roundHat') || P.has('tallHat') || P.has('earHat') || P.has('veil') ? SLOT.ACC : P.has('woolHat') || P.has('cap') || P.has('turban') ? SLOT.ACC2 : SLOT.HAIR, H = b.head, q = sk.qH, at = (y) => V(0, y, 0).applyQuaternion(q).add(sk.head), e = ch ? 0.02 : 0.006;
  loft(g, [[-0.95, 0.5], [-0.1, 1], [0.5, 0.95], [0.97, 0.4]].map(([y, w]) => ({ c: at(y * H.hh), t: up(q), v: Z.clone().applyQuaternion(q), r: ell(H.hw * w + e, H.hd * w * 0.95, H.hd * w + e) })), 6, { slot: (i) => (i.k >= 2 || Math.cos(i.th) < 0.3 ? cover : SLOT.SKIN), closeEnd: true });
  for (const s of [1, -1]) {
    if (!ch) { const sl = P.has('tshirt') || P.has('rida') ? SLOT.SKIN : main, A = [[sk.sh[s], 0.055, SW.ARM], [sk.elbow[s], 0.045, SW.ARM], [sk.wrist[s], 0.036, SW.FORE], [sk.wrist[s].clone().addScaledVector(sk.hand[s].dir, 0.14), 0.02, SW.FORE]]; loft(g, A.map(([c, r], i) => ({ c, t: (A[i + 1] || A[i])[0].clone().sub((A[i + 1] ? A[i] : A[i - 1])[0]).normalize(), v: Z, r: () => r })), 3, { slot: (i) => (i.k > 2 ? SLOT.SKIN : i.k > 1 ? sl : main), sw: (i) => (sk.hand[s].still ? ZERO : [s, A[Math.min(3, Math.max(0, i.k))][2], shY, elbY]) }); }
    const sl = P.has('shorts') || P.has('kilt') || P.has('izar') || P.has('bare') || P.has('knee') ? SLOT.SKIN : SLOT.BOTTOM, L = len < 0.9 && !low ? [[sk.hip[s], P.has('tunic') ? 0.05 : 0.085, SW.THIGH], [sk.knee[s], P.has('tunic') ? 0.05 : 0.06, SW.THIGH], [sk.ankle[s], 0.045, SW.SHIN]] : low ? [[sk.knee[s], 0.07, 0], [sk.ankle[s], 0.045, 0]] : [];
    if (L.length) loft(g, L.map(([c, r], i) => ({ c, t: (L[i + 1] || L[i])[0].clone().sub((L[i + 1] ? L[i] : L[i - 1])[0]).normalize(), v: Z, r: () => r })), 4, { slot: sl, sw: (i) => (low ? ZERO : [s, L[Math.min(L.length - 1, Math.max(0, i.k))][2], hipY, kneeY]) });
    const f = sk.ankle[s], d = sk.foot[s].dir, on = spec.feet === 'socks' ? SLOT.SOCK : spec.feet === 'bare' ? SLOT.SKIN : SLOT.SHOE, a = g.v(f.clone().addScaledVector(d, 0.19).add(V(0, -0.055, 0)), on, 1, undefined, low ? ZERO : [s, SW.FOOT, hipY, kneeY]), z = (x, y, k) => g.v(f.clone().addScaledVector(d, k).add(V(x, y, 0)), on, 1, undefined, low ? ZERO : [s, SW.FOOT, hipY, kneeY]), p = z(-0.04, -0.06, -0.05), u = z(0.04, -0.06, -0.05), t = z(0, 0.03, -0.03);
    g.t(p, u, a); g.t(a, u, t); g.t(a, t, p); g.t(p, t, u);
  }
  if (P.has('lance') && sk.P.shaft) lance({ g, b, Q: LOD.tiny }, sk.P.shaft); if (P.has('fluted')) flutedHat({ g, b, sk, k: b.head.hh / 0.118, Q: LOD.tiny, headSw: () => ZERO }); if (P.has('shield') && sk.P.shield) shield({ g, b, Q: LOD.tiny }, sk.P.shield);
  if (sk.floor) g.floor(0.003); const geo = g.build(); geo.userData = { legLen: hipY, height: sk.head.y + b.head.hh, seated: sk.seated, walk: sk.walk }; return geo;
}

// the figure, and what its outfit alters in it: OUTFITS[...].shape(geometry, { body, outfit, pose, lod, seed }) is called once for every geometry made, at every level
export function personGeometry(spec) { const g = figure(spec); OUTFITS[spec.outfit]?.shape?.(g, spec); if (LOD[spec.lod || 'near']?.fingers) { g.userData.open = openOf(g); g.userData.openOf = g.index.count; } return g; }   // (open: whose backs can be seen, sides.js)
function figure(spec) {
  const b = BODIES[spec.body] || BODIES.man, of = OUTFITS[spec.outfit] || OUTFITS.shirt, Q = LOD[spec.lod || 'near'];
  const parts = new Set(of.parts);
  if (spec.lod === 'dot') return dotFigure(spec, b, of);
  const feet = spec.feet && spec.feet !== 'shoes' && FEET.has(spec.feet) ? spec.feet : null;   // off the shoes: 'socks' or 'bare'
  const pose = spec.pose || 'stand', wearsChador = parts.has('chador') || parts.has('chadorPattern'), va = (spec.seed ?? 1) - 1;
  // the ways of wearing a chador, by variant: two of each, the second mirrored
  const canMirror = wearsChador && /^(stand|walk|phone|prayStand|sitCross|sitLedge)$/.test(pose), mirror = canMirror && va % 2 === 1, drapeK = wearsChador && /^(stand|walk)$/.test(pose) ? (va >> 1) % 4 : 0;
  const sk = skeleton(b, pose, { wide: of.parts.some((x) => /^(manteau|coat|tunic|kameez|robe|longTunic)$/.test(x)), hold: !!of.hold && /^(stand|walk|phone|holdChild)$/.test(pose), drape: drapeK, lap: pose === 'sitCross' && !of.parts.includes('aba') && of.parts.some((x) => /^(manteau|coat|tunic|kameez|robe|gown|courtRobe)$/.test(x)) });
  const g = new Geo(), seed = (spec.seed ?? 1) * 1.7;
  const LF = (gg, r, n, o = {}) => loft(gg, r, n, Q.lean ? { capN: 1, ...o } : o);
  const hipY = (sk.hip[1].y + sk.hip[-1].y) / 2, kneeY = (sk.knee[1].y + sk.knee[-1].y) / 2, shY = (sk.sh[1].y + sk.sh[-1].y) / 2;
  const elbY = (sk.elbow[1].y + sk.elbow[-1].y) / 2;
  const chador = wearsChador, upright = !/^(ruku|sujud)$/.test(sk.pose);
  const wraps = chador || parts.has('scarf') || parts.has('hood');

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
  const armRings = (s, ease, s0 = 0, s1 = 99, step = 0, prof = armProf) => {   // step: extra rings that close together below the shoulder
    const mid = sk.sh[s].clone().lerp(sk.wrist[s], 0.5), back = sk.elbow[s].clone().sub(mid);
    const f = back.lengthSq() > 1e-4 ? back.normalize().negate() : Z.clone();
    const start = sk.sh[s].clone().add(V(-s * 0.01, 0.0, 0));
    const r = tube([start, ...(prof === armProf ? [] : [sk.sh[s].clone().lerp(sk.elbow[s], 0.3), sk.sh[s].clone().lerp(sk.elbow[s], 0.55)]), sk.elbow[s], sk.wrist[s]], (sv, th) => prof(b, sv, th, ease(sv, th)), f, Q.limbS);   // (a sleeve is straight as far as the shoulder's net goes)
    return clip(r, s0, s1, step);
  };
  const toHand = (s, R) => {   // a bare forearm turns with the hand and flattens into the wrist: no step where the hand begins
    if (!Q.fingers) return R; const L = b.upper + b.fore, n = sk.hand[s].n, r1 = ell(b.hand.w * 0.335, b.hand.th * 0.615, b.hand.th * 0.615, 2.2);
    return R.map((o) => { const w = sm(b.upper + b.fore * 0.25, L - 0.02, o.s ?? 0), f = sm(L - 0.1, L - 0.012, o.s ?? 0); if (!w) return o; const v = n.clone().addScaledVector(o.t, -n.dot(o.t)).normalize(); if (v.dot(o.v) < 0) v.negate(); return { ...o, v: o.v.clone().lerp(v, w).normalize(), r: (th) => lerp(o.r(th), r1(th), f) }; });
  };
  const armAt = (s, P) => {   // where a point lies round and along the upper arm, as the rings above count it
    const t = sk.elbow[s].clone().sub(sk.sh[s]).normalize(), v = sk.sh[s].clone().lerp(sk.wrist[s], 0.5).sub(sk.elbow[s]); if (v.lengthSq() < 1e-4) v.copy(Z); v.addScaledVector(t, -v.dot(t)).normalize(); const u = V().crossVectors(t, v), p = P.clone().sub(sk.sh[s]); return [Math.atan2(p.dot(u), p.dot(v)), Math.max(0, p.dot(t))];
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
  g.mark('head');
  const k = b.head.hh / 0.118, maleHair = b.sex === 'm', girlHair = spec.body === 'girl' && !wraps;
  const hairT = (maleHair || girlHair) && !parts.has('cap') && !parts.has('turban') && !parts.has('woolHat') && !parts.has('hood') ? (girlHair ? 0.011 : 0.008) : 0;
  Object.assign(F, { k, headSw, clothSw: null });
  const toWorld = (p) => p.clone().applyQuaternion(sk.qH).add(sk.head);
  {
    const sex = b.sex, S = faceOf(sex, b.age, va), style = hairT ? { t: ['kolah', 'pointedCap', 'feltCap', 'fluted', 'roundHat', 'tallHat', 'earHat'].some((x) => parts.has(x)) ? 0.002 : girlHair ? 0.011 : Q.ear ? 0.0105 : 0.009, long: girlHair, locks: Q.fingers, fine: Q.close } : null;
    const [lat, lon] = Q.head || [Q.headLat, Q.headLon];
    if (!(chador && sk.floor && Q.lean)) buildHead(g, { k, S, hair: style, lat, lon, put: toWorld, sw: headSw() });
    if (Q.ear && !wraps) for (const s of [1, -1]) ear(g, { s, k, S, put: toWorld, sw: headSw(), fine: Q.close ? 2 : 1 });
  }
  // neck
  {
    const a = sk.neckBase.clone().add(V(0, -0.04, -0.005).applyQuaternion(sk.qN)), c = sk.neckTop.clone().add(V(0, 0.035, -0.012).applyQuaternion(sk.qH));
    const nr = b.neckR;
    const S = faceOf(b.sex, b.age, va), inv = sk.qH.clone().invert(), local = (P) => P.clone().sub(sk.head).applyQuaternion(inv).multiplyScalar(1 / k), skin = !chador && Q.ear;
    LF(g, tube([a, c], () => 0, Z.clone().applyQuaternion(sk.qN), Q.close ? 14 : Math.max(3, Q.limbS >> 2)).map((r, i, L) => ({ ...r, u: i / (L.length - 1), r: ell(nr[0], nr[1], nr[2]) })), Q.close ? 40 : Q.limbN + 2, {
      slot: chador ? SLOT.TOP : skin ? SLOT.HEAD + 0.5 : SLOT.SKIN, sw: (i, P) => headSwY(P), feat: skin ? (i, P) => { const q = local(P); return [q.x, q.y, q.z]; } : undefined,
      deform: skin ? (P, i) => P.addScaledVector(V(P.x - i.ring.c.x, P.y - i.ring.c.y, P.z - i.ring.c.z).normalize(), neckOut(i.th, i.ring.u ?? 0, local(P).y, S, parts.has('tshirt')) * k) : undefined });
  }

  // under a cloak an arm that hangs is not seen at all; nobody works at the ground in a cloak: there it is left off
  const atGround = /Pick$|^squatRim$/.test(sk.pose) || !!sk.P.work, aba = parts.has('aba') && !atGround, cloaked = (s) => aba && !sk.seated && upright && !sk.hand[s].still && !sk.hand[s].phone;
  // ------------------------------------------------------------ hands and feet
  g.mark('hand');
  const handsShown = new Set();
  for (const s of [1, -1]) {
    const h = sk.hand[s];
    const show = !chador || (h.holds && of.hold) || (drapeK === 3) || h.phone || sk.pose === 'sujud' || (h.still && !h.under); if (cloaked(s) || h.hid) continue;
    if (show) { hand(g, b, sk, s, Q, armSw(s)); handsShown.add(s); }
    if (h.phone) phone(g, b, sk, s);
  }
  if (!(chador && sk.pose === 'sujud')) for (const s of [1, -1]) if (feet) unshod(g, b, sk, s, Q, { kind: feet, legRings, sw: [s, sk.seated ? SW.SHIN : SW.FOOT, hipY, kneeY], legSw }); else (parts.has('sandals') && !sk.seated ? sandal : shoe)(g, b, sk, s, Q, [s, sk.seated ? SW.SHIN : SW.FOOT, hipY, kneeY], parts.has('bare') ? SLOT.SKIN : SLOT.SHOE);

  // ------------------------------------------------------------ bare arms and legs
  g.mark('skin');
  const sleeve = parts.has('tshirt') || parts.has('gown') || parts.has('courtRobe') ? 'short' : chador ? 'none' : 'long';
  if (sleeve === 'short') for (const s of [1, -1]) LF(g, toHand(s, armRings(s, () => 0, b.upper * 0.48, 99)), Q.limbN, { slot: SLOT.SKIN, sw: armSw(s) });
  if (parts.has('shorts')) for (const s of [1, -1]) LF(g, legRings(s, () => 0, b.thigh * 0.9, 99), Q.limbN, { slot: SLOT.SKIN, sw: legSw(s) });

  // ------------------------------------------------------------ clothes
  const fold = (t, th, a = 1) => a * (0.004 * wav(th * 3, t * 9, seed) + 0.003 * wav(th * 7, t * 23, seed + 1));
  const shirtLike = (o) => { if (sk.floor && o.t0 < 0 && o.t0 !== hemT) o = { ...o, t0: Math.max(o.t0 * 0.3, -0.04) }; g.mark('trunk');   // { t0, ease, slot, sleeves: 'long'|'short', sleeveEase, front: FRONT.*, collarH }
    const blouse = o.belt ? (t) => 0.016 * bump(t, o.belt + 0.095, 0.055) - 0.005 * bump(t, o.belt, 0.03) : () => 0;   // over a belt the cloth hangs a little
    const sE = o.sleeveEase ?? 0.012, LA = b.upper + b.fore, sleeveE = (x) => sE * lerp(0.35, 1, sm(0, 0.13, x)) + (o.sleeves === 'short' ? 0.004 : 0.006 * x / LA * (1 - 0.8 * sm(LA - 0.085, LA - 0.05, x))), field = Q.tiny && !aba && !parts.has('cape') ? null : trunkField(b, sk, { ease: (t) => o.ease + 0.004 + (o.box ?? 0) * bump(t, 0.26, 0.2) + blouse(t), armEase: sleeveE, prof: sleeveProf, k: 0.105, t0: Math.max(-0.1, o.t0) });
    F.field = field;
    // trunk and sleeves are one skin at the shoulder (of the two, the one that belongs there lies on top): points near where they meet are put on the smooth union of both, and move together
    const netTo = o.sleeves === 'short' ? 0.27 : 0.44, net = field && o.sleeves && !o.only && Q.close, reachTo = o.sleeves === 'short' ? 0.4 : 0.75, zone = net ? shoulderZone(b, field, netTo, o.crew ? 0.9 : 9) : null, join = net ? (P) => sink(field, zone, P) : (P, trunk) => { if (!field) return P; const A = field.arm[1](P), B = field.arm[-1](P), m = A[0] < B[0] ? A : B; if (m[0] < 0.075 && m[1] < b.upper * reachTo) { const w = sm(-0.036, -0.017, field.d(P)) * (1 - sm(b.upper * reachTo * 0.66, b.upper * reachTo, m[1])); if (w > 0) { field.snap(P, w, 2); const N = field.normal(P), A2 = Math.min(field.arm[1](P)[0], field.arm[-1](P)[0]), T2 = field.trunk(P); if (w > 0.9) P.nrm = N; P.addScaledVector(N, -0.005 * (trunk ? sm(0.004, 0.022, T2 - A2) : sm(0.004, 0.022, A2 - T2))); } } return P; };
    const swJoint = (P, trunk) => { if (!field || !(sk.walk || sk.pose in ARMED)) return ZERO; const A = field.arm[1](P), B = field.arm[-1](P), s = A[0] < B[0] ? 1 : -1, m = s > 0 ? A : B; if (sk.hand[s].still) return ZERO; const w = sm(0.0, 0.15, m[1]) * sm(0.05, 0.0, m[0]) * (trunk ? sm(b.upper * 0.75, b.upper * 0.5, m[1]) : 1); return w > 0 ? [s * w, SW.ARM, shY, elbY] : ZERO; };
    // the trunk: by the armpit it goes with the arm, below the hips it keeps clear of the lifted thigh
    const swTrunk = (P) => { const j = swJoint(P, true); return j[1] || !sk.walk || P.y > hipY + 0.03 ? j : [Math.min(1, Math.max(-1, P.x / 0.09)), SW.CLOTH, hipY, Math.min(1, Math.max(0, (hipY - P.y) / hipY))]; };
    const tr = torRings(o.t0, o.crew ? 0.95 : 0.985, Q.torS, (t) => garmentSec(t, (tt, th) => o.ease + 0.004 + (o.box ?? 0) * bump(tt, 0.26, 0.2) + blouse(tt) + fold(tt, th, o.fold ?? 1) + (!low && o.t0 < -0.1 ? 0.016 * sm(0.02, -0.16, tt) : 0) + (tt < 0.25 && o.t0 < 0 && o.t0 !== hemT ? (b.sex === 'm' ? 0.026 : 0.034) * sm(0.22, -0.06, tt) * (0.4 + 0.6 * Math.abs(Math.sin(th))) : 0)), Q.ear ? 0.5 : 0);
    const nr = b.neckR, top = sk.neckBase.clone().add(V(0, o.collarH ?? 0.03, 0).applyQuaternion(sk.qN));   // the band round the neck
    const qT = o.crew ? sk.qN.clone().multiply(new Quaternion().setFromAxisAngle(X, 0.3)) : sk.qN, wide = o.crew ? 0.009 : 0;   // a T-shirt's round neck: wider, and lower in front
    tr.push({ c: top, t: Y.clone().applyQuaternion(qT), v: Z.clone().applyQuaternion(qT), s: 1.06, r: ell(nr[0] + 0.007 + wide, nr[1] + 0.009 + wide, nr[2] + 0.008 + wide * 0.4) });
    const feat = (info) => [Math.sin(info.th) * info.rad, info.ring.s * 0.5 + (o.front ?? 0), Math.cos(info.th) * info.rad];
    if (!Q.lean) LF(g, [{ ...tr[0], c: tr[0].c.clone().addScaledVector(tr[0].t, 0.006), k: 0.9 }, tr[0]], Q.torN, { slot: o.slot, ao: 0.5, feat, sw: (i, P) => swTrunk(P) });
    LF(g, tr, Q.torN, { slot: o.slot, feat, sw: (i, P) => swTrunk(P), deform: (P, info) => (info.ring.s > (net ? 0.3 : 0.5) && info.ring.s < 0.99 ? join(P, true) : P), ao: (info) => 1 - 0.09 * Math.max(0, -wav(info.th * 3, info.ring.s * 9, seed)) });
    if (!Q.lean) { const e = tr[tr.length - 1]; LF(g, [e, { ...e, c: e.c.clone().addScaledVector(e.t, -0.012), k: 0.9 }], Q.torN, { slot: o.slot, ao: 0.55, feat, sw: headSwY ? (i, P) => ZERO : ZERO }); }
    if (net) shoulderNet(g, b, sk, field, { cell: 0.0115, to: netTo, top: o.crew ? 0.9 : 9, slot: o.slot, sw: swJoint, trunkFeat: (P) => { const [x, t, z] = field.where(P); return [x, t * 0.5 + (o.front ?? 0), z]; }, armFeat: (P, s) => { const [c, sv] = armAt(s, P); return [Math.sin(c) * 0.05, 5 + sv, Math.cos(c) * 0.05]; } });
    if (o.sleeves) for (const s of [1, -1]) if (!o.only || o.only(s)) { g.mark('sleeve');
      const L = b.upper + b.fore, end = o.sleeves === 'short' ? b.upper * 0.6 : L - 0.012;
      const rings = armRings(s, (sv, th) => sleeveE(sv) - (o.sleeves === 'long' ? sE * (o.front === FRONT.SHIRT ? 0.7 : 0.38) * sm(L - 0.085, L - 0.05, sv) : 0) + creaseArm(sv, th, L) + 0.0025 * wav(th * 2, sv * 30, seed + s) * sm(b.upper * 0.5, b.upper * 0.8, sv), 0, end, Q.fingers ? 0.02 : Q.ear ? 0.035 : 0, sleeveProf), afeat = (i) => [Math.sin(i.th) * 0.05, 5 + (i.ring.s ?? 0), Math.cos(i.th) * 0.05];
      const sw = (info, P) => { const q = armSw(s)(info); if ((info.ring.s ?? 0) < b.upper * 0.75 && field && (sk.walk || sk.pose in ARMED)) { const j = swJoint(P); return j[1] ? j : ZERO; } return q; };
      LF(g, rings, Q.limbN, { slot: o.slot, sw, feat: afeat, deform: (P, info) => ((info.ring.s ?? 0) < b.upper * (net ? netTo + 0.1 : 0.75) ? join(P) : P), capStart: 0.014, capN: Q.lean ? (Q.ear ? 3 : 1) : 5 });
      const last = rings[rings.length - 1];   // the cuff turned in, so the sleeve has an edge
      if (!Q.lean) LF(g, [last, { ...last, c: last.c.clone().addScaledVector(last.t, o.sleeves === 'short' ? -0.014 : -0.004), k: o.sleeves === 'short' ? 0.93 : 0.82 }], Q.limbN, { slot: o.slot, sw: armSw(s), ao: 0.55, feat: afeat, deform: net ? undefined : (P, info) => ((info.ring.s ?? 0) < b.upper * 0.75 ? join(P) : P) });
    }
  };
  // creases of a sleeve: bunched in the bend of the elbow, a few long pulls below the shoulder, slack above the cuff
  const creaseArm = (sv, th, L) => (Q.ear ? 0.0055 * Math.sin(sv * 82 + th * 1.5 + seed) * bump(sv, b.upper, 0.055) * (0.6 - 0.4 * Math.cos(th)) + 0.003 * Math.sin(sv * 60 - th * 2 + seed * 2) * bump(sv, L - 0.05, 0.05) + 0.003 * Math.sin(sv * 34 + th * 2.5) * bump(sv, b.upper * 0.75, 0.045) : 0);
  // under a skirt only what shows below it is made (no thigh pushes through): how far down the leg it begins
  const lapped = sk.pose === 'sitCross' && ['manteau', 'coat', 'tunic', 'kameez'].some((x) => parts.has(x));   // (knees that a lap covers would push through it)
  const under = lapped ? b.thigh + b.shin * 0.82 : sk.seated || sk.pose === 'ruku' ? 0 : ['manteau', 'coat', 'tunic', 'kameez'].some((x) => parts.has(x)) ? (b.thigh + b.shin) * (sk.walk ? (Q.lean ? 0.46 : 0.42) : 0.36) : parts.has('manteauShort') ? (b.thigh + b.shin) * 0.17 : 0;
  const skirted = parts.has('tunic') && under > 0, skirts = ['manteau', 'coat', 'tunic', 'kameez', 'manteauShort'].some((x) => parts.has(x));
  // the seat of someone prostrate, one round from the back over each hip into the thigh
  const seat = (o) => { for (const s of [1, -1]) {
    const f = sk.spine(0.22), w = (t) => torsoSec(b, t), A = V(s * w(0.22)(1.5708) * 0.42, 0, -0.012).applyQuaternion(f.q).add(f.c), B = sk.hip[s].clone().add(V(-s * 0.006, 0.02, -0.004)), C = sk.hip[s].clone().lerp(sk.knee[s], 0.5), L0 = A.distanceTo(B), e = o.ease + 0.002;
    LF(g, tube([A, B, C], (sv, th) => { const q = sv - L0, k = sm(-0.09, 0.05, q), t = 0.22 * (1 - Math.min(1, sv / L0)), in0 = (Q.tiny ? 0.045 : Q.ear ? 0.012 : 0.03) * sm(0.15, 0.03, sv), S = w(t), c = Math.cos(th); return lerp(ell(S(1.5708) * 0.56, S(0) * 0.9, S(Math.PI) * 0.88)(th) + e - in0, legProf(b, Math.max(0, q), th, e + 0.004 * (1 - sm(0.1, 0.2, q))) + 0.01 * bump(q, 0.0, 0.07) * Math.max(0, -c), k); }, Z.clone().applyQuaternion(f.q), Math.max(5, Q.limbS)), Q.limbN + (Q.ear ? 4 : 0), { slot: o.slot, feat: (i) => [Math.sin(i.th) * 0.07, 2 + (i.ring.s ?? 0), Math.cos(i.th) * 0.07] }); } };
  const trousers = (o) => { g.mark('trousers');   // { slot, ease, to: 'ankle'|'knee' }
    if (sk.floor && !under && !skirts) seat(o); else if (!under && !(sk.seated && skirts)) LF(g, torRings(-0.16, 0.14, Math.max(3, Q.torS >> 2), (t) => garmentSec(t, () => o.ease * 0.45)), Q.torN, { slot: o.slot, closeStart: true });
    for (const s of [1, -1]) {
      const L = b.thigh + b.shin, end = o.to === 'knee' ? b.thigh + 0.05 : L + (feet && sk.floor ? -0.05 : 0.005);
      const rings = legRings(s, (sv, th) => (o.loose ? 0.014 + o.loose * (skirted ? 0.35 + 0.65 * sm(L * 0.545, L * 0.63, sv) : 1) * Math.sin(Math.min(1, sv / (L - 0.02)) * 2.75) * (1 + 0.16 * Math.sin(th * 5 + sv * 6)) : o.ease + 0.012 * sv / L) + 0.004 * Math.sin(sv * 55 + th * 3 + seed) * (bump(sv, b.thigh, 0.07) + bump(sv, L - 0.03, 0.05)) + 0.003 * wav(th * 2, sv * 20, seed - s), under, end);
      LF(g, rings, Q.limbN, { slot: o.slot, sw: legSw(s), capStart: lapped ? 0.012 : under ? 0 : sk.seated || sk.pose === 'ruku' ? 0.012 : 0.05, feat: (i) => [Math.sin(i.th) * 0.07, 2 + (i.ring.s ?? 0), Math.cos(i.th) * 0.07], ao: (info) => 1 - 0.2 * bump(info.ring.s ?? 0, b.thigh, 0.05) * Math.max(0, -Math.cos(info.th)) });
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
        pts.push(toWorld(p));
      }
      const nr = b.neckR[0];
      for (let i = 0; i <= 4; i++) for (let j = 0; j < 8; j++) { const th = (j / 8) * Math.PI * 2; pts.push(sk.neckBase.clone().lerp(sk.neckTop, i / 4).add(V(Math.sin(th) * nr, 0, Math.cos(th) * nr))); }
    }
    for (const s of [1, -1]) if (o.hands !== false) pts.push(sk.wrist[s].clone().addScaledVector(sk.hand[s].dir, b.hand.len * 0.45));
    return pts;
  };
  const clothSw = (wt) => (P, y) => [Math.min(1, Math.max(-1, P.x / 0.09)), SW.CLOTH, hipY, Math.min(1, Math.max(0, (hipY - y) / hipY)) * wt];
  F.clothSw = clothSw;
  // a skirt (manteau, coat, robe): drape over the hips and legs while upright; along the thighs when seated or bent
  const skirt = (o) => { g.mark('skirt');   // { slot, to (fraction of the leg, 0 hip .. 1 ankle), ease, loose, open (front slit) }
    if (sk.seated || sk.pose === 'ruku') { lap(F, { slot: o.slot, to: o.to, ease: o.ease + 0.006, legs: [1, -1].map((s) => legRings(s, () => 0)), legEase: lapped ? 0.023 : parts.has('looseTrousers') ? 0.06 : parts.has('trousers') ? 0.032 : 0.008 }); return; }
    const pts = bodyPts({ arms: false, head: false, hands: false, t0: -0.15, ease: o.ease, legEase: (o.legEase ?? o.ease) + (sk.walk ? 0.012 : 0) });
    const top = sk.spine(0.12).c.y, bot = Math.max(0.03, lerp(hipY, 0, o.to));
    const ys = []; const n = Q.drapeBody;
    for (let i = 0; i <= n; i++) ys.push(lerp(top, bot, i / n));
    const c = sk.spine(0.1).c, sag = parts.has('tunic') ? 0.004 + 0.2 * (1 - Math.cos(Math.PI / (Q.drapeN >> 1))) : 0;   // (a ring of few corners cuts across the round of the leg)
    drape(g, pts.filter((p) => p.y <= top + 0.02), {
      N: o.N ?? Q.drapeN >> 1, ys, cx: c.x, cz: c.z, openTop: true, margin: o.wrap ? (y) => 0.01 - 0.022 * (1 - sm(top - 0.02, top - 0.16, y)) : (y) => 0.01 + sag * sm(top - 0.1, top - 0.3, y), loose: (y) => o.loose * sm(top, top - 0.25, y), band: 0.04,
      pleat: o.folds ? null : { depth: (y) => 0.035 * sm(top - 0.1, bot, y), seed },
      feat: (p) => [p.x - c.x, p.y - sk.Pc.y + (o.front ?? 0), p.z - c.z],
      slot: o.hem ? (th, y) => (y < bot + o.hem ? o.hemSlot ?? SLOT.ACC : o.slot) : () => o.slot, sw: clothSw(0.95),
      // a wrapped cloth (ihram): its outer end lies over the front, and the hem runs a little uneven
      shape: !o.wrap ? (th, y, r) => { const u = sm(top, top - 0.24, y); if (u >= 1) return r; const f = sk.spine(0.12 - (top - y) / b.T); return lerp(garmentSec(0.12 - (top - y) / b.T, () => o.ease + 0.0005)(th), r, u); } : (th, y, r) => { const a = th > Math.PI ? th - 2 * Math.PI : th; return r + 0.013 * sm(-0.62, -0.5, a) * (1 - sm(1.2, 2.6, a)); },
      after: o.folds ? o.folds({ c, top, bot }) : o.wrap ? (p, th, y) => { p.y += sm(top - 0.3, bot, y) * (0.035 * Math.exp(-((((th > Math.PI ? th - 2 * Math.PI : th) + 0.55) / 0.3) ** 2)) + 0.014 * Math.sin(th * 2 + seed)); return p; } : o.open ? (p, th, y) => { const a = Math.abs(th > Math.PI ? th - 2 * Math.PI : th); if (a < 0.12 && y < top - 0.15) p.lerp(V(c.x, y, c.z), 0.06); return p; } : undefined,
    });
  };

  const low = sk.seated || !upright;   // on someone who sits or bows the hem stays above the thighs
  const hemT = sk.seated || sk.pose === 'ruku' ? -0.04 : 0.1;   // the body of a long garment ends where its skirt begins
  if (parts.has('shirt')) shirtLike({ t0: low ? -0.08 : -0.19, ease: 0.013, slot: SLOT.TOP, sleeves: 'long', front: FRONT.SHIRT, box: b.sex === 'm' ? 0.019 : 0.014, collarH: 0.005 });
  if (parts.has('tshirt')) shirtLike({ t0: low ? -0.07 : -0.14, ease: 0.012, slot: SLOT.TOP, sleeves: 'short', box: b.sex === 'm' ? 0.016 : 0, collarH: -0.008, crew: true, front: FRONT.TEE });
  if (parts.has('longsleeve')) shirtLike({ t0: -0.06, ease: 0.012, slot: SLOT.TOP, sleeves: 'long', collarH: 0.015 });
  if (parts.has('jacket')) {
    shirtLike({ t0: low ? -0.2 : -0.31, ease: 0.026, slot: SLOT.ACC, sleeves: 'long', sleeveEase: 0.02, front: FRONT.JACKET, box: b.sex === 'm' ? 0.019 : 0.016, collarH: 0.012 });
  }
  if (parts.has('coat')) {
    shirtLike({ t0: hemT, ease: 0.03, slot: SLOT.ACC, sleeves: 'long', sleeveEase: 0.024, front: b.sex === 'm' ? FRONT.COAT : FRONT.MANTEAU, collarH: 0.03, fold: 1.4 });
    skirt({ slot: SLOT.ACC, front: FRONT.MANTEAU, to: 0.5, ease: 0.035, legEase: 0.055, loose: 0.75, open: true });
  }
  if (parts.has('manteau')) {
    shirtLike({ t0: hemT, ease: 0.018, slot: SLOT.TOP, sleeves: 'long', sleeveEase: 0.016, collarH: 0.02, front: FRONT.MANTEAU });
    skirt({ slot: SLOT.TOP, front: FRONT.MANTEAU, to: 0.55, ease: 0.018, legEase: 0.032, loose: 0.45, open: true });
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
    shirtLike({ t0: hemT, ease: 0.02, slot: SLOT.TOP, sleeves: cloaked(1) && cloaked(-1) ? null : 'long', only: (s) => !cloaked(s), sleeveEase: 0.018, collarH: 0.02 });
    skirt({ slot: SLOT.TOP, to: 0.93, ease: 0.02, loose: 0.6 });
  }
  // ancient dress (from Elamite statues and reliefs): a close gown with half sleeves and a long skirt with a fringed hem; a kilt
  if (parts.has('gown')) {
    shirtLike({ t0: hemT, ease: 0.013, slot: SLOT.TOP, sleeves: 'short', sleeveEase: 0.007, collarH: 0.004 });
    if (parts.has('knee') && sk.seated && sk.P.low !== false) { g.mark('skirt'); wrapLap(F, { slot: SLOT.TOP, hemSlot: SLOT.ACC, ease: parts.has('shorts') ? 0.03 : 0.014, legRings, torRings, sec: garmentSec }); }
    else skirt({ slot: SLOT.TOP, to: parts.has('knee') ? 0.57 : b.sex === 'f' ? 0.985 : 0.93, ease: 0.018, legEase: b.sex === 'f' ? 0.055 : 0.03, loose: parts.has('knee') ? 0.55 : b.sex === 'f' ? 0.85 : 0.6, hem: parts.has('knee') ? 0.05 : 0.1 });
    if (parts.has('knee')) { g.mark('skin'); for (const s of [1, -1]) LF(g, legRings(s, () => 0, b.thigh * (sk.seated ? 0.95 : 0.8), 99), Q.limbN, { slot: SLOT.SKIN, sw: legSw(s) }); }
  }
  // the court of the Achaemenids (achaemenid.js, README): the Persian robe, bloused over its belt, with wide sleeves
  if (parts.has('courtRobe')) {
    shirtLike({ t0: hemT > 0 ? 0.165 : hemT, ease: 0.022, slot: SLOT.TOP, sleeves: 'short', sleeveEase: 0.007, box: 0.042, collarH: 0.006, fold: 1.6 });
    skirt({ slot: SLOT.TOP, to: 0.935, ease: 0.022, legEase: 0.045, loose: 0.7, hem: 0.05, hemSlot: SLOT.ACC2, N: Q.close ? 150 : Q.fingers ? 76 : Q.ear ? 30 : undefined, folds: Q.ear ? robeFolds : null });
    g.mark('skin'); if (!sk.seated && Q.ear) for (const s of [1, -1]) LF(g, legRings(s, () => 0, (b.thigh + b.shin) * 0.8, 99), Q.limbN, { slot: SLOT.SKIN, sw: legSw(s) });
    g.mark('wing'); wideSleeves(Object.assign(F, { armSw }));
  }
  if (parts.has('kilt')) {
    LF(g, torRings(0.02, 1, Q.torS, (t) => torsoSec(b, t)), Q.torN, { slot: SLOT.SKIN });
    for (const s of [1, -1]) {
      LF(g, toHand(s, armRings(s, (sv) => 0.012 * bump(sv, 0.03, 0.07), 0, 99)), Q.limbN, { slot: SLOT.SKIN, sw: armSw(s), capStart: 0.045 });
      LF(g, legRings(s, () => 0, b.thigh * (sk.seated ? 0.9 : 0.75), 99), Q.limbN, { slot: SLOT.SKIN, sw: legSw(s) });
    }
    if (sk.seated && sk.P.low !== false) { g.mark('skirt'); wrapLap(F, { slot: SLOT.TOP, hemSlot: SLOT.ACC, ease: parts.has('shorts') ? 0.03 : 0.012, legRings, torRings, sec: garmentSec }); }
    else skirt({ slot: SLOT.TOP, to: 0.56, ease: 0.02, legEase: 0.035, loose: 0.5, hem: 0.06 });
  }
  g.mark('sash'); if (parts.has('sash')) LF(g, torRings(0.07, 0.21, 3, (t) => garmentSec(t, () => (parts.has('tunic') ? 0.05 + 0.007 * Math.sin(t * 97) : 0.03))), Q.torN, { slot: SLOT.ACC2, closeStart: true, closeEnd: true });
  g.mark('headgear'); if (parts.has('fillet')) {   // a band round the hair
    const { hw, hh, hd } = b.head; LF(g, [0.042, 0.05, 0.062, 0.07].map((y, i) => ({ c: V(0, y * k, -0.006), t: Y, v: Z, r: (th) => ell(hw + 0.017, hd + 0.01, hd + 0.02)(th) * Math.sqrt(1 - (y * k / (hh * 1.2)) ** 2) * (i % 3 ? 1.02 : 0.97) })), Q.fingers ? 28 : Q.ear ? 16 : 8, { slot: SLOT.ACC2, sw: headSw(), deform: (P) => toWorld(P.applyAxisAngle(X, -0.12)) });
  }
  g.mark('headgear'); if (parts.has('coiffure')) {   // a woman's hair rolled round the head
    const { hw, hh, hd } = b.head, n = Q.fingers ? 16 : Q.ear ? 8 : 4, rings = [], up = [0.006, 0.017, 0.02, 0.016, 0.01, 0.006];
    for (let i = 0; i <= n; i++) { const f = i / n, y = lerp(0.028, 1.122 * hh, Math.sin(f * 1.5708)), k5 = f * 4.999, u = lerp(up[Math.floor(k5)], up[Math.floor(k5) + 1], k5 % 1); rings.push({ c: V(0, y, -0.01), t: Y, v: Z, r: (th) => ell(hw + u, hd + u * 0.55, hd + u * 1.15)(th) * Math.sqrt(Math.max(0.004, 1 - (y / (hh * 1.13)) ** 2)) ** 0.9 + (Q.ear ? 0.002 * sm(0, 0.3, f) * sm(1, 0.7, f) * Math.sin(th * 14 + y * 60) : 0) }); }
    LF(g, rings, Q.fingers ? 44 : Q.ear ? 20 : 8, { slot: SLOT.HAIR, sw: headSw(), closeEnd: true, deform: (P) => toWorld(P.applyAxisAngle(X, -0.24)), ao: (i) => (Q.ear ? 0.84 + 0.16 * Math.sin(i.th * 14 + i.ring.c.y * 60) : 1) });
    if (Q.ear) LF(g, tube([toWorld(V(0, -0.02, -hd * 0.95)), toWorld(V(0, -0.075, -hd * 1.1)), toWorld(V(0, -0.11, -hd * 0.9))], (s) => 0.034 * bump(s, 0.05, 0.05) + 0.012, Y, 8), Q.limbN, { slot: SLOT.HAIR, sw: headSw(), capStart: 0.015, capEnd: 0.02 });
  }
  g.mark('headgear'); if (parts.has('beard') && Q.ear) {   // a long beard, cut square
    const w = [0.05, 0.056, 0.05, 0.043, 0.038], y = [-0.05, -0.08, -0.112, -0.145, -0.17]; LF(g, w.map((r, i) => ({ c: V(0, y[i] * k, (0.036 + 0.005 * i) * k), t: Y.clone().negate(), v: Z, r: (th) => ell(r * k, 0.042 * k, 0.03 * k)(th) * (1 + 0.05 * Math.sin(th * 11 + i * 2)) })), Q.fingers ? 22 : 12, { slot: SLOT.HAIR, sw: headSw(), closeEnd: true, deform: (P) => toWorld(P), ao: (i) => 0.86 + 0.14 * Math.sin(i.th * 11 + i.ring.c.y * 90) });
  }
  if (parts.has('izar')) skirt({ slot: SLOT.TOP, to: 0.84, ease: 0.026, loose: 0.42, wrap: true });   // ihram: the wrap, waist to mid-shin
  g.mark('skin'); if (parts.has('izar') && !sk.seated) for (const s of [1, -1]) LF(g, legRings(s, () => 0, (b.thigh + b.shin) * 0.62, 99), Q.limbN, { slot: SLOT.SKIN, sw: legSw(s) });   // the shins below it
  if (sk.floor && !Q.tiny && ['robe', 'izar', 'courtRobe', 'longTunic', 'gown'].some((x) => parts.has(x)) && !parts.has('trousers') && !parts.has('knee')) { g.mark('skin'); for (const s of [1, -1]) LF(g, legRings(s, () => 0, b.thigh + b.shin * 0.25, 99), Q.limbN, { slot: SLOT.SKIN }); }   // the hem of a long robe rides up a kneeling leg
  if (parts.has('rida')) { g.mark('skin');   // ihram: the shoulder cloth. In tawaf (idtiba) it goes under the right arm and over the left
    // shoulder; at all other times ('ridaBoth', and every pose but walking and standing) it covers both shoulders.
    const idt = !parts.has('ridaBoth') && (sk.pose === 'walk' || sk.pose === 'stand'), bent = sk.pose === 'ruku' || sk.pose === 'sujud';
    const from = b.upper * 0.5;   // the bare arms, below the cloth (s = -1 is the figure's right)
    for (const s of [1, -1]) if (!(idt && s === -1)) LF(g, toHand(s, armRings(s, () => 0, from, 99)), Q.limbN, { slot: SLOT.SKIN, sw: armSw(s) });
    if (bent) shirtLike({ t0: -0.02, ease: 0.024, slot: SLOT.TOP, sleeves: 'short', sleeveEase: 0.03, collarH: 0.01, fold: 1.6 });
    else {
      if (idt) {   // the skin it leaves bare: the chest, the shoulder (rounded into the arm) and the right arm
        LF(g, torRings(0.3, 1, Q.torS, (t) => torsoSec(b, t)), Q.torN, { slot: SLOT.SKIN });
        LF(g, toHand(-1, armRings(-1, (sv) => 0.012 * bump(sv, 0.03, 0.07), 0, 99)), Q.limbN, { slot: SLOT.SKIN, sw: armSw(-1), capStart: 0.045 });
      }
      else if (Q.ear) LF(g, torRings(0.55, 1, Math.max(3, Q.torS >> 1), (t) => torsoSec(b, t)), Q.torN, { slot: SLOT.SKIN });   // the chest in the opening
      const pts = bodyPts({ arms: false, legs: false, head: false, hands: false, t0: 0.1, ease: 0.02 });
      for (const s of idt ? [1] : [1, -1]) for (const r of armRings(s, () => 0.012, 0, b.upper * 0.55)) for (let j = 0; j < 8; j++) {   // over the upper arm
        const th = (j / 8) * Math.PI * 2, u = V().crossVectors(r.t, r.v).normalize(), v = V().crossVectors(u, r.t), rad = r.r(th);
        pts.push(r.c.clone().addScaledVector(u, Math.sin(th) * rad).addScaledVector(v, Math.cos(th) * rad));
      }
      for (const r of torRings(0, 0.34, 6, (t) => garmentSec(t, () => 0.043))) for (let j = 0; j < 16; j++) { const th = (j / 16) * Math.PI * 2, u = V().crossVectors(r.t, r.v).normalize(), rad = r.r(th); pts.push(r.c.clone().addScaledVector(u, Math.sin(th) * rad).addScaledVector(r.v, Math.cos(th) * rad)); }   // clear of the wrap below
      g.mark('rida'); const top = sk.neckBase.y + 0.005, bot = hipY + (idt ? 0.0 : 0.03), c = sk.neckBase.clone().lerp(sk.Pc, 0.55);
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
  g.mark('collar'); if (Q.fingers && (parts.has('shirt') || parts.has('jacket') || (parts.has('coat') && !parts.has('scarf') && !parts.has('hood')))) collar(F, { slot: SLOT.TOP, inner: !parts.has('shirt') });
  if (Q.fingers && !parts.has('scarf') && !parts.has('hood') && (parts.has('jacket') || parts.has('coat'))) collar(F, { slot: SLOT.ACC, big: true });
  if (parts.has('trousers')) trousers({ slot: SLOT.BOTTOM, ease: 0.016, to: 'ankle' });
  // about 270 AD (headgear.js, README): a tunic to the knee over loose trousers gathered at the ankle, a belt with ribbons; a woman's long tunic
  if (parts.has('tunic')) {
    shirtLike({ t0: hemT, ease: 0.02, slot: SLOT.TOP, sleeves: 'long', sleeveEase: 0.012, collarH: 0.008, fold: 1.4, front: FRONT.TUNIC, belt: 0.115 });
    skirt({ slot: SLOT.TOP, to: of.hem || 0.56, ease: 0.026, legEase: 0.055, loose: 0.75 });
  }
  if (parts.has('longTunic')) {
    shirtLike({ t0: hemT, ease: 0.02, slot: SLOT.TOP, sleeves: 'long', sleeveEase: 0.014, collarH: 0.006, fold: 1.5, front: FRONT.TUNIC, belt: 0.36 });
    skirt({ slot: SLOT.TOP, to: 0.975, ease: 0.02, legEase: 0.045, loose: 0.8 });
  }
  if (parts.has('looseTrousers')) trousers({ slot: SLOT.BOTTOM, ease: 0.016, loose: 0.034, to: 'ankle' });
  if ((parts.has('belt') && !lapped) || parts.has('girdle')) {   // (a lap covers a belt at the hips)
    g.mark('sash');
    const t = parts.has('girdle') ? 0.36 : 0.115, w = parts.has('girdle') ? 0.026 : 0.036; LF(g, torRings(t - w, t + w, Q.close ? 9 : 5, (tt) => garmentSec(tt, (a, th) => { const e = Math.abs(tt - t) / w; return (e > 0.95 ? 0.022 : 0.0305 - 0.002 * e * e) + (Q.close ? 0.0009 * Math.sin(e * 9 + 1.2 * Math.sin(th * 3 + seed)) : 0); })), Q.torN, { slot: SLOT.ACC2, closeStart: true, closeEnd: true });
    if (!sk.seated && sk.pose !== 'ruku') { const f = sk.spine(t), r = torsoSec(b, t)(0) + 0.036; streamers(F, V(0, 0, r).applyQuaternion(f.q).add(f.c), 0.27, 0.034, SLOT.ACC2, false); }
  }
  g.mark('scarf'); if (parts.has('hood')) scarf(F, { slot: SLOT.ACC, field: F.field, out: 0.012, long: 0.45, thick: 0.014 });
  g.mark('headgear'); if (parts.has('woolHat')) woolHat(F);
  if (parts.has('bushy')) bushyHair(F, b.sex === 'f' ? { len: 0.1, vol: 0.02 } : { len: 0.125, vol: 0.036, cap: ['kolah', 'pointedCap', 'feltCap'].some((x) => parts.has(x)) });
  if (parts.has('kolah')) kolah(F, { ribbons: parts.has('ribbons') });
  if (parts.has('pointedCap')) kolah(F, { pointed: true });
  if (parts.has('fluted')) flutedHat(F);
  if (parts.has('twist')) twistedBand(F);
  if (parts.has('feltCap')) feltCap(F);
  if (parts.has('roundHat')) { bushyHair(F, { len: 0.028, vol: 0.009, cap: true }); feltHat(F, { h: 0.088, flare: -0.05, soft: 0.5 }); } if (parts.has('tallHat')) feltHat(F, { h: 0.145, flare: 0.07, soft: 0.22 }); if (parts.has('earHat')) feltHat(F, { h: 0.125, flare: -0.04, soft: 0.8, ears: true, slot: SLOT.ACC2 });
  if (parts.has('squareBeard')) squareBeard(F);
  g.mark('gear'); if (parts.has('lance') && sk.P.shaft) lance(F, sk.P.shaft);   // (only a pose that has a hand for them)
  if (parts.has('staff') && sk.P.shaft) staff(F, sk.P.shaft);
  if (parts.has('shield') && sk.P.shield) shield(F, sk.P.shield);
  if (parts.has('quiver') && upright && !sk.seated) quiver(F);
  if (parts.has('bowCase') && upright && !sk.seated) bowCase(F);
  g.mark('headgear'); if (parts.has('veil')) veil(F, { slot: SLOT.ACC });
  if (parts.has('shorts')) trousers({ slot: SLOT.BOTTOM, ease: 0.02, to: 'knee' });

  const skirtPts = () => { const pts = []; for (let i = 0; i < g.L.length; i++) if (/^(skirt|sash)$/.test(g.L[i][1])) for (let j = g.L[i][0], e = g.L[i + 1]?.[0] ?? g.n; j < e; j++) pts.push(V(g.P[j * 3], g.P[j * 3 + 1], g.P[j * 3 + 2])); return pts; }, overs = (o) => [...bodyPts(o), ...skirtPts()];   // the body and the skirt as it was cut, for what hangs over it
  g.mark('cloak'); F.clothSw = clothSw;
  const over = (o) => { if (upright) cloak(F, o); else tent(F, { ...o, lift: 0.01, front: sk.neckBase.z + (sk.seated ? 0.01 : 0.05), bot: sk.seated ? 0.012 : o.bot }); };   // on someone who bows it hangs from the back on every side
  if (parts.has('cape') && !atGround) over({ slot: SLOT.ACC, pts: overs({ ease: 0.048, legEase: 0.1, head: false, arms: !upright, armTo: b.upper, hands: false }), bot: kneeY * 0.8, open: sk.walk || sk.seated ? 0.9 : 0.62, back: sk.walk || sk.seated ? 2.4 : 2.0, sweep: sk.walk || sk.seated ? 0.06 : 0.24, out: 0.02 });   // a cloak thrown back off the arms
  if (aba) over({ slot: SLOT.ACC, pts: overs({ ease: 0.035, legEase: 0.06, head: false, hands: upright, armTo: upright ? 99 : b.upper }), bot: Math.max(0.05, kneeY * 0.45) });   // the cloak: from the shoulders to mid-shin, open down the front
  g.mark('headgear'); if (parts.has('cap')) {   // a white skullcap
    // a close cap: the skull's own shape a few millimetres out, down to a line a little lower behind
    const S = faceOf(b.sex, b.age, 0), n = Q.fingers ? 9 : Q.tiny ? 2 : 4, N = Q.fingers ? 30 : Math.max(7, Q.headLon ?? 14), rings = Array.from({ length: n + 1 }, (_, i) => { const f = i / n; return { c: V(0, lerp(0.046, 0.1165, Math.sin(f * 1.5708)), 0), t: Y, v: Z, s: f, r: () => 0.01 }; });
    LF(g, rings, N, { slot: SLOT.ACC2, sw: headSw(), closeEnd: true, deform: (P, i) => { const y = i.ring.c.y - (1 - i.ring.s) * 0.016 * (1 - Math.cos(i.th)) / 2, p = skinAt(y, i.th, S), l = Math.hypot(p.x, p.y, p.z) || 1; return toWorld(p.multiplyScalar(k * (1 + (0.0055 + (Q.lean ? 0.004 : 0) + 0.002 * (1 - i.ring.s)) / l))); } });
  }
  g.mark('headgear'); if (parts.has('turban')) {   // a head cloth wound round in slanting turns over a cap
    const { hw, hh, hd } = b.head, rings = [], n = Q.fingers ? 14 : Q.ear ? 9 : 4, up = [0.022, 0.036, 0.04, 0.034, 0.02, 0.004];
    for (let i = 0; i <= n; i++) { const f = i / n, y = lerp(0.03, 1.13 * hh, f), k5 = f * 4.999, u = lerp(up[Math.floor(k5)], up[Math.floor(k5) + 1], k5 % 1), sc = Math.sqrt(Math.max(0.06, 1 - (y / (hh * 1.16)) ** 2)); rings.push({ c: V(0, y, -0.006), t: Y, v: Z, r: (th) => ell(hw + u, hd + u * 0.8, hd + u)(th) * sc ** 0.75 + (Q.ear ? 0.0045 * Math.sin(y * 170 + 2.2 * Math.sin(th + 0.5) + th) : 0) }); }
    LF(g, rings, Q.fingers ? 32 : Q.ear ? 18 : 8, { slot: SLOT.ACC2, sw: headSw(), closeEnd: true, deform: (P) => toWorld(P.applyAxisAngle(X, -0.2)), ao: (i) => (Q.ear ? 0.86 + 0.14 * Math.sin(i.ring.c.y * 170 + 2.2 * Math.sin(i.th + 0.5) + i.th) : 1) });
  }
  g.mark('headgear'); if (girlHair) {   // a ponytail
    const a = toWorld(V(0, 0.03, -b.head.hd * 0.95)), m = toWorld(V(0, -0.06, -b.head.hd * 1.15)), e = toWorld(V(0, -0.17, -b.head.hd * 1.05));
    LF(g, tube([a, m, e], (s) => 0.022 * (1 - 0.6 * s / 0.24) + 0.004, Y, 8), Q.limbN, { slot: SLOT.HAIR, sw: headSw(), capStart: 0.02, capEnd: 0.03 });
  }
  g.mark('scarf'); if (parts.has('scarf')) scarf(F, { field: F.field, style: b.age === 'adult' ? va % 2 : 0 });
  F.clothSw = clothSw;
  if (chador && upright) {
    const pts = bodyPts({ ease: drapeK === 3 ? 0.036 : 0.02, legEase: drapeK === 3 ? 0.05 : 0.03, hands: drapeK === 2 || !of.hold }), lowest = Math.min(...pts.map((p) => p.y)), held = [1, -1].find((s) => sk.hand[s].holds);
    if (drapeK === 3) {   // open: what is worn under it
      const q = Q.close ? 1 : 0; shirtLike({ t0: 0.1, ease: 0.012, slot: SLOT.BOTTOM, sleeves: 'long', sleeveEase: 0.012, collarH: 0.02 }); skirt({ slot: SLOT.BOTTOM, to: 0.62, ease: 0.016, legEase: 0.03, loose: 0.5 });
      g.mark('scarf'); if (Q.ear) scarf(F, { slot: SLOT.TOP, field: F.field });
      pts.push(...skirtPts());   // the chador hangs clear of the skirt as it was cut
    }
    g.mark('trousers'); if (!Q.tiny) for (const s of [1, -1]) LF(g, legRings(s, () => 0.02, b.thigh * 1.25, 99), Q.limbN, { slot: SLOT.BOTTOM, sw: legSw(s) });   // the trousers in the gap over the shoes
    g.mark('cloak'); chadorCloth(F, { grip: held ? sk.hand[held] : null, slot: parts.has('chadorPattern') ? SLOT.PATTERN : SLOT.TOP, pts, drape: drapeK, hold: held ? sk.wrist[held].clone().addScaledVector(sk.hand[held].dir, b.hand.len * 0.5) : null, bot: sk.pose === 'sitLedge' ? lowest + 0.1 : sk.seated ? 0.012 : 0.07 });
  }
  if (parts.has('ruband') && upright) { g.mark('headgear'); ruband(F); }
  if (chador && !upright) g.mark('cloak'), tent(F, { slot: parts.has('chadorPattern') ? SLOT.PATTERN : SLOT.TOP, pts: bodyPts({ ease: 0.012, legEase: 0.02, hands: sk.pose !== 'sujud' }), bot: sk.seated ? 0.012 : 0.2 });   // bowing or prostrate
  if (sk.P.work) {   // hands at work: the arm goes along, less and less toward the shoulder
    const W = sk.P.work, L = b.upper + b.fore, ON = { hand: 0.13, sleeve: 0.12, wing: 0.4, skin: 0.062 }, p = V(), q = V();
    for (let i = 0; i < g.L.length; i++) { const lim = ON[g.L[i][1]]; if (lim) for (let j = g.L[i][0], e = g.L[i + 1]?.[0] ?? g.n; j < e; j++) { p.set(g.P[j * 3], g.P[j * 3 + 1], g.P[j * 3 + 2]); let best = 9, at = 0, side = 1;
      for (const s of [1, -1]) for (const [A, B, a0, l] of [[sk.sh[s], sk.elbow[s], 0, b.upper], [sk.elbow[s], sk.wrist[s], b.upper, b.fore], [sk.wrist[s], sk.wrist[s].clone().addScaledVector(sk.hand[s].dir, b.hand.len * 0.6), L, 0]]) { q.copy(B).sub(A); const k = Math.min(1, Math.max(0, p.clone().sub(A).dot(q) / q.lengthSq())), d = p.distanceTo(q.multiplyScalar(k).add(A)); if (d < best) { best = d; at = a0 + k * l; side = s; } }
      const w = best < lim ? W.amp[side] * sm(0.06, L, at) : 0; if (w) { g.S[j * 4] = w; g.S[j * 4 + 1] = SW.WORK; g.S[j * 4 + 2] = W.up; g.S[j * 4 + 3] = W.rate; } } }
  }
  if (sk.floor) g.floor(0.003);
  if (mirror) g.mirror();
  const geo = g.build();
  geo.userData = { legLen: hipY, height: sk.head.y + b.head.hh, seated: sk.seated, walk: sk.walk, layers: g.L };
  return geo;
}

// kept for callers: a point of an ellipsoid head put on the skin (head.js)
export function headDeform(p, k = 1) { return skinAt(p.y / k, Math.atan2(p.x, p.z), faceOf('m', 'adult')).multiplyScalar(k); }
