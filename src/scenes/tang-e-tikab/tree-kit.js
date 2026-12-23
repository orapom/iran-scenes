// Grows a tree from a few numbers: a leaning trunk, forking limbs, twigs, and its foliage as sprays hung or held on them. Gives four
// levels of detail, each { wood, leaves } geometry, for tree-*.js and grove.js.
import { BufferGeometry, Float32BufferAttribute } from 'three';
import { uvOf } from './foliage.js';
import { rng } from '../../tex.js';

const norm = (v) => { const l = Math.hypot(...v) || 1; return [v[0] / l, v[1] / l, v[2] / l]; }, add = (a, b, k) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
// s: { h, r0, lean, stems, trunk (share of the height before the fork), limbs, spread (radians from upright), droop, levels, cone (how much shorter the limbs are at the top), cell, card: [w, h], cards, hang, colors, crown: [rx, ry], bark }
export function grow(s, seed) {
  const r = rng(seed), limbs = [], ends = [], R = (a, b) => a + r() * (b - a);
  const limb = (p, d, len, r0, lev) => {
    const n = lev === 0 ? 7 : lev === 1 ? 5 : 3, P = [[...p, r0]]; let q = p, v = d;
    for (let i = 1; i <= n; i++) { v = norm([v[0] + R(-1, 1) * s.gnarl, v[1] + R(-0.5, 0.5) * s.gnarl + (lev ? (0.14 - s.droop * (lev / s.levels) * i / n) : 0.05), v[2] + R(-1, 1) * s.gnarl]); q = add(q, v, len / n); const k = r0 * (1 - 0.62 * i / n); P.push([...q, k]); if (lev >= s.levels - 1) ends.push([q, v, lev, i / n]); }
    limbs.push([P, lev]); if (lev >= s.levels) return;
    const m = lev === 0 ? s.limbs : 3 + Math.floor(r() * 2), a0 = r() * 6.28; for (let i = 0; i < m; i++) { const t = lev === 0 ? R(s.trunk, 1) : R(0.35, 1), j = Math.min(n - 1, Math.floor(t * n)), A = P[j], B = P[j + 1], f = t * n - j, o = [A[0] + (B[0] - A[0]) * f, A[1] + (B[1] - A[1]) * f, A[2] + (B[2] - A[2]) * f], g = a0 + i * 2.4 + R(-0.4, 0.4), sp = s.spread * R(0.65, 1.25); const e = norm([v[0] * Math.cos(sp) * 0.6 + Math.cos(g) * Math.sin(sp), Math.cos(sp) + 0.1, v[2] * Math.cos(sp) * 0.6 + Math.sin(g) * Math.sin(sp)]); limb(o, e, len * (lev === 0 ? s.limbLen * (s.cone ? 1.25 - s.cone * t : 1) : 0.56) * R(0.75, 1.2), A[3] * 0.62, lev + 1); }
  };
  const S = s.stems || 1; for (let i = 0; i < S; i++) { const a = r() * 6.28, l = s.lean * R(0.5, 1.2) + (S > 1 ? 0.28 : 0); limb([Math.cos(a) * 0.12 * (S - 1), -0.25, Math.sin(a) * 0.12 * (S - 1)], norm([Math.cos(a) * l, 1, Math.sin(a) * l]), s.h * s.trunkLen, s.r0 / Math.sqrt(S), 0); }
  let c = [0, 0, 0]; for (const e of ends) c = add(c, e[0], 1 / ends.length); return { limbs, ends, c, r };
}
function woodGeo(T, s, lev) {
  const p = [], n = [], col = [], sw = [], uv = [], I = [];
  for (const [P, l] of T.limbs) {
    if (l > Math.max(0, 2 - lev)) continue; const N = lev === 0 ? (l === 0 ? 9 : 5) : lev === 1 ? (l === 0 ? 6 : 3) : 3, base = p.length / 3;
    const e0 = P[P.length - 1], hz = Math.abs(e0[2] - P[0][2]) > 0.75 * Math.hypot(e0[0] - P[0][0], e0[1] - P[0][1], e0[2] - P[0][2]), ref = hz ? [1, 0, 0] : [0, 0, 1];   // one frame for the whole limb: a frame that flips on the way wrings it like a cloth
    P.forEach((a, i) => { const b = P[Math.min(P.length - 1, i + 1)], z = P[Math.max(0, i - 1)], d = norm([b[0] - z[0], b[1] - z[1], b[2] - z[2]]), x = norm([ref[1] * d[2] - ref[2] * d[1], ref[2] * d[0] - ref[0] * d[2], ref[0] * d[1] - ref[1] * d[0]]), y = [d[1] * x[2] - d[2] * x[1], d[2] * x[0] - d[0] * x[2], d[0] * x[1] - d[1] * x[0]]; for (let k = 0; k < N; k++) { const g = k / N * 6.2832, e = [x[0] * Math.cos(g) + y[0] * Math.sin(g), x[1] * Math.cos(g) + y[1] * Math.sin(g), x[2] * Math.cos(g) + y[2] * Math.sin(g)], root = i === 0 && l === 0, w = a[3] * (root ? 1.55 : i === 1 && l === 0 ? 1.08 : 1); p.push(a[0] + e[0] * w, a[1] + e[1] * w - (root ? 0.75 : 0), a[2] + e[2] * w); n.push(...e); const h = 0.75 + 0.4 * (((i * 13 + k * 7) % 5) / 5); col.push(s.bark[0] * h, s.bark[1] * h, s.bark[2] * h); sw.push(Math.min(1.4, a[1] * a[1] * 0.012) * (l ? 0.8 : 0.4)); uv.push(k / N, a[1]); } });
    for (let i = 0; i < P.length - 1; i++) for (let k = 0; k < N; k++) { const a = base + i * N + k, b = base + i * N + (k + 1) % N; I.push(a, a + N, b, b, a + N, b + N); }
  }
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(p, 3)); g.setAttribute('normal', new Float32BufferAttribute(n, 3)); g.setAttribute('color', new Float32BufferAttribute(col, 3)); g.setAttribute('aSway', new Float32BufferAttribute(sw, 1)); g.setAttribute('uv', new Float32BufferAttribute(uv, 2)); g.setIndex(I); return g;
}
function leafGeo(T, s, lev) {
  const base0 = s, r = rng(99 + lev), p = [], n = [], col = [], sw = [], uv = [], I = [], want = Math.round(s.cards * [1, 0.36, 0.13, 0.055][lev]), big = [1, 1.6, 2.55, 3.7][lev], c = T.c, E = T.ends; let R0 = 0.5; for (const e of E) R0 = Math.max(R0, Math.hypot(e[0][0] - c[0], e[0][2] - c[2]));
  for (let q = 0; q < want; q++) {
    s = base0.also && r() < base0.also.share ? { ...base0, ...base0.also } : base0;   // some trees carry two kinds of spray
    const [o, d] = E[Math.floor((q + r()) / want * E.length) % E.length], W = s.card[0] * big * (0.75 + r() * 0.5), H = s.card[1] * (lev ? 1 + (big - 1) * 0.55 : 1) * (s.hang ? 0.45 + r() * 0.95 : 0.7 + r() * 0.6), a = r() * 6.2832, j = 0.5 * big, at = [o[0] + (r() - 0.5) * j, o[1] + (r() - 0.2) * j, o[2] + (r() - 0.5) * j], X = [Math.cos(a), (r() - 0.5) * 0.3, Math.sin(a)];
    let Y; if (s.hang) Y = norm([d[0] * 0.35 * r() - Math.sin(a) * 0.12, -1, d[2] * 0.35 * r()]); else { const u = norm([d[0] + (r() - 0.5) * 1.2, d[1] + 0.45 + (r() - 0.5), d[2] + (r() - 0.5) * 1.2]); Y = u; }
    if (lev > 1 && r() < 0.42) { const b = r() * 6.2832; X[0] = Math.cos(b); X[1] = 0; X[2] = Math.sin(b); Y = norm([-X[2], -0.22, X[0]]); for (let k = 0; k < 3; k++) at[k] -= Y[k] * H * 0.5; }   // far off, some sprays lie flat: from the air the crowns close
    const base = p.length / 3, seg = lev === 0 && s.hang ? 2 : 1, bend = (r() - 0.5) * 0.25 * W, out = norm([at[0] - c[0], (at[1] - c[1]) * 0.9 + 0.35 * R0, at[2] - c[2]]);
    const dep = Math.min(1, Math.hypot(at[0] - c[0], (at[1] - c[1]) * 0.8, at[2] - c[2]) / R0), lo = Math.min(1, Math.max(0, (at[1] - c[1]) / R0 * 0.5 + 0.55)), ao = (0.44 + 0.62 * dep * dep) * (0.7 + 0.36 * lo), C = s.colors[Math.floor(r() * s.colors.length)], v = 0.85 + r() * 0.3;
    for (let i = 0; i <= seg; i++) for (const e of [-0.5, 0.5]) { const t = i / seg, k = add(add(at, X, e * W), Y, t * H); k[0] += Math.sin(a) * bend * t * t; k[2] -= Math.cos(a) * bend * t * t; p.push(...k); const m = norm([out[0] + X[0] * e * 0.7, out[1], out[2] + X[2] * e * 0.7]); n.push(...m); col.push(C[0] * ao * v, C[1] * ao * v, C[2] * ao * v); sw.push(Math.min(1.6, k[1] > 0 ? 0.012 * at[1] * at[1] : 0) * 0.8 + 0.25 + (s.hang ? t * 1.3 : t * 0.4)); uv.push(...uvOf(s.cell, e + 0.5, s.hang ? 1 - t : t)); }
    for (let i = 0; i < seg; i++) { const b = base + i * 2; I.push(b, b + 1, b + 2, b + 2, b + 1, b + 3); }
  }
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(p, 3)); g.setAttribute('normal', new Float32BufferAttribute(n, 3)); g.setAttribute('color', new Float32BufferAttribute(col, 3)); g.setAttribute('aSway', new Float32BufferAttribute(sw, 1)); g.setAttribute('uv', new Float32BufferAttribute(uv, 2)); g.setIndex(I); return g;
}
const memo = new Map();
export function levels(key, s, seed) { const k = key + seed; if (!memo.has(k)) { const T = grow(s, seed); const L = []; for (const l of [0, 1, 2, 3]) { let G = null; Object.defineProperty(L, l, { enumerable: true, get: () => G ||= { wood: woodGeo(T, s, l), leaves: leafGeo(T, s, l) } }); } memo.set(k, L); } return memo.get(k); }   // each level is made when it is first asked for
