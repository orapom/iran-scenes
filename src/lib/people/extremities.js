// Hands (a phone in one of them) and feet: shoes, and bare feet in sandals. figure.js puts them on a body.
import { Vector3 } from 'three';
import { soleAt } from './pose.js';
import { SLOT, loft, tube, ell, sm, lerp } from './mesh.js';

const V = (x = 0, y = 0, z = 0) => new Vector3(x, y, z);

// a hand: palm, four fingers in three bends and a thumb (near), or a mitt with a thumb (far)
export function hand(g, b, sk, s, Q, sw) {
  const h = sk.hand[s], w0 = sk.wrist[s], d = h.dir, n = h.n, sc = b.hand.len / 0.19;
  const across = V().crossVectors(d, n).normalize().multiplyScalar(-s);   // toward the thumb
  const pl = b.hand.len * (Q.fingers ? 0.485 : 0.54), hw = b.hand.w * 0.5, th = b.hand.th * 0.5;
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
    // the palm: narrow at the wrist, the ball of the thumb on one side, the heel of the hand on the other, a row of knuckles
    const P = [], out = across.clone().normalize(), hc = h.curl;
    const pN = Q.close ? 8 : 5; for (let i = 0; i <= pN; i++) {
      const a = i / pN, thenar = Math.exp(-(((a - 0.38) / 0.26) ** 2)), wd = lerp(hw * 0.66, hw * 0.96, sm(0.05, 0.7, a)) - hw * 0.07 * sm(0.8, 1, a), tk = lerp(th * 1.12, 0.0084 * sc, sm(0.25, 1, a)), c = w0.clone().addScaledVector(d, a * pl * 1.02).addScaledVector(n, -0.002 - 0.002 * Math.sin(a * 3) + 0.006 * hc * a * a * 0.5).addScaledVector(out, 0.004 * thenar * sc);
      P.push(ring(c, d, n, (t) => { const s1 = Math.sin(t) * s, cs = Math.cos(t); return ell(wd, tk, tk, 2.5)(t) + (cs > -0.2 ? 0.009 * sc * thenar * Math.max(0, -s1) + 0.0035 * sc * Math.exp(-(((a - 0.35) / 0.3) ** 2)) * Math.max(0, s1) : 0) + (Q.fingers && cs < 0 ? 0.0012 * sc * Math.cos(t * 0 + s1 * 9) * sm(0.8, 1, a) : 0); }));
    }
    const fa = w0.clone().sub(sk.elbow[s]).normalize(); for (const q of [0.018, 0.045]) P.unshift({ c: w0.clone().addScaledVector(fa, -q), t: fa, v: n, r: ell(hw * 0.66 - q * 0.05, th * 1.2 - q * 0.04, th * 1.2 - q * 0.04, 2.3) });   // the wrist, up into the sleeve
    loft(g, P, Q.handN + (Q.close ? 8 : 4), { slot: SLOT.SKIN, sw: swv, capEnd: 0.016 * sc });
    const lens = [0.085, 0.094, 0.088, 0.07], rad = [0.0086, 0.0089, 0.0084, 0.0073], at0 = [0.95, 1, 0.965, 0.89];
    const finger = (p, dir, bend, L, r0, side, seg) => {   // three bones; fuller at the joints and the tip's pad, a nail
      const pts = [p.clone()]; let q = p.clone(), v = dir.clone();
      for (let i = 0; i < seg.length; i++) { const a = bend[i]; v = v.clone().multiplyScalar(Math.cos(a)).addScaledVector(h.fist ? side.clone().multiplyScalar(v.dot(d)).addScaledVector(d, -v.dot(side)).normalize() : side, Math.sin(a)).normalize(); q = q.clone().addScaledVector(v, L * seg[i]); pts.push(q.clone()); }
      let j1 = seg[0] * L, j2 = (seg[0] + seg[1]) * L; const prof = (sv, t) => r0 * (1.02 - 0.24 * sv / L + 0.07 * Math.exp(-(((sv - j1) / (0.13 * L)) ** 2)) + 0.05 * Math.exp(-(((sv - j2) / (0.1 * L)) ** 2)) + (Math.cos(t) > 0 ? 0.05 * Math.exp(-(((sv - 0.93 * L) / (0.1 * L)) ** 2)) : 0));
      const T = tube(pts, prof, side, Q.close ? 12 : 5); loft(g, T, Q.handN, { slot: SLOT.SKIN, sw: swv, capEnd: r0 * 0.72, capN: Q.close ? 3 : 1 }); if (!Q.close) return;
      const e = T[T.length - 1], up = side.clone().addScaledVector(v, -side.dot(v)).normalize().negate(), u = V().crossVectors(v, up), c = e.c.clone().addScaledVector(up, r0 * 0.68).addScaledVector(v, -r0 * 0.25);   // the nail
      const N = 4, base = g.n; for (let i = 0; i <= N; i++) for (let j = 0; j <= N; j++) { const x = (j / N) * 2 - 1, y = i / N, w = r0 * 0.6 * (1 - 0.35 * Math.max(0, Math.abs(y - 0.45) - 0.35) * 2); g.v(c.clone().addScaledVector(u, x * w).addScaledVector(v, (y - 0.5) * r0 * 1.7).addScaledVector(up, r0 * (0.17 - 0.24 * x * x - 0.14 * Math.max(0, y - 0.6) - (i === 0 || i === N || j === 0 || j === N ? 0.12 : 0))), SLOT.SKIN, 1.13, undefined, swv); }
      for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) { const a = base + i * (N + 1) + j, c1 = a + N + 1; g.t(a, a + 1, c1); g.t(a + 1, c1 + 1, c1); }
    };
    for (let f = 0; f < 4; f++) {
      const off = (1.5 - f) * hw * (h.grip ? 0.45 : 0.47), L = lens[f] * sc, cu = h.pinch ? [1.05, 1.0, 0.6, 0.45][f] : hc * (0.82 + f * 0.1);
      const p = w0.clone().addScaledVector(d, pl * at0[f] - 0.03 * sc).addScaledVector(out, off).addScaledVector(n, -0.0022 * sc + 0.002 * hc);
      finger(p, d.clone().addScaledVector(out, (1.5 - f) * (h.grip ? -0.09 : h.relax ? -0.012 : 0.05)).normalize(), h.fist ? [0.3, 1.45, 1.1] : h.grip ? [0.3 + 0.05 * f, 1.0, 0.9] : [cu * 0.5, cu * 0.72, cu * 0.5], L + 0.03 * sc, rad[f] * (h.grip ? 1.2 : 1.12) * sc, n, [0.56, 0.25, 0.19]);
    }
    // the thumb, from the wrist's side round toward the palm
    const tp = w0.clone().addScaledVector(d, pl * 0.14).addScaledVector(out, hw * 0.36).addScaledVector(n, th * 0.3), td = d.clone().multiplyScalar(0.85).addScaledVector(out, h.relax ? 0.2 : 0.44 - 0.1 * hc).addScaledVector(n, 0.22 + hc * 0.3 + (h.pinch ? 0.25 : 0)).normalize();
    finger(tp, td, [0, 0.12 + 0.22 * hc, 0.1 + 0.25 * hc], 0.098 * sc, 0.0122 * sc, n.clone().multiplyScalar(0.55).addScaledVector(out, -0.7).normalize(), [0.46, 0.3, 0.24]);
    return;
  }
  if (Q.lean) return;
  // the mitt's thumb
  const tp = w0.clone().addScaledVector(d, pl * 0.3).addScaledVector(across, hw * 0.8).addScaledVector(n, th * 0.5);
  const te = tp.clone().addScaledVector(d, 0.045 * sc).addScaledVector(across, 0.02 * sc).addScaledVector(n, 0.02 * sc);
  loft(g, tube([tp, te], () => 0.01 * sc, n, 2), Q.handN, { slot: SLOT.SKIN, sw: swv, capEnd: 0.008 });
}

