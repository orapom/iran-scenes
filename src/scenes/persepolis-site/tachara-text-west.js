// The Old Persian text on the front of the Tachara's western stair, between the two files of servants: a field 0.84 x 1.82 m, 35 ruled lines, cut wedge by wedge.
// Words, edition, photographs and what is still ours: places/persepolis-site/NOTES.md "Inscriptions"; the signs: cuneiform/. Today the crack of the photographs runs down through it,
// filled with pale mortar, and a few signs beside it are gone; as built it is whole (what the crack has taken is given as the edition reads it).
import { textPanel } from './cuneiform/panel.js';
import { A3PA } from './cuneiform/text-a3pa.js';
import { taStone, TONE } from './tachara-stone.js';

// the crack, from the top edge down [x, y, half breadth] in half millimetres, and the flaked places beside it (measured on the photographs laid flat)
const CRACK = [[545, -10, 40], [530, 60, 30], [476, 160, 24], [431, 210, 21], [404, 300, 15], [350, 400, 13], [327, 500, 9], [282, 600, 8], [250, 700, 12], [237, 775, 26], [205, 800, 18], [174, 840, 11], [142, 930, 6], [133, 1030, 9], [133, 1090, 20],
  [160, 1180, 40], [183, 1260, 34], [187, 1360, 16], [201, 1450, 12], [210, 1550, 8], [214, 1625, 2]];
// its thin branches: to the right from line 8, and one across lines 10 and 11
const BRANCHES = [[[258, 770, 5], [290, 800, 7], [322, 870, 6], [345, 960, 5], [340, 1010, 9], [352, 1060, 4]], [[620, 960, 2], [680, 975, 4], [735, 990, 5], [800, 1005, 3], [870, 1020, 3], [930, 1062, 4], [958, 1090, 2]], [[8, 878, 2], [70, 884, 3], [150, 896, 3]]];
const FLAKES = [[[412, 62, 40], [408, 100, 82], [420, 158, 60]], [[606, 60, 60], [600, 110, 78], [600, 158, 40]], [[512, 232, 40], [522, 300, 70], [512, 356, 30]], [[392, 356, 30], [398, 400, 46], [384, 452, 20]], [[250, 160, 40], [240, 230, 60], [250, 330, 60], [260, 420, 34]], [[330, 60, 40], [326, 110, 60], [318, 160, 30]]];
const LOST = ['0,3', '0,4', '2,5', '3,3'];   // not to be seen on any photograph of today

export const westText = (era, at) => textPanel('tachara-west', A3PA, at, { complete: era === 'complete', stone: () => taStone({ tone: TONE.tachara, fresh: era === 'complete', seed: 1.7 }), cracks: [CRACK, ...BRANCHES], flakes: FLAKES, lost: LOST });
export const meta = {
  id: 'persepolis-site/tachara-text-west', name: { fa: 'نوشتهٔ پلکان غربی تچر', en: 'The text of the Tachara\'s western stair' }, kind: 'inscription', place: 'persepolis-site', made: 'code', generator: 'src/scenes/persepolis-site/cuneiform/tools/align.py',
  size: { w: 0.84, d: 0.01, h: 1.82 }, sources: ['places/persepolis-site/NOTES.md#inscriptions'], budget: { tris: 40000 },
};
export function build(ctx = {}) { return westText(ctx.era, { O: [-0.42, 1.9, 0], T: [1, 0, 0], N: [0, 0, 1] }); }
