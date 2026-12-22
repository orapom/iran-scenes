// The old shelter of the third camp («جانپناه قدیمی», 1966): one storey, metal; footprint 10.5 x 5.6 m from the map. Its
// photos here show only a small grey shape far off, so it is a plain ribbed-sheet hut with a low curved roof.
import { Group } from 'three';
import { kit } from './shapes.js';
import { campMaterials } from './materials.js';

export const meta = {
  id: 'damavand/old-shelter', name: { fa: 'جانپناه قدیمی بارگاه سوم', en: 'Old shelter of the third camp' }, kind: 'building', place: 'damavand', made: 'code',
  size: { w: 10.5, d: 5.6, h: 3 }, sources: ['NOTES.md', 'SOURCES.md hut-new-1.jpg'], budget: { tris: 600 },
};
export const PLACE = { x: 4354.4, z: -10221.5, yaw: 1.22 };
export function build({ M = campMaterials() } = {}) {
  const g = new Group(), k = kit(), o = M.out, W = 5.25, D = 2.8, n = 10;
  k.box(o.stone, -W - 0.15, -2, -D - 0.15, W + 0.15, 0.25, D + 0.15);
  const P = Array.from({ length: n + 1 }, (_, i) => { const a = Math.PI * i / n; return [Math.cos(a) * D, 1.7 + Math.sin(a) * 1.15]; });
  for (const s of [-1, 1]) { const e = [[s * W, 0.25, D], ...P.map(([z, y]) => [s * W, y, z]), [s * W, 0.25, -D]]; k.poly(o.roof, s > 0 ? e : e.reverse()); }
  for (const s of [-1, 1]) k.box(o.roof, -W, 0.25, s > 0 ? D - 0.05 : -D, W, 1.7, s > 0 ? D : -D + 0.05, 'td');
  for (let i = 0; i < n; i++) k.poly(o.roof, [[-W, P[i][1], P[i][0]], [W, P[i][1], P[i][0]], [W, P[i + 1][1], P[i + 1][0]], [-W, P[i + 1][1], P[i + 1][0]]]);
  k.box(o.door, W, 0.25, -0.45, W + 0.05, 2.1, 0.45); for (const x of [-3, 0, 3]) { k.box(o.frame, x - 0.4, 1, D, x + 0.4, 1.55, D + 0.03); k.box(M.glass, x - 0.35, 1.05, D + 0.03, x + 0.35, 1.5, D + 0.035); }
  k.meshes((m) => g.add(m)); return g;
}
