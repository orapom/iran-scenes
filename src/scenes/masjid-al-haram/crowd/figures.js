// The pilgrims seen from further than ~20 m: the same bodies as the shared people library's (its skeletons, joints,
// torso sections and loft), cut down to what the eye can still tell at that distance: shoulders and neck, the rida over
// the left shoulder with the right one bare, the izar's hem over the shins, arms, feet, the abaya in one fall from the
// crown with the face open. Three levels: 2 (~190 triangles, 20-42 m), 1 (~85, to 74 m), 0 (~28, beyond).
import { Vector3, Mesh, MeshLambertMaterial, Group } from 'three';
import { Geo, SLOT, SW, loft, ell } from '../../../lib/people/mesh.js';
import { BODIES, torsoSec } from '../../../lib/people/body.js';
import { skeleton } from '../../../lib/people/pose.js';
import './poses.js';

export const meta = {
  id: 'masjid-al-haram/pilgrim-figures', name: { fa: 'پیکرهٔ زائران از دور', en: 'Pilgrims seen from afar' }, kind: 'person', place: 'masjid-al-haram', made: 'code',
  size: { w: 9, d: 5, h: 1.8 }, sources: ['places/masjid-al-haram/notes/crowd.md'], budget: { tris: 4000 },
};

// outfit (library) -> how it is cut here
export const STYLE = { ihram: 'ihram', ihramCovered: 'covered', thobe: 'robe', thobeTurban: 'robe', kameez: 'kameez', robe: 'cloak', chador: 'abaya', chadorWhite: 'abaya', shirt: 'shirt', manteau: 'coat' };
const HEM = { ihram: 0.17, covered: 0.17, robe: 0.06, cloak: 0.16, shirt: 0.8, coat: 0.45, kameez: 0.48, abaya: 0.03 };   // of the hip's height
const HEMR = { ihram: [0.215, 0.18], covered: [0.215, 0.18], robe: [0.205, 0.175], cloak: [0.27, 0.23], shirt: [0.175, 0.125], coat: [0.22, 0.18], kameez: [0.21, 0.17], abaya: [0.29, 0.26] };
const V = (x, y, z) => new Vector3(x, y, z), Y = V(0, 1, 0), Z = V(0, 0, 1);

