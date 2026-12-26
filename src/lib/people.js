// People for every scene, built once and reused: see src/lib/people/README.md.
//   import { makePeople, makePerson } from '../lib/people.js';
export { makePeople, peopleSteps, makePerson, geometryFor } from './people/crowd.js';
export { personGeometry } from './people/figure.js';
export { POSES } from './people/pose.js';
export { OUTFITS } from './people/outfits.js';
export { PALETTES } from './people/palettes.js';
export { BODIES } from './people/body.js';

// The part (src/lib/README.md): one person in each outfit, standing in a row, for the part viewer
import { makePeople as _makePeople } from './people/crowd.js';
import { OUTFITS as _OUTFITS } from './people/outfits.js';
export const meta = {
  id: 'shared/people', name: { fa: 'مردم: همهٔ پوشش‌ها', en: 'People: every outfit' },
  kind: 'person', place: 'shared', made: 'code',
  size: { w: 15, d: 0.6, h: 1.75 },
  sources: ['src/lib/people/README.md', 'src/lib/people/palettes.js'],
  budget: { tris: 400000 },
};
export function build(ctx) {
  const names = Object.keys(_OUTFITS);
  const points = names.map((outfit, i) => ({ x: (i - (names.length - 1) / 2) * 1.0, y: 0, z: 0, rot: 0, pose: 'stand', outfit, seed: i }));
  const crowd = _makePeople({ points, palette: 'shrine', seed: 3, move: false, still: true, lod: { fixed: 'near' } });
  crowd.group.name = meta.id;
  crowd.group.userData.update = (t, dt, camera) => crowd.update(t, dt, camera);
  crowd.group.userData.applyColors = (col, night) => crowd.applyColors(col, night);
  return crowd.group;
}
