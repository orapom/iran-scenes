// What a worker calls (src/shapes-ahead.js, asked by loops.js): only ever imported by name, so that it is a file of its own that knows its address.
import { loopSteps } from './record.js';
export const url = import.meta.url;
export const run = (list) => list.map((a) => one(...a));
function one(spec, b) { const g = loopSteps(spec, b); let r; do r = g.next(); while (!r.done); return r.value; }
