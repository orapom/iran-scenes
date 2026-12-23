// The flights of steps, each at its traced place: treads worn hollow in the middle under their coat of mud plaster.
// The great stair of Building 1 (nine steps, 2.7 m wide, photo c2016-11) is the heart of the set view.
import { BufferGeometry, Float32BufferAttribute, Group, Mesh } from 'three';
import { mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { noise2 } from '../../../tex.js';
import { skin, build as material } from '../land/material.js';
export const meta = { id: 'shahr-e-sukhteh/great-stair', name: { fa: 'پلکان بزرگ ساختمان شمارهٔ ۱', en: 'The great stair of Building 1' }, kind: 'building-part', place: 'shahr-e-sukhteh', made: 'code', size: { w: 2.7, d: 3, h: 1.8 }, sources: ['src/scenes/shahr-e-sukhteh/PLAN.md#building-1'], budget: { tris: 9000 } };
const n = noise2(404, 128);
export function flight(s, mat, wear = 1) {   // s: { w, steps, y, L }: local frame, foot at the origin, climbing along -z
  const t = s.L / s.steps, h = s.y / s.steps, r = Math.min(0.035, h * 0.25) * wear + 0.006, prof = [[0.02, -0.2]];   // z back, y up
  for (let i = 0; i < s.steps; i++) { const z = -i * t, y = i * h; prof.push([z + 0.012, y - 0.02], [z, y + h * 0.45], [z - r * 0.25, y + h - r], [z - r, y + h - r * 0.25], [z - t * 0.5, y + h - 0.006 * wear]); }
  prof.push([-s.L - 0.1, s.y], [-s.L - 0.14, s.y - 0.12]); const W = Math.max(6, Math.round(s.w / 0.13)), P = [], I = [];
  for (let j = 0; j <= W; j++) { const x = (j / W - 0.5) * s.w, e = Math.min(1, Math.min(j, W - j) / 2.5), dip = (1 - (2 * x / s.w) ** 2) * 0.03 * wear; prof.forEach(([z, y], i) => P.push(x + (n(z * 7, y * 7) - 0.5) * 0.02, y - (i > 1 ? dip * (0.6 + 0.4 * n(i, 3)) : 0) + (n(x * 3 + 9, z * 5) - 0.5) * 0.035 * wear + (1 - e) * 0.02, z + (n(x * 4, y * 9 + 5) - 0.5) * 0.04 * wear)); }
  const K = prof.length; for (let j = 0; j < W; j++) for (let i = 0; i < K - 1; i++) { const a = j * K + i, b = a + K; I.push(a, b, a + 1, a + 1, b, b + 1); }
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(P, 3)); g.setIndex(I); const f = mergeVertices(g); f.computeVertexNormals(); skin(f, 1, 0, 0, 1);
  const l = f.attributes.aL, p = f.attributes.position; for (let i = 0; i < p.count; i++) { const z = -p.getZ(i), d = (z / t) % 1; l.setX(i, d > 0.62 ? 1 - (d - 0.62) * 0.4 : 1); }
  const m = new Mesh(f, mat); m.castShadow = m.receiveShadow = true; return m;
}
export function stairs(plans, mat, wear) {
  const G = new Group(); G.name = 'stairs';
  for (const P of plans) for (const s of P.stairs) { const dx = s.b[0] - s.a[0], dz = s.b[1] - s.a[1], m = flight({ w: s.w, steps: s.n, y: s.y * s.n / s.steps, L: Math.hypot(dx, dz) * s.n / s.steps }, mat, wear); m.position.set(s.a[0], s.y0, s.a[1]); m.rotation.y = Math.atan2(-dx, -dz); m.name = `stair-${P.id}`; G.add(m); }
  return G;
}
export function build(ctx) { return flight({ w: 2.66, steps: 9, y: 1.75, L: 2.95 }, material(ctx)); }
