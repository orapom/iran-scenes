// The worker's side of drawn.js: draws one picture and hands its sheet over (src/beside.js). (The page loads this file too, for its address: nothing may happen on loading.)
import { LIST } from './list.js';
import { texBy } from './sheet.js';
export const url = import.meta.url, run = (name, ...args) => { texBy((c, srgb, rep) => ({ c, srgb, rep })); return LIST[name](...args); };
