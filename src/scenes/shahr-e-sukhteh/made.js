// Digs and sheets worked out by workers while the scene is built in steps, on the page otherwise; the same numbers either way (src/beside.js).
// (A helper, not a part: no meta, no build.)
import { maker } from '../../beside.js';
import { make } from './made-list.js';
export const M = maker(() => import('./made.job.js'), make);
