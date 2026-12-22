// The crowd barriers of the square (photo bl08): panels 2.2 m long of cream upright strips in a brown tube frame, on bent brown feet.
import { CatmullRomCurve3, TubeGeometry, Vector3 } from 'three';
import { Bag, box } from './kit.js';
import { shared } from './context.js';

export const meta = {
  id: 'alaeddin-hossein-shrine/barriers', name: { fa: 'نرده‌های راهنما', en: 'Crowd barriers' },
  kind: 'prop', place: 'alaeddin-hossein-shrine', made: 'code',
  size: { w: 2.2, d: 0.7, h: 1.1 },
  sources: ['reference photo bl08 (SOURCES.md)'],
  budget: { tris: 900 },
};
export function barrier(B, M, x, z, ry) {
  const U = new Bag(), tube = (L, r = 0.021) => U.add(M.brown, new TubeGeometry(new CatmullRomCurve3(L.map((p) => new Vector3(...p)), false, 'catmullrom', 0.12), 14, r, 6));
  tube([[-1.1, 0.16, 0], [-1.1, 0.98, 0], [-1.03, 1.08, 0], [1.03, 1.08, 0], [1.1, 0.98, 0], [1.1, 0.16, 0]]); U.add(M.brown, box(-1.09, 1.09, 0.2, 0.235, -0.015, 0.015));
  for (let i = 0; i < 17; i++) { const q = -1.02 + i * 0.1275; U.add(M.cream2, box(q - 0.03, q + 0.03, 0.22, 1.07, -0.009, 0.009)); }
  for (const s of [-1, 1]) tube([[s * 0.98, 0.0, -0.34], [s * 0.98, 0.03, -0.3], [s * 0.98, 0.2, -0.06], [s * 0.98, 0.2, 0.06], [s * 0.98, 0.03, 0.3], [s * 0.98, 0.0, 0.34]], 0.018);
  for (const [m, L] of U.m) for (const g of L) B.add(m, g.rotateY(ry).translate(x, 0, z));
}
export function build(ctx) { const { M } = shared(ctx), B = new Bag('barriers'); barrier(B, M, 0, 0, 0); return B.group(); }
