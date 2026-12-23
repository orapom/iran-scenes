// What is on the cloth. name → { ratio (breadth to height), look(w, h): settings of cloth/material.js, cloth: settings of the solver }. A scene may pass such an
// object of its own instead of a name; what others can use is added here.
import { iranFlagTexture, RATIO } from '../flag.js';
import { plainLook } from './plain.js';
import { yaHusayn } from './karbala.js';

export const DESIGNS = {
  iran: { ratio: RATIO, look: (w) => ({ map: iranFlagTexture(w > 1 ? 2048 : 1024), back: 'same', thru: 0.62, hem: 0.016, hemEnd: 0.03, hoist: 0.035, rings: 0, thread: '#e8e4da' }), cloth: { clips: 4 } },
  'karbala-red': { ratio: 3.85 / 3, look: () => yaHusayn('red'), cloth: { clips: 4 } },      // over the dome of Imam Husayn through the year
  'karbala-black': { ratio: 3.85 / 3, look: () => yaHusayn('black'), cloth: { clips: 4 } },  // the same dome in Muharram and Safar
  cloth: { ratio: 1.5, look: () => ({ back: 'same' }) },                // white, to be coloured flag by flag
};
for (const c of ['red', 'green', 'black', 'white', 'yellow', 'blue']) DESIGNS[c] = { ratio: 1.5, look: (w) => plainLook(c, w) };
export function designOf(d, w = 1.75, h = 0) { const D = typeof d === 'string' ? DESIGNS[d] : d; if (!D) throw new Error(`no flag design "${d}"`); return { ratio: D.ratio || 1.5, look: typeof D.look === 'function' ? D.look(w, h) : D.look || {}, cloth: D.cloth || {} }; }
