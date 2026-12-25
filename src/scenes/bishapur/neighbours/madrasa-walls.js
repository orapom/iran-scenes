// The madrasa's standing masonry today, laid stone by stone with stonework.js on the measured plan (madrasa-plan.js): old rubble below, the repairers' small squared
// courses over it, a heap of loose stones as capping (the three colours of the elevations on u-map-62), the round corner towers, the short buttress, the minaret's foot.
// And the same as plain boxes for explore mode.
import { Mesh, Group } from 'three';
import { Stonework } from './stonework.js';
import { fbm } from '../site.js';
import { MAD, FLOOR, FOOT, TOWERS, TOWER_R, MINARET, LUMP, LOW, STAIR, DOOR, FACE, HEAP, OLD_LINE, pieces } from './madrasa-plan.js';
import { lerp, along, madGround, drawn } from './plan.js';

export const meta = {
  id: 'bishapur/madrasa-walls', name: { fa: 'دیوارها و برج‌های مدرسه، امروز', en: 'Walls and corner towers of the madrasa, today' },
  kind: 'building-part', place: 'bishapur', made: 'code',
  size: { w: 30.2, d: 28.2, h: 3.8 },
  sources: ['u-map-62', 'u-nom-75-madrasa-se', 'u-nom-75-madrasa-air', 'u-map-62-air', 'places/bishapur/NOTES.md#the-madrasa'],
  budget: { tris: 900000 },
};
const N = (a, b) => { const o = MAD.at(0, 0), p = MAD.at(a, b); return [p[0] - o[0], p[1] - o[1]]; };
const foot = (x, z) => { const [u, v] = MAD.to(x, z); return Math.min(madGround(u, v)[0], u < 1 ? FLOOR + along(FOOT.sw, v) : u > 27 ? FLOOR + along(FOOT.ne, v) : v < 1 ? FLOOR + along(FOOT.nw, u) : v > 24.9 ? FLOOR + along(FOOT.se, u) : FLOOR) - 0.3; };
let list = null; export const walls = () => list ||= pieces().map((p) => ({ ...p, q: p.q.map(([u, v]) => MAD.at(u, v)) }));

