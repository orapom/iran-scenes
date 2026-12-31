// What a worker calls (src/shapes-ahead.js, asked by ../cars.js): only ever imported by name, so that it is a file of its own that knows its address.
import { BODIES, carShape } from './shapes.js';
export const url = import.meta.url;
export const run = (list) => list.map((a) => one(...a));
function one(k, q, land) {
  if (!BODIES[k]) return { none: true };
  const G = carShape(k, q, land), raw = (g) => g && Object.fromEntries(Object.entries(g.attributes).map(([n, a]) => [n, { array: a.array, size: a.itemSize, norm: a.normalized }])); return { body: raw(G.body), glass: raw(G.glass) };
}
