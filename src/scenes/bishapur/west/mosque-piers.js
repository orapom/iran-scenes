// What stands of the mosque's pillars: round shafts of small squared stones on rough square plinths, five bays deep before the wall of the mihrab, long ones with
// round ends along the nave, stumps of square ones round the court (u-map-66); shafts broken off 1.3 to 1.6 m up, their tops repaired with flat stones in mortar (i02, u-map-69).
// Two of the last bay hold big dressed blocks taken from older buildings; on one of them the masonry still stands 4.4 m high. And the fallen drums of antique columns.
import { BufferGeometry, Float32BufferAttribute, Group, Mesh } from 'three';
import { groundY, fbm } from '../site.js';
import { block } from '../neighbours/laid-block.js';
import { WestWork } from './masonry.js';
import { MQ, PIERS, DRUMS } from './plan.js';

export const meta = {
  id: 'bishapur/mosque-piers', name: { fa: 'پایه‌ها و ستون‌های گرد شبستان مسجد جامع', en: 'Round and square piers of the mosque\'s hall' }, kind: 'building-part', place: 'bishapur', made: 'code',
  size: { w: 1.25, d: 1.25, h: 1.45 }, sources: ['i02-mosque-piers', 'i05-mosque-inside', 'u-map-66', 'u-map-69', 'r35-fig12-13'], budget: { tris: 1200000 },
};
const F = MQ.floor, foot = (x, z) => groundY(x, z) - 0.25;
const rect = (u, v, a, b) => [MQ.at(u - a / 2, v - b / 2), MQ.at(u + a / 2, v - b / 2), MQ.at(u + a / 2, v + b / 2), MQ.at(u - a / 2, v + b / 2)];
// a shaft, round or long with round ends (along v), standing on the plinth
function shaft(S, u, v, a, b, y0, y1, seed) {
  const r = a / 2 - 0.05, m = Math.max(0, b / 2 - a / 2), arc = Math.PI * r, L = 2 * arc + 4 * m, P = (s, k = 1) => { s = (s % L + L) % L; if (s < arc) { const t = s / r; return [Math.cos(t) * r * k, m + Math.sin(t) * r * k, Math.cos(t), Math.sin(t)]; } s -= arc; if (s < 2 * m) return [-r * k, m - s, -1, 0]; s -= 2 * m; if (s < arc) { const t = Math.PI + s / r; return [Math.cos(t) * r * k, -m + Math.sin(t) * r * k, Math.cos(t), Math.sin(t)]; } s -= arc; return [r * k, -m + s, 1, 0]; };
  S.face(L, (s) => { const [p, q, i, j] = P(s), [x, z] = MQ.at(u + p, v + q); return [x, z, ...MQ.n(i, j)]; }, () => y0 - 0.05, (s) => y1 + Math.sin(s * 1.4 + seed) * 0.04, { style: 'drum', step: 0.2, seed, drop: 0.05, bed: 0.045 });
  S.top((s, t) => { const [p, q] = P(s * L * 0.9999), k = Math.sqrt(t), c = Math.max(-m, Math.min(m, q)) , [x, z] = MQ.at(u + p * k * 0.97, v + c + (q - c) * k * 0.97); return [x, y1 - 0.06 + 0.2 * (1 - t), z]; }, L, r, { many: 14, big: 0.06, rim: 0, step: 0.18 });
}
// in steps, a few piers at a time
export function* piers(S) {
  const P = [], C = []; for (const [i, [u, v, a, b, h, k]] of PIERS.entries()) {
    if (i % 6 === 5) yield;
    const [x, z] = MQ.at(u, v), g = groundY(x, z), y = Math.max(F + h, g + (k === 's' ? 0.32 : 0.9)), rag = { style: 'field', rag: 0.07, many: 34, big: 0.08, rim: 0, step: 0.3, seed: i * 1.7 };
    if (k === 'o' || k === 'v') { rag.style = 'bedded'; rag.rag = 0.04; rag.drop = 0.05; rag.bed = 0.05; const y0 = F + 0.58 + (i * 7 % 5) * 0.035; S.slab(rect(u, v, a + 0.12, b + 0.12), foot, () => y0, rag); shaft(S, u, v, a, b, y0, y, i); }
    else if (k === 's') S.slab(rect(u, v, a, b), foot, (s, t) => y + (fbm(u + s * 2, v + t * 2, 2) - 0.45) * 0.4, { ...rag, style: 'mixed', drop: 0.08 });
    else {      // big dressed blocks in two or three courses, rubble over them
      const n = k === 't' ? 3 : 2, bear = Math.atan2(MQ.n(0, 1)[0], -MQ.n(0, 1)[1]); let yb = g - 0.15; for (let c = 0; c < n; c++) { const hh = [0.72, 0.68, 0.6][c], cut = c % 2 ? [0.55, 0.45] : [0.42, 0.58]; let o = -b / 2; cut.forEach((f, j) => { const l = b * f; const [X, Z] = MQ.at(u, v + o + l / 2); block(P, C, [X, Z, l - 0.03, a + 0.04, hh - 0.02, bear, 0, 300 + i * 10 + c * 2 + j], yb); o += l; }); yb += hh; }
      if (k === 't') S.slab(rect(u, v, a - 0.08, b - 0.35), () => yb - 0.05, (s, t) => F + h - 1.5 * Math.abs(t - 0.42) * (1 + s * 0.4), { style: 'mixed', rag: 0.22, many: 18, big: 0.24, step: 0.25, seed: 5 }); else S.slab(rect(u, v, a - 0.2, b - 0.4), () => yb - 0.05, () => yb + 0.18, { style: 'small', rag: 0.1, many: 18, step: 0.25 });
    }
  }
  return { P, C };
}
// a drum lying on its side: a worn stone cylinder with a broken edge
function drum(P, C, [u, v, t, l, r], seed) {
  const [x, z] = MQ.at(u, v), y = groundY(x, z) + r * 0.72, ax = MQ.n(Math.cos(t), Math.sin(t)), N = 18, M = 5, sd = [-ax[1], ax[0]], pt = (i, j, k = 1) => { const a = i / N * 6.2832, e = Math.abs(j / M * 2 - 1), w = r * k * (1 - 0.06 * e ** 6 + (fbm(Math.cos(a) * 1.4 + seed, Math.sin(a) * 1.4 + j * 0.5, 3) - 0.45) * 0.13), o = (j / M - 0.5) * l; return [x + ax[0] * o + sd[0] * Math.cos(a) * w, y + Math.sin(a) * w, z + ax[1] * o + sd[1] * Math.cos(a) * w]; };
  const put = (a, b, c, d) => { for (const p of [a, b, c, a, c, d]) { P.push(...p); const q = 0.8 + (fbm(p[0] * 2.3, p[1] * 3 + p[2] * 2, 3) - 0.45) * 0.5 - 0.22 * Math.max(0, 1 - (p[1] - y + r) / 0.35); C.push(q, q * 0.95, q * 0.86); } };
  for (let i = 0; i < N; i++) { for (let j = 0; j < M; j++) put(pt(i, j), pt(i, j + 1), pt(i + 1, j + 1), pt(i + 1, j)); for (const [j, f] of [[0, 0], [M, 1]]) { const c = [x + ax[0] * (j / M - 0.5) * l, y, z + ax[1] * (j / M - 0.5) * l], a = pt(i, j), b = pt(i + 1, j); f ? put(a, c, c, b) : put(b, c, c, a); } }
}
export function cutStones({ P, C }, mat) {
  DRUMS.forEach((d, i) => drum(P, C, d, i * 3.7)); const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(P, 3)); g.setAttribute('color', new Float32BufferAttribute(C, 3)); g.computeVertexNormals();
  const m = new Mesh(g, mat); m.castShadow = m.receiveShadow = true; m.name = 'mosque-drums'; return m;
}
export function build(ctx = {}) { const S = new WestWork(5), R = new Group(), it = piers(S); let q; do q = it.next(); while (!q.done); const c = cutStones(q.value, ctx.mat), G = S.finish('sample', ctx.mat, ctx.mat), [x, z] = MQ.at(20, 37); G.add(c); G.position.set(-x, -F, -z); G.userData.near({ position: { x, y: F, z } }); R.add(G); return R; }
