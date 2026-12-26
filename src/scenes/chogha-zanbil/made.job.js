// The worker's side of made.js (src/beside.js). The page loads this file too, for its address: nothing may happen on loading.
import { make } from './made-list.js';
export const url = import.meta.url, run = make;
