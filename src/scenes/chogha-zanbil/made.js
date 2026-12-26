// Arithmetic done by workers while the scene is built in steps, on the page in a view made in one go; the same numbers either way (src/beside.js).
// (A helper, not a part: no meta, no build.)
import { beside } from '../../beside.js';
import { make } from './made-list.js';
import { heights, take } from './core-height.js';

let B = null; const grids = new Map();
export const beginMaking = (ctx) => { B = ctx.soon ? beside(ctx, () => import('./made.job.js'), make) : null; };
export function* allMade() { if (B) yield* B.all(); }
export const endMaking = () => { B = null; };
export const made = (args, done) => { if (B) B.get(args, done); else done(make(...args)); };
// the heights of the core as it stands today: asked for ahead, taken when the mesh is made
export const askCore = (step = 0.31) => { if (B && !grids.has(step)) B.get(['core', step], (r) => { take(r); grids.set(step, r.grid); }); };
export const coreGrid = (step) => { const g = grids.get(step); grids.delete(step); return g || heights(step); };
