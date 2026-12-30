// The river face of the fortress's hill in Tang-e Chogan, from the top of the low upright wall at the road (cliff.js) up to the citadel's strip (q03, p1-fig8): thick beds of limestone, some
// 11 degrees down to the W, each an upright face with a hollow under it and a ledge on it, broken by joints into blocks, dying out along the way under slopes of earth and fallen stone. The same rock in both states.
// Where the hill rises is the survey's (fortress/plan.js, survey.js); which bed is how thick, where it stands out and where the joints run is ours, in the manner of the photos.
// The land's own mesh keeps under it (inCrag, ground.js); what lies on it asks cragTop() for its height.
import { BufferGeometry, Float32BufferAttribute, Uint32BufferAttribute, Mesh } from 'three';
import { groundY, fbm } from '../site.js';
import { build as rockMat } from './cliff-material.js';
import { n3, f3, h3, chunk } from './rock-form.js';
import { inside } from '../fortress/plan.js';
import { FOOT_S, sm, mix, sat } from './plan.js';

export const meta = {
  id: 'bishapur/gorge-fortress-crag', name: { fa: 'پرتگاه زیر قلعه دختر', en: 'The crag under Qal\'eh Dokhtar' },
  kind: 'terrain', place: 'bishapur', made: 'code', size: { w: 175, d: 50, h: 65 },
  sources: ['q03', 'p1-fig8', 'g1-plan1-fortress', 'places/bishapur/NOTES.md#the-fortress'], budget: { tris: 150000 },
};

export const X0 = 889, X1 = 1005, IN = 3.3, DEPTH = 47, M = [0.70, -0.714];   // along the foot from x to x; how far behind the foot it begins and ends; the way the hill looks
const POLY = (() => { const F = FOOT_S.filter((p) => p[0] > X0 + 3 && p[0] < X1 - 3).map(([x, z]) => [x, z]), a = 5.5, b = DEPTH - 4; return [...F.map(([x, z]) => [x - M[0] * a, z - M[1] * a]), ...[...F].reverse().map(([x, z]) => [x - M[0] * b, z - M[1] * b])]; })();
export const inCrag = (x, z) => x > 850 && x < 1002 && z > -340 && inside(POLY, x, z);
// the beds, from below: how thick each is, in metres, over and over; [number, place in it 0-1, thickness, metres over its foot]
const T = [5.2, 1.5, 7.4, 2.2, 9.0, 1.5, 6.0, 3.0, 1.4, 8.2, 2.4], SUM = T.reduce((a, b) => a + b);
function bed(b) { const k = Math.floor(b / SUM); let r = b - k * SUM, i = 0; while (i < T.length - 1 && r > T[i]) r -= T[i++]; return [k * T.length + i, r / T[i], T[i], r]; }

let TOP = null; const TX = 850, TZ = -345, TW = 170, TH = 180;   // the highest point of the rock over each square metre
export const cragTop = (x, z) => { if (!TOP) return null; const i = Math.floor(x - TX), j = Math.floor(z - TZ); if (i < 0 || j < 0 || i >= TW || j >= TH) return null; const y = TOP[j * TW + i]; return y > -90 ? y : null; };

export const cragTops = { get: () => TOP, set(t) { TOP = TOP || t; } };   // (worked out beside the page: jobs.js)

