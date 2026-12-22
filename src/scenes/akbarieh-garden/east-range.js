// The low range east of the mansion, the garden side of the oldest quarter (plan; itto-04): a clay-plastered front of
// blind arches in sunk panels with one dark doorway, under a parapet of pierced brick lozenges.
import { Group } from 'three';
import { arch, Masonry, rectangle } from './geometry.js';
import { door, recess } from './mansion.js';
import { kit } from './kit.js';
import { box } from './colliders.js';

export const meta = {
  id: 'akbarieh-garden/east-range', name: { fa: 'ساختمان کوتاه شرقی', en: 'Low east range' },
  kind: 'building', place: 'akbarieh-garden', made: 'code', size: { w: 15.2, d: 6, h: 4 },
  sources: ['places/akbarieh-garden/NOTES.md#the-mansions-true-size-and-plan', 'refs/itto-04.jpg'], budget: { tris: 9000 },
};
const E = { x0: -33, x1: -17.8, z: -19.5, h: 3.15, deep: 6 };

export function eastRange(m) {
  const group = new Group(), walls = new Group(), b = new Masonry(group), w = E.x1 - E.x0, n = 6, pitch = w / n, c = (E.x0 + E.x1) / 2;
  group.name = 'Low east range'; walls.name = 'East range walls';
  b.transform.makeTranslation(c, 0, E.z);
  const at = Array.from({ length: n }, (_, i) => (i + 0.5) * pitch - w / 2), panels = at.map((x) => rectangle(x, 0.55, pitch - 0.5, 2.3)), way = n - 1;
  b.face(m.mud, rectangle(0, 0, w, E.h), panels, 0, 0xf6e2c6);
  at.forEach((x, i) => {
    const hole = i === way ? arch(x, 0.56, 1.05, 1.95, 0.42, false, 14) : arch(x, 0.8, 1.15, 1.75, 0.5, true, 14);
    recess(b, panels[i], m.mud, 0, 0.1, null, 0xe3ccb0); b.face(m.mud, panels[i], [hole], -0.1, 0xf0dabd);
    recess(b, hole, m.mud, -0.1, i === way ? 0.4 : 0.14, m.mud, 0xd8c1a4, [], 0xe8d2b4);
    if (i === way) { door(b, m, x, 0.57, 1.0, 1.78, -0.46); for (const k of [0, 1, 2]) b.box(m.stone, x, 0.09 + k * 0.18, 0.62 - k * 0.24, 1.7, 0.18 + 0.0, 0.26, 0xcdbfa9); }
  });
  b.box(m.stone, 0, 0.2, 0.03, w, 0.4, 0.08, 0xb9ab98);
  b.box(m.brick, 0, E.h + 0.04, -0.02, w + 0.1, 0.1, 0.34, 0xe3cfb4);
  // the pierced parapet: crossed bricks between two courses, with a post every bay
  for (let i = 0; i <= n; i++) b.box(m.brick, i * pitch - w / 2, E.h + 0.42, -0.1, 0.3, 0.72, 0.24, 0xeedabf);
  const step = 0.3, base = b.transform.clone();
  for (let x = -w / 2 + step / 2; x < w / 2; x += step) for (const row of [0, 1]) for (const s of [-1, 1]) {
    b.transform.makeRotationZ(s * 0.82).setPosition(c + x, E.h + 0.24 + row * 0.27, E.z - 0.1); b.box(m.brick, 0, 0, 0, 0.36, 0.055, 0.12, 0xf0dcc0);
  }
  b.transform.copy(base);
  b.box(m.brick, 0, E.h + 0.78, -0.1, w + 0.06, 0.1, 0.28, 0xe3cfb4);
  b.box(m.mud, 0, E.h - 0.05, -E.deep / 2 - 0.3, w, 0.12, E.deep - 0.5, 0xe8d2b8);
  for (const s of [-1, 1]) b.box(m.mud, s * (w / 2 - 0.05), E.h / 2, -E.deep / 2, 0.1, E.h, E.deep, 0xecd6ba);
  b.box(m.mud, 0, E.h / 2, -E.deep, w, E.h, 0.1, 0xecd6ba);
  // the plain upper block behind it, set back (itto-04)
  b.box(m.plaster, -1.2, 3.1, -E.deep - 3.2, w - 3, 6.2, 6, 0xe9dcc6); b.box(m.brick, -1.2, 6.2, -E.deep - 3.2, w - 2.8, 0.1, 6.2, 0xdcc6a8);
  b.transform.identity();
  box(walls, E.x0, E.x1, 0, 3, E.z - E.deep - 6.2, E.z);
  b.finish(true);
  return { group, walls };
}

export function build(ctx) { const g = eastRange(kit(ctx).m).group, h = new Group(); g.position.set(25.4, 0, 19.5); h.add(g); return h; }
