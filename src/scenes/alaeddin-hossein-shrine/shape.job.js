// The worker's side of the walls (shape-list.js; src/beside.js). The page loads this file too, for its address: nothing may happen on loading.
import { make } from './shape-list.js';
export const url = import.meta.url, run = make;
