// The screen round the noble chamber, from outside only (p2-muw01, p2-muw03, p2-muw05; its line and piers from the plans
// p2-pln01 and p2-plr02): brass latticework between white-and-gold panelled piers, three bays wide on the south, silvered
// doors, the round openings of the south face, a green board with a gilded frame above (its verses left out) and a wooden
// lattice to the ceiling. What is within is not shown: behind the screen there is only a dark green ground.
import { MOVE } from './plan.js';
import { Mesh, TorusGeometry, CircleGeometry } from 'three';
import { I, tag, surfaceIn } from './surface-in.js';
import { at, box, drum, merge } from './kit.js';

export const meta = {
  id: 'prophets-mosque/chamber', name: { fa: 'ضریح حجرهٔ شریفه (از بیرون)', en: 'The screen of the noble chamber (from outside)' }, kind: 'building-part', place: 'prophets-mosque', made: 'code',
  size: { w: 14.6, d: 21.9, h: 8.8 }, sources: ['places/prophets-mosque/NOTES.md#interiors'], budget: { tris: 12000 },
};
export const CH = { x0: 27.4 + MOVE[0], x1: 42.0 + MOVE[0], z0: -33.0 + MOVE[1], z1: -47.5 + MOVE[1], z2: -54.9 + MOVE[1] };

function pier(x, z) {
  const c = Math.cos(Math.PI / 8), b = drum(0.62 / c, 0.62 / c, 0.55, 3.2, 8, I.PANEL, Math.PI / 8), u = b.attributes.uv; for (let i = 0; i < u.count; i++) u.setX(i, u.getX(i) * 8);
  return at(merge([b, drum(0.7 / c, 0.66 / c, 0, 0.55, 8, I.MARBLE, Math.PI / 8), drum(0.7 / c, 0.7 / c, 3.2, 3.34, 8, I.GOLD, Math.PI / 8), drum(0.5, 0.48, 3.34, 8.2, 16, I.ROSE), drum(0.5, 0.75, 8.0, 8.6, 16, I.GOLD)]), x, 0, z);
}
export function chamber(U) {
  const G = [], { x0, x1, z0, z1, z2 } = CH;
  G.push(box(x1 - x0 - 0.5, 8.8, z0 - z2 - 0.5, (x0 + x1) / 2, 4.4, (z0 + z2) / 2, I.DARK));
  // a face from (ax, az) to (bx, bz): n bays between piers
  const face = (ax, az, bx, bz, n, south) => {
    const L = Math.hypot(bx - ax, bz - az), ry = Math.atan2(-(bz - az), bx - ax), w = L / n;
    for (let i = 0; i <= n; i++) G.push(pier(ax + (bx - ax) * i / n, az + (bz - az) * i / n));
    for (let i = 0; i < n; i++) {
      const B = [], i1 = w - 1.24, mid = south && i === 1;
      B.push(box(i1, 3.4, 0.08, 0, 1.95, 0, I.GRILLE), box(i1, 0.3, 0.3, 0, 0.15, 0, I.MARBLE), box(i1 + 0.1, 0.1, 0.2, 0, 3.66, 0, I.GOLD), box(i1 + 0.1, 0.08, 0.16, 0, 2.55, 0, I.GOLD), box(i1, 0.85, 0.12, 0, 4.2, 0, I.GREEN), box(i1 + 0.1, 0.09, 0.2, 0, 4.66, 0, I.GOLD), box(i1, 4.1, 0.06, 0, 6.75, 0, I.LATT), box(i1, 0.14, 0.16, 0, 6.6, 0, I.GOLD));
      for (const s of [-1, 1]) B.push(box(0.09, 3.4, 0.16, s * i1 / 2, 1.95, 0, I.GOLD));
      const dw = mid ? 1.0 : 0.9; B.push(box(dw, 2.0, 0.14, 0, 1.3, 0, I.GRILLE), box(dw + 0.12, 0.09, 0.22, 0, 2.34, 0, I.GOLD)); for (const s of [-1, 1]) B.push(box(0.08, 2.05, 0.22, s * dw / 2, 1.3, 0, I.GOLD));
      if (south && mid) for (const [x, r] of [[-1.2, 0.17], [1.05, 0.11], [1.6, 0.11]]) B.push(at(tag(new TorusGeometry(r, r * 0.45, 8, 24), I.GOLD), x, 1.75, 0.09), at(tag(new CircleGeometry(r * 0.75, 20), I.DARK), x, 1.75, 0.07));
      const t = (i + 0.5) / n; for (const g of B) G.push(at(g, ax + (bx - ax) * t, 0, az + (bz - az) * t, ry));
    }
  };
  face(x0, z0, x1, z0, 3, true); face(x1, z0, x1, z1, 3); face(x1, z1, x1, z2, 2); face(x1, z2, x0, z2, 3); face(x0, z2, x0, z1, 2); face(x0, z1, x0, z0, 3);
  return new Mesh(merge(G), surfaceIn(U));
}
// alone
import { partU, partRoot } from './surface.js';
export function build() { const U = partU(); return partRoot(U, chamber(U)); }
