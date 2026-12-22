// One bay of the Saudi halls (p2-exp01, p2-exp04, p2-exp05, p2-exp08): a white marble column on a square base with its air
// grilles, a gilded arabesque capital, a dark carved block, a pier with a lantern on each face, round arches of black and
// white voussoirs to the next columns, spandrels of cream stone and a coffered ceiling. Each piece in two drawings, one
// to stand beside and one for the depth of the hall. Heights read against people in p2-exp05 and p2-exp08 (about 10%).
import { PlaneGeometry, Shape, Mesh, Group } from 'three';
import { I, tag, surfaceIn } from './surface-in.js';
import { at, box, lathe, merge, extrude, drum } from './kit.js';
import { ablaq } from './saudi-walls.js';

export const meta = {
  id: 'prophets-mosque/hall-bay', name: { fa: 'یک دهانهٔ شبستان سعودی', en: 'One bay of the Saudi halls' }, kind: 'building-part', place: 'prophets-mosque', made: 'code',
  size: { w: 6, d: 6, h: 12.3 }, sources: ['places/prophets-mosque/NOTES.md#interiors'], budget: { tris: 3500 },
};
export const CEIL = 12.28, SPRING = 7.9;

export function column(fine) {
  const s = fine ? 24 : 8, G = [];
  G.push(box(1.7, 0.25, 1.7, 0, 0.125, 0, I.MARBLE), box(1.5, 0.75, 1.5, 0, 0.62, 0, I.MARBLE), lathe([[0.74, 1.0], [0.74, 1.12], [0.62, 1.2], [0.66, 1.3], [0.56, 1.42], [0.55, 3.5], [0.52, 5.3], [0.58, 5.34], [0.58, 5.44]], s, I.MARBLE));
  G.push(lathe([[0.55, 5.44], [0.56, 5.7], [0.7, 6.2], [0.86, 6.5], [0.9, 6.6]], s, I.GOLD), box(1.35, 0.62, 1.35, 0, 6.9, 0, I.SLATE), box(1.46, 0.1, 1.46, 0, 6.6, 0, I.GOLD), box(1.5, 0.12, 1.5, 0, 7.24, 0, I.GOLD), box(1.1, CEIL - 7.3, 1.1, 0, (CEIL + 7.3) / 2, 0, I.STONE));
  if (fine) for (let i = 0; i < 4; i++) { const L = [box(1.1, 0.42, 0.03, 0, 0.62, 0.765, I.LATT), box(0.36, 0.62, 0.3, 0, 7.75, 0.75, I.LAMP), box(0.44, 0.07, 0.4, 0, 7.42, 0.75, I.GOLD), box(0.48, 0.08, 0.44, 0, 8.08, 0.75, I.GOLD), box(0.05, 0.62, 0.05, 0.19, 7.75, 0.91, I.GOLD), box(0.05, 0.62, 0.05, -0.19, 7.75, 0.91, I.GOLD), box(0.2, 0.2, 0.2, 0, 8.2, 0.7, I.GOLD)]; for (const g of L) G.push(at(g, 0, 0, 0, i * Math.PI / 2)); }
  else for (const [x, z] of [[0.75, 0], [-0.75, 0], [0, 0.75], [0, -0.75]]) G.push(box(0.36, 0.62, 0.36, x, 7.75, z, I.LAMP));
  return merge(G);
}
const R0 = 2.05, R1 = 2.62;
export function arch(fine) {   // along x, between two piers
  const G = [], h = 2.46, sh = new Shape(); sh.moveTo(-h, CEIL); sh.lineTo(-h, SPRING - 0.6); sh.lineTo(-R0, SPRING - 0.6); sh.lineTo(-R0, SPRING); sh.absarc(0, SPRING, R0, Math.PI, 0, true); sh.lineTo(R0, SPRING - 0.6); sh.lineTo(h, SPRING - 0.6); sh.lineTo(h, CEIL); sh.lineTo(-h, CEIL);
  G.push(at(extrude(sh, 0.8, I.STONE, fine ? 14 : 6), 0, 0, -0.4));
  for (const s of [0, Math.PI]) { const a = ablaq(R0 - 0.01, R1 - 0.2, 11, fine ? 22 : 9); a.attributes.aK.array.fill(I.ABLAQ); G.push(at(a, 0, SPRING, s ? -0.42 : 0.42, s)); }
  // the soffit: the same voussoirs seen from below
  const n = fine ? 22 : 9, p = new PlaneGeometry(1, 0.86, n, 1); { const q = p.attributes.position, u = p.attributes.uv; for (let i = 0; i < q.count; i++) { const t = (q.getX(i) + 0.5) * Math.PI, w = q.getY(i); u.setXY(i, t / Math.PI * 11, 0.5); q.setXYZ(i, Math.cos(t) * (R0 - 0.012), SPRING + Math.sin(t) * (R0 - 0.012), w); } p.computeVertexNormals(); } G.push(tag(p, I.ABLAQ));
  if (fine) for (const s of [-1, 1]) G.push(box(4.9, 0.14, 0.12, 0, 10.75, s * 0.45, I.GOLD), box(4.9, 0.5, 0.05, 0, 11.4, s * 0.42, I.SLATE), box(4.9, 0.16, 0.2, 0, 11.9, s * 0.46, I.STONE));
  return merge(G);
}
export function ceiling() { const g = new PlaneGeometry(6, 6); g.rotateX(Math.PI / 2); g.translate(0, CEIL - 0.02, 0); return tag(g, I.COFFER); }
export function domeWell() {   // the square well under a sliding dome: its walls with a row of lit arches, and the carved cedar underside
  const G = [], y = CEIL - 1.1, t = CEIL + 3.4;
  for (let i = 0; i < 4; i++) { const L = [box(17.8, t - y, 0.2, 0, (y + t) / 2, 8.88, I.STONE), box(17.6, 0.3, 0.3, 0, CEIL + 0.6, 8.75, I.GOLD), box(17.6, 0.35, 0.5, 0, t - 0.2, 8.6, I.GOLD)]; for (let j = 0; j < 9; j++) L.push(box(1.0, 1.3, 0.1, -7.2 + j * 1.8, CEIL + 1.8, 8.77, I.CLEAR)); for (const g of L) G.push(at(g, 0, 0, 0, i * Math.PI / 2)); }
  const p = new PlaneGeometry(17.6, 17.6); p.rotateX(Math.PI / 2); p.translate(0, t - 0.4, 0); G.push(tag(p, I.ROSETTE));
  return merge(G);
}
export function chandelier() {   // the great ring of the halls (p2-exp01): gilded, with lanterns round it
  const G = [lathe([[2.0, 0], [2.3, 0.02], [2.34, 0.3], [2.0, 0.34], [2.0, 0]], 36, I.GOLD), lathe([[0.0, -0.1], [0.5, 0], [0.55, 0.3], [0.1, 0.5], [0.05, 3.4]], 14, I.GOLD)];
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; G.push(box(0.24, 0.42, 0.24, Math.sin(a) * 2.35, -0.3, Math.cos(a) * 2.35, I.LAMP, a), box(0.3, 0.06, 0.3, Math.sin(a) * 2.35, -0.06, Math.cos(a) * 2.35, I.GOLD, a)); if (i % 2) G.push(box(0.08, 0.1, 1.7, Math.sin(a) * 1.25, 0.16, Math.cos(a) * 1.25, I.GOLD, a)); }
  return merge(G);
}

// alone: four columns, their arches and ceiling
import { partU, partRoot } from './surface.js';
export function build() {
  const U = partU(), m = surfaceIn(U), g = new Group(); for (const [x, z] of [[-3, -3], [3, -3], [-3, 3], [3, 3]]) g.add(new Mesh(at(column(true), x, 0, z), m));
  for (const s of [-3, 3]) g.add(new Mesh(at(arch(true), 0, 0, s), m), new Mesh(at(arch(true), s, 0, 0, Math.PI / 2), m)); g.add(new Mesh(ceiling(), m)); return partRoot(U, g);
}
