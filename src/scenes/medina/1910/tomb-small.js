// The common small tomb of the old cemetery (old-commons-before, old-madain-377, old-commons-wives): a limewashed cube, on it a
// low drum of arched windows held by quarter-arches from four corner piers, a pointed dome, one low door.
import { KIND } from './materials.js';
import { rad } from './plan.js';
import { door as leaves } from './doors.js';
import { Shape, Path, panel, arch, rect, slab, prism, domeOf, flyer, turned, face, radial, finish } from './masonry.js';
export const meta = {
  id: 'baqi/old-tomb-small', name: { fa: 'بقعهٔ کوچک گنبددار', en: 'Small domed tomb' }, kind: 'building', place: 'baqi', made: 'code', size: { w: 5.1, d: 5.1, h: 8.6 },
  sources: ['src/scenes/baqi/PLAN.md#32-the-buildings', 'src/scenes/medina/PLAN-1910.md'], budget: { tris: 9000 },
};
// w, d: across and deep; h1 the cube's top; h2 the drum's; r, h3 the dome's radius and crown; n windows a side; b the door's bearing
export function pieces({ w, d, h1, h2, r, h3, n, b, door = true, seed = 0 }) {
  const L = [], q = Math.min(w, d), a = Math.min(r * 1.09, q / 2 - 0.4), s8 = a * 2 * Math.tan(Math.PI / 8), P = 0.62;
  for (let i = 0; i < 4; i++) {
    const across = i % 2 ? d : w, deep = (i % 2 ? w : d) / 2, s = new Shape(); rect(s, -across / 2, -1.5, across / 2, h1);
    if (door && i === 0) { const h = new Path(); arch(h, 1.0, -0.8, 1.45, 1.15, -across * 0.12); s.holes.push(h); }
    const sl = new Path(); if (i !== 0) { rect(sl, -0.09, h1 * 0.56, 0.09, h1 * 0.56 + 0.42); s.holes.push(sl); }   // slits, as on the panorama
    L.push(face(panel(s, 0.5, { bevel: 0.07, len: 1.5, a: 0.25 + 0.15 * Math.sin(seed + i) }), b + i * 90, deep));
    // drum side with its windows; the windows' wall is a little wider than the octagon's side, as in the photo of the daughters' tomb
    const ww = Math.max(s8, n * 0.82 + 0.3), f = new Shape(); rect(f, -ww / 2, h1 - 0.15, ww / 2, h2); for (let k = 0; k < n; k++) { const h = new Path(); arch(h, 0.42, h1 + 0.52, h1 + 0.98, 1.35, (k - (n - 1) / 2) * 0.82); f.holes.push(h); }
    L.push(face(panel(f, 0.4, { bevel: 0.05, len: 1.4, a: 0.25 }), b + i * 90, a + 0.22), face(slab(ww - 0.2, 1.3, 0.05, KIND.black), b + i * 90, a + 0.06, h1 + 0.95));
    const g = new Shape(); rect(g, -s8 / 2 - 0.03, h1 - 0.15, s8 / 2 + 0.03, h2); L.push(face(panel(g, 0.35, { bevel: 0.04, len: 1.6, a: 0.3 }), b + 45 + i * 90, a));
  }
  for (const [x, z] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) {   // corner piers and their arches
    const cx = x * (w / 2 - P / 2 - 0.03), cz = z * (d / 2 - P / 2 - 0.03), g = slab(P, h2 - h1 + 0.1, P, KIND.wash, 0.3, 0.7).translate(cx, (h1 + h2) / 2 - 0.05 - 0.22, cz), rr = Math.hypot(cx, cz), t = Math.atan2(cx, -cz) * 180 / Math.PI;
    L.push(g.rotateY(Math.PI - rad(b)), radial(flyer(a - 0.15, rr, h2 - 0.02, h2 - 0.3, h1 + 0.5, h2 - 0.42, 0.42), 180 + b - t));
  }
  L.push(slab(w - 0.3, 0.2, d - 0.3, KIND.wash, 0.8, 1).translate(0, h1 - 0.18, 0).rotateY(Math.PI - rad(b)), slab(w - 1.1, h1 + 0.4, d - 1.1, KIND.black).translate(0, (h1 - 1) / 2 - 0.1, 0).rotateY(Math.PI - rad(b)), prism(8, a - 0.35, h1 - 0.1, h2 - 0.05, b + 22.5, KIND.black), prism(8, a / Math.cos(Math.PI / 8) - 0.02, h2 - 0.12, h2 + 0.05, b + 22.5, KIND.wash, 0.3));
  L.push(domeOf(r, h2, h3, 32, 0.2), turned([[0.2, h3 - 0.08], [0.13, h3 + 0.05], [0.16, h3 + 0.16], [0.05, h3 + 0.3], [0, h3 + 0.42]], 8, KIND.wash, 0.4));
  if (door) L.push(...leaves(1.02, 1.5, { double: false, head: 0.6 }).map((g) => face(g, b, d / 2 - 0.26, 0.02, -w * 0.12))); return L;
}
export function build(ctx) { return finish(ctx, pieces({ w: 5.1, d: 5.1, h1: 4.1, h2: 6.2, r: 1.95, h3: 8.6, n: 3, b: 0 })); }
