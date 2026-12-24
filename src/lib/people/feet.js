// Feet without shoes, as on the carpets of a mosque: in a sock, or bare with five toes. The foot runs from the heel's round over the arch to the ball,
// low and broad at the toes; the ankle with its two knuckles goes up into the trouser leg. figure.js puts it on a body (personGeometry({ feet })).
import { Vector3 } from 'three';
import { SLOT, loft, tube, ell, sm, lerp, bump } from './mesh.js';
import { legProf } from './body.js';
import { soleAt } from './pose.js';

const V = (x = 0, y = 0, z = 0) => new Vector3(x, y, z);
const row = (T, a) => { let i = 0; while (i < T.length - 2 && a > T[i + 1][0]) i++; const [a0, y0] = T[i], [a1, y1] = T[i + 1], f = Math.min(1, Math.max(0, (a - a0) / (a1 - a0))); return lerp(y0, y1, f * f * (3 - 2 * f)); };
// along the sole, 0 the heel's back, 1 the longest toe's tip, for a foot of 265 mm: height, and how far it goes to the inner (big toe) and the outer side of its middle line
const HIGH = [[0, 0.046], [0.12, 0.072], [0.26, 0.088], [0.36, 0.082], [0.5, 0.062], [0.64, 0.042], [0.76, 0.03], [0.88, 0.024], [1, 0.019]];
const IN = [[0, 0.022], [0.14, 0.031], [0.3, 0.03], [0.48, 0.034], [0.68, 0.046], [0.8, 0.044], [0.92, 0.037], [1, 0.026]];
const OUT = [[0, 0.022], [0.14, 0.031], [0.3, 0.034], [0.48, 0.042], [0.64, 0.05], [0.76, 0.045], [0.88, 0.032], [1, 0.014]];
// the toes, from the big one: where they leave the foot and end (0..1), how far from the middle line, thickness
const TOES = [[0.735, 1.0, 0.0335, 0.0125], [0.75, 0.985, 0.0125, 0.0088], [0.735, 0.95, -0.0045, 0.0084], [0.705, 0.905, -0.021, 0.008], [0.665, 0.85, -0.0365, 0.0078]];

