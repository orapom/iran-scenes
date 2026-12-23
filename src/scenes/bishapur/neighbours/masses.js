// The three rubble buildings beside the palace as they stand today, laid with stonework.js: the madrasa's walls, the eight blocks outside the
// rampart, the postern's tower. And the same as plain unseen boxes for explore mode, made at the start, before their stones are fetched.
import { BufferGeometry, Float32BufferAttribute, Mesh, MeshBasicMaterial } from 'three';
import { toneOf } from './stonework.js';
import { MAD, OUTER, OUT_T, INNER, CORNERS, FLOOR, BLK, BLOCKS, POST, TOWER, PDOOR, POST_Y, towerTop, along, drawn, madGround, BLK_WHOLE } from './plan.js';

// the four corners of a strip from a to b, t wide (clockwise seen from above, north up)
const strip = (F, a, b, t) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), x = -(b[1] - a[1]) / l * t / 2, y = (b[0] - a[0]) / l * t / 2; return [F.at(a[0] - x, a[1] - y), F.at(b[0] - x, b[1] - y), F.at(b[0] + x, b[1] + y), F.at(a[0] + x, a[1] + y)]; };
const cut = (o) => { const L = Math.hypot(o.b[0] - o.a[0], o.b[1] - o.a[1]), at = (u) => [o.a[0] + (o.b[0] - o.a[0]) * u / L, o.a[1] + (o.b[1] - o.a[1]) * u / L], q = o.door ? [[0, o.door[0]], [o.door[1], L]] : [[0, L]]; return q.map(([u0, u1]) => ({ a: at(u0), b: at(u1), top: (s) => along(o.top, u0 + (u1 - u0) * s) })); };
// every straight wall of the madrasa: { q: corners, top(s, t), kind }
export function madWalls() {
  const o = []; for (const w of OUTER) for (const p of cut(w)) o.push({ q: strip(MAD, p.a, p.b, OUT_T), top: (s) => FLOOR + p.top(s), kind: 'outer', id: w.id });
  for (const [a, b, c, d, t, h, k] of INNER) if (k === 'r') o.push({ q: strip(MAD, [a, b], [c, d], t), top: () => FLOOR + h, kind: 'inner', id: 'r' }); return o;
}
export const lowWalls = () => INNER.filter((w) => w[6] !== 'r');
const blockQuad = ([u0, v0, u1, v1]) => [BLK.at(u0, v0), BLK.at(u1, v0), BLK.at(u1, v1), BLK.at(u0, v1)];
export const blockParts = () => BLOCKS.flatMap((b) => b.parts.map((p) => { const q = blockQuad(p.r), y = Math.min(...q.map(([x, z]) => drawn(x, z))), m = q.reduce((s, [x, z]) => s + drawn(x, z) / 4, 0); return { q, foot: y - 0.3, base: m, top: (s, t) => m + p.h(s, t), style: b.style, rib: p.rib, low: p.low, r: p.r, id: b.id }; }));

export function madrasa(S) {
  // the round buttress at each corner (b061), low today
  for (const w of madWalls()) S.slab(w.q, (x, z) => Math.min(madGround(...MAD.to(x, z))[0], w.kind === 'inner' ? 99 : drawn(x, z) + 1.5) - 0.25, w.top, { style: w.kind === 'outer' ? (w.id === 'nw' ? 'mixed' : 'small') : 'small', rag: 0.2, many: 16, seed: w.q[0][0] % 13 });
  // stones showing along the broken edges of the lime-coated stumps (f099)
  for (const [u0, v0, u1, v1, t, h] of lowWalls()) { const L = Math.hypot(u1 - u0, v1 - v0), du = (u1 - u0) / L, dv = (v1 - v0) / L, r = S.r; for (const s of [-1, 1]) for (let q = 0.1; q < L; q += 0.12 + r() * 0.5) { const w = s * t * (0.46 + r() * 0.12), [x, z] = MAD.at(u0 + du * q - dv * w, v0 + dv * q + du * w); S.loose(x, FLOOR + h * r() * 0.6 - 0.03, z, 0.06 + r() * r() * 0.15); } }
  for (const [k, [u, v]] of Object.entries(CORNERS)) { const R = 1.15, h = { w: 0.75, n: 1.45, e: 1.7, s: 1.0 }[k], L = 2 * Math.PI * R, at = (a) => { const q = MAD.at(u + Math.cos(a) * R, v + Math.sin(a) * R), p = MAD.at(u + Math.cos(a) * 2 * R, v + Math.sin(a) * 2 * R); return [q[0], q[1], (p[0] - q[0]) / R, (p[1] - q[1]) / R]; };
    S.face(L, (s) => at(s / R), (s) => { const [x, z] = at(s / R); return madGround(...MAD.to(x, z))[0] - 0.4; }, () => FLOOR + h, { style: 'small', step: 0.4 }); const [cx, cz] = MAD.at(u, v); S.top((s, t) => { const [x, z] = at(s * 6.2832); return [cx + (x - cx) * t, FLOOR + h + 0.08 * (1 - t), cz + (z - cz) * t]; }, L, R, { many: 9, rim: 0.3 }); }
}
export function blocks(S, whole = false) {
  if (whole) { const B = blockParts().filter((p) => !p.low); for (const p of B) { const y = Math.max(...B.filter((q) => q.id === p.id).map((q) => q.base)) + BLK_WHOLE; S.slab(p.q, p.foot, () => y, { rag: 0, step: 0.8 }); } return; }
  const P = blockParts(); for (const p of P) {
    S.slab(p.q, p.foot, p.top, { style: p.style, rag: p.style === 'neat' ? 0.12 : 0.16, many: p.low ? 8 : 20, big: 0.27, seed: p.r[0] + p.r[1] });
  }
  // stones fallen along their feet
  for (const p of P) for (let k = 0; k < 26; k++) { const r = S.r, e = Math.floor(r() * 4), f = r(), a = p.q[e], b = p.q[(e + 1) % 4], l = Math.hypot(b[0] - a[0], b[1] - a[1]), d = 0.15 + r() * r() * 0.8, x = a[0] + (b[0] - a[0]) * f + (b[1] - a[1]) / l * d, z = a[1] + (b[1] - a[1]) * f - (b[0] - a[0]) / l * d; S.loose(x, drawn(x, z) - 0.02, z, 0.08 + r() * r() * 0.24); }
}

