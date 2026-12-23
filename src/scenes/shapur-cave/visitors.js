// A small party of visitors before the statue and on the terraces (today, by day), as in the photos of 2021, and the wild pigeons of the cave (de Bode, 1840).
import { Group, Vector3 } from 'three';
import { makeBirds } from '../../lib/birds.js';
import { makePeople } from '../../lib/people.js';
import { lit, shared } from './shared.js';
import { LEVEL as L } from './plan.js';
export const meta = {
  id: 'shapur-cave/visitors', name: { fa: 'بازدیدکنندگان و کبوترها', en: 'Visitors and pigeons' }, kind: 'person', place: 'shapur-cave', made: 'code',
  size: { w: 26, d: 32, h: 8 }, sources: ['places/shapur-cave/NOTES.md#living-things'], budget: { tris: 120000 },
};
export function build(ctx) {
  const g = new Group(), era = shared(ctx).era, all = []; g.name = 'visitors';
  if (era !== 'complete') {
    const p = (x, y, z, pose, outfit, to) => ({ x, y, z, pose, outfit, rot: Math.atan2(to[0] - x, to[1] - z) }), S = [0, -32], W = [-13.5, -26];
    const folk = makePeople({ palette: 'city', seed: 14, still: ctx.STILL, camera: new Vector3(1, 1, -14), points: [p(-8.1, L.t4 + 0.05, -27.6, 'stand', 'jacket', S), p(-8.9, L.t4 + 0.05, -28.4, 'stand', 'manteau', S), p(-7.4, L.t4 + 0.05, -28.7, 'phone', 'tshirt', S), p(-9.7, L.t4 + 0.05, -27.2, 'stand', 'coatW', W), p(-10.4, L.t4 + 0.05, -26.4, 'stand', 'shirt', W), p(7.2, L.t4 + 0.05, -33.8, 'stand', 'manteau', S), p(8, L.t4 + 0.05, -33.2, 'stand', 'jacket', S), p(10.2, 0.02, -0.6, 'stand', 'shirt', [20, 40]), p(9.3, 0.02, -0.4, 'stand', 'coatW', [20, 40])] });
    g.add(folk.group); all.push(folk);
  }
  const birds = makeBirds({ species: 'rockPigeon', mode: 'ground', count: ctx.STILL ? 6 : 11, area: { center: [6.5, -17], r: 3.6 }, ground: () => L.t3 + 0.05, sky: { x: [-8, 16], y: [1, 6], z: [-26, -8] }, seed: 4, still: ctx.STILL }); g.add(birds.group); all.push(birds);
  lit(ctx, g); g.userData.noCollide = true; g.traverse((o) => { o.userData.noCollide = true; });
  g.userData.update = (t, dt, cam) => { for (const a of all) a.update(t, dt, cam); }; g.userData.applyColors = (col, night) => { for (const a of all) a.applyColors(col, night); if (era !== 'complete') all[0].group.visible = night < 0.6; }; return g;
}
