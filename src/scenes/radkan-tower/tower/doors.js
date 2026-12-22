// The two wooden doors, each of two leaves with six small panes over a plank panel, in a frame near the outer face; both stand open,
// the leaves folded back against the passage's sides (photos c12, c22, c27, c04).
import { Mesh, MeshStandardMaterial, PlaneGeometry, DoubleSide } from 'three';
import { Geo, pt, dirOf, tanOf } from './geo.js';
import { T } from '../frame.js';
import { DOORS, DOOR, doorTop, FRAME_R, LEAF } from './plan.js';
import { build as wood } from './mat/wood.js';
import { build as iron } from './mat/iron.js';
import { inside } from './ambient.js';
import { mesh, group, whereIn } from './parts.js';

export const meta = {
  id: 'radkan-tower/doors', name: { fa: 'درهای چوبی', en: 'Wooden doors' }, kind: 'building-part', place: 'radkan-tower', made: 'code',
  size: { w: 11, d: 7.5, h: 2 }, sources: ['places/radkan-tower/NOTES.md#materials-and-details-photos', 'photos c12, c22, c27, c04'], budget: { tris: 2500 },
};
const RF = FRAME_R;
export const CLEAR = DOOR.half - 0.06 - 0.05;     // half the free width between the folded leaves
export function build(ctx) {
  const G = new Geo(4000), I = new Geo(600), glass = [];
  for (const az of DOORS) {
    const [ox, oz] = dirOf(az), [tx, tz] = tanOf(az), O = [ox, 0, oz], X = [tx, 0, tz], Y = [0, 1, 0], amb = (p, n) => Math.max(0.05, inside(p, n) * 1.5), bar = (x, y, r, hx, hy, hr, t = 1) => G.box(pt(az, x, y, r), X, Y, O, hx, hy, hr, { amb, back: true, s: 1.25, uv1: whereIn(pt(az, x, y, r)), tint: [t, t, t] });
    // the frame: two posts and a head cut to the arch
    for (const s of [-1, 1]) bar(s * (DOOR.half - 0.028), DOOR.spring / 2, RF, 0.028, DOOR.spring / 2, 0.045);
    for (let k = 0; k < 8; k++) { const x0 = -DOOR.half + k / 8 * T.door.w, x1 = x0 + T.door.w / 8, y = (doorTop(x0) + doorTop(x1)) / 2, a = Math.atan2(doorTop(x1) - doorTop(x0), x1 - x0), XX = [tx * Math.cos(a), Math.sin(a), tz * Math.cos(a)], YY = [-tx * Math.sin(a), Math.cos(a), -tz * Math.sin(a)]; G.box(pt(az, (x0 + x1) / 2, y - 0.03, RF), XX, YY, O, T.door.w / 16 + 0.006, 0.026, 0.045, { amb, back: true, s: 1.25 }); }
    for (const s of [-1, 1]) {
      // a leaf, folded: its width runs inward along the passage's side, from the hinge at the frame. w: 0 hinge .. W free edge
      const x = s * (DOOR.half - 0.06 - 0.022), Wd = LEAF, r0 = RF - 0.06, yb = 0.05, at = (q, y, hw, hy, th = 0.02, t = 1, dx = 0) => bar(x + dx, y, r0 - q, th, hy, hw, t), ht = (q) => doorTop((1 - q / Wd) * (DOOR.half - 0.06)) - 0.075, yt = (ht(0) + ht(Wd)) / 2;
      at(0.045, (yb + ht(0.04)) / 2, 0.045, (ht(0.04) - yb) / 2); at(Wd - 0.045, (yb + ht(Wd)) / 2, 0.045, (ht(Wd) - yb) / 2); at(Wd / 2, yb + 0.07, Wd / 2 - 0.09, 0.07); at(Wd / 2, 0.98, Wd / 2 - 0.09, 0.055); at(Wd / 2, yt - 0.045, Wd / 2 - 0.09, 0.05);
      at(Wd / 2, 0.55, Wd / 2 - 0.09, 0.39, 0.009, 0.92); for (const q of [0.21, 0.38]) at(q, 0.55, 0.004, 0.39, 0.0115, 0.6);             // the planks and their joints
      const y0 = 1.035, y1 = yt - 0.09; at(Wd / 2, (y0 + y1) / 2, 0.014, (y1 - y0) / 2, 0.014); for (const f of [1 / 3, 2 / 3]) at(Wd / 2, y0 + (y1 - y0) * f, Wd / 2 - 0.09, 0.012, 0.014);
      const gl = new Mesh(new PlaneGeometry(Wd - 0.18, y1 - y0)); gl.position.set(...pt(az, x, (y0 + y1) / 2, r0 - Wd / 2)); gl.rotation.y = Math.atan2(tx, tz); glass.push(gl);
      for (const y of [0.3, 1.5]) I.box(pt(az, s * (DOOR.half - 0.062), y, RF - 0.05), X, Y, O, 0.012, 0.05, 0.016, { amb, back: true }); I.box(pt(az, x - s * 0.03, 1.0, r0 - Wd + 0.05), X, Y, O, 0.012, 0.012, 0.05, { amb, back: true });
    }
  }
  const gm = new MeshStandardMaterial({ color: 0xa9b4b4, roughness: 0.12, metalness: 0, transparent: true, opacity: 0.1, side: DoubleSide, depthWrite: false });
  const g = group('doors', mesh(G, wood(ctx), 'door leaves'), mesh(I, iron(ctx), 'hinges and bolts', { noCollide: true })); for (const m of glass) { m.material = gm; m.name = 'pane'; m.userData.noCollide = true; g.add(m); } return g;
}
