// What a worker calls (src/shapes-ahead.js, asked by flock.js): only ever imported by name, so that it is a file of its own that knows its address.
import { SPECIES } from './species.js';
import { LODS, birdShape } from './shapes.js';
export const url = import.meta.url;
// one species, all its levels together: they share their table of feathers, and shared it stays only within one answer
export const run = (list) => list.map(([name]) => one(name));
function one(name) {
  if (!SPECIES[name]) return { none: true }; const out = {}, own = new Map();
  // (tables this worker keeps for the next bird are copied: what is handed to the page is gone here)
  const copy = (v) => { if (!ArrayBuffer.isView(v)) return v && typeof v === 'object' ? (Array.isArray(v) ? v.map(copy) : Object.fromEntries(Object.entries(v).map(([k, x]) => [k, copy(x)]))) : v; if (!own.has(v)) own.set(v, v.slice()); return own.get(v); };
  for (const lod of LODS) { const g = birdShape(name, lod), at = {}; for (const [k, a] of Object.entries(g.attributes)) at[k] = { array: a.array, size: a.itemSize }; out[lod] = { at, index: g.index.array, ball: [...g.boundingSphere.center.toArray(), g.boundingSphere.radius], user: copy(g.userData) }; }
  return out;
}
