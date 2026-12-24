// The two panels of glazed bricks on the museum's outer wall toward the Treasury, today only: found in the heaps along the Apadana's northern and eastern courts, set in the wall behind safety glass, mended in 2017 (newsletter 7, pp. 22 f.: M).
// Their motifs are the frieze's (gate-ground.js, 'glaze'). Where along the wall they hang, and their size, about 1.3 x 1.5 m: ours.
import { Mesh } from 'three';
import { terraceGroup } from './frame.js';
import { SB } from './tachara-geo.js';
import { ground, lit, casts, hook } from './treasury-stone.js';
import { taPlain } from './tachara-ground.js';
import { MUSEUM } from './treasury-plan.js';
import { Pipes, panes, greenGlass } from './pipework.js';

export function museumPanels(era = 'today') {
  const site = terraceGroup('court-museum-panels'); if (era === 'complete') return site; const x = MUSEUM[1] + 0.05, y0 = -1.6, H = 0.75, W = 1.32, Z = [248.6, 250.5], fr = new Pipes(), gl = [];
  for (let k = 0; k < 2; k++) { const b = new SB(); for (const z of Z) b.q([x, y0 + k * H, z - W / 2], [x, y0 + k * H, z + W / 2], [x, y0 + (k + 1) * H, z + W / 2], [x, y0 + (k + 1) * H, z - W / 2], [1, 0, 0], 0.5, 0); const m = new Mesh(b.build(), ground('glaze', { y0: y0 + k * H, h: H, color: 0xc9bca6 }, 'today')); m.name = 'court-museum-panels-bricks'; m.userData.noCollide = true; hook(m); site.add(m); }
  for (const z of Z) { for (const s of [-1, 1]) { fr.box(x + 0.02, y0 + H, z + s * (W / 2 + 0.04), 0.1, 2 * H + 0.16, 0.08); fr.box(x + 0.02, y0 + H + s * (H + 0.04), z, 0.1, 0.08, W + 0.16); } gl.push([x + 0.08, z - W / 2, x + 0.08, z + W / 2, y0, y0 + 2 * H]); }
  const f = fr.mesh(lit(taPlain(0x6b5a46, 0.7)), 'court-museum-panels-frames', { solid: false }); casts(f); hook(f); site.add(f); const g = new Mesh(panes(gl), greenGlass()); g.name = 'court-museum-panels-glass'; g.userData.noCollide = true; g.renderOrder = 2; site.add(g); return site;
}
export const meta = {
  id: 'persepolis-site/museum-panels', name: { fa: 'دو قاب آجر لعاب‌دار موزه', en: 'The museum\'s two panels of glazed bricks' }, kind: 'relief', place: 'persepolis-site', made: 'code',
  size: { w: 0.2, d: 3.4, h: 1.7 }, sources: ['places/persepolis-site/NOTES.md#from-the-official-sources'], budget: { tris: 600 },
};
export function build() { return museumPanels('today'); }
