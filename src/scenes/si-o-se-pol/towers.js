// The eight limestone drums: a pair at each of the four entrance lines (plan), standing out from the brick, with an arched
// opening high up toward the river (r03, r07).
import { CylinderGeometry, Mesh } from 'three';
import { TOP, layout, mirror, mergeAll } from './kit.js';
import { shared } from './context.js';
export const meta = {
  id: 'si-o-se-pol/towers', name: { fa: 'برج‌های گرد سنگی', en: 'Round stone towers' }, kind: 'building-part', place: 'si-o-se-pol', made: 'code',
  size: { w: 297.6, d: 17.9, h: 9.75 }, sources: ['places/si-o-se-pol/NOTES.md#in-the-scene'], budget: { tris: 6000 },
};
export function build(ctx) {
  const S = shared(ctx), out = [];
  for (const x of S.L.towers) {
    const top = TOP + 0.18, put = (g, y) => { g.translate(x, y, 0.51); out.push(g, mirror(g)); };
    put(new CylinderGeometry(1.35, 1.40, top + 1.15, 40), (top - 1.15) / 2);
    put(new CylinderGeometry(1.43, 1.43, 0.17, 40), top + 0.085);
    put(new CylinderGeometry(1.53, 1.57, 0.36, 40), 0.18);
  }
  const m = new Mesh(mergeAll(out), S.drum); m.castShadow = m.receiveShadow = true; return m;
}
