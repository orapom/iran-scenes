// Dress and arms of the Achaemenid court (about 500 to 330 BC), after the reliefs of Persepolis and the glazed guards of Susa: the Persian robe with wide sleeves and its
// bundle of pleats, the fluted hat, the twisted band, the round felt cap with a flap over the neck, lance, staff, quiver with strung bow, bow case at the hip, the tall shield
// with a bay in each side. Our own construction; what was looked at: README, "Achaemenid dress". Each function adds to a figure under way (F: see figure.js).
import { Vector3 } from 'three';
import { SLOT, SW, loft, sm, lerp, bump } from './mesh.js';
import { skinAt, faceOf } from './head.js';
import { sheet } from './cloth.js';
import { torsoSec } from './body.js';

const V = (x = 0, y = 0, z = 0) => new Vector3(x, y, z), Y = V(0, 1, 0), Z = V(0, 0, 1), ZERO = [0, 0, 0, 0], ang = (th) => (th > Math.PI ? th - 2 * Math.PI : th);

// ------------------------------------------------------------------ the robe
// its skirt (for drape's `after`): a bundle of five pleats down the front, from both sides of it nine folds that sag backward; the hem lifts over the feet
export function robeFolds({ c, top, bot }) {
  return (p, th, y) => {
    const a = ang(th), A = Math.abs(a), t = sm(top - 0.06, top - 0.3, y), f = (top - y) / (top - bot), dx = p.x - c.x, dz = p.z - c.z, l = Math.hypot(dx, dz) || 1, mid = 1 - sm(0.33, 0.40, A);
    const fan = Math.cos(a * 36), q = 8 * (A - 0.36) / 2.78 - 3 * f ** 1.6, w = q - Math.floor(q), sag = Math.sin(Math.PI * w) ** 0.8 - 0.55, d = t * (mid * (0.034 + 0.010 * fan) + (1 - mid) * 0.024 * sag * sm(3.14, 2.7, A));
    p.x += (dx / l) * d; p.z += (dz / l) * d; p.y += 0.055 * Math.max(0, Math.cos(a)) ** 3 * sm(0.75, 1, f); p.ao = 1 - 0.45 * t * (mid * (0.5 - 0.5 * fan) + (1 - mid) * Math.max(0, -sag) * 1.8);
    return p;
  };
}
// a wide sleeve: close round the upper arm, then ever deeper, so that under a raised forearm it falls in pleats to the belt; at a hanging arm it is a bell
export function wideSleeves(F, { slot = SLOT.TOP, lower = SLOT.BOTTOM, edge = SLOT.ACC2 } = {}) {
  const { g, b, sk, Q, armSw } = F, L = b.upper + b.fore, h = b.H / 1.75, n = Q.close ? 40 : Q.fingers ? 26 : Q.tiny ? 3 : 6, N = Q.close ? 26 : Q.fingers ? 18 : Q.tiny ? 5 : 8;
  for (const s of [1, -1]) {
    const A = sk.sh[s], B = sk.elbow[s], C = sk.wrist[s], s0 = 0.07 * h, s1 = L - 0.035 * h, at = (q) => (q < b.upper ? A.clone().lerp(B, q / b.upper) : B.clone().lerp(C, (q - b.upper) / b.fore));
    const mid = (q) => at(Math.max(0, q - 0.05)).add(at(q).multiplyScalar(2)).add(at(Math.min(L, q + 0.05))).multiplyScalar(0.25);
    const rings = Array.from({ length: n + 1 }, (_, i) => {
      const q = lerp(s0, s1, i / n), c = mid(q), t = mid(Math.min(L, q + 0.03)).sub(mid(Math.max(0, q - 0.03))).normalize(), v = Y.clone().negate(); v.addScaledVector(t, t.y).add(V(s * 0.12, 0, -0.35).multiplyScalar(t.y * t.y)); const down = Math.min(1, v.length()), fall = sm(0.35, 0.95, down); v.addScaledVector(t, -v.dot(t)).normalize();
      const o = sm(b.upper * 0.35, L * 0.86, q), R = (lerp(0.044, 0.060, sm(s0, s0 + 0.09, q)) + 0.018 * o) * h * (sk.seated ? 0.95 : 1), D = lerp(lerp(0.044, 0.060, sm(s0, s0 + 0.09, q)), lerp(0.112, 0.335, fall), o) * h * (1 - 0.1 * sm(L * 0.9, L, q)), e = lerp(2, 1.25, o * fall);
      return { c, t, v, s: q, o, D, fall, r: (th) => { const S = Math.abs(Math.sin(th)), K = Math.cos(th), d = K > 0 ? D : R; return 1 / ((S / R) ** e + (Math.abs(K) / d) ** e) ** (1 / e); } };
    });
    const pl = (i) => (Q.ear ? Math.sin((i.ring.s / L) * 44 + 1.1 * Math.cos(i.th)) : 0), low = (i) => Math.max(0, Math.cos(i.th));
    const sw = (i) => armSw(s)(i), ft = (i) => [Math.sin(i.th) * 0.05, 5 + i.ring.s, Math.cos(i.th) * 0.05];
    const look = (i) => (!Q.ear ? (low(i) > 0.8 && i.ring.o > 0.5 ? lower : slot) : i.k >= n - (Q.close ? 1 : 0) || (low(i) > 0.985 && i.ring.o > 0.35) ? edge : low(i) > 0.5 && i.ring.o > 0.55 ? lower : slot);
    const de = (P, i) => { const w = low(i) * i.ring.o, back = 0.015 * h * w * pl(i); P.addScaledVector(i.u, back * (0.4 + 0.6 * Math.abs(Math.cos(i.th)))); P.addScaledVector(i.v, 0.4 * back); const m = 0.03; if (P.y < m) P.y = m; return P; };
    loft(g, rings, N, { slot: look, sw, feat: ft, deform: de, ao: (i) => 1 - 0.3 * low(i) * i.ring.o * Math.max(0, -pl(i)) });
    if (Q.ear) { const e = rings[n]; loft(g, [e, { ...e, c: e.c.clone().addScaledVector(e.t, -0.035), k: 0.88 }], N, { slot: edge, sw, feat: ft, deform: de, ao: 0.4 }); }   // the opening, its cloth turned in
  }
}

