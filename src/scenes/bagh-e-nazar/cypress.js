// The old cypresses (commons-28, -30, fawiki-garden): the pair behind the pool 13-15 m high, ragged spires of dull grey-green, side
// branches breaking out of the outline, their brown trunks bare for the first two metres; by the building younger, closed cones.
import { Vector3 } from 'three';
import { rng } from '../../tex.js';
import { Mould } from './geom.js';
import { Crown } from './leaf.js';
import { treePart } from './forest.js';
import { shared } from './context.js';

export const meta = {
  id: 'bagh-e-nazar/cypress', name: { fa: 'سرو', en: 'Cypress' }, kind: 'tree', place: 'bagh-e-nazar', made: 'code',
  size: { w: 4.6, d: 4.6, h: 14 }, sources: ['places/bagh-e-nazar/NOTES.md#sizes'], budget: { tris: 165000 },
};
function tree(seed, { h, w, bare, rag, dry, fine = 1, near = 0.96 }) {
  const r = rng(seed), arms = [], prof = (t) => Math.pow(Math.sin(Math.PI * Math.min(1, 0.16 + t * 0.86)), 0.75) * (1 - t * 0.62) * 1.18;
  // branches: each a plume rising from the trunk to the outline
  const N = 120; for (let i = 0; i < N; i++) { const t = Math.pow((i + r()) / N, 0.92), a = i * 2.4 + r(), R = w * prof(t) * (1 - rag * 0.5 + rag * r() * 1.25), y = bare + (h - bare) * t; arms.push({ t, a, R: Math.max(0.12, R), y, l: 0.7 + 0.9 * (1 - t) + rag * r() * 0.8, k: 0.75 + r() * 0.5, dry: r() < dry }); }
  const lods = [[26000 * fine, near, 9], [8000, 1.8, 7], [1700, 3.4, 5], [700, 4.2, 4]].map(([count, k, sides], L) => {
    const q = rng(seed + 3), C = new Crown('blade'), W = new Mould(), out = new Vector3(), p = new Vector3(), d = new Vector3();
    // the closed body behind the plumes, lumpy as they are
    const body = [0.105, 0.125, 0.08]; body.flat = 1; C.skin((a, e, o) => { const t = Math.min(0.97, e), R = w * prof(t) * (0.7 + 0.13 * Math.sin(a * 3 + e * 11 + seed) + 0.09 * Math.sin(a * 5 - e * 23)) * (e < 0.02 ? 0.15 : 1); o.set(Math.cos(a) * R, bare + 0.15 + (h - bare) * 0.985 * e, Math.sin(a) * R); }, body, q, L > 1 ? 8 : 14, L > 1 ? 10 : 26, true);
    const sum = arms.reduce((s, b) => s + b.R * b.l + 0.25, 0);
    for (const b of arms) {
      const n = Math.max(1, Math.round(count * (b.R * b.l + 0.25) / sum)), ca = Math.cos(b.a), sa = Math.sin(b.a);
      for (let i = 0; i < n; i++) {
        const f = q(), g = Math.pow(q(), 0.6), sp = 0.34 * (0.35 + b.R * 0.3), R = b.R * (0.62 + 0.4 * f) + (q() - 0.5) * 0.18, y = b.y + f * b.l + (q() - 0.5) * 0.35, e = (q() - 0.5) * 2 * g * sp / 0.34;
        p.set(ca * R - sa * e * 0.8, y, sa * R + ca * e * 0.8); out.set(p.x, 0.35 * w * (0.3 + b.t), p.z).normalize(); d.set(out.x * 0.55 + (q() - 0.5) * 0.9, 0.85 + (q() - 0.5) * 0.6, out.z * 0.55 + (q() - 0.5) * 0.9);
        const l = (0.5 + 0.5 * f) * b.k * (0.72 + 0.5 * q()), br = b.dry && q() < 0.7; C.leaf(p, d, out, 0.165 * k * (0.7 + q() * 0.6), 0.05 * k, br ? [0.24 * l, 0.205 * l, 0.14 * l] : [0.172 * l, 0.205 * l, 0.132 * l], 0.5);
      }
    }
    W.tube([[0, -0.15, 0, 0.3 * w / 2], [0.02, 0.4, 0, 0.21 * w / 2], [0.05, h * 0.3, 0.03, 0.17 * w / 2], [0, h * 0.75, 0, 0.05]], sides, '#ffffff'); if (L < 2) for (const b of arms) if (b.y < h * 0.5 && b.a % 3 < 1.4) W.tube([[0, b.y - 0.5, 0, 0.05], [Math.cos(b.a) * b.R * 0.7, b.y + 0.2, Math.sin(b.a) * b.R * 0.7, 0.02]], 4, '#d8c8b8');
    return { leaf: C.geometry(), fill: C.inner?.geometry(), wood: W.geometry() };
  });
  return { lods, w: w * 1.5, r: h * 0.52, y: h / 2, foot: 0.32 * w / 2 };
}
export const kinds = () => { const k = [tree(501, { h: 13.2, w: 1.75, bare: 1.7, rag: 0.62, dry: 0.12, fine: 0.85 }), tree(517, { h: 13.8, w: 1.6, bare: 1.9, rag: 0.7, dry: 0.15, fine: 0.85 }), tree(533, { h: 12, w: 1.75, bare: 0.9, rag: 0.3, dry: 0.05, fine: 0.85, near: 0.74 })]; k[2].dist = [15, 42, 80]; return k; };
export const looks = { leaf: { cut: 0.12, gloss: 0.02, through: 0.25, under: 0.1 }, bark: 'cypress', sway: 0.07, flutter: 0.004, dist: [26, 42, 80] };
export function build(ctx) { return treePart(shared(ctx), { kinds: kinds(), looks }); }
