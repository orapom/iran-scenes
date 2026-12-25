// The enamels of the zarih's gilt door (rows 138 and 186 of the texts): on each leaf an upper one of vivid blue with the gift's inscription in gilt nastaliq,
// a tall middle one of dark blue with a verse in woven gilt thuluth and a lower one with the prayer at a door, «يا مفتح الابواب», «افتح لنا الباب». Outlines measured on the door laid flat (bl17, 4000 px high); letters drawn after the
// photos (letters/zarih-door-gift-notes.txt, -mid-notes.txt, -low-notes.txt). The sheet of the door (zarih-sheets.js) paints the enamel itself with its leaves; the gilt letters lie a hair before it.
import { Group } from 'three';
import { inscription } from '../../lib/script/inscription.js';
import FATH from './letters/zarih-door-fath.far.js';
import GIFT1 from './letters/zarih-door-gift1.far.js';
import GIFT2 from './letters/zarih-door-gift2.far.js';
import IFTAH from './letters/zarih-door-iftah.far.js';
import MIFTAH from './letters/zarih-door-miftah.far.js';
import NASR from './letters/zarih-door-nasr.far.js';

// a quarter of each outline from its top point to its side, metres from the middle
const QUARTER = {
  round: [[0, 0.1], [0.0175, 0.09], [0.036, 0.075], [0.05, 0.073], [0.0655, 0.0638], [0.0775, 0.0475], [0.081, 0.032], [0.093, 0.015], [0.105, 0]],
  tall: [[0, 0.1375], [0.011, 0.116], [0.021, 0.103], [0.031, 0.096], [0.049, 0.093], [0.065, 0.084], [0.075, 0.071], [0.079, 0.056], [0.079, 0.048], [0.091, 0.039], [0.1, 0.023], [0.1035, 0]],
};
const ring = (q) => { const r = [...q].reverse(); return [...q, ...r.slice(1).map(([x, y]) => [x, -y]), ...q.slice(1).map(([x, y]) => [-x, -y]), ...r.slice(1, -1).map(([x, y]) => [-x, y])]; };
export const OUTLINE = { round: ring(QUARTER.round), tall: ring(QUARTER.tall) };
// the leaves' middles across the door sheet (0.87 x 1.48 m, from its lower left corner) and the heights of the fields' middles
export const LEAF = [0.215, 0.655], FIELD = { upper: 1.285, middle: 0.755, lower: 0.2 };
// [leaf, field, text, from, far, w, h]
const WORDS = [
  [1, 'upper', 'zarih-door-gift1', () => import('./letters/zarih-door-gift1.js'), GIFT1, 0.24, 0.24],
  [0, 'upper', 'zarih-door-gift2', () => import('./letters/zarih-door-gift2.js'), GIFT2, 0.24, 0.24],
  [1, 'middle', 'zarih-door-fath', () => import('./letters/zarih-door-fath.js'), FATH, 0.24, 0.3],
  [0, 'middle', 'zarih-door-nasr', () => import('./letters/zarih-door-nasr.js'), NASR, 0.24, 0.3],
  [1, 'lower', 'zarih-door-miftah', () => import('./letters/zarih-door-miftah.js'), MIFTAH, 0.24, 0.24],
  [0, 'lower', 'zarih-door-iftah', () => import('./letters/zarih-door-iftah.js'), IFTAH, 0.24, 0.24],
];
// the gilt letters over a door sheet w metres broad whose middle is x = 0, its foot at y0, its face at z
export function enamels(ctx, w, y0, z) {
  const G = new Group(), k = w / 0.87; G.name = 'zarih-door-words';
  for (const [l, f, id, from, far, a, b] of WORDS) { const m = inscription(ctx, { from, far, id, look: 'painted', ground: null, shadow: false, ink: { color: '#e3b65a', metal: 0.45, rough: 0.36 }, edge: ['#4a3413', 0.0006], width: a * k, height: b, frame: [], near: 9, lit: { from: 'above', color: '#ffe2b0', strength: 0.8, out: 0.6, off: 0.4 } }); m.position.set((LEAF[l] - 0.435) * k, y0 + FIELD[f], z + 0.0025); G.add(m); }
  return G;
}