export function lowFigure(body, style, pose, q) {
  const b = BODIES[body], sk = skeleton(b, pose, { hold: style === 'abaya' }), g = new Geo(), ab = style === 'abaya', scarf = style === 'coat';
  const hipY = (sk.hip[1].y + sk.hip[-1].y) / 2, kneeY = (sk.knee[1].y + sk.knee[-1].y) / 2, shY = (sk.sh[1].y + sk.sh[-1].y) / 2, elbY = (sk.elbow[1].y + sk.elbow[-1].y) / 2;
  const up = !sk.seated, N = q === 2 ? 7 : q === 1 ? 5 : 4;
  const ring = (c, w, f, bk = f, t = Y, v = Z) => ({ c, t, v, r: ell(w, f, bk) });
  const spine = (t, e, wide = 0) => { const s = sk.spine(t), a = torsoSec(b, t); return ring(s.c, a(Math.PI / 2) + e + wide, a(0) + e, a(Math.PI) + e, Y.clone().applyQuaternion(s.q), Z.clone().applyQuaternion(s.q)); };
  const cloth = (P) => (up && P.y < hipY ? [Math.sign(Math.round(P.x * 50)), SW.CLOTH, hipY, Math.min(1, (hipY - P.y) / hipY) * (ab ? 0.8 : 1)] : [0, 0, 0, 0]);
  const topY = sk.neckBase.y, edge = (x) => shY - 0.2 + (topY + 0.01 - shY + 0.2) * Math.min(1, Math.max(0, (x + 0.2) / 0.23));
  const low = style === 'shirt' ? SLOT.BOTTOM : style === 'cloak' ? SLOT.ACC : SLOT.TOP, main = style === 'cloak' ? SLOT.ACC : SLOT.TOP;
  const slotOf = (info, P) => (style === 'ihram' && (q === 2 ? P.y > hipY + 0.05 && P.y > edge(P.x) : P.y > shY - 0.05 && P.x < -0.03) ? SLOT.SKIN : q === 0 && P.y < hipY * 0.7 ? SLOT.BOTTOM : style === 'cloak' && P.z > 0.08 && Math.abs(P.x) < 0.05 ? SLOT.TOP : main);
  const e = ab ? 0.05 : 0.026, arms0 = q === 0 && !ab ? 0.045 : 0;

  // ------------------------------------------------------------ the body in its cloth
  const R = [];
  if (up) {
    const hem = hipY * HEM[style], [hw, hd] = HEMR[style], s = b.H / 1.75, hipC = sk.spine(0).c;
    R.push(ring(V(0, hem, 0), hw * s, hd * s));
    if (q === 2 && hem < 0.4) R.push(ring(V(hipC.x, hipY * 0.62, hipC.z * 0.5), hw * 0.95 * s, hd * 0.92 * s));
    if (q > 0) R.push(spine(0.02, e + (ab ? 0.03 : 0.01)));
  } else {   // seated or bowed to the ground: the lap or the folded legs under the cloth
    const suj = pose === 'sujud', z = suj ? -0.12 : 0.1;
    R.push(ring(V(0, 0, z), suj ? 0.2 : 0.33, suj ? 0.26 : 0.3, 0.3), ring(V(0, suj ? 0.24 : 0.15, z * 0.9), suj ? 0.21 : 0.31, suj ? 0.2 : 0.26, suj ? 0.26 : 0.26));
    if (suj) R.push({ ...spine(0.06, e), t: V(0, 0.7, 0.7).normalize(), v: V(0, -0.7, 0.7).normalize() });
  }
  if (ab && up) {
    const n = V(0, shY - 0.27, 0.03), s = b.H / 1.62;
    if (q > 0) R.push(ring(n, 0.235 * s, 0.2 * s, 0.15 * s));
    R.push(ring(sk.sh[1].clone().lerp(sk.sh[-1], 0.5).setY(shY + 0.005), (q ? 0.185 : 0.21) * s, 0.12 * s, 0.12 * s));
  } else {
    if (q === 2) R.push(spine(0.26, e));
    if (q > 0 || !up) R.push(spine(0.6, e + (style === 'covered' ? 0.03 : 0), style === 'covered' ? 0.02 : 0));
    R.push(spine(0.86, e * 0.9, arms0 + (style === 'covered' ? 0.02 : 0)));
  }
  // the neck; under a scarf or an abaya the cloth goes on over the head
  const { hw, hh, hd } = b.head, hq = sk.qH, hy = Y.clone().applyQuaternion(hq), hz = Z.clone().applyQuaternion(hq), H = (y, k, extra = 0) => ({ c: sk.head.clone().addScaledVector(hy, y), t: hy, v: hz, r: ell(hw * k + extra, hd * k + extra) });
  if (ab) {
    if (q > 0) R.push(H(-hh * 1.02, 0.95, 0.012)); else R[R.length - 1].k = 1;
    R.push(H(0, 1.05, 0.02), H(hh * 0.82, 0.62, 0.015));
    const faceK = up ? R.length - 2 : -9;
    loft(g, R, N + (q === 2 ? 1 : 0), { slot: (i, P) => (i.k === faceK && i.j === 0 && q > 0 ? SLOT.SKIN : SLOT.TOP), sw: (i, P) => cloth(P), closeEnd: true });
  } else {
    if (q === 2) { const n = H(-hh * 0.95, 0.62); R.push({ ...ring(sk.neckBase.clone(), b.neckR[0] + 0.012, b.neckR[1] + 0.012), t: n.t, v: n.v }); loft(g, R, N, { slot: slotOf, sw: (i, P) => cloth(P) }); }
    else { R.push({ ...H(-hh * 0.7, 0.55), }); loft(g, R, N, { slot: (i, P) => (i.k === R.length - 1 ? SLOT.SKIN : slotOf(i, P)), sw: (i, P) => cloth(P) }); }
    const cap = style === 'robe' || style === 'cloak' || style === 'kameez', topS = scarf ? SLOT.ACC : cap ? SLOT.ACC2 : SLOT.HAIR, backS = scarf ? SLOT.ACC : SLOT.HAIR;
    const rings = q === 2 ? [H(-hh * 1.5, 0.6), H(-hh * 0.72, 0.68), H(-0.005, 1.03, scarf ? 0.012 : 0), H(hh * 0.55, 0.92, 0.006), H(hh * 0.96, 0.4)] : q === 1 ? [H(-hh * 0.75, 0.66), H(0, 1.06), H(hh * 0.86, 0.62, 0.004)] : [H(-hh * 0.75, 0.9), H(hh * 0.85, 0.7)];
    const last = rings.length - 1;
    loft(g, rings, q === 2 ? 6 : q === 1 ? 5 : 4, { closeEnd: true, slot: (i) => (i.k >= last - (q === 2 ? 1 : 0) ? topS : Math.cos(i.th) > -0.1 ? SLOT.SKIN : backS) });
  }

  // ------------------------------------------------------------ arms and legs
  const raised = pose.startsWith('haram');
  if (q > 0 && (!ab || raised)) for (const s of [1, -1]) {
    const bare = style === 'ihram' && s === -1, sl = bare ? SLOT.SKIN : main, half = style === 'ihram' || style === 'covered', end = sk.wrist[s].clone().addScaledVector(sk.hand[s].dir, b.hand.len * 0.8), A = [];
    const add = (c, w) => A.push({ c, w });
    add(sk.sh[s].clone().add(V(-s * 0.012, -0.012, 0)), bare ? 0.05 : 0.058); if (q === 2 || raised) add(sk.elbow[s].clone(), bare ? 0.044 : 0.055); if (q === 2) add(sk.wrist[s].clone(), half ? 0.032 : 0.045); add(end, 0.026);
    const rs = A.map((p, i) => { const t = (A[i + 1] || p).c.clone().sub((A[i - 1] || p).c).normalize(); return { c: p.c, t, v: Math.abs(t.z) > 0.85 ? Y : Z, r: () => p.w }; });
    loft(g, rs, 3, { closeEnd: raised, closeStart: q === 2, slot: (i) => (i.k <= 0 ? sl : i.k >= A.length - 1 || (half && i.k >= 2) ? SLOT.SKIN : sl), sw: (i) => (sk.hand[s].still || !up ? [0, 0, 0, 0] : [s, q === 2 && i.k >= 2 ? SW.FORE : SW.ARM, shY, elbY]) });
  }
  if (q > 0 && up && !ab && style !== 'robe') for (const s of [1, -1]) {
    const long = style === 'shirt' || style === 'coat' || style === 'kameez', skin = style === 'ihram' || style === 'covered' || style === 'cloak', c0 = style === 'shirt' ? sk.hip[s] : long ? sk.hip[s].clone().lerp(sk.knee[s], 0.7) : sk.knee[s].clone().lerp(sk.ankle[s], 0.42), toe = sk.ankle[s].clone().addScaledVector(sk.foot[s].dir, 0.17).setY(0.02);
    const L = [{ c: c0, w: long ? 0.085 : 0.05 }]; if (long) L.push({ c: sk.knee[s], w: 0.068 }); L.push({ c: sk.ankle[s].clone().setY(0.05), w: skin ? 0.036 : 0.06 }); if (q === 2) L.push({ c: toe, w: 0.035 });
    const rs = L.map((p, i) => ({ c: p.c, t: i === L.length - 1 && q === 2 ? Z : Y.clone().negate(), v: i === L.length - 1 && q === 2 ? Y : Z, r: () => p.w }));
    loft(g, rs, 3, { slot: (i) => (q === 2 && i.k >= L.length - 1 ? SLOT.SHOE : skin ? SLOT.SKIN : SLOT.BOTTOM), sw: (i, P) => [s, q === 2 && i.k >= L.length - 1 ? SW.FOOT : P.y < kneeY - 0.02 ? SW.SHIN : SW.THIGH, hipY, kneeY] });
  }
  const geo = g.build(); geo.deleteAttribute('aFeat'); geo.computeBoundingSphere();
  geo.userData = { legLen: hipY };
  return geo;
}

// alone (the part viewer): every cut at the three levels, in plain cloth colours
export function build() {
  const G = new Group(); G.name = meta.id;
  const L = [['man', 'ihram', 'walk'], ['oldman', 'ihram', 'walk'], ['man', 'robe', 'walk'], ['oldman', 'cloak', 'walk'], ['woman', 'abaya', 'walk'], ['oldwoman', 'abaya', 'walk'], ['man', 'shirt', 'walk'], ['woman', 'coat', 'walk'], ['man', 'covered', 'haramReach'], ['man', 'covered', 'ruku'], ['man', 'covered', 'sujud'], ['man', 'covered', 'sitCross'], ['woman', 'abaya', 'sitCross']];
  const mats = { light: new MeshLambertMaterial({ color: 0xf0eee8 }), dark: new MeshLambertMaterial({ color: 0x2a2a30 }) };
  L.forEach(([b, s, p], i) => { for (const q of [2, 1, 0]) { const m = new Mesh(lowFigure(b, s, p, q), s === 'abaya' ? mats.dark : mats.light); m.position.set((i - 6) * 0.8, 0, (q - 1) * 1.6); m.castShadow = true; G.add(m); } });
  return G;
}
