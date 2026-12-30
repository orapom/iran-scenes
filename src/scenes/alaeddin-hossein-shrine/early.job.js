// The worker's side of early.js (src/beside.js). The page loads this file too, for its address: nothing may happen on loading.
import { make } from './early-list.js';
export const url = import.meta.url, run = make;
