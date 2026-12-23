// The Old Persian texts of the Tachara besides the one on its western stairs (tachara-text-west.js), each cut sign by sign after its own stone (cuneiform/text-*.js; NOTES.md "Inscriptions"):
//   southText   the middle of the southern stairs' front, between the two files of guards: 25 lines
//   antaText    the uppermost of the three fields on the western anta's inner face: 15 lines
//   kuficText   today: the Kufic text of AH 344 on the same doorway's eastern jamb
//   doorTexts   over the king on both jambs of the doorway from the portico into the hall: 6 lines each, nearest the portico
// Their Elamite and Babylonian neighbours stay plain in their frames until they are read sign by sign too.
import { Group } from 'three';
import { textPanel, open } from './cuneiform/panel.js';
import { XPC_S } from './cuneiform/text-xpc-south.js';
import { XPC_W } from './cuneiform/text-xpc-anta.js';
import { DPA_E } from './cuneiform/text-dpa-east.js';
import { DPA_W } from './cuneiform/text-dpa-west.js';
import { KUFIC_344 } from './cuneiform/text-kufic-344.js';
import { taStone, TONE } from './tachara-stone.js';

const stone = (complete, tone) => () => taStone({ tone, fresh: complete, seed: 1.7 });
// the joint of the two slabs, open in its upper part; the places where the skin has broken away, both after the plate of 1953
const JOINT = [[[823,-8,8],[820,700,10],[826,950,7],[824,1400,3],[824,2520,2]]].map(open), BROKEN = [[[330,20,60],[400,200,150],[560,420,190],[640,620,150],[600,800,50]],[[1240,30,40],[1330,220,90],[1230,420,80],[1090,560,50]],[[700,1900,40],[520,2020,70],[400,2120,40]],[[1300,380,30],[1420,640,50],[1300,760,30]]];
export const southText = (complete, at) => textPanel('tachara-south', XPC_S, at, { complete, stone: stone(complete, TONE.tachara), cracks: JOINT, flakes: BROKEN, grey: 0.4, out: 0.002 });
const fit = (t, k) => ({ ...t, w: t.w * k, h: t.h * k, unit: t.unit / k });   // the frame on the stone is a little narrower than the plate's scale makes it
export const antaText = (complete, at) => textPanel('tachara-anta', fit(XPC_W, 0.92), at, { complete, stone: stone(complete, TONE.frames), grey: 0.35, ochre: 0.2 });
export const doorTexts = (complete, east, west) => { const g = new Group(), o = { complete, stone: stone(complete, TONE.frames), grey: 0.35, ochre: 0.3, from: 25 }; g.add(textPanel('tachara-door-east', DPA_E, east, o), textPanel('tachara-door-west', DPA_W, west, o)); return g; };
// today only: the Kufic text a ruler of the 10th century had cut beside the doorway after a campaign, on the southern face of its eastern jamb (how high it stands there: our guess)
export const kuficText = (at) => textPanel('tachara-kufic', KUFIC_344, at, { complete: false, stone: stone(false, TONE.frames), grey: 0, dark: 0, from: 14 });
export const meta = {
  id: 'persepolis-site/tachara-texts', name: { fa: 'نوشته‌های فارسی باستان تچر', en: 'The Old Persian texts of the Tachara' }, kind: 'inscription', place: 'persepolis-site', made: 'code', generator: 'src/scenes/persepolis-site/cuneiform/tools/read.py',
  size: { w: 1.08, d: 0.01, h: 1.67 }, sources: ['places/persepolis-site/NOTES.md#inscriptions'], budget: { tris: 60000 },
};
export function build(ctx = {}) { return southText(ctx.era === 'complete', { O: [-0.54, 1.8, 0], T: [1, 0, 0], N: [0, 0, 1] }); }