export function* lay(S) {
  for (const p of walls()) {
    yield;
    const { q, open } = p, sd = q[0][0] % 13, at2 = (s, t) => [0, 1].map((k) => (q[0][k] * (1 - s) + q[1][k] * s) * (1 - t) + (q[3][k] * (1 - s) + q[2][k] * s) * t), rag = p.tidy ? 0.05 : p.cap === 0 ? 0.01 : 0.13;
    const H = (s, t) => { const [x, z] = at2(s, t); return FLOOR + p.top(s, t) + (fbm(x * 1.1 + 3, z * 1.1, 2) - 0.5) * rag * 2; };
    [[(f) => [f, 0], 0, 1], [(f) => [1, f], 1, 2], [(f) => [1 - f, 1], 2, 3], [(f) => [0, 1 - f], 3, 0]].forEach(([f, a, b], i) => {
      if (!open[i]) return; const [ax, az] = q[a], [bx, bz] = q[b], L = Math.hypot(bx - ax, bz - az), at = (u) => [ax + (bx - ax) * u / L, az + (bz - az) * u / L, (bz - az) / L, -(bx - ax) / L];
      const lo = (u) => (p.lo !== undefined ? FLOOR + p.lo : foot(...at(u))), hi = (u) => H(...f(u / L)), out = p.side === i, seed = sd + i * 1.7;
      // the mended upper part, its courses even; a wandering line between old and new
      const mid = p.mid != null && (out || p.tidy) ? (u) => { const [x, z] = at(u); return Math.min(hi(u) - 0.2, FLOOR + (typeof p.mid === 'function' ? p.mid(1 - u / L) : p.mid) + (fbm(x * 0.33 + 9, z * 0.33, 2) - 0.5) * 0.9); } : null;
      const low = { style: 'old', step: 0.35, seed, mud: out ? 0 : 0.04 }; if (!mid) { S.face(L, at, lo, hi, low); return; }
      S.face(L, at, lo, mid, low); S.face(L, at, mid, hi, { style: 'mend', step: 0.35, seed: seed + 5 });
    });
    if (!p.over && p.cap !== 0 || p.over) S.top((s, t) => { const [x, z] = at2(s, t); return [x, H(s, t) - 0.04, z]; }, Math.hypot(q[1][0] - q[0][0], q[1][1] - q[0][1]), Math.hypot(q[3][0] - q[0][0], q[3][1] - q[0][1]), p.tidy ? { many: 10, big: 0.1, rim: 0.9 } : { many: 17, big: 0.27, rim: 0.7 });
  }
  // ---- the corner towers: drums of small squared stones standing free to the ground (u-nom-75-madrasa-air)
  yield; for (const [u, v, h] of Object.values(TOWERS)) drum(S, u, v, TOWER_R, () => FLOOR + h, (x, z) => foot(x, z) - 0.2, 0, 6.2832);
  // ---- the minaret's foot: closed up to its slot's sill, open there towards the outside
  const m = MINARET, a0 = Math.asin(m.slot / m.r), top = () => FLOOR + m.top; drum(S, m.u, m.v, m.r, () => FLOOR + m.sill, (x, z) => foot(x, z) - 0.2, a0, a0 * 2); drum(S, m.u, m.v, m.r, top, () => FLOOR + 0.3, a0, 6.2832 - 2 * a0, m.core);
  { const c = Math.cos(a0) * m.r, y0 = () => FLOOR + m.sill; for (const s of [-1, 1]) S.face(c, (q) => [...MAD.at(m.u + c - q, m.v + s * m.slot), ...N(0, -s)], y0, top, { style: 'small', step: 0.3, seed: 3 + s });
    S.face(Math.PI * m.core, (q) => { const a = Math.PI / 2 + q / m.core; return [...MAD.at(m.u + Math.cos(a) * m.core, m.v + Math.sin(a) * m.core), ...N(-Math.cos(a), -Math.sin(a))]; }, y0, top, { style: 'small', step: 0.2, seed: 9 }); }
  // ---- the lump on the wall between the courts
  { const q = LUMP.q.map(([u, v]) => MAD.at(u, v)); S.slab(q, FLOOR - 0.2, (s, t) => FLOOR + lerp(LUMP.h[0], LUMP.h[1], s) - 0.12 * t, { style: 'small', mud: 0.16, rag: 0.12, many: 6, big: 0.12, rim: 0.4 }); }
  // ---- outside the SW wall: the heap of stones, the line of an older wall
  { const r = S.r, at = (u, v, s, up = 0) => { const [x, z] = MAD.at(u, v); S.loose(x, Math.max(madGround(u, v)[0], drawn(x, z)) + up, z, s, undefined, 0.8); };
    for (let i = 0; i < 230; i++) { const a = r() * 6.283, d = Math.pow(r(), 0.6) * HEAP[2]; at(HEAP[0] + Math.cos(a) * d, HEAP[1] + Math.sin(a) * d * 1.15, 0.07 + Math.pow(r(), 2) * 0.24, -0.04); }
    for (const [u0, v0, u1, v1] of OLD_LINE) { const L = Math.hypot(u1 - u0, v1 - v0); for (let q = 0; q < L; q += 0.16) for (const w of [-0.22, 0.2]) if (r() < 0.85) at(lerp(u0, u1, q / L) + w + (r() - 0.5) * 0.24, lerp(v0, v1, q / L) + (r() - 0.5) * 0.2, 0.1 + r() * 0.17, r() * 0.1 - 0.04); } }
  // ---- stones that show along the broken edges of the low walls (f099): sunk in them, a few fallen beside
  for (const [u0, v0, u1, v1, t, h, kind] of LOW) { const L = Math.hypot(u1 - u0, v1 - v0), d = [(u1 - u0) / L, (v1 - v0) / L], r = S.r, put = (q, w, y, s) => S.loose(...((p) => [p[0], y, p[1]])(MAD.at(u0 + d[0] * q - d[1] * w, v0 + d[1] * q + d[0] * w)), s, undefined, 0.5);
    for (const s of [-1, 1]) for (let q = 0.05; q < L; q += 0.1 + r() * (kind === 'r' ? 0.16 : 0.5)) { const k = 0.05 + Math.pow(r(), 2) * 0.14; put(q, s * (t / 2 - k * 0.45), FLOOR + Math.max(0, h * (0.3 + r() * 0.55) - k * 0.6), k); if (r() < 0.12) put(q, s * (t / 2 + 0.08 + r() * 0.25), FLOOR - 0.02, 0.05 + r() * 0.07); }
    // (where the coat is gone the rubble of the core lies bare; the ends are broken away)
    for (let i = Math.round(L * t * 22); i > 0; i--) { const q = r() * L, w = (r() - 0.5) * t * 0.86, e = Math.min(q, L - q), [x, z] = MAD.at(u0 + d[0] * q - d[1] * w, v0 + d[1] * q + d[0] * w); if (fbm(x * 0.8 + 3, z * 0.8, 3) > 0.6 || (e < 0.3 && r() < 0.8)) put(q, w, FLOOR + h * 0.86 * (0.5 + 0.5 * Math.min(1, e / 0.3)) - 0.035, 0.05 + r() * 0.1); }
    if (kind === 'r') S.top((s, q) => { const a = u0 + d[0] * L * s - d[1] * t * (q - 0.5), b = v0 + d[1] * L * s + d[0] * t * (q - 0.5), [x, z] = MAD.at(a, b); return [x, FLOOR + h - 0.03, z]; }, L, t, { many: 9, big: 0.15, rim: 0.5, step: 0.3 }); }
}
// a drum (or a part of one: from angle a, sweep w), solid or with a hollow of radius core
function drum(S, u, v, R, top, low, a, w, core = 0) {
  const L = R * w, at = (s) => { const t = a + s / R; return [...MAD.at(u + Math.cos(t) * R, v + Math.sin(t) * R), ...N(Math.cos(t), Math.sin(t))]; };
  S.face(L, at, (s) => low(...at(s)), () => top() - 0.06, { style: 'drum', step: 0.3, seed: u });
  S.top((s, t) => { const f = a + s * w, r = lerp(R - 0.02, core, t); return [...((p) => [p[0], top() - 0.04, p[1]])(MAD.at(u + Math.cos(f) * r, v + Math.sin(f) * r))]; }, L, R - core, { many: 12, big: 0.2, rim: 0.8 });
}