// ------------------------------------------------------------------ on the head
const onHead = (F, p) => p.multiplyScalar(F.k).applyQuaternion(F.sk.qH).add(F.sk.head);
// the fluted hat: stiff, a little wider at the top, some 26 flutes that end in round tips, the crown sunk between them
export function flutedHat(F, { slot = SLOT.ACC, high = 0.118 } = {}) {
  const { g, b, Q, headSw } = F, S = faceOf(b.sex, b.age, 0), M = 26, N = Q.close ? 156 : Q.fingers ? 78 : Q.tiny ? 6 : 12, fine = Q.fingers, y0 = 0.052;
  const e = (th) => { const p = skinAt(y0, th, S); return Math.hypot(p.x, p.z) + 0.014; }, fl = (th) => (fine ? Math.abs(Math.sin(th * M / 2)) ** 0.6 : 0.7);
  const R = [[0, 0.965, 0], [0, 1, 0], [0.12, 1.005, 0.4], [0.5, 1.045, 1], [0.86, 1.095, 1], [0.97, 1.105, 0.95], [1, 1.07, 0.8], [0.93, 0.97, 0.3], [0.9, 0.5, 0]].filter((_, i) => fine || [1, 3, 6, 8].includes(i));
  loft(g, R.map(([f, w, q], i) => ({ c: V(0, i, 0), t: Y, v: Z, f, w, q, r: () => 0.01 })), N, { slot, sw: headSw(), closeEnd: true, ao: (i) => (i.ring.f > 0.88 && i.ring.w < 1 ? 0.62 : 1 - 0.42 * (i.ring.q ?? 0) * (1 - fl(i.th))),
    deform: (P, i) => { const { f, w, q } = i.ring, r = (i.k >= R.length ? 0 : e(i.th) * w * (1 - 0.055 * (q ?? 0) * (1 - fl(i.th)))), y = y0 + high * f + (f > 0.95 ? 0.006 * fl(i.th) : 0); return onHead(F, V(Math.sin(i.th) * r, y - 0.02 * (1 - Math.cos(i.th)) * (1 - 0.5 * f), Math.cos(i.th) * r - 0.006 * f)); } });
}
// a band twisted like a rope round the hair (Susa's guards, Persepolis' northern stair)
export function twistedBand(F, { slot = SLOT.ACC2 } = {}) {
  const { g, b, Q, headSw } = F, S = faceOf(b.sex, b.age, 0), N = Q.close ? 96 : Q.fingers ? 56 : Q.tiny ? 6 : 12, R = Array.from({ length: Q.fingers ? 9 : 4 }, (_, i) => ({ c: V(0, i, 0), t: Y, v: Z, a: (i / (Q.fingers ? 8 : 3)) * Math.PI, r: () => 0.01 }));
  loft(g, R, N, { slot, sw: headSw(), ao: (i) => (Q.fingers ? 0.78 + 0.22 * Math.cos(i.th * 20 + i.ring.a * 2.2) : 1), deform: (P, i) => { const a = i.ring.a, tw = Q.fingers ? 0.0022 * Math.cos(i.th * 20 + a * 2.2) : 0, y = 0.058 - 0.017 * Math.cos(a) - 0.012 * (1 - Math.cos(i.th)), p = skinAt(0.05, i.th, S), l = Math.hypot(p.x, p.z) || 1, o = l + 0.007 + 0.014 * sm(0.8, 1.3, Math.abs(ang(i.th))) + (0.012 + tw) * Math.sin(a); return onHead(F, V(p.x / l * o, y, p.z / l * o)); } });
}
// the round felt cap of the riding dress: a full dome, a flap hanging over the hair to the nape, a tab before each ear
export function feltCap(F, { slot = SLOT.ACC } = {}) {
  const { g, b, Q, headSw } = F, S = faceOf(b.sex, b.age, 0), n = Q.close ? 16 : Q.fingers ? 11 : Q.tiny ? 3 : 5, N = Q.close ? 54 : Q.fingers ? 30 : Q.tiny ? 7 : 12;
  const dome = (f, th) => { const p = skinAt(0.05, th, S), l = Math.hypot(p.x, p.z), a = f * 1.5708, r = (l + 0.015) * Math.cos(a) ** 0.72 * (1 + 0.07 * Math.sin(a * 2)); return V(Math.sin(th) * r, 0.044 - 0.030 * (1 - Math.cos(th)) / 2 * (1 - f) + 0.112 * Math.sin(a), Math.cos(th) * r - 0.008 * f); };
  loft(g, Array.from({ length: n + 1 }, (_, i) => ({ c: V(0, i, 0), t: Y, v: Z, f: i / (n + 0.6), r: () => 0.01 })), N, { slot, sw: headSw(), closeEnd: true, ao: (i) => 0.86 + 0.14 * sm(0, 0.12, i.ring.f ?? 1), deform: (P, i) => onHead(F, i.k > n ? V(0, 0.1565, -0.008) : dome(i.ring.f, i.th)) });
  if (Q.tiny) return;
  const K = Q.fingers ? 14 : 5, J = Q.fingers ? 12 : 4;
  sheet(g, K + 1, J, (i, j) => { const v = i / K, u = j / J - 0.5, th = Math.PI + u * lerp(1.75, 1.0, sm(0, 0.9, v)), y = lerp(0.032, -0.135, v), p = skinAt(Math.max(-0.05, y), th, S), l = Math.hypot(p.x, p.z), o = l + 0.034 + 0.034 * sm(0.0, 0.45, v) - 0.014 * sm(0.7, 1, v); return { p: onHead(F, V(Math.sin(th) * o, y, Math.cos(th) * o)), uv: [th, v * 0.16, 0.12], ao: 0.9 }; }, { slot, sw: () => headSw(), hem: 0.004, lean: !Q.fingers });
  if (Q.fingers) for (const s of [1, -1]) sheet(g, 7, 3, (i, j) => { const v = i / 6, u = (s > 0 ? j : 3 - j) / 3 - 0.5, th = s * (1.42 + u * lerp(0.36, 0.2, v) * 1), y = lerp(0.045, -0.055, v), p = skinAt(y, th, S), l = Math.hypot(p.x, p.z) + 0.009; return { p: onHead(F, V(Math.sin(th) * l, y, Math.cos(th) * l)), uv: [th, v * 0.1, 0.1], ao: 0.92 }; }, { slot, sw: () => headSw(), hem: 0.002, lean: true });
}
// a short beard cut square, in rows of curls (the guards'); the long one is figure.js' `beard`
export function squareBeard(F) {
  const { g, Q, k, headSw } = F; if (!Q.ear) return; const n = Q.close ? 14 : 6, N = Q.close ? 34 : Q.fingers ? 22 : 12;
  loft(g, Array.from({ length: n + 1 }, (_, i) => { const f = i / n; return { c: V(0, lerp(-0.052, -0.146, f), 0.036 + 0.010 * f), t: Y.clone().negate(), v: Z, f, r: (th) => { const S = Math.abs(Math.sin(th)) / lerp(0.053, 0.041, f), C = Math.abs(Math.cos(th)) / lerp(0.045, 0.034, f); return 1 / Math.hypot(S, C) * (1 + (Q.fingers ? 0.045 * Math.sin(th * 13) * Math.sin(f * 31) : 0)); } }; }), N, { slot: SLOT.HAIR, sw: headSw(), closeEnd: true, ao: (i) => 0.84 + 0.16 * Math.sin(i.th * 13) * Math.sin((i.ring.f ?? 1) * 31), deform: (P) => onHead(F, P) });
}

