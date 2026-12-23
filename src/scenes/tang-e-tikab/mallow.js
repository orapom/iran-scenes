// A young mallow as it grows in the earth pockets of the slab: round lobed leaves of 4 to 9 cm on stalks, lying over each other a hand above the ground
// (tange-tikab-of-kazerun-1.jpg, lower right). The kind is read from the leaves' shape in the photo: mallow, probable.
import { Group, InstancedMesh, BufferGeometry, Float32BufferAttribute, Matrix4, Color } from 'three';
import { foliage, uvOf } from './foliage.js';
export const meta = {
  id: 'tang-e-tikab/mallow', name: { fa: 'پنیرک', en: 'Mallow (probable)' }, kind: 'plant', place: 'tang-e-tikab', made: 'code',
  size: { w: 0.5, d: 0.5, h: 0.12 }, sources: ['tange-tikab-of-kazerun-1.jpg'], budget: { tris: 200 },
};
export function mallow(rng, n = 15) {
  const p = [], nn = [], c = [], s = [], uv = [], I = [];
  for (let i = 0; i < n; i++) {
    const a = i * 2.4 + rng() * 0.7, d = 0.03 + 0.19 * Math.sqrt((i + 0.5) / n) * (0.7 + 0.5 * rng()), h = 0.035 + 0.07 * rng() * (1 - d * 2), R = 0.026 + 0.022 * rng(), t = a + (rng() - 0.5) * 1.2, ux = Math.cos(t), uz = Math.sin(t), tip = 0.25 * (rng() - 0.35), roll = 0.5 * (rng() - 0.5), b = p.length / 3, k = (0.62 + 0.5 * rng()) * (0.75 + 0.25 * h / 0.1), x0 = Math.cos(a) * d, z0 = Math.sin(a) * d;
    // the leaf: two halves folded a little along its midrib
    for (const [e, f] of [[-1, -1], [0, -1], [1, -1], [-1, 1], [0, 1], [1, 1]]) { const cup = Math.abs(e) * 0.24 * R; p.push(x0 + (ux * f - uz * e) * R, h + cup + f * R * tip * 2 + e * R * roll, z0 + (uz * f + ux * e) * R); nn.push(-e * 0.3 * -uz - ux * tip, 1, -e * 0.3 * ux - uz * tip); const q = k * (e ? 1 : 0.9); c.push(q, q, q); s.push(0.12); uv.push(...uvOf('mallow', e / 2 + 0.5, f / 2 + 0.5)); }
    I.push(b, b + 3, b + 1, b + 1, b + 3, b + 4, b + 1, b + 4, b + 2, b + 2, b + 4, b + 5);
  }
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(p, 3)); g.setAttribute('normal', new Float32BufferAttribute(nn, 3)); g.setAttribute('color', new Float32BufferAttribute(c, 3)); g.setAttribute('aSway', new Float32BufferAttribute(s, 1)); g.setAttribute('uv', new Float32BufferAttribute(uv, 2)); g.setIndex(I); return g;
}
export function build(ctx) { const g = new Group(), m = new InstancedMesh(mallow(ctx.rng(5)), foliage(ctx), 1); m.setMatrixAt(0, new Matrix4()); m.setColorAt(0, new Color(0.13, 0.19, 0.07)); g.add(m); return g; }
