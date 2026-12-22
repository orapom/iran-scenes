// The upper storey: the arcaded galleries on both sides of the deck. Outside, broad pointed arches in square panels; inside, small
// vaulted cells joined by low doors in one long line (r38); toward the deck, niches walled up over a stone sill, with an
// open passage every few bays (r22, r24, r44). Depth 2.73 m from the plan. The pavilion (pavilion.js) interrupts the upstream side.
import { ExtrudeGeometry, Mesh, Group } from 'three';
import { W, FLOOR, TOP, BODY, APEX, DIV_TOP, COPING, PANEL_D, ARCH_D, CELL_D, BACK_D, ARCH_RISE, PAVILION_SPAN, layout, bayList, deckKind, archPts, rect, wall, prism, shapeOf, box, mirror, mergeAll } from './kit.js';
import { shared } from './context.js';

export const meta = {
  id: 'si-o-se-pol/gallery', name: { fa: 'طبقهٔ بالا: غرفه‌ها و دیوار گذر', en: 'Upper storey: the galleries' },
  kind: 'building-part', place: 'si-o-se-pol', made: 'code', size: { w: 297.8, d: 13.95, h: 4 },
  sources: ['places/si-o-se-pol/NOTES.md#in-the-scene'], budget: { tris: 90000 },
};
export const SILL = FLOOR + 0.62;

// the stretch of the upstream gallery the pavilion takes: its two rooms and what is between them
export const pavilionRange = (L) => [L.piers[PAVILION_SPAN].c - 1.42, L.piers[PAVILION_SPAN - 1].c + 1.42];

function side(L, allBays, upstream) {
  const out = [], [p0, p1] = pavilionRange(L);
  const segs = upstream ? [[L.end, p0], [p1, 0]] : [[L.end, 0]];
  const kinds = allBays.map((b, i) => deckKind(L, allBays, i, upstream));
  for (const [x0, x1] of segs) {
    const bays = allBays.map((b, i) => ({ ...b, kind: kinds[i] })).filter((b) => b.c > x0 && b.c < x1);
    // the face: square panels, then the arches
    out.push(wall(x0, x1, FLOOR, TOP, bays.map((b) => rect(b.c - b.panel / 2, b.c + b.panel / 2, FLOOR + 0.001, APEX + 0.16)), 0, PANEL_D));
    out.push(wall(x0, x1, FLOOR, TOP, bays.map((b) => archPts(b.c - b.w / 2, b.c + b.w / 2, FLOOR + 0.001, b.spring, 12)), -PANEL_D, ARCH_D - PANEL_D));
    for (const b of bays) if (b.blind) out.push(box(b.c - b.w / 2 - 0.1, b.c + b.w / 2 + 0.1, FLOOR, APEX + 0.1, -PANEL_D - 0.14, -ARCH_D - 0.05));
    // the cells: one notched slab for all the vaults, and the walls between them with their low doors
    const cells = bays.map((b) => { const cw = b.w + 0.18, ap = APEX + 0.12; return { xa: b.c - cw / 2, xb: b.c + cw / 2, spring: ap - ARCH_RISE * cw, blind: b.blind }; }).sort((a, b) => a.xa - b.xa);
    const v = [[x0, DIV_TOP]]; for (const c of cells) v.push(...archPts(c.xa, c.xb, DIV_TOP, c.spring, 10)); v.push([x1, DIV_TOP], [x1, TOP], [x0, TOP]);
    out.push(prism(v, -ARCH_D, CELL_D - ARCH_D));
    const divs = [[x0, cells[0].xa, 1]]; for (let i = 0; i < cells.length - 1; i++) divs.push([cells[i].xb, cells[i + 1].xa, 0]); divs.push([cells.at(-1).xb, x1, 1]);
    for (const [xa, xb, solid] of divs) {
      if (solid) { out.push(box(xa, xb, FLOOR, DIV_TOP, -ARCH_D, -CELL_D)); continue; }
      const mid = (ARCH_D + CELL_D) / 2, dw = 0.78;
      const g = new ExtrudeGeometry(shapeOf([[ARCH_D, FLOOR], ...archPts(mid - dw / 2, mid + dw / 2, FLOOR, FLOOR + 1.96 - ARCH_RISE * dw, 6), [CELL_D, FLOOR], [CELL_D, DIV_TOP], [ARCH_D, DIV_TOP]]), { depth: xb - xa, bevelEnabled: false, curveSegments: 1 });
      g.rotateY(Math.PI / 2); g.translate(xa, 0, 0); out.push(g);   // shape u -> -z, extrusion -> +x
    }
    // toward the deck: the thin back of the niches, the niches, their square panels
    const arch = (b, k, y0) => { const w = b.w * k; return archPts(b.c - w / 2, b.c + w / 2, y0, APEX - 0.1 - ARCH_RISE * w, 10); };
    const way = bays.filter((b) => b.kind === 'open' || b.kind === 'door'), hole = (b) => (b.kind === 'open' ? arch(b, 1, FLOOR + 0.001) : b.kind === 'door' ? arch(b, 0.66, FLOOR + 0.001) : arch(b, 0.9, SILL));
    const N0 = CELL_D + 0.11, N1 = BACK_D - 0.08;
    out.push(wall(x0, x1, FLOOR, TOP - COPING, way.map(hole), -CELL_D, N0 - CELL_D));
    out.push(wall(x0, x1, FLOOR, TOP - COPING, bays.map(hole), -N0, N1 - N0));
    out.push(wall(x0, x1, FLOOR, TOP - COPING, bays.map((b) => rect(b.c - b.panel / 2, b.c + b.panel / 2, b.kind === 'open' || b.kind === 'door' ? FLOOR + 0.001 : SILL, APEX + 0.14)), -N1, BACK_D - N1));
    out.push(box(x0, x1, TOP - COPING, TOP, 0.08, -BACK_D - 0.06));
  }
  return mergeAll(out);
}
export function galleryGeometry(L = layout(), bays = bayList(L)) { return mergeAll([side(L, bays, true), mirror(side(L, bays, false))]); }

export function build(ctx) {
  const S = shared(ctx), m = new Mesh(galleryGeometry(S.L, S.bays), S.masonry); m.castShadow = m.receiveShadow = true;
  const g = new Group(); g.add(m); return g;
}
