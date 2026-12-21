// The shrine's pigeons, which belong to the place as much as the gold, from the shared bird library
// (src/lib/birds.js, rock pigeons: blue-grey with two dark wing bars, the green-and-violet sheen on the neck, a few
// pale or chequered). A flock circles between the gold dome and the minaret; others sit along the arcades' coping, the
// top of the iwan's frame and the Saqqakhaneh's cornice; a few walk and peck on the paving and fly up when startled.
// By night the library lights them like everything else. (The engine's shared flock is sent out of sight; these
// replace it.)
import { Group } from 'three';
import { makeBirds } from '../../lib/birds.js';
import { HALF, IW } from './arcade.js';
import { IWAN } from './iwan.js';
import { SAQQA } from './saqqa.js';
import { CAM, shared } from './context.js';

export const meta = {
  id: 'imam-reza-shrine/pigeons', name: { fa: 'کبوترهای حرم', en: 'The shrine pigeons' },
  kind: 'animal', place: 'imam-reza-shrine', made: 'code',
  size: { w: 100, d: 66, h: 40 },
  sources: ['places/imam-reza-shrine/NOTES.md#floor-people-birds', 'src/lib/birds/species.js (rockPigeon)'],
  budget: { tris: 40000 },
};

export function build(ctx) {
  const S = shared(ctx);
  const common = { species: 'rockPigeon', still: ctx.STILL, camera: CAM.pos };
  const Y = 12.1, cornice = 5.45, sr = SAQQA.R + 0.75;
  const perches = [
    { a: [-HALF + 2, Y, 0.06], b: [-IW - 0.5, Y, 0.06] }, { a: [IW + 0.5, Y, 0.06], b: [HALF - 2, Y, 0.06] },   // the arcades' coping
    { a: [-IW + 0.6, IWAN.H + 0.32, 0.75], b: [IW - 0.6, IWAN.H + 0.32, 0.75] },                                // the top of the iwan's frame
  ];
  for (let k = 0; k < 10; k++) { const a = k / 10 * Math.PI * 2; perches.push({ x: SAQQA.x + Math.cos(a) * sr, y: cornice, z: SAQQA.z + Math.sin(a) * sr, dir: a + Math.PI / 2 }); }
  const sets = [
    makeBirds({ ...common, seed: 4242, mode: 'flock', count: 54, circle: true, area: { center: [-10, 30, -16], r: 18, y: [27, 40] } }),
    makeBirds({ ...common, seed: 4243, mode: 'perch', count: 64, perches, sky: { center: [-10, 30, -16], r: 18, y: [27, 40] } }),
    makeBirds({ ...common, seed: 4244, mode: 'ground', count: 14, area: { x: [-20, 18], z: [4, 26] }, sky: { center: [-10, 30, -16], r: 18, y: [27, 40] } }),
  ];
  const G = new Group(); G.name = meta.id; for (const s of sets) G.add(s.group);
  G.userData.update = (t, dt, camera) => { for (const s of sets) s.update(t, dt, camera); };
  G.userData.applyColors = (col, night) => { S.night(night); for (const s of sets) s.applyColors(col, night); };
  G.userData.stats = () => sets.map((s) => s.stats());
  return G;
}
