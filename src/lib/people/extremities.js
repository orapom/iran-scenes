// Hands (a phone in one of them) and feet: shoes, and bare feet in sandals. figure.js puts them on a body.
import { Vector3 } from 'three';
import { SLOT, loft, tube, ell, sm, lerp } from './mesh.js';

const V = (x = 0, y = 0, z = 0) => new Vector3(x, y, z);

// a hand: palm, four fingers in three bends and a thumb (near), or a mitt with a thumb (far)
export function hand(g, b, sk, s, Q, sw) {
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
