// The dark red marble column of the tarma (ho01, ho15, ho78): a stepped moulded foot, a shaft of sixteen slim ribs, a head of small stalactite
// tiers under a square slab. 5.6 m high; made once and set in pairs and singly.
import { BufferGeometry, Float32BufferAttribute, Group, Mesh } from 'three';
import { box } from '../front-geo.js';
import { join } from './geo.js';
import { make } from './mats.js';
import { H } from './plan.js';

export const meta = { id: 'bayn-al-haramayn/inside-column', name: { fa: 'ستون سنگ سرخ', en: 'Dark red marble column' }, kind: 'building-part', place: 'bayn-al-haramayn', made: 'code', size: { w: 0.95, d: 0.95, h: 5.6 }, sources: ['refs ho01, ho15, ho78'], budget: { tris: 2600 } };

// rows of [height, radius, depth of the ribs, sides]; 64 points round
export function turned(rows, N = 64) {
  const P = [], U = [], I = []; rows.forEach(([y, r, d, sq = 0], j) => { for (let i = 0; i <= N; i++) { const a = i / N * 6.28318, c = Math.cos(a), s = Math.sin(a), k = r * (1 - d * Math.abs(Math.sin(a * 8))) * (1 + sq * (1 / Math.max(Math.abs(c), Math.abs(s)) - 1)); P.push(c * k, y, s * k); U.push(i / N * 6.28 * r, y); if (j && i < N) { const b = (N + 1) * j + i, e = b - N - 1; I.push(e, b, e + 1, b, b + 1, e + 1); } } });
  const g = new BufferGeometry().setAttribute('position', new Float32BufferAttribute(P, 3)); g.setAttribute('uv', new Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals(); return g.toNonIndexed();
}
export function shaft(h = H.impost, r = 0.27) {
  const c = h - 0.95, foot = [[0, r * 1.75, 0, 1], [0.12, r * 1.75, 0, 1], [0.13, r * 1.62, 0, 0.6], [0.3, r * 1.58, 0], [0.36, r * 1.36, 0], [0.62, r * 1.3, 0.05], [0.7, r * 1.42, 0], [0.78, r * 1.36, 0], [0.84, r * 1.1, 0.06]];
  const head = [[c - 0.08, r, 0.1], [c - 0.06, r * 1.14, 0], [c + 0.02, r * 1.14, 0], [c + 0.04, r * 1.05, 0.16]]; for (let t = 0; t < 4; t++) { const q = r * (1.08 + t * 0.17); head.push([c + 0.05 + t * 0.17, q, 0.2, t * 0.2], [c + 0.17 + t * 0.17, q + r * 0.14, 0.24, t * 0.2], [c + 0.2 + t * 0.17, q + r * 0.17, 0.02, t * 0.24]); }
  return join([turned([...foot, [0.9, r, 0.1], ...head]), box(r * 3.45, 0.2, r * 3.45, 0, h - 0.1, 0)]);
}
export function* steps(ctx) { const M = yield* make(ctx), g = new Group(); g.add(new Mesh(shaft(), M.red)); return g; }
export function build(ctx) { let r; const s = steps(ctx); do r = s.next(); while (!r.done); return r.value; }
