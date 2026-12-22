// The minbar beside the Rawdah's mihrab (p2-raw02, p2-raw07): white marble, gilded all over with star latticework, a door
// in a crested frame at the north end, twelve steps up to the south, and over the top landing a canopy on four slender
// columns with a tall fluted spire, white with green flames.
import { Mesh, Shape } from 'three';
import { I, surfaceIn } from './surface-in.js';
import { at, box, drum, lathe, merge, extrude, frame } from './kit.js';

export const meta = {
  id: 'prophets-mosque/minbar', name: { fa: 'منبر', en: 'The minbar' }, kind: 'prop', place: 'prophets-mosque', made: 'code',
  size: { w: 1.4, d: 4.6, h: 8 }, sources: ['places/prophets-mosque/NOTES.md#interiors'], budget: { tris: 3000 },
};
export function minbar(x, z) {
  const G = [], n = 12, h = 0.23, d = 0.26, z0 = -2.0;   // the door at -z, climbing to +z
  for (let i = 0; i < n; i++) G.push(box(1.0, h * (i + 1), d, 0, h * (i + 1) / 2, z0 + 0.35 + d * i, I.MARBLE));
  const top = h * n, zt = z0 + 0.35 + d * n; G.push(box(1.0, top, 1.0, 0, top / 2, zt + 0.35, I.MARBLE));
  for (const s of [-1, 1]) {
    const sh = new Shape(); sh.moveTo(z0 + 0.2, 0); sh.lineTo(zt + 0.9, 0); sh.lineTo(zt + 0.9, top + 0.9); sh.lineTo(zt - 0.1, top + 0.9); sh.lineTo(z0 + 0.2, 1.05); sh.lineTo(z0 + 0.2, 0);
    const g = extrude(sh, 0.09, I.LATT); g.rotateY(-Math.PI / 2); G.push(at(g, s * 0.58 + 0.045, 0, 0));
    const e = box(0.16, 0.1, Math.hypot(d * n - 0.3, top - 0.15), 0, 0, 0, I.MARBLE); e.rotateX(-Math.atan2(top - 0.15, d * n - 0.3)); G.push(at(e, s * 0.58, (1.05 + top + 0.9) / 2, (z0 + zt) / 2 + 0.05), box(0.18, 0.2, zt + 0.9 - z0 - 0.2, s * 0.58, 0.1, (z0 + zt) / 2 + 0.55, I.MARBLE));
    for (const q of [zt - 0.05, zt + 0.8]) G.push(at(lathe([[0.09, 0], [0.06, 0.12], [0.055, 1.6], [0.1, 1.75]], 10, I.MARBLE), s * 0.48, top + 0.9, q), box(0.22, 0.12, 0.22, s * 0.48, top + 2.7, q, I.GOLD));
    G.push(box(0.2, 3.0, 0.24, s * 0.62, 1.5, z0, I.PANEL), box(0.24, 0.16, 0.28, s * 0.62, 3.05, z0, I.GOLD));
  }
  G.push(at(frame(0.95, 1.9, 0.14, 0.2, I.GOLD, 0.3), 0, 0, z0 - 0.1), box(1.4, 0.5, 0.24, 0, 3.05, z0, I.GREEN), box(1.6, 0.14, 0.36, 0, 3.36, z0, I.GOLD), box(1.1, 0.35, 0.1, 0, 3.6, z0, I.GOLD), box(0.05, 2.1, 0.8, 0.46, 1.05, z0 - 0.45, I.WOOD));
  const y = top + 2.76, zc = zt + 0.38; G.push(box(1.3, 0.3, 1.2, 0, y + 0.12, zc, I.LATT), box(1.45, 0.1, 1.35, 0, y + 0.3, zc, I.GOLD), at(drum(0.5, 0.46, y + 0.35, y + 0.75, 8, I.MARBLE, Math.PI / 8), 0, 0, zc), at(drum(0.48, 0.02, y + 0.75, y + 2.3, 8, I.GREEN, Math.PI / 8), 0, 0, zc), at(lathe([[0.02, 0], [0.09, 0.08], [0.03, 0.2], [0.06, 0.28], [0, 0.5]], 8, I.GOLD), 0, y + 2.25, zc));
  return at(merge(G), x, 0, z);
}
// alone
import { partU, partRoot } from './surface.js';
export function build() { const U = partU(); return partRoot(U, new Mesh(minbar(0, 0), surfaceIn(U))); }
