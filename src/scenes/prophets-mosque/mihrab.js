// A mihrab of the old hall (p2-raw01, p2-raw08): a block of white marble, on its north face a round niche between dark
// panels, a striped arch, black and white inlay round it, a gilded cornice and carved crest. Used for the mihrab in the
// Rawdah, the Suleymani mihrab west of the minbar and the one in the qibla wall. Its verses are left out (plain bands).
import { Mesh, CylinderGeometry, Shape } from 'three';
import { I, tag, surfaceIn } from './surface-in.js';
import { at, box, merge, extrude } from './kit.js';
import { ablaq } from './saudi-walls.js';

export const meta = {
  id: 'prophets-mosque/mihrab', name: { fa: 'محراب', en: 'A mihrab' }, kind: 'building-part', place: 'prophets-mosque', made: 'code',
  size: { w: 3.3, d: 1.5, h: 5.3 }, sources: ['places/prophets-mosque/NOTES.md#interiors'], budget: { tris: 1500 },
};
export function mihrab(x, z, d = 1.4) {   // z: its middle; it opens to the north
  const G = [], w = 3.2, r = 0.62, sp = 2.1, f = -d / 2;
  const n = new CylinderGeometry(r, r, sp, 18, 1, true, -Math.PI / 2, Math.PI); G.push(at(tag(n, I.INLAY), 0, sp / 2 + 0.2, f + 0.02));
  for (const s of [-1, 1]) G.push(box((w - 2 * r) / 2, 4.2, d, s * (r + (w - 2 * r) / 4), 2.1, 0, I.MARBLE), box(0.42, 1.8, 0.05, s * 1.12, 1.2, f - 0.02, I.DARK), box(0.52, 0.06, 0.08, s * 1.12, 2.16, f - 0.03, I.GOLD), box(0.52, 0.06, 0.08, s * 1.12, 0.26, f - 0.03, I.GOLD), at(box(0.12, 1.9, 0.12, 0, 0, 0, I.MARBLE), s * (r + 0.08), 1.25, f - 0.06), box(0.18, 0.14, 0.18, s * (r + 0.08), 2.26, f - 0.06, I.GOLD));
  const sh = new Shape(); sh.moveTo(-r, sp + 0.2); sh.absarc(0, sp + 0.2, r, Math.PI, 0, true); sh.lineTo(r, 4.2); sh.lineTo(-r, 4.2); sh.lineTo(-r, sp + 0.2); G.push(at(extrude(sh, d * 0.9, I.MARBLE, 12), 0, 0, f));
  G.push(box(r * 2, 2.9, 0.1, 0, 1.6, d / 2 - 0.08, I.INLAY));
  const a = ablaq(r, r + 0.34, 9, 20); a.attributes.aK.array.fill(I.ABLAQ); G.push(at(a, 0, sp + 0.2, f - 0.03, Math.PI));
  const sp2 = new Shape(); sp2.moveTo(-1.4, sp + 0.2); sp2.lineTo(-r - 0.35, sp + 0.2); sp2.absarc(0, sp + 0.2, r + 0.35, Math.PI, 0, true); sp2.lineTo(1.4, sp + 0.2); sp2.lineTo(1.4, 3.75); sp2.lineTo(-1.4, 3.75); sp2.lineTo(-1.4, sp + 0.2); G.push(at(extrude(sp2, 0.03, I.INLAY, 14), 0, 0, f - 0.04));
  G.push(box(w + 0.1, 0.34, d + 0.1, 0, 3.98, 0, I.GREEN), box(w + 0.3, 0.16, d + 0.3, 0, 4.24, 0, I.GOLD), box(w + 0.5, 0.1, d + 0.5, 0, 4.36, 0, I.GOLD), box(w + 0.1, 0.12, d + 0.1, 0, 3.78, 0, I.GOLD), box(w + 0.14, 0.2, d + 0.14, 0, 0.1, 0, I.MARBLE));
  const c = new Shape(); c.moveTo(-1.6, 0); for (let i = 1; i <= 16; i++) { const t = i / 16 * 2 - 1; c.lineTo(t * 1.6, (1 - Math.abs(t)) * 0.75 + 0.1 * Math.abs(Math.sin(i * Math.PI / 2))); } c.lineTo(1.6, 0); G.push(at(extrude(c, 0.08, I.GOLD), 0, 4.4, f - 0.1));
  return at(merge(G), x, 0, z);
}
// alone
import { partU, partRoot } from './surface.js';
export function build() { const U = partU(); return partRoot(U, new Mesh(at(mihrab(0, 0), 0, 0, 0, Math.PI), surfaceIn(U))); }
