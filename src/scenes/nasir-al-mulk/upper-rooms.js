// The two rooms on the roofs at the north end of the Nasir al-Mulk courtyard (p02's elevation, isometric and photo): one
// over the entrance bay beside the west hall, its mirror over the last bay of the east portico; plain brick, a broad
// wooden lattice window to the court between tiled strips, a small arched window in the side.
import { bayGeo, box, Parts } from './arch.js';
import * as brick from './mat/brick.js';
import * as strip from './mat/strip.js';
import * as roof from './mat/roof.js';
import * as lattice from './mat/lattice.js';
import { SITE } from './layout.js';

export const meta = {
  id: 'nasir-al-mulk/upper-rooms', name: { fa: 'بالاخانه‌های شمالی', en: 'Upper rooms' }, kind: 'building', place: 'nasir-al-mulk', made: 'code',
  size: { w: 4.1, d: 5.4, h: 3.1 }, sources: ['SOURCES.md r21 p02', 'NOTES.md#north-iwan'], budget: { tris: 400 },
};
export function build(ctx = {}) {
  const C = SITE.CY, P = new Parts(), mB = brick.build(), x0 = C.x0, x1 = -14.5, y = SITE.RANGE_H + 0.35, h = 2.9, xc = (x0 + x1) / 2, w = x1 - x0, d = 5.4;
  for (const [z, s] of [[C.z1, 1], [C.z0, -1]]) {   // s: away from the court
    P.add(mB, box(w, h, 0.4, xc, y, z + s * (d - 0.2)), box(0.4, h, d, x0 + 0.2, y, z + s * d / 2));
    P.add(mB, bayGeo(0, d, y, y + h, 0.4, { u: d / 2, w: 0.8, spring: y + 1.5, crown: y + 2.0 }).rotateY(-Math.PI / 2).translate(x1, 0, s > 0 ? z : z - d));
    P.add(lattice.build(), box(0.05, 1.9, 0.9, x1 - 0.25, y + 0.1, z + s * d / 2), box(w - 1.1, 2.1, 0.08, xc, y + 0.2, z + s * 0.12));
    P.add(mB, box(w, 0.2, 0.3, xc, y, z + s * 0.15), box(w, h - 2.3, 0.3, xc, y + 2.3, z + s * 0.15)); for (const e of [x0 + 0.27, x1 - 0.27]) { P.add(mB, box(0.54, h, 0.3, e, y, z + s * 0.15)); P.add(strip.build(), box(0.4, 2.1, 0.03, e, y + 0.2, z - s * 0.015)); }
    P.add(roof.build(), box(w + 0.3, 0.12, d + 0.3, xc, y + h, z + s * d / 2)); P.add(mB, box(w + 0.4, 0.1, 0.3, xc, y + h + 0.1, z));
  }
  return P.build('upper-rooms');
}
