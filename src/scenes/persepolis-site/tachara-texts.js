// The Old Persian and Elamite texts of the Tachara besides the one on its western stairs (tachara-text-west.js), each cut sign by sign after its own stone (cuneiform/text-*.js; NOTES.md "Inscriptions"):
//   southText   the middle of the southern stairs' front, between the two files of guards: 25 lines; southElamite: the framed field at the front's eastern end, 25 lines, its lower part broken out
//   antaText    the upper two of the three fields on the western anta's inner face: 15 lines Old Persian, 14 Elamite
//   kuficText   today: the Kufic text of AH 344 on the same doorway's eastern jamb
//   doorTexts   over the king on both jambs of the doorway from the portico into the hall: 6 lines each, nearest the portico, and beside them the same in Elamite
// Their Babylonian neighbours stay plain in their frames until they are read sign by sign too.
import { Group } from 'three';
import { textPanel, textCtx, open } from './cuneiform/panel.js';
import { XPC_S } from './cuneiform/text-xpc-south.js';
import { XPC_W } from './cuneiform/text-xpc-anta.js';
import { DPA_E } from './cuneiform/text-dpa-east.js';
import { DPA_W } from './cuneiform/text-dpa-west.js';
import { XPC_S_EL } from './cuneiform/text-xpc-south-el.js';
import { XPC_W_EL } from './cuneiform/text-xpc-anta-el.js';
import { DPA_E_EL } from './cuneiform/text-dpa-east-el.js';
import { DPA_W_EL } from './cuneiform/text-dpa-west-el.js';
import { KUFIC_344 } from './cuneiform/text-kufic-344.js';

// the joint of the two slabs, open in its upper part; the places where the skin has broken away, both after the plate of 1953
const JOINT = [[[823,-8,8],[820,700,10],[826,950,7],[824,1400,3],[824,2520,2]]].map(open), BROKEN = [[[330,20,60],[400,200,150],[560,420,190],[640,620,150],[600,800,50]],[[1240,30,40],[1330,220,90],[1230,420,80],[1090,560,50]],[[700,1900,40],[520,2020,70],[400,2120,40]],[[1300,380,30],[1420,640,50],[1300,760,30]]];
const POLISHED = [0.4, 0.2];   // as built: on the dark polished stone the matt cuts stand out paler than the face
export const southText = (complete, at) => textPanel('tachara-south', XPC_S, at, { complete, fresh: POLISHED, cracks: JOINT, flakes: BROKEN, grey: 0.4, out: 0.002 });
const fit = (t, k) => ({ ...t, w: t.w * k, h: t.h * k, unit: t.unit / k });   // the frame on the stone is a little narrower than the plate's scale makes it
const down = (at, d) => ({ ...at, O: [at.O[0], at.O[1] - d, at.O[2]] }), along = (at, d) => ({ ...at, O: at.O.map((v, i) => v + at.T[i] * d) });
// where the stone has broken away on both sides of the lower half, after the plate of 1953; the signs there are lost
const FALLEN = [[[60, 1330, 60], [260, 1500, 180], [330, 1750, 200], [420, 1980, 90]], [[1010, 1220, 60], [1180, 1400, 170], [1240, 1650, 190], [1360, 1850, 90]], [[860, -10, 60], [1080, 40, 90], [1400, 20, 90]]];
export const southElamite = (complete, at) => textPanel('tachara-south-elamite', fit(XPC_S_EL, 0.88), at, { complete, fresh: POLISHED, flakes: FALLEN, grey: 0.4, out: 0.002 });
export const antaText = (complete, at) => { const g = new Group(), o = { complete, fresh: POLISHED, dark: 0.35, grey: 0.35, ochre: 0.2 }; g.add(textPanel('tachara-anta', fit(XPC_W, 0.92), at, o), textPanel('tachara-anta-elamite', fit(XPC_W_EL, 0.95), down(at, 0.647), o)); return g; };
export const doorTexts = (complete, east, west) => {      // on the eastern jamb the Elamite stands left of the Old Persian, on the western right of it
  const g = new Group(), o = { complete, fresh: POLISHED, dark: 0.35, grey: 0.35, ochre: 0.3, from: 25 };
  g.add(textPanel('tachara-door-east', DPA_E, east, o), textPanel('tachara-door-west', DPA_W, west, o), textPanel('tachara-door-east-elamite', DPA_E_EL, along(east, -0.026 - DPA_E_EL.w), o), textPanel('tachara-door-west-elamite', DPA_W_EL, along(west, DPA_W.w + 0.026), o)); return g;
};
// today only: the Kufic text a ruler of the 10th century had cut beside the doorway after a campaign, on the southern face of its eastern jamb (how high it stands there: our guess)
export const kuficText = (at) => textPanel('tachara-kufic', KUFIC_344, at, { complete: false, grey: 0.5, ochre: 0.15, dark: 0.25, from: 14 });
export const meta = {
  id: 'persepolis-site/tachara-texts', name: { fa: 'نوشته‌های فارسی باستان و ایلامی تچر', en: 'The Old Persian and Elamite texts of the Tachara' }, kind: 'inscription', place: 'persepolis-site', made: 'code', generator: 'src/scenes/persepolis-site/cuneiform/tools/read.py',
  size: { w: 1.08, d: 0.01, h: 1.67 }, sources: ['places/persepolis-site/NOTES.md#inscriptions'], budget: { tris: 60000 },
};
export function build(ctx = {}) { textCtx(ctx); return southText(ctx.era === 'complete', { O: [-0.54, 1.8, 0], T: [1, 0, 0], N: [0, 0, 1] }); }
