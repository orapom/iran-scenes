// What is worn on the head besides scarves, and the dress of about 270 AD (Sasanian): wool hats and hoods for winter, the tall rounded cap and the pointed one,
// bushy hair at the sides, the ribbons of a diadem, a noblewoman's veil, ribbons of a belt. Each function adds to a figure under way (F: see figure.js).
// Sources for the Sasanian things: README, "Sasanian dress".
import { Vector3 } from 'three';
import { SLOT, loft, sm, lerp } from './mesh.js';
import { skinAt, faceOf } from './head.js';
import { sheet } from './cloth.js';
import { torsoSec } from './body.js';

const V = (x = 0, y = 0, z = 0) => new Vector3(x, y, z), Y = V(0, 1, 0), Z = V(0, 0, 1);
// a cap that follows the skull: rim (height of its edge in front), behind (how much lower at the nape), thick; crown(f, th) → more height and width toward the top
function capOver(F, { slot, rim, behind, thick, top = 0, narrow = 0, rib = 0, round = 0.5 }) {
  const { g, b, sk, Q, k, headSw } = F, S = faceOf(b.sex, b.age, 0), n = Q.fingers ? 12 : Q.tiny ? 3 : 5, N = Q.close ? 54 : Q.fingers ? 30 : Q.tiny ? 7 : 12;
  const rings = Array.from({ length: n + 1 }, (_, i) => ({ c: V(0, i / n, 0), t: Y, v: Z, s: i / n, r: () => 0.01 }));
  const put = (f, th) => {
    const y = lerp(rim, 0.117, Math.sin(Math.min(1, f) * 1.5708)) - (1 - f) * behind * (1 - Math.cos(th)) / 2, p = skinAt(y, th, S), l = Math.hypot(p.x, p.y, p.z) || 1; p.multiplyScalar(1 + (thick + (Q.lean ? 0.004 : 0) + rib * Math.cos(th * 26) * (Q.close ? 1 : 0)) / l);
    if (top) { const up = sm(0, 1, f), w = 1 - narrow * f ** (1 / round), e = skinAt(rim, th, S); p.x = lerp(p.x, e.x * w * 1.08, 0.92); p.z = lerp(p.z, (e.z + 0.006) * w * 1.06 - 0.012 * f, 0.92); p.y = lerp(p.y, rim + (0.117 - rim + top) * Math.sin(f * 1.5708) ** 0.92 - (1 - f) * behind * (1 - Math.cos(th)) / 2, 1); if (up < 0) p.y = 0; }
    return p.multiplyScalar(k).applyQuaternion(sk.qH).add(sk.head);
  };
  loft(g, rings, N, { slot, sw: headSw(), closeEnd: true, deform: (P, i) => put(i.ring.s, i.th), ao: (i) => (rib && Q.close ? 0.86 + 0.14 * Math.cos(i.th * 26) : 1) });
  return put;
}
// a band round it (a turned-up brim, a diadem)
function band(F, put, { slot, f0, f1, out }) {
  const { g, sk, Q, headSw } = F, N = Q.close ? 54 : Q.fingers ? 30 : Q.tiny ? 7 : 12, R = [[f0, 0], [f0, 1], [f1, 1], [f1, 0]].map(([f, o], i) => ({ c: V(0, i, 0), t: Y, v: Z, f, o, r: () => 0.01 }));
  loft(g, R, N, { slot, sw: headSw(), deform: (P, i) => { const p = put(i.ring.f, i.th); return p.addScaledVector(p.clone().sub(sk.head).normalize(), out * i.ring.o - 0.001); } });
}
export function woolHat(F) { const put = capOver(F, { slot: SLOT.ACC2, rim: 0.034, behind: 0.045, thick: 0.009, rib: 0.0009 }); if (F.Q.ear) band(F, put, { slot: SLOT.ACC2, f0: 0, f1: 0.34, out: 0.005 }); }
// the tall rounded cap of men of rank (kolah), its diadem's two broad ribbons hanging behind; `pointed`: a lower one bent to a point, for others
export function kolah(F, { pointed = false, ribbons = false } = {}) {
  const put = capOver(F, { slot: SLOT.ACC, rim: 0.05, behind: 0.03, thick: 0.007, top: pointed ? 0.045 : 0.105, narrow: pointed ? 0.75 : 0.42, round: pointed ? 0.8 : 0.32 });
  if (ribbons) { if (F.Q.ear) band(F, put, { slot: SLOT.ACC2, f0: 0.02, f1: 0.2, out: 0.0035 }); streamers(F, V(0, 0.05, -0.115), 0.42, 0.052, SLOT.ACC2, true); }
}
// two pleated ribbons that widen as they fall. at: where they are tied; onHead: in the head's frame
export function streamers(F, at, len, wide, slot, onHead) {
  const { g, sk, Q, k, headSw, clothSw } = F; if (Q.tiny) return; const o = onHead ? at.multiplyScalar(k).applyQuaternion(sk.qH).add(sk.head) : at, n = Q.fingers ? 10 : 4, J = Q.fingers ? 6 : 2;
  for (const s of [1, -1]) sheet(g, n + 1, J, (i, j) => { const v = i / n, u = j / J - 0.5, w = wide * (0.35 + 0.65 * v), back = onHead ? -1 : 1; return { p: V(o.x + s * (0.012 + 0.045 * v) + u * w, o.y - len * v * (onHead ? 0.92 : 1), o.z + back * (0.012 + (onHead ? 0.075 * Math.sin(v * 2.4) : 0.066 * Math.sin(Math.min(1, v * 1.7) * 1.5708)) + 0.006 * Math.cos(u * 15) * v + 0.006 * Math.sin(v * 9 + s))), uv: [u, v * len, wide], ao: 0.82 + 0.18 * Math.cos(u * 15) }; }, { slot, sw: onHead ? () => headSw(0.6) : (p) => clothSw(0.8)(p, p.y), hem: 0, lean: true });
}
// thick curled hair standing out at both sides and behind, to the shoulders or shorter
export function bushyHair(F, { len = 0.13, vol = 0.034, cap = false } = {}) {
  const { g, b, sk, Q, k, headSw } = F; if (Q.tiny) return; const S = faceOf(b.sex, b.age, 0), J = Q.close ? 64 : Q.fingers ? 36 : 12, n = Q.close ? 20 : Q.fingers ? 12 : 5, a0 = 1.12;
  sheet(g, n + 1, J, (i, j) => {
    const v = i / n, u = j / J, a1 = a0 + (Q.ear ? 0.11 * Math.sin(v * 13 + 0.6) * sm(0, 0.2, v) + 0.12 * v : 0), th = a1 + (Math.PI * 2 - 2 * a1) * u, y = lerp(cap ? 0.042 - 0.034 * (1 - Math.cos(th)) / 2 : 0.062, -len * (1 + (Q.ear ? 0.13 * Math.sin(th * 4 + 1.1) + 0.09 * Math.sin(th * 11) : 0)), v), p = skinAt(Math.max(-0.085, y), th, S), edge = sm(0, 0.16, Math.min(u, 1 - u)), l = Math.hypot(p.x, p.z) || 1;
    const lock = Q.ear ? 0.5 + 0.5 * Math.sin(th * 17 + 1.3 * Math.sin(v * 9 + th * 2)) * Math.cos(v * 17 + th * 3) : 0.5, out = (vol * (0.35 + 0.65 * sm(0, 0.45, v)) * (0.72 + 0.5 * lock) * (1 - 0.35 * sm(0.85, 1, v))) * edge + 0.004;
    const q = V(p.x / l * (l + out), y, p.z / l * (l + out) - 0.01 * v); if (y < -0.07) q.z = Math.min(q.z, 0.02);
    return { p: q.multiplyScalar(k).applyQuaternion(sk.qH).add(sk.head), uv: [th, v * 0.2, 0.1], ao: 0.6 + 0.45 * lock };
  }, { slot: SLOT.HAIR, sw: () => headSw(), hem: 0.004, lean: !Q.ear });
}
// a light veil from the crown down the back to the hips, the hair before the ears free
export function veil(F, { slot = SLOT.ACC }) {
  const { g, b, sk, Q, k, headSwY, clothSw } = F, S = faceOf(b.sex, b.age, 0), J = Q.tiny ? 4 : Q.fingers ? 30 : 10, n = Q.tiny ? 4 : Q.fingers ? 22 : 8, end = sk.spine(0.02).c.y;
  sheet(g, n + 1, J, (i, j) => {
    const v = i / n, u = j / J, a0 = 1.3, th = a0 + (Math.PI * 2 - 2 * a0) * u, f = Math.min(1, v / 0.3); let p;
    const y = lerp(0.112, -0.03, f), q = skinAt(y, th, S), l = Math.hypot(q.x, q.y, q.z); q.multiplyScalar((l + 0.022 + 0.058 * sm(0.4, -0.6, Math.cos(th)) * sm(0.1, 0.02, y)) / l * k).applyQuaternion(sk.qH).add(sk.head); p = q;
    if (v > 0.3) { const w = (v - 0.3) / 0.7, t = lerp(0.95, 0.02, w), fr = sk.spine(t), r = torsoSec(b, Math.max(0, t))(th) + 0.072 + 0.012 * Math.sin(th * 9) * w, B = V(Math.sin(th) * r * (1 + 0.12 * sm(0.1, 0.35, w)), 0, Math.cos(th) * r).applyQuaternion(fr.q).add(fr.c); p = q.lerp(B, sm(0, 0.35, w)); p.y = lerp(p.y, lerp(sk.head.y - 0.03, end, w), 0.5 + 0.5 * w); if (F.field) F.field.clear(p, 0.022); }
    return { p, uv: [th, v * 0.8, 0.15], ao: 0.85 + 0.15 * Math.cos(th * 9) };
  }, { slot, sw: (p) => (p.y > sk.neckBase.y ? headSwY(p) : clothSw(0.4)(p, p.y)), apex: V(0, 0.1235 + 0.012, -0.004).multiplyScalar(k).applyQuaternion(sk.qH).add(sk.head), hem: 0.004, lean: !Q.ear });
}