// a phone in the hand, its screen toward the face
export function phone(g, b, sk, s) {
  const h = sk.hand[s], c = sk.wrist[s].clone().addScaledVector(h.dir, b.hand.len * 0.55).addScaledVector(h.n, 0.016);
  const along = h.dir.clone(), up = h.n.clone();
  const r = [];
  for (let i = 0; i <= 1; i++) r.push({ c: c.clone().addScaledVector(along, (i - 0.5) * 0.15), t: along, v: up, r: ell(0.036, 0.0045, 0.0045, 8) });
  loft(g, r, 16, { slot: (info) => (Math.cos(info.th) > 0.5 ? SLOT.SCREEN : SLOT.PHONE), closeStart: true, closeEnd: true });
}

// a shoe: heel, collar, instep and toe, a darker sole underneath
export function shoe(g, b, sk, s, Q, sw, slot) {
  const d = sk.foot[s].dir, up = sk.foot[s].up.clone().addScaledVector(d, -sk.foot[s].up.dot(d)).normalize();
  const L = b.foot.len, W = b.foot.w, sc = L / 0.265;
  const cap0 = 0.02 * sc, cap1 = 0.024 * sc, heel = sk.ankle[s].clone().addScaledVector(up, -b.ankleH * 0.98).addScaledVector(d, -0.055 * sc + cap0);
  const H = (a) => (a < 0.25 ? lerp(0.066, 0.082, a / 0.25) : a < 0.5 ? lerp(0.082, 0.062, (a - 0.25) / 0.25) : a < 0.85 ? lerp(0.066, 0.04, (a - 0.5) / 0.35) : lerp(0.04, 0.03, (a - 0.85) / 0.15)) * sc;
  const Wd = (a) => (a < 0.3 ? lerp(0.68, 0.8, a / 0.3) : a < 0.72 ? lerp(0.8, 1, (a - 0.3) / 0.42) : lerp(1, 0.86, (a - 0.72) / 0.28)) * W * 0.5;
  const rings = [], n = Q.fingers ? 10 : 3;
  for (let i = 0; i <= n; i++) { const a = i / n, h = H(a); rings.push({ c: heel.clone().addScaledVector(d, a * (L + 0.008 - cap0 - cap1)).addScaledVector(up, h / 2), t: d, v: up, s: a, r: ell(Wd(a), h / 2, h / 2, 2.6) }); }
  if (sk.foot[s].bend) rings.splice(0, 99, ...Array.from({ length: Math.max(6, n) + 1 }, (_, i) => { const a = i / Math.max(6, n), o = soleAt(b, sk.foot[s], cap0 + a * (L + 0.008 - cap0 - cap1)), h = H(a); return { c: o.p.add(sk.ankle[s]).addScaledVector(o.u, h / 2), t: o.d, v: o.u, s: a, r: ell(Wd(a), h / 2, h / 2, 2.6) }; }));   // on its toes
  loft(g, rings, Q.fingers ? 14 : Q.ear ? 8 : 5, { slot: (info) => (Math.cos(info.th) < -0.72 ? SLOT.SOLE : slot), capStart: cap0, capEnd: cap1, capN: Q.lean ? 1 : 3, sw });
}
// a bare foot in a sandal: a flat sole, the foot low on it with its toes, one broad strap (shoes and sole in the skin's own colour
// make it a bare foot)
export function sandal(g, b, sk, s, Q, sw) {
  const d = sk.foot[s].dir, up = sk.foot[s].up.clone().addScaledVector(d, -sk.foot[s].up.dot(d)).normalize(), L = b.foot.len * 0.97, W = b.foot.w * 0.96, sc = L / 0.257;
  const base = sk.ankle[s].clone().addScaledVector(up, -b.ankleH * 0.98).addScaledVector(d, -0.05 * sc), out = V().crossVectors(up, d).multiplyScalar(s);
  const H = (a) => (a < 0.22 ? lerp(0.05, 0.08, a / 0.22) : a < 0.36 ? lerp(0.08, 0.068, (a - 0.22) / 0.14) : a < 0.75 ? lerp(0.068, 0.03, (a - 0.36) / 0.39) : lerp(0.03, 0.017, (a - 0.75) / 0.25)) * sc;
  const Wd = (a) => (a < 0.3 ? lerp(0.6, 0.68, a / 0.3) : a < 0.7 ? lerp(0.68, 1, (a - 0.3) / 0.4) : lerp(1, 0.8, ((a - 0.7) / 0.3) ** 2)) * W * 0.5;
  const at = (a, y) => base.clone().addScaledVector(d, 0.014 + a * (L - 0.03)).addScaledVector(up, y).addScaledVector(out, 0.012 * Math.sin(a * 3) * sc), n = Q.fingers ? 9 : Q.ear ? 6 : 3, m = Q.fingers ? 12 : Q.ear ? 8 : 5, sole = 0.012;
  loft(g, Array.from({ length: n + 1 }, (_, i) => { const a = i / n, h = H(a); return { c: at(a, sole + h / 2), t: d, v: up, r: ell(Wd(a), h / 2, h / 2, 2.3) }; }), m, { slot: SLOT.SKIN, capStart: 0.012, capEnd: 0.012, capN: Q.lean ? 1 : 3, sw });
  if (!Q.ear) return;
  loft(g, Array.from({ length: 5 }, (_, i) => { const a = -0.03 + i / 4 * 1.07; return { c: at(a, sole / 2), t: d, v: up, r: ell(Wd(Math.min(1, Math.max(0, a))) + 0.004, sole / 2, sole / 2, 5) }; }), 8, { slot: SLOT.SHOE, closeStart: true, closeEnd: true, sw });
  loft(g, [0.5, 0.52, 0.66, 0.68].map((a, i) => { const h = H(a) + 0.006, e = i % 3 ? 0.004 : 0; return { c: at(a, sole + h / 2 - 0.003), t: d, v: up, r: ell(Wd(a) + e, h / 2 + e, h / 2, 2.3) }; }), m, { slot: SLOT.SHOE, sw });
}
