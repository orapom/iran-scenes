// The muezzins' platform (mukabbiriyya) of the old hall (p2-raw06, p2-raw07): a floor of grey-white marble on short square piers with moulded heads, a panelled parapet with a gilded
// rail, a stair with gilded balusters inside its footprint; the plan p2-pln01 marks it and a second one at the edge of the court.
import { Mesh, CylinderGeometry } from 'three';
import { O, tag, oldSurface, dress } from './old/surface.js';
import { rim } from './old/pieces.js';
import { PLATFORMS } from './old/layout.js';
import { at, box, merge } from './kit.js';
export { PLATFORMS };
export const meta = {
  id: 'prophets-mosque/muezzin-platform', name: { fa: 'مکبّریه', en: "The muezzins' platform" }, kind: 'prop', place: 'prophets-mosque', made: 'code',
  size: { w: 3.5, d: 3.5, h: 4.1 }, sources: ['places/prophets-mosque/NOTES.md#interiors'], budget: { tris: 4000 },
};
export function platform(x, z) {
  const G = [box(3.3, 0.22, 3.3, 0, 2.91, 0, O.GREY), box(3.52, 0.10, 3.52, 0, 3.05, 0, O.GREY), box(3.42, 0.06, 3.42, 0, 2.80, 0, O.GREY)];
  for (const a of [-1.5, 0, 1.5]) for (const b of [-1.5, 0, 1.5]) if ((a || b) && !(a === -1.5 && b === 0)) G.push(at(merge([box(0.36, 0.14, 0.36, 0, 0.07, 0, O.GREY), box(0.26, 2.35, 0.26, 0, 1.3, 0, O.GREY), rim(0.20, 1.9, 0.02, 0.012, O.GOLD, 0, 1.3, 0.13), at(rim(0.20, 1.9, 0.02, 0.012, O.GOLD, 0, 1.3, 0.13), 0, 0, 0, Math.PI), box(0.32, 0.07, 0.32, 0, 2.5, 0, O.GREY), box(0.38, 0.06, 0.38, 0, 2.57, 0, O.GOLD), box(0.44, 0.18, 0.44, 0, 2.69, 0, O.GREY)]), a, 0, b));
  for (let s = 0; s < 4; s++) { const W = [box(3.4, 0.80, 0.07, 0, 3.50, 1.68, O.GREY), box(3.5, 0.06, 0.13, 0, 3.92, 1.68, O.GREY)]; for (let i = 0; i < 3; i++) W.push(rim(1.0, 0.62, 0.04, 0.02, O.GREY, (i - 1) * 1.12, 3.50, 1.715), rim(0.86, 0.48, 0.012, 0.012, O.GOLD, (i - 1) * 1.12, 3.50, 1.715)); const c = tag(new CylinderGeometry(0.025, 0.025, 3.4, 8), O.GOLD); c.rotateZ(Math.PI / 2); W.push(at(c, 0, 4.12, 1.68)); for (let i = -3; i <= 3; i++) W.push(box(0.025, 0.2, 0.025, i * 0.56, 4.02, 1.68, O.GOLD)); G.push(at(merge(W), 0, 0, 0, s * Math.PI / 2)); }
  // the stair on its west side, rising to the south
  for (let i = 0; i < 12; i++) G.push(box(0.62, 0.05, 0.27, -1.28, 0.235 * (i + 1), -1.45 + i * 0.245, O.GREY)); { const L = Math.hypot(2.7, 2.6), b = box(0.05, 0.24, L, 0, 0, 0, O.GREY); b.rotateX(-Math.atan2(2.6, 2.7)); const r = tag(new CylinderGeometry(0.022, 0.022, L, 8), O.GOLD); r.rotateX(Math.PI / 2 - Math.atan2(2.6, 2.7)); for (const e of [-1.58, -0.96]) G.push(at(b.clone(), e, 1.45, -0.1), at(r.clone(), e, 2.25, -0.1)); for (let i = 0; i < 7; i++) G.push(box(0.022, 0.8, 0.022, -1.58, 0.60 + i * 0.41, -1.35 + i * 0.425, O.GOLD)); }
  return at(merge(G), x, 0, z);
}
// alone
import { partU, partRoot } from './surface.js';
export function build() { const U = partU(); return partRoot(U, new Mesh(platform(0, 0), dress(oldSurface(U)))); }
