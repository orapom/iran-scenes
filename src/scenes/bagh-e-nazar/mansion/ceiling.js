// The flat ceiling of the rooms upstairs, after a related house of the town (NOTES.md): round poles a hand apart, a little bent and unlike, palm mats laid over them.
import { shared } from '../context.js';
import { stuff } from './plaster.js';
import { GREAT, TOP, at } from './plan.js';
import { Sheet } from './wall.js';

export const meta = {
  id: 'bagh-e-nazar/mansion-ceiling', name: { fa: 'سقف تیرچوبی و حصیر', en: 'Ceiling of poles and mats' }, kind: 'building-part', place: 'bagh-e-nazar', made: 'code',
  size: { w: 4, d: 6.8, h: 0.2 }, sources: ['places/bagh-e-nazar/NOTES.md#the-mansion-inside-after-a-related-house'], budget: { tris: 3000 },
};
// q: a room of the plan; the poles go into T (wood), the mats into C; seed changes the poles' bends
// thick: half a pole's thickness, gap: from pole to pole; hole: a trap in the ceiling, where the poles stop short of its frame
export const TRAP = { x0: 2.77, x1: 3.42, z0: 2.52, z1: 3.16 };   // the trap to the roof over the landing (x = -s)
export function poles(T, C, q, light, seed = 0, { thick = 0.055, gap = 0.27, hole = null } = {}) {
  const W = q.s1 - q.s0 + 0.1, L = q.d1 - q.d0, a0 = Math.max(4, Math.round(W * 2));
  for (let d = q.d0 + 0.12, i = 0; d < q.d1; d += gap + 0.03 * Math.sin(i * 2.3 + seed), i++) { const w = hole && d > hole.z0 - 0.1 && d < hole.z1 + 0.1 ? -hole.x1 - 0.05 - q.s0 + 0.05 : W, r = thick + 0.008 * Math.sin(i * 1.7 + seed), n = 9, P = Array.from({ length: 5 }, (_, e) => e / 4).map((t) => Array.from({ length: n + 1 }, (_, j) => { const a = -j / n * 6.2832, s = q.s0 - 0.05 + w * t; return { p: at(s, TOP + 0.03 + Math.sin(a) * r + 0.012 * Math.sin(t * 5 + i + seed), d + Math.cos(a) * r + 0.015 * Math.sin(t * 3 + i * 2 + seed)), u: [a * 0.05 + i, s], c: [0.17, 0.115, 0.066] }; })); T.grid(P, () => true, light); }
  C.grid(Array.from({ length: a0 + 1 }, (_, i) => Array.from({ length: 13 }, (_, j) => ({ p: at(q.s0 - 0.05 + W * i / a0, TOP + 0.085, q.d1 + 0.05 - (L + 0.1) * j / 12), u: [W * i / a0, L * j / 12], c: [0.40, 0.305, 0.175] }))), () => true, light);
}
export function build(ctx) { const M = stuff(shared(ctx)), T = new Sheet(), C = new Sheet(); poles(T, C, GREAT, () => [0.6, 0.2]); const g = T.mesh(M.woodIn); g.add(C.mesh(M.mat)); return g; }