// rim: the points of the wall's top edge, W to E: { s, p: [x, y, z], foot: [x, z] }
export function* steps(ctx, rim) {
  const nc = rim.length, ND = 95, F = new Float32Array(nc * ND), S0 = rim[0].s, S1 = rim[nc - 1].s, dd = (DEPTH - IN) / (ND - 1); let time = performance.now(); const rest = () => performance.now() - time > 7;
  for (let i = 0; i < nc; i++) { const [x, z] = rim[i].foot; for (let j = 0; j < ND; j++) { const d = IN + j * dd; F[i * ND + j] = groundY(x - M[0] * d, z - M[1] * d); } if (rest()) { yield; time = performance.now(); } }
  // the land without its small folds: a mean over some 8 m along and 5 m up the slope, never falling
  const blur = (A, ri, rj) => { const o = new Float32Array(A.length); for (let i = 0; i < nc; i++) for (let j = 0; j < ND; j++) { let v = 0, n = 0; for (let k = -ri; k <= ri; k++) { const a = i + k; if (a < 0 || a >= nc) continue; v += A[a * ND + j]; n++; } for (let k = -rj; k <= rj; k++) { const b = j + k; if (b < 0 || b >= ND) continue; v += A[i * ND + b]; n++; } o[i * ND + j] = v / n; } return o; };
  let B = blur(blur(F, 6, 4), 5, 4); yield; time = performance.now();
  for (let i = 0; i < nc; i++) { const y0 = rim[i].p[1]; for (let j = 0; j < ND; j++) { const k = sm(0, 9, j); B[i * ND + j] = mix(y0 + j * dd * 0.8, Math.max(B[i * ND + j], y0), k); if (j) B[i * ND + j] = Math.max(B[i * ND + j], B[i * ND + j - 1] + 0.02); const e = sm(ND - 14, ND - 1, j); B[i * ND + j] = mix(B[i * ND + j], F[i * ND + j], e); } }
  const NR = 172, n = nc * NR, pos = new Float32Array(n * 3), col = new Float32Array(n * 3), aS = new Float32Array(n), aB = new Float32Array(n), aO = new Float32Array(n), bare = new Float32Array(n), W = new Float32Array(ND);
  TOP = TOP || new Float32Array(TW * TH).fill(-99);
  for (let i = 0; i < nc; i++) {
    const { s, p, foot } = rim[i], o0 = i * ND; W[0] = 0; for (let j = 1; j < ND; j++) W[j] = W[j - 1] + Math.hypot(dd, B[o0 + j] - B[o0 + j - 1]); const L = W[ND - 1], end = sm(S0, S0 + 7, s) * sm(S1, S1 - 7, s); let k = 0;
    for (let r = 0; r < NR; r++) {
      const w = L * r / (NR - 1); while (k < ND - 2 && W[k + 1] < w) k++; const t = (w - W[k]) / (W[k + 1] - W[k]), j = k + t, d = j * dd, y = mix(B[o0 + k], B[o0 + k + 1], t), a = Math.max(0, k - 3), b = Math.min(ND - 1, k + 4), cot = Math.min(1.05, (b - a) * dd / Math.max(0.5, B[o0 + b] - B[o0 + a]));
      const x0 = foot[0] - M[0] * (IN + d), z0 = foot[1] - M[1] * (IN + d), open = sm(0, 0.03, r / NR) * sm(1, 0.93, r / NR) * end;
      // which bed, how far up in it; it stands out along part of its length only, the steeper the slope the longer
      const lev = y - 0.2 * (x0 * 0.883 + z0 * 0.469) + (f3(s * 0.022, 3.1, y * 0.02, 2) - 0.5) * 8 + (f3(s * 0.09, 7.7, y * 0.05, 2) - 0.5) * 2.4 + 300, [q, f, th, up] = bed(lev), hard = th > 1.8 ? 1 : 0.35;
      const fan = sm(0.55, 0.68, f3(s * 0.035 + y * 0.012, 2.2, y * 0.014, 2)), A = sat(sm(0.375, 0.46, f3(s * 0.024 + q * 3.7, q * 1.9, 5.5, 3) + 0.14 * (0.75 - cot)) * (1 - fan * 0.9)) * hard * open;   // (fan: slopes of earth and fallen stone that run down over several beds)
      const step = (f - 0.5) * th * cot * 1.08, under = -(0.6 + 0.3 * th) * (0.5 + n3(s * 0.11, q, 4)) * Math.exp(-((up / (0.35 + 0.15 * th)) ** 2)), nose = -0.35 * Math.pow(f, 9);
      // joints: blocks some 2-7 m long, each a little before or behind the next, a dark gap between
      const len = 4.5 + h3(q, 5, 2) * 8, c = s / len + h3(q, 1, 1) * 9 + (n3(s * 0.13, 2.5, q) - 0.5) * 1.3 + (n3(s * 0.5, y * 0.45, q) - 0.5) * 0.22 + (f - 0.5) * th * (h3(q, 9, 4) - 0.5) * 0.12, ci = Math.floor(c), g = Math.min(c - ci, 1 - (c - ci)) * len, block = (h3(ci, q, 3) - 0.5) * Math.min(1.7, th * 0.42) + (h3(ci, q, 8) - 0.5) * 0.5 * (f - 0.5) * th, crack = h3(c - ci < 0.5 ? ci : ci + 1, q, 12) < 0.55 ? 1 : 0.15, gap = -0.6 * crack * Math.exp(-((g / 0.26) ** 2));
      const rough = chunk(x0, y * 1.5, z0, 6.5) * 0.85 + chunk(x0, y, z0, 2.6) * 0.42 + chunk(x0 + 7, y, z0, 1.0) * 0.16, soft = (f3(x0 * 0.12, y * 0.12, z0 * 0.12, 3) - 0.5) * 2.1 * open + (f3(x0 * 0.6, y * 0.6, z0 * 0.6, 2) - 0.5) * 0.4;
      const out = mix(soft, step + under + nose + block + gap + rough, A), first = sm(6, 0, r);
      let x = x0 + M[0] * out, z = z0 + M[1] * out, yy = y + (1 - A) * 0.12 - 3 * (1 - end) - 1.6 * sm(NR - 5, NR - 1, r);
      x = mix(x, p[0], first); z = mix(z, p[2], first); yy = mix(yy, p[1], sm(3, 0, r));
      const at = i * NR + r; pos.set([x, yy, z], at * 3); aS[at] = -s; aB[at] = (q + f) * 3.1 * (A > 0.3 ? 1 : 0) + (A > 0.3 ? 0 : 1.6); bare[at] = A; aO[at] = sat(1 - A * (0.78 * Math.exp(-((up / (0.5 + 0.17 * th)) ** 2)) + 0.35 * crack * Math.exp(-((g / 0.3) ** 2))) + (1 - A) * 0.1);
      const v = 0.94 + (h3(ci, q, 6) - 0.5) * 0.34 * A, e = 1 - A; col.set([v * mix(0.86, 1.06, e), v * mix(0.865, 0.96, e), v * mix(0.9, 0.84, e)], at * 3);
      const ti = Math.floor(x - TX), tj = Math.floor(z - TZ); if (ti >= 0 && tj >= 0 && ti < TW && tj < TH && open > 0.4) TOP[tj * TW + ti] = Math.max(TOP[tj * TW + ti], yy);
    }
    if (rest()) { yield; time = performance.now(); }
  }
  const I = []; for (let i = 0; i < nc - 1; i++) for (let r = 0; r < NR - 1; r++) { const a = i * NR + r, b = a + NR; I.push(a, a + 1, b, b, a + 1, b + 1); }
  const g = new BufferGeometry(); for (const [k, v, m] of [['position', pos, 3], ['color', col, 3], ['aS', aS, 1], ['aB', aB, 1], ['aK', new Float32Array(n), 1], ['aO', aO, 1]]) g.setAttribute(k, new Float32BufferAttribute(v, m)); g.setIndex(new Uint32BufferAttribute(I, 1)); yield; g.computeVertexNormals();
  const m = new Mesh(g, ctx.rock || rockMat()); m.name = 'gorge-crag'; m.castShadow = m.receiveShadow = true; void fbm; return m;
}
// by itself: over a straight low wall
export function build(ctx = {}) { const rim = FOOT_S.filter((p) => p[0] > X0 && p[0] < X1).map(([x, z, h], i) => ({ s: i * 18, p: [x, groundY(x, z) + h, z], foot: [x, z] })), g = steps(ctx, rim); for (;;) { const q = g.next(); if (q.done) { q.value.position.set(-945, -5, 285); return q.value; } } }
