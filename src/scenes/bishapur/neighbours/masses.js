// The postern's tower, laid with stonework.js, today and whole. And it and the madrasa as plain unseen boxes for explore mode, made at the
// start, before their stones are fetched.
import { BufferGeometry, Float32BufferAttribute, Mesh, MeshBasicMaterial } from 'three';
import { toneOf } from './stonework.js';
import { POST, TOWER, PDOOR, POST_Y, towerTop, drawn } from './plan.js';
import { boxes } from './madrasa-walls.js';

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
  if (!whole) for (const b of boxes()) box(...b);
  if (!whole) { const { r, half } = TOWER, y = POST_Y(); for (const s of [-1, 1]) for (let k = 0; k < 5; k++) { const a0 = PDOOR.w + (r - PDOOR.w) * k / 5, a1 = PDOOR.w + (r - PDOOR.w) * (k + 1) / 5, b = half + Math.sqrt(Math.max(0, r * r - a1 * a1)); box([POST.at(s * a0, -half), POST.at(s * a1, -half), POST.at(s * a1, b), POST.at(s * a0, b)], y - 1, y + 3.4); } }
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(P, 3)); const m = new Mesh(g, new MeshBasicMaterial({ visible: false })); m.name = 'neighbours-solid'; return m;
}