// ---- the postern's tower; whole: the full height of 270, its passage vaulted all the way
export const arch = (a) => PDOOR.spring + PDOOR.rise * Math.sqrt(Math.max(0, 1 - (a / PDOOR.w) ** 2));
export function postern(S, whole = 0, style = 'field') {
  const { r, half } = TOWER, w = PDOOR.w, y0 = POST_Y(), out = (a) => half + Math.sqrt(Math.max(0, r * r - a * a)), T = whole ? () => y0 + whole : (a, b) => y0 + towerTop(a, b), W = (a, b) => POST.at(a, b), n2 = (na, nb) => { const o = POST.at(0, 0), p = POST.at(na, nb); return [p[0] - o[0], p[1] - o[1]]; }, foot = (x, z) => Math.min(drawn(x, z), y0) - 0.35, step = whole ? 0.45 : 0.28;
  // the round face, from E to W, with the arch in its middle
  const L = Math.PI * r, th = (u) => Math.PI * (1 - u / L), p = (u) => { const a = Math.cos(th(u)) * -r, b = half + Math.sin(th(u)) * r; return [a, b]; }, uD = (a) => r * (Math.PI - Math.acos(cl1(-a / r)));
  const dressed = { style, step, stones: !whole };
  const run = (u0, u1, lo) => S.face(u1 - u0, (u) => { const [a, b] = p(u0 + u); return [...W(a, b), ...n2(a / r, (b - half) / r)]; }, (u) => lo(p(u0 + u)[0], ...W(...p(u0 + u))), (u) => { const [a, b] = p(u0 + u); return T(a, b); }, { ...dressed, seed: u0 });
  const d0 = Math.min(uD(-w), uD(w)), d1 = Math.max(uD(-w), uD(w)); run(0, d0, (a, x, z) => foot(x, z)); run(d1, L, (a, x, z) => foot(x, z)); run(d0, d1, (a) => y0 + arch(a) + 0.02);
  // the passage: jambs, the arch's underside, the inner face of its front piece, the walls' inner sides
  const back = -half, deep = whole ? back : out(w) - PDOOR.deep;
  for (const s of [-1, 1]) {
    const J = (b0, b1, top) => S.face(b1 - b0, (u) => [...W(s * w, b0 + u), ...n2(-s, 0)], (u) => foot(...W(s * w, b0 + u)), top, { style: 'small', step, mud: 0.12, seed: s * 7 + b0 });
    J(back, deep, (u) => T(s * w, back + u)); J(deep, out(w), () => y0 + PDOOR.spring);
    S.face(r - w, (u) => [...W(s * (w + u), back), ...n2(0, -1)], (u) => foot(...W(s * (w + u), back)), (u) => T(s * (w + u), back), { style, step, seed: 41 + s });
    // the broken top
    S.top((f, t) => { const a = s * (w + (r - w) * f), b = back + (out(a) - back) * t, [x, z] = W(a, b); return [x, T(a, b), z]; }, r - w, out(2) - back, { many: whole ? 0 : 9, rim: whole ? 0 : 0.8, step: whole ? 1 : 0.4 });
  }
  S.top((f, t) => { const a = -w + 2 * w * f, b = deep + (out(a) - deep) * t, [x, z] = W(a, b); return [x, T(a, b), z]; }, 2 * w, out(0) - deep, { many: whole ? 0 : 9, rim: whole ? 0 : 0.8 });
  const K = 16; for (let i = 0; i < K; i++) { const t0 = Math.PI * i / K, t1 = Math.PI * (i + 1) / K, q = (t, b) => { const a = -Math.cos(t) * w, [x, z] = W(a, b(a)); return [x, y0 + PDOOR.spring + PDOOR.rise * Math.sin(t), z]; }; const M = whole ? 10 : 3; for (let j = 0; j < M; j++) { const f = (k) => (a) => deep + (out(a) - deep) * k / M; S.quad(q(t0, f(j)), q(t1, f(j)), q(t1, f(j + 1)), q(t0, f(j + 1)), S.plain ? 0.75 : 0.42, [[t0, j], [t1, j], [t1, j + 1], [t0, j + 1]].map(([t, k]) => [t * w / 3, (out(0) - deep) * k / M / 3])); } }
  S.face(2 * w, (u) => [...W(u - w, deep), ...n2(0, -1)], (u) => y0 + arch(u - w), (u) => T(u - w, deep), { style: 'small', step: 0.16, seed: 31 });
  // the ring of long stones round the arch
  if (whole) for (const [face, d] of [[(a) => out(a) + 0.02, 1], [() => back - 0.02, -1]]) for (let i = 0; i < 13; i++) { const q = (t, k) => { const a = -Math.cos(t) * (w + k), [x, z] = W(a, face(a)); return [x, y0 + PDOOR.spring + Math.sin(t) * (PDOOR.rise + k), z]; }, t0 = Math.PI * (i + 0.05) / 13, t1 = Math.PI * (i + 0.95) / 13, v = [q(t0, 0.01), q(t1, 0.01), q(t1, 0.44), q(t0, 0.44)], u = i * 0.37, uv = [[u, 0.1], [u + 0.11, 0.1], [u + 0.11, 0.24], [u, 0.24]], tone = 1.05 + (i * 7 % 5) * 0.06; d > 0 ? S.quad(...v, tone, uv) : S.quad(...[...v].reverse(), tone, [...uv].reverse()); }
  if (!whole) for (let i = 0; i < 15; i++) { const t = Math.PI * (i + 0.5) / 15, r2 = 0.21, a = Math.cos(t) * (w + r2), y = y0 + PDOOR.spring + Math.sin(t) * (PDOOR.rise + r2), b = out(a), N = n2(a / r, (b - half) / r), [x, z] = W(a, b), rt = n2(1, 0), sg = rt[0] * N[1] - rt[1] * N[0] > 0 ? 1 : -1; S.put(x, y, z, N, 0.36 + S.r() * 0.08, 0.2 + S.r() * 0.05, 0.1 + S.r() * 0.06, sg * t + (S.r() - 0.5) * 0.14, 6 + Math.floor(S.r() * 3), toneOf(S.r)); }
}
const cl1 = (v) => Math.min(1, Math.max(-1, v));

