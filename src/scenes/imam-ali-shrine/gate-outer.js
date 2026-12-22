// The gates from the street (c11 Bab al-Faraj, c14 Bab al-Tusi, c15 Bab Muslim, b12 the wall): a tiled portal standing a
// little before the brick wall of the enclosure: two columns of cobalt and turquoise panels, a broad band on top (its
// text unconfirmed: scrolls), a pointed iwan with folded facets over a wooden lattice window and the door, dark red
// marble below; the way in climbs down from the street (0.6 m above the courtyard, TM p.87) by two steps.
import { Group, Matrix4 } from 'three';
import { GATES, ARC_D, sideFrame, gateRun } from './plan.js';
import { shared } from './context.js';
import { allBays } from './arcades.js';
import { faceGeometry, boxGeometry, foldedVault, lattice, bayMatrix, gather, meshesOf } from './arcade.js';
import { archPts, rectPts } from '../../lib/shrine/arch.js';

export const meta = {
  id: 'imam-ali-shrine/gate-outer', name: { fa: 'سردرهای بیرونی صحن', en: 'The gates from the street' },
  kind: 'building-part', place: 'imam-ali-shrine', made: 'code',
  size: { w: 7, d: 1.6, h: 12 },
  sources: ['src/scenes/imam-ali-shrine/PLAN.md#gates', 'reference photos c11, c14, c15, b12, e27 (SOURCES.md)'],
  budget: { tris: 12000 },
};
// how far back from the courtyard's face each gate's outer wall stands: Bab al-Tusi opens through the northern halls
export const outerDepth = (g) => (g.hall ? 26.9 : ARC_D);
const Y = 0.6, OUT = 1.5;

export function outerGeometries(g) {
  const W = g.portal ?? 7, H = 11.4, o = 1.95, sp = 5.6, ap = 8.8, d = 1.3, [dw, dh] = g.door, G = { portal: [], niche: [], passage: [], wood: [], brick: [], step: [], pane: [] }, up = (list) => list.map((x) => x.translate(0, Y, 0));
  G.portal.push(faceGeometry(rectPts(-W / 2, W / 2, 0, H), [archPts(-o, o, 0, sp, ap, 14, 1.9)], 0, (x, y) => [x / 7 + 0.5, y / H]));
  G.niche.push(foldedVault({ w: o * 2, spring: sp, apex: ap, d }));
  const win = archPts(-0.85, 0.85, dh + 0.4, dh + 1.5, dh + 2.1, 8), door = rectPts(-dw / 2, dw / 2, 0, dh - Y);
  G.passage.push(faceGeometry(archPts(-o, o, 0, sp, ap, 14, 1.9), [door, win], -d, (x, y) => [x / 2.4 + 0.5, y < 3.95 ? y / 5.2 : (1.5 + (y - 3.95) * 0.5) / 5.2]));
  G.wood.push(...lattice(win, -d - 0.08, 8, 7), ...[-1, 1].map((s) => boxGeometry(s * (dw / 2 + 0.05) - 0.09, s * (dw / 2 + 0.05) + 0.09, 0, dh - Y + 0.1, -d - 0.1, -d + 0.1)), boxGeometry(-dw / 2, dw / 2, dh - Y, dh - Y + 0.18, -d - 0.1, -d + 0.1));
  G.pane.push(faceGeometry(win, [], -d - 0.14));
  for (const s of [-1, 1]) G.brick.push(boxGeometry(s < 0 ? -W / 2 - 0.35 : W / 2, s < 0 ? -W / 2 : W / 2 + 0.35, 0, H + 0.3, -OUT, 0.12));
  G.brick.push(boxGeometry(-W / 2, W / 2, H, H + 0.3, -OUT, 0.12), boxGeometry(-W / 2, W / 2, 9.2, H, -OUT, -d - 0.05));
  G.step.push(boxGeometry(-o, o, -Y, 0, -OUT, 0.0), boxGeometry(-dw / 2, dw / 2, -Y, -0.3, -OUT - 0.6, -OUT));
  for (const k of Object.keys(G)) up(G[k]); return G;
}

export function build(ctx) {
  const { M } = shared(ctx), root = new Group(), acc = {}; root.name = 'gate-outer';
  // a side gate stands on the axis of the arcade's bay that it runs through
  for (const g of Object.values(GATES)) { if (g.closed) continue; const b = g.hall ? null : allBays().find((q) => q.gate && GATES[q.gate] === g), m = bayMatrix(sideFrame(g.side), b ? b.run : gateRun(g)).multiply(new Matrix4().makeRotationY(Math.PI)).multiply(new Matrix4().makeTranslation(0, 0, outerDepth(g) + OUT)); gather(acc, outerGeometries(g), m); }
  const out = meshesOf(acc, { portal: M.portal, niche: M.niche, passage: M.passage, wood: M.wood, brick: M.brick, step: M.stone, pane: M.glass }, { name: 'gate-outer', shadow: ['portal', 'brick'] }); root.add(...Object.values(out));
  out.step.userData.noCollide = true; root.userData.floors = [out.step];
  return root;
}