// ------------------------------------------------------------------ arms and staffs, in the figure's own frame
const rod = (F, P, r, slot, N = F.Q.fingers ? 8 : 3, sw = ZERO) => { const T = P.map((p, i) => (P[i + 1] || p).clone().sub(P[i - 1] || p).normalize()); loft(F.g, P.map((c, i) => ({ c, t: T[i], v: Math.abs(T[i].z) > 0.9 ? X1 : Z, r: () => (typeof r === 'function' ? r(i / (P.length - 1)) : r) })), N, { slot, sw, closeStart: true, closeEnd: true }); }, X1 = V(1, 0, 0);
// the lance that a pose holds (POSES[...].shaft = [x, z] of its foot): 2 m of shaft, a leaf blade with a rib, a ball at the foot
export function lance(F, at) {
  const { g, b, Q } = F, h = b.H / 1.75, [x, z] = at.map((v) => v * h), up = (y) => V(x, y * h, z), n = Q.fingers ? 10 : 4;
  rod(F, [up(0.05), up(1.0), up(2.03)], (Q.tiny ? 0.016 : 0.0125) * h, SLOT.WOOD);
  loft(g, [[2.0, 0.017, 0.017], [2.05, 0.017, 0.015], [2.07, 0.012, 0.01], [2.11, 0.030, 0.008], [2.17, 0.034, 0.009], [2.25, 0.022, 0.007], [2.32, 0.004, 0.003]].filter((_, i) => Q.fingers || i % 3 === 0 || i === 4).map(([y, w, d]) => ({ c: up(y), t: Y, v: Z, r: (th) => h / Math.hypot(Math.sin(th) / d, Math.cos(th) / w) })), n, { slot: SLOT.BRONZE, sw: ZERO, closeStart: true, closeEnd: true });
  if (!Q.tiny) loft(g, [0.12, 0.5, 0.85, 1, 0.85, 0.5].map((r, i) => ({ c: up(0.004 + i * 0.012), t: Y, v: Z, r: () => 0.032 * h * r })), n, { slot: SLOT.BRONZE, sw: ZERO, closeStart: true, closeEnd: true });
}
export function staff(F, at) {   // an usher's: a knob at the top
  const { b, g, Q } = F, h = b.H / 1.75, up = (y) => V(at[0] * h, y * h, at[1] * h); rod(F, [up(0.01), up(0.7), up(1.42)], 0.013 * h, SLOT.WOOD);
  loft(g, [0.35, 0.8, 1, 0.8, 0.35].map((r, i) => ({ c: up(1.40 + i * 0.016), t: Y, v: Z, r: () => 0.032 * h * r })), Q.fingers ? 10 : 4, { slot: SLOT.BRONZE, sw: ZERO, closeStart: true, closeEnd: true });
}
// a flat case that widens to one end: P(v): its middle line, w(v) half its width, along the direction A; d half its thickness
function pouch(F, { P, w, d, A, n, slot, trim = [] }) {   // trim: [from, to] of its metal bands
  const N = F.Q.close ? 24 : F.Q.fingers ? 14 : 6; const T = [...Array.from({ length: n + 1 }, (_, i) => i / n).filter((f) => !trim.some(([a, e]) => f > a - 0.01 && f < e + 0.01)), ...trim.flatMap(([a, e]) => [a - 0.002, a, e, e + 0.002])].filter((f) => f >= 0 && f <= 1).sort((a, e) => a - e); loft(F.g, T.map((f) => { const c = P(f), t = P(Math.min(1, f + 0.02)).sub(P(Math.max(0, f - 0.02))).normalize(); return { c, t, v: A, f, r: (th) => 1 / ((Math.abs(Math.sin(th)) / d) ** 3.5 + (Math.abs(Math.cos(th)) / w(f)) ** 3.5) ** (1 / 3.5) }; }), N, { slot: (i) => (trim.some(([a, e]) => i.ring.f >= a && i.ring.f <= e) ? SLOT.BRONZE : slot), sw: ZERO, closeStart: true, closeEnd: true, ao: (i) => 0.9 + 0.1 * Math.sin((i.ring.f ?? 0) * 40) });
}
// the Persians' quiver, slung behind the left shoulder, the strung bow through its strap, tassels hanging from it
export function quiver(F) {
  const { sk, b, Q } = F, h = b.H / 1.75, back = torsoSec(b, 0.6)(Math.PI), fr = sk.spine(0.35), to = (x, y, z) => V(x * h, y * h, -z).applyQuaternion(fr.q).add(fr.c), z0 = back + 0.066 * h;
  pouch(F, { P: (f) => to(lerp(0.0, 0.135, f), lerp(-0.13, 0.46, f), z0 + 0.03 * h * f), w: (f) => lerp(0.044, 0.112, f ** 0.9) * h, d: 0.043 * h, A: V(1, -0.22, 0).normalize().applyQuaternion(fr.q), n: Q.fingers ? 12 : 3, slot: SLOT.LEATHER, trim: Q.fingers ? [[0.74, 0.77], [0.965, 1]] : [] });
  if (Q.tiny) return;
  const bow = Array.from({ length: Q.fingers ? 22 : 7 }, (_, i) => { const v = (i / (Q.fingers ? 21 : 6)) * 2 - 1, e = Math.max(0, Math.abs(v) - 0.62) * 2.6; return to(0.195 + 0.075 * (1 - v * v) - 0.0 * e, 0.17 + v * 0.50, z0 - 0.03 * h + 0.035 * e * e * h); }); rod(F, bow, (f) => (0.0145 - 0.007 * Math.abs(2 * f - 1) ** 2) * h, SLOT.WOOD, Q.fingers ? 7 : 3);
  if (Q.fingers) { rod(F, [bow[0], bow[0].clone().lerp(bow[bow.length - 1], 0.5), bow[bow.length - 1]], 0.0016, SLOT.BRONZE, 3); for (let i = 0; i < 3; i++) { const a = to(0.17 + i * 0.018, 0.27, z0 + 0.045 * h), e = to(0.16 + i * 0.026, -0.02 - 0.05 * (i % 2), z0 + 0.04 * h); rod(F, [a, a.clone().lerp(e, 0.86), e], (f) => (f < 0.7 ? 0.0022 : 0.0075), SLOT.LEATHER, 5); } }
  // the strap: over the left shoulder, across the chest, under the right arm
  if (Q.ear) { const n = Q.close ? 40 : 22, P = Array.from({ length: n + 1 }, (_, i) => { const a = (i / n) * Math.PI * 2, t = 0.55 + 0.36 * Math.sin(a), f = sk.spine(t), r = torsoSec(b, t)(a) + 0.036 * h; return V(Math.sin(a) * r, 0, Math.cos(a) * r).applyQuaternion(f.q).add(f.c); }); F.field?.clear && P.forEach((p) => F.field.clear(p, 0.007)); rod(F, P, 0.0085 * h, SLOT.LEATHER, 5); }
}
// the bow case of the riding dress, hung at the left hip: the bow's bent end under a bird-shaped cover in front, the case's point low behind
export function bowCase(F) {
  const { sk, b, Q } = F, h = b.H / 1.75, c = sk.spine(0.1).c, x = torsoSec(b, 0.05)(Math.PI / 2) + 0.098 * h, P = (f) => V(c.x + x + 0.018 * h * Math.sin(f * 3), c.y + lerp(-0.33, 0.13, f ** 0.9) * h, c.z + (lerp(-0.23, 0.27, f) + 0.02 * Math.sin(f * 6)) * h);
  pouch(F, { P, w: (f) => (0.055 + 0.088 * Math.sin(Math.min(1, f * 1.25 + 0.12) * 2.75) - 0.02 * sm(0.75, 1, f)) * h, d: 0.030 * h, A: V(0, 0.76, -0.65).normalize(), n: Q.fingers ? 18 : 4, slot: SLOT.LEATHER, trim: Q.fingers ? [[0, 0.035], [0.62, 0.645]] : [] });
  if (!Q.fingers) return; const e = P(1); rod(F, [e.clone().add(V(0, -0.03 * h, -0.02 * h)), e.clone().add(V(0, 0.045 * h, 0.035 * h)), e.clone().add(V(0, 0.062 * h, 0.085 * h)), e.clone().add(V(0, 0.028 * h, 0.115 * h))], (f) => (0.036 - 0.026 * f) * h, SLOT.LEATHER, 10);
  const a = V(c.x + x * 0.86, c.y + 0.06 * h, c.z - 0.03 * h); rod(F, [a, a.clone().lerp(P(0.55), 0.5), P(0.55)], 0.007 * h, SLOT.LEATHER, 5);
}
// the tall shield, held by its middle before the left side: an oval with a round bay cut in each side, a rim and a boss
export function shield(F, at) {
  const { g, b, Q } = F, h = b.H / 1.75, [x, y, z] = at.map((v) => v * h), N = Q.close ? 96 : Q.fingers ? 56 : Q.tiny ? 10 : 22, H = 0.60 * h, W = 0.36 * h;
  const out = (th) => 1 / Math.hypot(Math.sin(th) / W, Math.cos(th) / H) * (1 - 0.33 * Math.exp(-(((Math.abs(ang(th)) - Math.PI / 2) / 0.2) ** 4))), dish = (r) => 0.075 * h * (1 - r * r);
  const R = [[0.0, 0.026, 0], [0.13, 0.024, 0], [0.17, 0.006, 0], [0.55, 0, 0], [0.93, 0, 0], [0.945, 0.009, 1], [0.99, 0.009, 1], [1, 0, 1], [0.99, -0.009, 2], [0.5, -0.012, 2], [0.02, -0.012, 2]].filter((_, i) => Q.fingers || [0, 3, 7, 9].includes(i));
  loft(g, R.map(([f, o, k2], i) => ({ c: V(0, i, 0), t: Y, v: Z, f, o, k2, r: () => 0.01 })), N, { slot: (i) => { const r = i.ring; return i.k < 0 || r.f < 0.15 && r.k2 !== 2 || r.k2 === 1 ? SLOT.BRONZE : r.k2 === 2 ? SLOT.LEATHER : SLOT.ACC; }, sw: ZERO, closeStart: true, closeEnd: true, ao: (i) => (i.ring.k2 === 2 ? 0.6 : 1),
    deform: (P, i) => { const { f, o } = i.ring, s = f < 0.3 ? lerp(1, 0, 0) * f * 0.42 * h : f * out(i.th), q = f < 0.3 ? 0.42 * f : f, f2 = i.k < 0 || i.k >= R.length ? 0 : s; return V(x + Math.sin(i.th) * f2, y + Math.cos(i.th) * f2, z + dish(q) - 0.03 * h + o * h); } });
}