// ---- the same as unseen boxes (explore mode reads them: a material with visible false still stands in the way)
export function proxies(whole) {
  const P = [], box = (q, lo, hi) => { const v = (p, y) => [p[0], y, p[1]]; for (let i = 0; i < 4; i++) { const a = q[i], b = q[(i + 1) % 4]; P.push(...v(a, lo), ...v(b, lo), ...v(b, hi), ...v(a, lo), ...v(b, hi), ...v(a, hi)); } P.push(...v(q[0], hi), ...v(q[1], hi), ...v(q[2], hi), ...v(q[0], hi), ...v(q[2], hi), ...v(q[3], hi)); };
  if (!whole) { for (const w of madWalls()) for (let k = 0; k < 6; k++) { const m = (i, j, s) => [0, 1].map((c) => w.q[i][c] + (w.q[j][c] - w.q[i][c]) * s); box([m(0, 1, k / 6), m(0, 1, (k + 1) / 6), m(3, 2, (k + 1) / 6), m(3, 2, k / 6)], 5, w.top((k + 0.5) / 6, 0.5)); } for (const [k, [u, v]] of Object.entries(CORNERS)) box([[-0.9, -0.9], [0.9, -0.9], [0.9, 0.9], [-0.9, 0.9]].map(([a, b]) => MAD.at(u + a, v + b)), 4.8, FLOOR + (k === 'e' ? 1.7 : 1.2)); }
  for (const p of blockParts()) box(p.q, p.foot, whole ? p.base + BLK_WHOLE : p.top(0.5, 0.5));
  if (!whole) { const { r, half } = TOWER, y = POST_Y(); for (const s of [-1, 1]) for (let k = 0; k < 5; k++) { const a0 = PDOOR.w + (r - PDOOR.w) * k / 5, a1 = PDOOR.w + (r - PDOOR.w) * (k + 1) / 5, b = half + Math.sqrt(Math.max(0, r * r - a1 * a1)); box([POST.at(s * a0, -half), POST.at(s * a1, -half), POST.at(s * a1, b), POST.at(s * a0, b)], y - 1, y + 3.4); } }
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(P, 3)); const m = new Mesh(g, new MeshBasicMaterial({ visible: false })); m.name = 'neighbours-solid'; return m;
}
