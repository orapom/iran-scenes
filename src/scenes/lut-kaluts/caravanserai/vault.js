// The iwan in the west wall and the vaulted room behind it: a half-fallen arch of bricks set on edge, a low doorway with
// two relieving arches over it, and inside a long, plastered, barrel-vaulted room in two bays, light falling through a
// hole broken in the crown (n19, n20).
import { Group } from 'three';
import { Bricks, Core, brickMaterial } from './bricks.js';
import { BC, VAULT as V, COURSE } from './plan.js';

export const meta = {
  id: 'lut-kaluts/caravanserai-vault', name: { fa: 'ایوان و اتاق طاق‌دار کاروانسرا', en: 'Iwan and vaulted room of the caravanserai' }, kind: 'building-part', place: 'lut-kaluts', made: 'code',
  size: { w: 5, d: 14.4, h: 3.8 }, sources: ['places/lut-kaluts/NOTES.md#the-caravanserai'], budget: { tris: 110000 },
};
const Y = [0, 1, 0];

// `b`, `core`: the iwan's bricks and mud; `rb`, `room`: those of the room, which the eye sees brighter once inside
export function vault(b, core, rb, room, y, s = BC, u0 = V.u) {
  const rr = b.r, X = [s.t[0], 0, s.t[1]], O = [s.n[0], 0, s.n[1]], IN = [-O[0], 0, -O[2]], neg = (a) => a.map((v) => -v), P = (u, o, h) => { const p = s.at(u0 + u, o); return [p[0], y + h, p[1]]; };
  const mix = (a, i, c, j) => [a[0] * i + c[0] * j, a[1] * i + c[1] * j, a[2] * i + c[2] * j];
  // ---- the iwan's arch: a little flatter than a half circle
  const rise = V.crown - V.spring, arc = (t, r = 0) => [-Math.cos(t) * (V.half + r), V.spring + Math.sin(t) * (rise + r)], F0 = -0.42;
  const dirs = (t) => { const c = -Math.cos(t) / V.half, q = Math.sin(t) / rise, l = Math.hypot(c, q); return [c / l, q / l]; };
  for (let o = F0; o < V.depth - 0.05; o += 0.27) for (let t = 0.02; t < Math.PI; t += 0.042) {
    // the front ring stands whole; behind it only the north haunch and the feet are left
    const back = o - F0; if (back > 0.3) { const cut = 1.25 - back * 0.22; if (t > cut + (rr() - 0.5) * 0.12 && t < Math.PI - 0.55 + back * 0.12 + (rr() - 0.5) * 0.1) continue; }
    const [e, h] = arc(t), [c, q] = dirs(t), R = mix(X, c, Y, q), T = mix(X, q, Y, -c);
    b.put(P(e, o + 0.13, h), T, O, neg(R), 0.062, 0.25, 0.3, 1, 0.9);
    b.put(P(e + c * 0.3, o + 0.13, h + q * 0.3), T, O, R, 0.066, 0.25, 0.28, 1.02);
    if (back < 0.1) b.put(P(e + c * 0.15, o, h + q * 0.15), T, R, IN, 0.066, 0.3, 0.2, 1.02);
  }
  // ---- side piers and cheeks, in courses, their tops broken
  for (const sd of [-1, 1]) {
    const top = (o) => (sd < 0 ? 2.65 : 2.2) - Math.max(0, o) * 0.1;
    for (let k = 0; k < 26; k++) { const h = (k + 0.5) * COURSE * 0.9;
      if (h < top(0)) for (let i = 0; i < 3; i++) { const w = V.pier / 2.5, u = V.half + (i + (k % 2 ? 0.25 : 0.0)) * w + w / 2; if (u > V.half + V.pier || (h > V.spring && u - V.half < 0.3 + (h - V.spring) * 0.1)) continue; b.put(P(sd * u, F0, h), X, Y, IN, w - 0.02, 0.092, 0.2, 1, 0.75 + 0.25 * Math.min(1, h)); }
      if (h < V.spring) for (let o = F0 + (k % 2 ? 0 : -0.14); o < V.depth; o += 0.29) { const a = Math.max(F0, o), c = Math.min(V.depth, o + 0.29); if (c - a > 0.06) b.put(P(sd * V.half, (a + c) / 2, h), O, Y, sd < 0 ? X : neg(X), c - a - 0.02, 0.092, 0.15, 1, 0.82); }
      if (h < top(0)) for (let o = F0; o < V.depth; o += 0.29) b.put(P(sd * (V.half + V.pier), o + 0.14, h), O, Y, sd < 0 ? neg(X) : X, 0.27, 0.092, 0.15, 1, 0.8); }
    const a = sd * (V.half + 0.03), c = sd * (V.half + V.pier - 0.03), H = V.spring + 0.2, T = top(0) - 0.05, q = [0.7, 0.7, 0.8, 0.8], f = (...v) => core.quad(...(sd < 0 ? v : v.reverse()), q);
    f(P(a, F0 + 0.04, -0.6), P(a, V.depth, -0.6), P(a, V.depth, H), P(a, F0 + 0.04, H)); f(P(c, V.depth, -0.6), P(c, F0 + 0.04, -0.6), P(c, F0 + 0.04, T), P(c, V.depth, T)); f(P(c, F0 + 0.04, -0.6), P(a, F0 + 0.04, -0.6), P(a, F0 + 0.04, H), P(c, F0 + 0.04, T)); f(P(a, F0 + 0.04, H), P(a, V.depth, H), P(c, V.depth, T), P(c, F0 + 0.04, T));
  }
  // ---- the back wall: a low doorway, two arches of bricks over it, its broken top stepping down southward
  const dTop = (u) => { const q = Math.abs(u) / V.door; return q < 1 ? V.doorH - 0.24 + 0.24 * Math.sqrt(1 - q * q) : -9; }, bTop = (u) => 2.98 - Math.floor((u + V.half) / 0.42) * 0.09 - (u > 0.6 ? 0.12 : 0) + (u < -1.1 ? 0.3 : 0);
  for (let k = 0; k < 30; k++) for (let u = -V.half + (k % 2 ? 0 : -0.14); u < V.half; u += 0.29) { const a = Math.max(-V.half, u), c = Math.min(V.half, u + 0.29), m = (a + c) / 2, h = (k + 0.5) * COURSE * 0.9, r = Math.hypot(m, (h - V.doorH + 0.24) * 1.15); if (c - a < 0.06 || h > bTop(m)) continue;
    if (h < dTop(m) + 0.05 || (Math.abs(m) < V.door + 0.07 && h < V.doorH - 0.2) || (h > V.doorH - 0.24 && r > V.door && r < V.door + 0.29)) continue; b.put(P(m, V.depth, h), X, Y, IN, c - a - 0.02, 0.092, 0.16, 1, 0.8); }
  for (const [r0, cy, a0, w] of [[V.door + 0.02, V.doorH - 0.24, 0.05, 0.13], [V.door + 0.16, V.doorH - 0.24, 0.12, 0.13], [0.62, 1.62, 0.62, 0.13], [0.76, 1.62, 0.66, 0.13]]) for (let t = a0; t < Math.PI - a0; t += 0.19 / (r0 + 0.065)) { const c = -Math.cos(t), q = Math.sin(t) * (r0 < 0.6 ? 0.72 : 0.86); b.put(P(c * (r0 + w / 2), V.depth - 0.012, cy + q * (r0 + w / 2)), mix(X, q, Y, -c), mix(X, c, Y, q), IN, 0.185, 0.115, 0.1, 1.04, 0.85); }
  // the iwan's trodden floor, going down to the door's sill
  for (let i = 0; i < 8; i++) { const a = -V.half - 0.1 + (V.half + 0.1) * i / 4, c = a + (V.half + 0.1) / 4, w = (u, o) => (Math.abs(u) < 0.6 && o > 0.7 ? Math.max(V.sill, -0.36 * (o - 0.7)) : 0.02 + (o > 1 ? 0.06 : 0)); for (let o = 0.1; o < V.depth + V.back - 0.05; o += 0.25) core.quad(P(a, o, w(a, o)), P(a, o + 0.25, w(a, o + 0.25)), P(c, o + 0.25, w(c, o + 0.25)), P(c, o, w(c, o)), [1, 0.9, 0.9, 1]); }
  const z0 = V.depth + 0.03, z1 = V.depth + V.back, N = 22;
  for (let i = 0; i < N; i++) { const Hw = V.half + 0.35, a = -Hw + 2 * Hw * i / N, c = -Hw + 2 * Hw * (i + 1) / N, m = (a + c) / 2, ha = bTop(a) - 0.05, lo = Math.max(-0.6, dTop(m) > 0 ? dTop(m) + 0.02 : -0.6), q = [0.68, 0.68, 0.76, 0.76];
    core.quad(P(c, z0, lo), P(a, z0, lo), P(a, z0, ha), P(c, z0, ha), q); core.quad(P(a, z0, ha), P(a, z1, ha), P(c, z1, ha), P(c, z0, ha), [0.9, 0.9, 0.9, 0.9]); if (dTop(m) > 0) core.quad(P(a, z0, lo), P(c, z0, lo), P(c, z1, lo), P(a, z1, lo), [0.4, 0.4, 0.2, 0.2]); }
  for (const sd of [-1, 1]) { const q = [P(sd * V.door, z0 - 0.06, -0.6), P(sd * V.door, z1, -0.6), P(sd * V.door, z1, V.doorH - 0.2), P(sd * V.door, z0 - 0.06, V.doorH - 0.2)]; if (sd > 0) q.reverse(); core.quad(...q, sd > 0 ? [0.45, 0.45, 0.9, 0.8] : [0.8, 0.45, 0.45, 0.9]); }

  // the arch between the bays stands out a little, down to the floor
  for (const sd of [-1, 1]) { const o = z1 + V.bay, v = [P(sd * (V.w + 0.05), o, -0.6), P(sd * (V.w + 0.05), o, 1.3), P(sd * (V.w - 0.14), o, 1.3), P(sd * (V.w - 0.14), o, -0.6)]; room.quad(...v, [0.5, 0.7, 0.7, 0.5]); }
  // ---- the room: plaster to a man's height, brick over it; daylight comes from the door and two holes
  const zE = z1 + V.len, fl = V.sill, ow = (o) => (o < z1 + V.bay ? 0 : 0.09), apex = (o) => (o < z1 + V.bay ? V.h : V.h - 0.26), sp = 1.15;
  const sec = (t, o) => { const w = V.w - ow(o), q = Math.abs(Math.cos(t)), H = apex(o) - sp; return [-Math.cos(t) * w, sp + H * Math.pow(1 - Math.pow(q, 2.1), 0.62)]; };   // slightly pointed
  const hole = (e, o) => Math.hypot((e - 0.12) / 0.42, (o - z1 - V.bay + 0.1) / 0.34) < 1 || Math.hypot(e / 0.14, (o - zE + 1.3) / 0.13) < 1;
  const light = (e, o, h) => { const d = o - z1, g = Math.hypot(e - 0.12, o - z1 - V.bay + 0.1, (h - V.h) * 0.8), k = Math.hypot(e, o - zE + 1.3, h - 2.2); return 0.055 + 0.26 * Math.exp(-d / 1.7) + 0.62 * Math.exp(-g * g * 0.42) + 0.2 * Math.exp(-k * k * 1.6); };
  // the vault's bricks: courses along the room in the first bay, rings leaning herringbone at the arch, rings beyond
  for (let o = z1 + 0.13; o < zE; o += 0.262) for (let j = 0; j < 46; j++) { const t = 0.03 + (j + 0.5) / 46 * (Math.PI - 0.06), [e, h] = sec(t, o), [e2, h2] = sec(t + 0.01, o), l = Math.hypot(e2 - e, h2 - h), a = (e2 - e) / l, c = (h2 - h) / l, off = (j % 2) * 0.13; if (hole(e, o + off) || o + off > zE) continue;
    const T = mix(X, a, Y, c), In = mix(X, c, Y, -a); rb.put(P(e + c * 0.02, o + off, h - a * 0.02), O, T, In, 0.25, 0.082, 0.1, 1.05, light(e, o, h), 0.7); }
  const nO = 40, nT = 24, shade = (e, o, h) => light(e, o, h) * 0.8, plast = (e, o, h) => light(e, o, h) * 1.5;
  for (let i = 0; i < nO; i++) { const a = z1 + V.len * i / nO, c = z1 + V.len * (i + 1) / nO, om = (a + c) / 2;
    for (let j = 0; j < nT; j++) { const t0 = Math.PI * j / nT, t1 = Math.PI * (j + 1) / nT, p = sec(t0, om), q = sec(t1, om); if (hole((p[0] + q[0]) / 2, om)) continue; room.quad(P(p[0], a, p[1]), P(p[0], c, p[1]), P(q[0], c, q[1]), P(q[0], a, q[1]), [shade(p[0], a, p[1]), shade(p[0], c, p[1]), shade(q[0], c, q[1]), shade(q[0], a, q[1])]); }
    for (const sd of [-1, 1]) for (let j = 0; j < 4; j++) { const w = sd * (V.w - ow(om) - 0.035), h0 = -0.5 + (sp + 0.55) * j / 4, h1 = -0.5 + (sp + 0.55) * (j + 1) / 4, v = [P(w, a, h0), P(w, a, h1), P(w, c, h1), P(w, c, h0)], g = [plast(w, a, h0), plast(w, a, h1), plast(w, c, h1), plast(w, c, h0)]; if (sd < 0) { v.reverse(); g.reverse(); } room.quad(...v, g); }
    for (let j = 0; j < 6; j++) { const e0 = -1.02 + 2.04 * j / 6, e1 = -1.02 + 2.04 * (j + 1) / 6, g = (e, o) => Math.min(0.75, light(e, o, 0.4) * 0.8 + 0.5 * Math.exp(-((e + 0.3) ** 2 + (o - z1 - V.bay - 0.4) ** 2) * 2.5)); room.quad(P(e0, a, fl), P(e1, a, fl), P(e1, c, fl), P(e0, c, fl), [g(e0, a), g(e1, a), g(e1, c), g(e0, c)]); } }
  // the arch between the bays, the end wall with its small dark niche, the wall over the door seen from inside
  { const o = z1 + V.bay; for (let j = 0; j < nT; j++) { const p = sec(Math.PI * j / nT, o - 0.01), q = sec(Math.PI * (j + 1) / nT, o - 0.01), r = sec(Math.PI * j / nT, o + 0.01), t = sec(Math.PI * (j + 1) / nT, o + 0.01); room.quad(P(p[0], o, p[1]), P(q[0], o, q[1]), P(t[0], o, t[1]), P(r[0], o, r[1]), [0.6, 0.6, 0.6, 0.6]); } }
  for (const [o, sd] of [[zE, 1], [z1 + 0.005, -1]]) for (let j = 0; j < nT; j++) { const p = sec(Math.PI * j / nT, o), q = sec(Math.PI * (j + 1) / nT, o), m = (p[0] + q[0]) / 2, lo = sd < 0 && dTop(m) > 0 ? dTop(m) : fl - 0.1, v = [P(p[0], o, lo), P(p[0], o, p[1]), P(q[0], o, q[1]), P(q[0], o, lo)], g = [0, 1, 1, 0].map((k) => (sd > 0 ? 0.2 + 0.1 * k : 0.12)); if (sd < 0) v.reverse(); room.quad(...v, g); }
  { const o = zE - 0.01, h = 1.5, w = 0.09; room.quad(P(-w, o, h), P(0, o, h + 0.13), P(w, o, h), P(0, o, h - 0.13), [0.02, 0.02, 0.02, 0.02]); }
  // the holes' rims, seen from above and below
  for (const [e, o, a, c] of [[0.12, z1 + V.bay - 0.1, 0.46, 0.38], [0, zE - 1.3, 0.17, 0.16]]) for (let i = 0; i < 14; i++) { const t = i / 14 * Math.PI * 2, r = (i + 1) / 14 * Math.PI * 2, lo = apex(o) - 0.12, hi = apex(o) + 0.42, y1 = apex(o) + 0.11, k = 1.9; room.quad(P(e + Math.cos(t) * a, o + Math.sin(t) * c, y1), P(e + Math.cos(t) * a * k, o + Math.sin(t) * c * k, y1), P(e + Math.cos(r) * a * k, o + Math.sin(r) * c * k, y1), P(e + Math.cos(r) * a, o + Math.sin(r) * c, y1), [0.3, 0.2, 0.2, 0.3]); room.quad(P(e + Math.cos(t) * a, o + Math.sin(t) * c, lo), P(e + Math.cos(t) * a, o + Math.sin(t) * c, hi), P(e + Math.cos(r) * a, o + Math.sin(r) * c, hi), P(e + Math.cos(r) * a, o + Math.sin(r) * c, lo), [0.7, 0.95, 0.95, 0.7]); }
}

export function build() { const b = new Bricks(21), c = new Core(), g = new Group(), o = BC.at(V.u); vault(b, c, b, c, 0, { ...BC, at: (u, k) => { const p = BC.at(u, k); return [p[0] - o[0], p[1] - o[1]]; } }); g.add(b.mesh(brickMaterial(), 'vault-bricks'), c.mesh(brickMaterial(null, true), 'vault-core')); return g; }