export function foot(g, b, sk, s, Q, { kind, legRings, sw, legSw }) {
  const F = sk.foot[s], sc = b.foot.len / 0.265, wide = b.foot.w / 0.098, sock = kind === 'socks', slot = sock ? SLOT.SOCK : SLOT.SKIN, th = sock ? 0.0016 : 0;
  const A = sk.ankle[s], L = b.foot.len, inner = -s, toes = !sock && Q.fingers, end = toes ? 0.77 : 1;   // inner: the side of the big toe, along `across`
  const across = V().crossVectors(F.up, F.dir).normalize();   // the figure's left
  const at = (a, x = 0, y = 0) => { const o = soleAt(b, F, a * L); return { ...o, p: o.p.add(A).addScaledVector(across, x * wide * sc).addScaledVector(o.u, y * sc) }; };
  const n = Q.close ? 22 : Q.fingers ? 14 : Q.ear ? 8 : 4, m = Q.close ? 22 : Q.fingers ? 16 : Q.ear ? 10 : 5, cap = 0.018 * sc, rings = [];
  for (let i = 0; i <= n; i++) {
    const a = lerp(cap / L, end - (toes ? 0 : 0.055), i / n), o = at(a), h = row(HIGH, a) * sc + th * 2, wi = row(IN, a) * wide * sc + th, wo = row(OUT, a) * wide * sc + th;
    const arch = Q.ear ? 0.011 * sc * bump(a, 0.42, 0.15) * (sock ? 0.6 : 1) : 0, mid = 0.42 * h, top = ell(1, h - mid, mid, 2), flat = ell(1, h - mid, mid, 3.4);
    rings.push({ c: o.p.addScaledVector(o.u, mid), t: o.d, v: o.u, s: a, wi, wo, r: (t) => {   // flat below, round above, each side to its own width
      const x = Math.sin(t) * (inner > 0 ? 1 : -1), c = Math.cos(t), w = x > 0 ? wi : wo, up = c > 0;   // (loft's u is across the foot, its right hand)
      const q = up ? 1 / Math.sqrt((x / w) ** 2 + (c / (h - mid)) ** 2) : 1 / Math.pow(Math.pow(Math.abs(x) / w, 3.4) + Math.pow(-c / mid, 3.4), 1 / 3.4);
      return up ? q : q - arch * sm(-0.2, 0.9, x) * -c; } });
  }
  loft(g, rings, m, { slot, sw, capStart: cap, capEnd: toes ? 0.012 * sc : 0.05 * L, capN: Q.lean ? 1 : 4, feat: () => [0, 0, 0], ao: (i) => (Q.ear ? 1 - 0.12 * Math.max(0, -Math.cos(i.th)) : 1) });
  // the ankle, up into the trouser leg
  const total = b.thigh + b.shin, R = legRings(s, () => 0, total - (sock ? 0.2 : 0.24), 99);
  if (R.length > 1) {
    const knuckle = (sv, t) => (Q.ear ? 0.0075 * bump(sv, total - 0.002, 0.016) * (Math.exp(-(((Math.abs(t > Math.PI ? t - 2 * Math.PI : t) - 1.5) / 0.42) ** 2))) : 0), tendon = (sv, t) => (Q.ear ? 0.006 * bump(sv, total - 0.02, 0.05) * Math.exp(-(((t - Math.PI) / 0.4) ** 2)) : 0);
    const rib = (sv) => (sock && Q.fingers && sv < total - 0.155 ? 0.0016 : 0);   // the band at its top
    // the last of it goes on down into the foot, between heel and instep
    const last = R[R.length - 1], low = at(0.2, 0, 0.034), T = [...R.map((r) => ({ ...r, r: (t) => r.r(t) * 0.97 + th + knuckle(r.s ?? 0, t) + tendon(r.s ?? 0, t) + rib(r.s ?? 0) })), { ...last, c: low.p, r: (t) => last.r(t) * 0.8 }];
    loft(g, T, Math.max(5, Q.limbN), { slot, sw: legSw(s), ao: 1 });
    if (sock && Q.fingers) loft(g, [T[0], { ...T[0], c: T[0].c.clone().addScaledVector(T[0].t, 0.004), k: 0.94 }], Q.limbN, { slot, sw: legSw(s), ao: 0.6 });
  }
  if (!toes) return;
  TOES.forEach(([a0, a1, x, r0], i) => {
    const r = r0 * sc, bent = !!F.bend, P = [0, 0.5, 1].map((f) => { const a = lerp(a0 - 0.03, a1, f) - (f === 1 ? r / L : 0); return at(a, inner * (x + (i ? 0 : -0.002 * f)), 0).p.addScaledVector(at(a).u, r * (f === 0 ? 1.25 : f === 0.5 ? (bent || i === 0 ? 1.02 : 1.35) : 0.9)); });
    const l = P[0].distanceTo(P[1]) + P[1].distanceTo(P[2]), o = at(a1 - r / L), T = tube(P, (q) => r * (1 - 0.1 * bump(q / l, 0.45, 0.2) + 0.08 * bump(q / l, 0.85, 0.15)), o.u, Q.close ? 8 : 4);
    loft(g, T, Q.close ? 10 : 7, { slot, sw, capEnd: r * 0.85, capN: Q.close ? 3 : 2, ao: 0.96 });
    if (!Q.close) return;   // the nail
    const e = T[T.length - 1], base = g.n, N = 4, u = across.clone(), up = o.u.clone().addScaledVector(e.t, -o.u.dot(e.t)).normalize(), c = e.c.clone().addScaledVector(up, r * 0.86);
    for (let p = 0; p <= N; p++) for (let q = 0; q <= N; q++) { const X = (q / N) * 2 - 1, y = p / N, rim = p === 0 || p === N || q === 0 || q === N; g.v(c.clone().addScaledVector(u, X * r * 0.66).addScaledVector(e.t, (y - 0.42) * r * 1.35).addScaledVector(up, r * (0.2 - 0.3 * X * X - 0.18 * Math.max(0, y - 0.6) - (rim ? 0.14 : 0))), SLOT.SKIN, 1.13, undefined, sw); }
    for (let p = 0; p < N; p++) for (let q = 0; q < N; q++) { const a = base + p * (N + 1) + q, d = a + N + 1; g.t(a, d, a + 1); g.t(a + 1, d, d + 1); }
  });
}

// socks as they are worn in the mosques of Iran (seen in the great hall of Sayyid Ala al-Din Husayn's shrine and at the noon prayer at Nishapur): greys, black, navy, white, light blue
export const SOCKS = { m: ['#3b3d42', '#4a4c50', '#26272b', '#1d1e22', '#6d6e70', '#8b8c8c', '#2a3145', '#d6d5d0', '#c9d3df', '#7b746a'], f: ['#17171a', '#1d1d20', '#222226', '#2b2b30', '#8f7a68', '#55565a'] };
export const FEET = new Set(['shoes', 'socks', 'bare']);
