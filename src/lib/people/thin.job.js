// What a worker calls (src/beside.js, asked by shapes.js, thinIndex): the shorter index of a near or close figure. Only ever imported by name, so that it is a file of its own that knows its address.
import { personGeometry } from './figure.js';
import { OUTFITS } from './outfits.js';
import { POSES } from './pose.js';
import './pose-more.js';
import { BODIES } from './body.js';
import { ownOf, sumOf, thin } from './thin.js';
export const url = import.meta.url;
// { none }: a dress, a pose or a body that a scene added itself is not known here. `sum`: of which shape this is the index (the page looks whether its own is the same); `own`: the level `middle`, a shape of its own
export function run(body, outfit, pose, lod, variant, feet) {
  if (!BODIES[body] || !OUTFITS[outfit] || !POSES[pose]) return { none: true };
  const g = personGeometry({ body, outfit, pose, lod, seed: variant + 1, ...(feet && { feet }) }); const index = thin(g); return { index, sum: sumOf(g), own: lod === 'near' ? ownOf(g, index) : null };
}
