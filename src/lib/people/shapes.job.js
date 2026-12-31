// What a worker calls (src/beside.js, asked by shapes.js): only ever imported by name, so that it is a file of its own that knows its address.
import { personGeometry } from './figure.js';
import { OUTFITS } from './outfits.js';
import { POSES } from './pose.js';
import './pose-more.js';
import { BODIES } from './body.js';
export const url = import.meta.url;
// a dress, a pose or a body that a scene added itself is not known here: { none }, and the page makes that figure
// one figure, or a list of them (src/shapes-ahead.js)
export const run = (a, ...more) => (Array.isArray(a) ? a.map((x) => one(...x)) : one(a, ...more));
function one(body, outfit, pose, lod, variant, feet) {
  if (!BODIES[body] || !OUTFITS[outfit] || !POSES[pose]) return { none: true };
  const g = personGeometry({ body, outfit, pose, lod, seed: variant + 1, ...(feet && { feet }) }), at = {};
  for (const [k, a] of Object.entries(g.attributes)) at[k] = { array: a.array, size: a.itemSize, norm: a.normalized };
  return { at, index: g.index.array, user: g.userData };
}
