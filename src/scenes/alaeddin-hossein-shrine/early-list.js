// What the opening needs that is arithmetic alone: grown plants of the square and the drawn mirror panel of the tomb chamber. Called in a worker (early.job.js) or on the page: the same numbers.
import { SHRUBS } from '../../lib/plants.js';
import './tub-thuja.js';
import './young-palm.js';
import { baking } from '../../lib/shrine/mirror-bake.js';
import { scrollPattern } from '../../lib/shrine/mirror-scroll.js';
const run = (g) => { let r; do r = g.next(); while (!r.done); return r.value; };
export function make(what, ...a) {
  if (what === 'mirror') return run(baking(scrollPattern(), a[0]));
  const [name, seed, form, stage] = a; return SHRUBS[name].grow(seed, form, stage);
}
