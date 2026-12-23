// The low growth of the slab's cracks: a finely cut herb that lies outward, and thin short grass between which the rock shows
// (tange-tikab-of-kazerun-1.jpg). The kinds are not known.
import { Group, InstancedMesh, BufferGeometry, Float32BufferAttribute, Matrix4, Color } from 'three';
import { foliage, uvOf } from './foliage.js';
export const meta = {
  id: 'tang-e-tikab/low-herbs', name: { fa: 'گیاهان کوتاه ترک‌ها', en: 'Low herbs of the cracks' }, kind: 'plant', place: 'tang-e-tikab', made: 'code',
  size: { w: 0.6, d: 0.6, h: 0.25 }, sources: ['tange-tikab-of-kazerun-1.jpg'], budget: { tris: 40 },
};
// n cards leaning outward from the middle: width, height, how far they lean (0 upright, 1 flat)
export function low(cell, n, w, h, lean, rng) {
  const p = [], nn = [], c = [], s = [], uv = [], I = [];
  for (let i = 0; i < n; i++) { const a = i / n * 6.2832 + rng() * 0.9, X = [Math.cos(a), Math.sin(a)], l = lean * (0.55 + 0.6 * rng()), W = w * (0.7 + 0.6 * rng()), H = h * (0.6 + 0.7 * rng()), o = w * 0.22 * rng(), up = Math.sqrt(Math.max(0.05, 1 - l * l)), b = p.length / 3, k0 = 0.75 + 0.45 * rng();
    for (const [u, v] of [[0, 0], [1, 0], [0, 1], [1, 1]]) { const e = (u - 0.5) * W * (v ? 1.1 : 0.7); p.push(X[0] * (o + v * H * l) - X[1] * e, v * H * up + 0.004, X[1] * (o + v * H * l) + X[0] * e); nn.push(X[0] * 0.35, 1, X[1] * 0.35); const k = k0 * (0.5 + 0.55 * v); c.push(k, k, k); s.push(v * 0.4); uv.push(...uvOf(cell, u, v)); } I.push(b, b + 1, b + 2, b + 2, b + 1, b + 3); }
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(p, 3)); g.setAttribute('normal', new Float32BufferAttribute(nn, 3)); g.setAttribute('color', new Float32BufferAttribute(c, 3)); g.setAttribute('aSway', new Float32BufferAttribute(s, 1)); g.setAttribute('uv', new Float32BufferAttribute(uv, 2)); g.setIndex(I); return g;
}
export function build(ctx) { const g = new Group(), M = new Matrix4(), C = new Color(0.3, 0.33, 0.13); [low('ferny', 8, 0.32, 0.2, 0.75, ctx.rng(3)), low('blades', 6, 0.4, 0.16, 0.4, ctx.rng(4))].forEach((q, i) => { const m = new InstancedMesh(q, foliage(ctx), 1); m.setMatrixAt(0, M.makeTranslation(i * 0.7, 0, 0)); m.setColorAt(0, C); g.add(m); }); return g; }
