// The main door of the Imams' tomb, after old-commons-khalili: a dark carved hood with stepped cheeks between two turrets, a
// broad dark ring round a round arch, a panel of leaf scrolls, dark and light voussoirs running down into courses beside the
// door, a small keystone lantern, fluted pale panels on both sides. The door's bands of writing are not legible: none is drawn.
import { shared, KIND } from './materials.js';
import { door } from './doors.js';
import { Shape, panel, slab, finish } from './masonry.js';
export const meta = {
  id: 'baqi/old-imams-porch', name: { fa: 'درگاه بقعهٔ امامان', en: "Porch of the Imams' tomb" }, kind: 'building-part', place: 'baqi', made: 'code', size: { w: 5.7, d: 1.6, h: 8.2 },
  sources: ['src/scenes/medina/PLAN-1910.md', 'places/baqi/NOTES.md#about-1910'], budget: { tris: 14000 },
};
export const HOLE = { w: 2.72, spring: 4.6 };   // the recess in the wall; its face is at z = 0
const D = { w: 1.7, spring: 2.45 }, DEEP = 0.5;
// everything facing +z, the wall's face at z = 0, x to the viewer's right, y from the ground
export function pieces() {
  const L = [], at = (g, x, y, z) => { L.push(g.translate(x, y, z)); };
  // back of the recess: the scroll panel above, pale stone below, the door through both
  const scroll = new Shape(); scroll.moveTo(-1.4, 2.4); scroll.lineTo(-1.4, 6.1); scroll.lineTo(1.4, 6.1); scroll.lineTo(1.4, 2.4); scroll.lineTo(D.w / 2, 2.4); for (let i = 0; i <= 12; i++) { const t = i / 12 * Math.PI; scroll.lineTo(Math.cos(t) * D.w / 2, D.spring + Math.sin(t) * D.w / 2); } scroll.lineTo(-D.w / 2, 2.4); at(panel(scroll, 0.3, { kind: KIND.tympanum, bevel: 0, uv: true, len: 0 }), 0, 0, -DEEP);
  for (const s of [-1, 1]) { at(slab(0.56, 3, 0.34, KIND.pale), s * 1.13, 0.9, -DEEP - 0.15); at(slab(0.09, 5.2, 0.12, KIND.pale), s * 1.31, 2, -DEEP + 0.04); }
  // voussoirs, then the courses under them
  const n = 11, r0 = D.w / 2, r1 = 1.31; for (let i = 0; i < n; i++) { const a = i / n * Math.PI, b = (i + 1) / n * Math.PI, s = new Shape(); s.moveTo(Math.cos(a) * r0, Math.sin(a) * r0); for (const [t, r] of [[(a + b) / 2, r0], [b, r0], [b, r1], [(a + b) / 2, r1], [a, r1]]) s.lineTo(Math.cos(t) * r, Math.sin(t) * r * (r === r1 ? 0.93 : 1)); at(panel(s, 0.2, { kind: i % 2 ? KIND.pale : KIND.dark, bevel: 0.012, seg: 1, len: 0 }), 0, D.spring, -DEEP + 0.09); }
  for (let i = 0; i < 4; i++) for (const s of [-1, 1]) at(slab(r1 - r0, 0.27, 0.22, i % 2 ? KIND.dark : KIND.pale), s * (r0 + r1) / 2, D.spring - 0.14 - i * 0.275, -DEEP + 0.02);
  at(slab(0.42, 0.7, 0.24, KIND.dark), 0, 3.98, -DEEP + 0.1); at(slab(0.30, 0.52, 0.06, KIND.pale, 0.2), 0, 3.98, -DEEP + 0.24); at(slab(0.5, 0.07, 0.3, KIND.pale), 0, 4.36, -DEEP + 0.12);
  // the ring: a beaded pale edge, the dark band, a pale reveal
  const ring = (a, b, z, d, k) => { const o = new Shape(); o.moveTo(b, HOLE.spring); for (let i = 1; i <= 28; i++) o.lineTo(Math.cos(i / 28 * Math.PI) * b, HOLE.spring + Math.sin(i / 28 * Math.PI) * b); for (let i = 28; i >= 0; i--) o.lineTo(Math.cos(i / 28 * Math.PI) * a, HOLE.spring + Math.sin(i / 28 * Math.PI) * a); at(panel(o, d, { kind: k, bevel: 0.02, seg: 1, len: 0 }), 0, 0, z); };
  ring(HOLE.w / 2, 1.5, 0.10, 0.6, KIND.pale); ring(1.5, 1.9, 0.07, 0.2, KIND.dark); ring(1.9, 2.02, 0.12, 0.2, KIND.pale);
  for (let i = 0; i < 25; i++) { const t = (i + 0.5) / 25 * Math.PI; at(slab(0.05, 0.10, 0.05, KIND.pale).rotateZ(t), Math.cos(t) * 1.82, HOLE.spring + Math.sin(t) * 1.82, 0.09); }
  // fluted panels and their plain neighbours
  for (const s of [-1, 1]) { for (let i = 0; i < 6; i++) at(slab(0.075, 3.55, 0.07, KIND.pale, 0.1), s * (1.5 + i * 0.115), 2.66, 0.045); at(slab(0.74, 0.12, 0.13, KIND.pale), s * 1.79, 4.5, 0.05); at(slab(1.25, 0.9, 0.16, KIND.wash, 0.9), s * 2.05, 0.42, 0.06); }
  // the carved boards round the arch, the hood over them, the stepped cheeks
  const board = new Shape(); board.moveTo(-2.76, 4.7); board.lineTo(-2.76, 7.55); board.lineTo(2.76, 7.55); board.lineTo(2.76, 4.7); board.lineTo(2.04, 4.7); for (let i = 0; i <= 20; i++) { const t = i / 20 * Math.PI; board.lineTo(Math.cos(t) * 2.04, 4.6 + Math.sin(t) * 2.04); } board.lineTo(-2.04, 4.7); at(panel(board, 0.14, { kind: KIND.carved, bevel: 0, uv: true, len: 0 }), 0, 0, 0.16);
  at(slab(5.5, 0.12, 1.3, KIND.wood), 0, 7.68, 0.62); at(slab(5.5, 0.42, 0.08, KIND.carved), 0, 7.46, 1.23); at(slab(5.54, 0.06, 0.14, KIND.wash, 0.5), 0, 7.77, 1.2);
  for (let i = 0; i < 4; i++) at(slab(5.4, 0.13, 1.1 - i * 0.24, KIND.carved), 0, 7.55 - i * 0.14, 0.55 - i * 0.12);   // the hood's underside steps back to the boards
  for (const s of [-1, 1]) { const c = new Shape(); [[0, 7.6], [1.2, 7.6], [1.2, 6.4], [1.02, 6.2], [1.02, 5.3], [0.8, 5.05], [0.8, 4.4], [0.52, 4.1], [0.52, 3.6], [0.25, 3.35], [0, 3.35]].forEach(([x, y], i) => c[i ? 'lineTo' : 'moveTo'](x, y)); const g = panel(c, 0.08, { kind: KIND.carved, bevel: 0, uv: true, len: 0 }); g.rotateY(-Math.PI / 2); at(g, s * 2.68 + 0.04, 0, 0); }
  for (let i = 0; i < 22; i++) if (i < 9 || i > 12) at(slab(0.05, 0.24, 0.05, KIND.wood), -2.64 + i * 0.2515, 7.9, 1.2);   // pickets, some missing in the photo
for (const g of door(D.w + 0.1, D.spring + 0.15, { ajar: 1.15, head: 0.95 })) at(g, 0, 0.02, -DEEP - 0.36);   // one leaf ajar
  at(slab(2.4, 0.16, 0.7, KIND.pale, 0.6), 0, 0.02, 0.1);
  at(slab(0.03, 0.9, 0.03, KIND.dark), 0, 6.72, 0.7); at(slab(0.2, 0.28, 0.2, KIND.flame), 0, 5.9, 0.7); at(slab(0.26, 0.05, 0.26, KIND.dark), 0, 6.07, 0.7); return L;   // an oil lamp on a chain under the hood (a guess; the texts name lamps at the tomb)
}
export function build(ctx) { shared(ctx); return finish(ctx, pieces(), { amp: 0.012 }); }
