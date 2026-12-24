// What was carved into the smoothed west wall in 1958 (Bahman 1336; today only): the army's account of setting the statue up again, with a small crown over it, and beside the statue the Persian
// account of Shapur I after the Pahlavi text of Naqsh-e Rajab. Every line is drawn after the photos, stroke by stroke (letters/army.txt, shapur.txt; gen/panels.py packs them; the reading:
// places/bishapur/NOTES.md, "Inscriptions"), and shown by the shared inscription(), cut with a V-shaped chisel. What was chiselled away or hidden by stains on the photos is not made up.
import { Group } from 'three';
import { inscription } from '../../lib/script/inscription.js';
import { build as buildCrown } from './crown.js';
import { carvedLit } from './light.js';
import { build as buildStone } from './panel-stone.js';
import { build as buildRecess } from './panel-recess.js';
import { shared } from './shared.js';
import { STATUE } from './plan.js';
export const meta = {
  id: 'shapur-cave/panels', name: { fa: 'لوح‌های دیوار باختری', en: 'Panels of the west wall' }, kind: 'inscription', place: 'shapur-cave', made: 'code', generator: 'src/scenes/shapur-cave/gen/panels.py',
  size: { w: 0.6, d: 12, h: 3.6 }, sources: ['places/shapur-cave/NOTES.md#inscriptions', 'places/bishapur/NOTES.md#inscriptions', 'c56', 'c57'], budget: { tris: 60000 },
};
// [text, y of its middle over the statue's feet, z from the statue, breadth, height, the dressed field round it, niche of the crown]
const PANELS = [['army', 3.42, 6.05, 1.32, 2.18, { band: [0.17, 0.2, 0.27, 0.12], niche: [0.155, 0.25], seed: 1 }], ['shapur', 2.05, -3.3, 1.3, 1.647, { band: [0.2, 0.36, 0.2, 0.15], seed: 3 }]];
export function build(ctx) {      // ctx.skin: the geometry of the cave's measured skin, pushed back where the panels are cut in
  const g = new Group(), S = shared(ctx); g.name = 'panels';
  for (const [id, y, z, w, h, o] of PANELS) {
    const r = buildRecess(ctx, { y: y + STATUE[1], z: z + STATUE[2], w, h, ...o }), m = carvedLit(buildStone(ctx, id), S.light);
    const t = inscription(ctx, { from: () => import('./letters/panels.js'), id, width: w, height: h, look: 'carved', depth: 0.0075, bevel: 0.0085, material: m, ink: { color: '#6b6462', share: 0.35 }, shade: 0.35, near: 30 }); r.add(t);
    if (o.niche) { const c = buildCrown(ctx); c.position.set(0.01, h / 2 + 0.012, 0.004); r.add(c); }
    g.add(r);
  }
  return g;
}