// ---- unseen boxes for explore mode: [corners, foot, top] (a hand's breadth clear of the great door, or its 0.94 m would be too narrow for the walker's grid)
export function boxes() {
  const o = []; for (const p of walls()) { if (p.over) continue; const D = p.id === 'se' && p.cap !== 0 ? 0.13 / Math.hypot(p.q[1][0] - p.q[0][0], p.q[1][1] - p.q[0][1]) : 0, a0 = D && p.open[3] ? D : 0, b0 = D && p.open[1] ? D : 0, cut = (i, j, k) => p.q[i].map((v, c) => v + (p.q[j][c] - v) * k), q = [cut(0, 1, a0), cut(1, 0, b0), cut(2, 3, b0), cut(3, 2, a0)], m = (s, t) => [0, 1].map((k) => (q[0][k] * (1 - s) + q[1][k] * s) * (1 - t) + (q[3][k] * (1 - s) + q[2][k] * s) * t), long = Math.hypot(q[1][0] - q[0][0], q[1][1] - q[0][1]) > Math.hypot(q[3][0] - q[0][0], q[3][1] - q[0][1]), n = p.cap === 0 ? 1 : Math.ceil(Math.max(Math.hypot(q[1][0] - q[0][0], q[1][1] - q[0][1]), Math.hypot(q[3][0] - q[0][0], q[3][1] - q[0][1])) / 1.2);
    for (let k = 0; k < n; k++) { const a = k / n, b = (k + 1) / n; o.push([long ? [m(a, 0), m(b, 0), m(b, 1), m(a, 1)] : [m(0, a), m(1, a), m(1, b), m(0, b)], FLOOR - 1.2, FLOOR + (long ? p.top((a + b) / 2, 0.5) : p.top(0.5, (a + b) / 2))]); } }
  const sq = (u, v, r) => [[-r, -r], [r, -r], [r, r], [-r, r]].map(([a, b]) => MAD.at(u + a, v + b)); for (const [u, v, h] of Object.values(TOWERS)) o.push([sq(u, v, 0.8), FLOOR - 1.2, FLOOR + h]); o.push([sq(MINARET.u, MINARET.v, 1.05), FLOOR, FLOOR + MINARET.top], [LUMP.q.map(([u, v]) => MAD.at(u, v)), FLOOR - 0.2, FLOOR + 0.55]);
  STAIR.tops.forEach((h, i) => { const w = (STAIR.u1 - STAIR.u0) / 3, u = STAIR.u0 + i * w; o.push([[[u, STAIR.v0], [u + w, STAIR.v0], [u + w, STAIR.v1], [u, STAIR.v1]].map(([a, b]) => MAD.at(a, b)), FLOOR - 0.1, FLOOR + h]); });
  { const c = (DOOR.u0 + DOOR.u1) / 2; o.push([[[c - 0.6, DOOR.out + 0.05], [c + 0.6, DOOR.out + 0.05], [c + 0.6, DOOR.out + 0.65], [c - 0.6, DOOR.out + 0.65]].map(([a, b]) => MAD.at(a, b)), FLOOR - 0.6, FLOOR + 0.02]); }
  return o;
}
export function build(ctx = {}) { const S = new Stonework(71), G = new Group(); lay(S); const W = S.finish('madrasa-walls', ctx.mat, ctx.mat), [x, z] = MAD.at(14, 13); W.userData.near({ position: { x, y: FLOOR, z } }); W.position.set(-x, -FLOOR, -z); G.add(W); return G; }
