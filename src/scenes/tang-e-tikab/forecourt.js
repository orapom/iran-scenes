// The asphalt before the gate: a short drive widening to the boulevard, between kerbs painted turquoise and white in turn
// (tange-tikab-of-kazerun-4.jpg, -5.jpg, -6.jpg).
import { Group } from 'three';
import { Kit, plain, along, lengthOf } from './kit.js';
import { floorY } from './field.js';
export const meta = {
  id: 'tang-e-tikab/forecourt', name: { fa: 'جلوخان سردر', en: 'Forecourt of the gate' }, kind: 'building-part', place: 'tang-e-tikab', made: 'code',
  size: { w: 28.5, d: 36.1, h: 0.7 }, sources: ['places/tang-e-tikab/NOTES.md#gate-and-tunnel'], budget: { tris: 1600 },
};
const L = [[-152.6, 91.6], [-162, 95.6], [-170, 101], [-174, 112]], R = [[-155.6, 83.2], [-164, 86.4], [-172, 86], [-181, 76]];
export const forecourtY = (x, z) => Math.max(13.78, floorY(x, z) + 0.1);
export function build(ctx) {
  const k = new Kit(), n = 26, la = lengthOf(L), lb = lengthOf(R), up = [0, 1, 0]; k.of(2).color('#66645f');
  const P = (q) => [q[0], forecourtY(q[0], q[1]), q[1]]; for (let i = 0; i < n; i++) { const a = P(along(L, la * i / n)), b = P(along(R, lb * i / n)), c = P(along(R, lb * (i + 1) / n)), d = P(along(L, la * (i + 1) / n)); for (let j = 0; j < 6; j++) { const m = (p, q, t) => { const x = p[0] + (q[0] - p[0]) * t, z = p[2] + (q[2] - p[2]) * t; return [x, forecourtY(x, z), z]; }, e = m(a, b, j / 6), f = m(a, b, (j + 1) / 6), g = m(d, c, (j + 1) / 6), h = m(d, c, j / 6), u = [e, f, g, h].map((q) => [q[0], q[2]]); k.tri(e, f, g, up, u[0], u[1], u[2]); k.tri(e, g, h, up, u[0], u[2], u[3]); } }
  for (const K of [L, R]) { const T = lengthOf(K), N = Math.round(T / 1.1); for (let i = 0; i < N; i++) { const q = along(K, T * (i + 0.5) / N); k.of(2).color(i % 2 ? '#4f9d98' : '#d8d6cc').box(q[0], forecourtY(q[0], q[1]) + 0.05, q[1], 0.28, 0.36, T / N * 0.98, Math.atan2(q[3], q[4])); } }
  const g = new Group(), m = k.mesh(plain(ctx), 'forecourt'); m.castShadow = false; g.add(m); return g;
}
