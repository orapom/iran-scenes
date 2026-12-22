// The broad-leaved plants: the citrus and pomegranate trees along the hedges (c07, w07), the box and rose bushes of the
// strips (w01, c36), shrubs in the beds, and the elms and mulberries behind the walls.
import { Vector3 } from 'three';
import { rng } from '../../../tex.js';
import { newBag, drawPlants } from '../trees.js';

export const meta = {
  id: 'dowlatabad-garden/broadleaf', name: { fa: 'درختان و بوته‌های پهن‌برگ', en: 'Broad-leaved trees and bushes' }, kind: 'plant', place: 'dowlatabad-garden', made: 'code',
  size: { w: 4, d: 4, h: 4.5 }, sources: ['refs c07, w07, w01, c36'], budget: { tris: 2500 },
};
// t: { x, z, h, w: radius, stem: height of the bare stem's share, tint, flowers, n }
export function grow(B, t, r, sun) {
  const R = (a, b) => a + r() * (b - a), h = t.h, st = t.stem ?? 0.05, w = t.w || h * 0.45, wind = [0, h * 1.5, r() * 6.28], ti = t.tint || [0.17, 0.24, 0.07], d = new Vector3(), nl = st > 0.1 ? 5 : 2;
  if (st > 0.1) { B.wood.push({ a: new Vector3(t.x, -0.2, t.z), b: new Vector3(t.x + R(-0.1, 0.1) * h, h * (st + 0.3), t.z), r0: h * 0.022, wind, col: [0.5, 0.44, 0.38] }); }
  for (let i = 0; i < nl; i++) {
    const a = i * 2.51 + R(0, 1), o = nl > 2 ? w * 0.5 : w * 0.25, c = new Vector3(t.x + Math.cos(a) * o, h * (st + (1 - st) * R(0.42, 0.62)), t.z + Math.sin(a) * o), s = w * R(0.62, 0.8), sy = h * (1 - st) * 0.46;
    if (st > 0.1) B.wood.push({ a: new Vector3(t.x, h * st, t.z), b: c, r0: h * 0.012, wind, col: [0.5, 0.44, 0.38] });
    const N = Math.round((t.n || 60) / nl);
    for (let k = 0; k < N; k++) {
      const u = R(-0.8, 1), g = r() * 6.28, q = Math.sqrt(1 - u * u), e = R(0.6, 1); d.set(Math.cos(g) * q, u, Math.sin(g) * q);
      const p = new Vector3(c.x + d.x * s * e, Math.max(0.08, c.y + u * sy * e), c.z + d.z * s * e), k2 = (0.45 + 0.55 * e) * (0.6 + 0.4 * (u * 0.5 + 0.5)) * (0.6 + 0.55 * Math.max(0, d.dot(sun))) * R(0.75, 1.25), fl = t.flowers && u > -0.2 && r() < 0.22;
      B.leaves.push({ p, s: s * (fl ? 0.3 : t.fine || 0.5) * R(0.8, 1.2), a: r() * 6.28, c: (fl ? t.flowers : ti).map((x) => x * k2), center: new Vector3(c.x, c.y - sy * 0.3, c.z), wind: [...wind, r()] });
    }
  }
}
export function build(ctx) { const B = newBag(); grow(B, { x: 0, z: 0, h: 4.5, stem: 0.3, w: 1.9, n: 160 }, rng(5), new Vector3(0.75, 0.6, 0.25)); return drawPlants(ctx, B); }
