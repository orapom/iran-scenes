// The shapes of the palace's stones, shared by stones.js: rough stones broken to a flat angular face, squared blocks
// with a pitched face, loose angular pieces (all in a unit box: 1 wide, 1 high, 1 proud), and the same made plain for
// afar. Hard edges: each facet's own normal with a little of its neighbours' (f003, f029).
import { BufferGeometry, Float32BufferAttribute, IcosahedronGeometry, InstancedMesh, Matrix4 } from 'three';
import { mulberry } from './plan.js';

export const meta = {
  id: 'bishapur/palace-stone-shapes', name: { fa: 'شکل سنگ‌های دیوار کاخ', en: 'Palace: the shapes of the stones' },
  kind: 'prop', place: 'bishapur', made: 'code',
  size: { w: 12, d: 1, h: 1 },
  sources: ['f003', 'f029', 'f110', 'f237'],
  budget: { tris: 700 },
};

// triangles (points, a shade per point) to a geometry with normals `soft` of the way from flat to smooth
function facets(P, S, T, soft) {
  const key = (i) => i, N = P.map(() => [0, 0, 0]), F = [];
  for (const [a, b, c] of T) {
    const A = P[a], B = P[b], C = P[c], u = [B[0] - A[0], B[1] - A[1], B[2] - A[2]], v = [C[0] - A[0], C[1] - A[1], C[2] - A[2]], n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
    const l = Math.hypot(...n) || 1; F.push(n.map((q) => q / l)); for (const i of [a, b, c]) for (let k = 0; k < 3; k++) N[key(i)][k] += n[k];
  }
  for (const n of N) { const l = Math.hypot(...n) || 1; for (let k = 0; k < 3; k++) n[k] /= l; }
  const pos = [], nor = [], col = [];
  T.forEach((t, j) => { for (const i of t) { pos.push(...P[i]); const n = F[j].map((q, k) => q * (1 - soft) + N[i][k] * soft), l = Math.hypot(...n) || 1; nor.push(n[0] / l, n[1] / l, n[2] / l); col.push(S[i], S[i], S[i]); } });
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new Float32BufferAttribute(nor, 3)); g.setAttribute('color', new Float32BufferAttribute(col, 3)); return g;
}
function outline(r, squared, corners) {
  if (squared) return [[-0.5, -0.4], [-0.43, -0.5], [0.42, -0.5], [0.5, -0.41], [0.5, 0.41], [0.43, 0.5], [-0.42, 0.5], [-0.5, 0.42]].map(([x, y]) => [x + (r() - 0.5) * 0.05, y + (r() - 0.5) * 0.06]);
  const n = corners, o = []; let a = n < 6 ? 0.785 - 6.283 / n + (r() - 0.5) * 0.35 : r() * 6.28; for (let i = 0; i < n; i++) { a += 6.283 / n * (0.78 + r() * 0.44); o.push(a); }
  const k = 6.283 / (o[n - 1] - o[0] + 6.283 / n), pw = 2.6 + r() * 1.8;
  return o.map((v) => { const t = o[0] + (v - o[0]) * k, c = Math.cos(t), s = Math.sin(t), q = 0.5 / Math.pow(Math.abs(c) ** pw + Math.abs(s) ** pw, 1 / pw) * (0.86 + r() * 0.3); return [c * q, s * q]; });
}
// a stone face on; far: only its outline and one broken face
function faceStone(seed, squared, lod, corners) {   // lod 0 near, 1 middle, 2 far
  const r = mulberry(seed), far = lod > 0, O0 = outline(r, squared, corners), O = squared || far ? O0 : O0.flatMap((p, i) => { const q = O0[(i + 1) % O0.length], s = 0.07 + r() * 0.09, t = 0.93 - r() * 0.09, k = 1.01; return [[(p[0] + (q[0] - p[0]) * s) * k, (p[1] + (q[1] - p[1]) * s) * k], [(p[0] + (q[0] - p[0]) * t) * k, (p[1] + (q[1] - p[1]) * t) * k]]; }), n = O.length, tx = (r() - 0.5) * 0.5, ty = (r() - 0.5) * 0.5, P = [], S = [], T = [];
  // the face as it split: one plane, a little tilted, met by one or two steeper ones (f110, f029)
  const cuts = [0, 1].slice(0, squared ? 1 : 1 + (r() < 0.6 ? 1 : 0)).map(() => { const a = r() * 6.283, s = squared ? 0.5 + r() * 0.5 : 0.9 + r() * 1.3; return [Math.cos(a) * s, Math.sin(a) * s, (squared ? 0.2 : 0.02 + r() * 0.2) * s]; });
  const z = (x, y, h) => { let v = 1 + x * tx + y * ty; for (const [p, q, o] of cuts) v = Math.min(v, 1 - (p * x + q * y - o)); return h * Math.max(0.42, v); };
  const ring = (k, h, s, j) => { for (const [x, y] of O) { P.push([x * k, y * k, h < 0 ? h : z(x * k, y * k, h) + (r() - 0.5) * j]); S.push(s * (0.96 + r() * 0.08)); } };
  // the dark joint round the stone, lying on the mortar (f110, b017)
  const skirt = () => { const b = P.length; ring(0.97, 0.06, 0.2, 0); ring(squared ? 1.035 : 1.07, 0.02, 0.4, 0); for (let i = 0; i < n; i++) { const j = (i + 1) % n; T.push([b + i, b + n + i, b + n + j], [b + i, b + n + j, b + j]); } };
  if (lod === 1) { ring(1, 0, 0.42, 0); ring(0.84, 0.8, 1, 0); P.push([0, 0, z(0, 0, 0.95)]); S.push(1.03); for (let i = 0; i < n; i++) { const j = (i + 1) % n; T.push([i, j, n + j], [i, n + j, n + i], [n + i, n + j, 2 * n]); } return facets(P, S, T, 0.15); }
  if (far) { ring(1, 0, 0.5, 0); P.push([(r() - 0.5) * 0.3, (r() - 0.5) * 0.3, 0.95]); S.push(1.05); for (let i = 0; i < n; i++) T.push([i, (i + 1) % n, n]); return facets(P, S, T, 0.45); }
  ring(1, -0.6, 0.42, 0); ring(squared ? 0.95 : 0.91, squared ? 0.75 : 0.78, 0.94, 0.08); ring(0.55, 1, 1.02, 0.07);
  P.push([(r() - 0.5) * 0.25, (r() - 0.5) * 0.25, z(0, 0, 1)]); S.push(1.03);
  for (let a = 0; a < 2; a++) for (let i = 0; i < n; i++) { const p = a * n + i, q = a * n + (i + 1) % n; if ((i + a) % 2) T.push([p, q, q + n], [p, q + n, p + n]); else T.push([p, q, p + n], [q, q + n, p + n]); }
  for (let i = 0; i < n; i++) T.push([2 * n + i, 2 * n + (i + 1) % n, 3 * n]);
  skirt(); return facets(P, S, T, 0.12);
}
// a loose piece: a lump cut by planes, longer than high
function looseStone(seed, far) {
  const r = mulberry(seed), g = new IcosahedronGeometry(1, far ? 0 : 1), p = g.attributes.position, m = new Map(), P = [], S = [], T = [];
  const cuts = [[0, 1, 0, 0.34], [0, -1, 0, 0.3]]; for (let i = 0; i < 6; i++) { const a = (i + r() * 0.8) * 1.047, b = (r() - 0.5) * 1.6; cuts.push([Math.cos(a) * Math.cos(b), Math.sin(b), Math.sin(a) * Math.cos(b), 0.3 + r() * 0.2]); }
  for (let i = 0; i < p.count; i++) { const v = [p.getX(i), p.getY(i), p.getZ(i)], k = v.map((q) => q.toFixed(3)).join(); if (!m.has(k)) { let d = 0.62; for (const [a, b, c, e] of cuts) { const t = v[0] * a + v[1] * b + v[2] * c; if (t > 0.05) d = Math.min(d, e / t); } m.set(k, P.length); P.push(v.map((q) => q * d)); S.push(0.7 + 0.36 * Math.min(1, Math.max(0, v[1] * d + 0.5))); } if (i % 3 === 0) T.push([]); T[T.length - 1].push(m.get(k)); }
  return facets(P, S, T, 0.12);
}
// kinds: 0-5 rough, 6-8 squared, 9-11 loose
export const ROUGH = 6, SQUARED = 3, LOOSE = 9;
const make = (lod) => [...[[11, 5], [12, 6], [13, 4], [14, 7], [15, 5], [16, 6]].map(([s, n]) => faceStone(s, false, lod, n)), ...[21, 22, 23].map((s) => faceStone(s, true, lod)), ...[31, 32, 33].map((s) => looseStone(s, lod > 0))];
let NEAR = null, MIDDLE = null, FAR = null;
export const nearShapes = () => NEAR || (NEAR = make(0)), midShapes = () => MIDDLE || (MIDDLE = make(1)), farShapes = () => FAR || (FAR = make(2));

export function build(ctx = {}) {   // alone: the twelve in a row
  const G = nearShapes(), M = new Matrix4(), root = new InstancedMesh(G[0], ctx.mat, 1); root.setMatrixAt(0, M.makeTranslation(-5.5, 0.5, 0));
  G.slice(1).forEach((g, i) => { const m = new InstancedMesh(g, ctx.mat, 1); m.setMatrixAt(0, M.makeTranslation(i - 4.5, 0.5, 0)); root.add(m); }); return root;
}
