// The texts near the ends of the wings of the Apadana's two stairways, in fields as high as the three rows of figures (the report of 1953, p. 82, plates 21 and 60; NOTES.md "Inscriptions"):
//   eastern stairs   southern wing Old Persian, 30 lines, cut here sign by sign; northern wing Elamite and Babylonian together: only ruled until they are read sign by sign too
//   northern stairs  western wing Old Persian: today the 25 lines that stand (the slab with the first five is lost), as built all 30, those five after the same text on the eastern stairs;
//                    eastern wing: the field was left blank in antiquity, and so were the middle fields of both stairs
import { textPanel, open } from './cuneiform/panel.js';
import { ruledField } from './gate-texts.js';
import { XPB_E } from './cuneiform/text-xpb-east.js';
import { XPB_N } from './cuneiform/text-xpb-north.js';
import { skinBase } from './cuneiform/cut.js';
import { apaMaterial, apaRowLight } from './apadana-stone.js';

// cracks and joints after the plates [x, y, half breadth]
const EAST = [[[640, -20, 6], [470, 300, 6], [400, 470, 12]], [[740, 700, 12], [735, 960, 5], [738, 3000, 3]], [[1060, 560, 4], [1062, 900, 5], [1120, 1500, 3], [1200, 2300, 4]], [[1462, -20, 7], [1462, 460, 7]]].map(open);
const BROKEN = [[[380, 430, 40], [560, 560, 150], [700, 640, 120], [830, 700, 60]], [[60, 2380, 40], [180, 2560, 90], [330, 2700, 120], [420, 2900, 90]], [[840, 2560, 30], [930, 2700, 60], [980, 2860, 50]]];
const NORTH = [[[380, 40, 2], [560, 1070, 3], [800, 1190, 14], [870, 1210, 10]], [[1180, 850, 4], [1260, 930, 8], [1390, 960, 14], [1690, 960, 16]], [[1400, 2360, 12], [1560, 2420, 16], [1700, 2440, 8]]].map(open);

// side 'east' | 'north' (apadana-stair.js), s the wing (its own frame: z = s * |z|), at { X, a, b (|z| of the field), y0, h, look: how the wall's stone is made }
export function apadanaText(side, s, complete, { X, a, b, y0, h, look = {} }) {
  const own = side === 'east' ? s > 0 : s < 0; if (!own && side !== 'east') return null;
  const e = side === 'east', t0 = e ? XPB_E : XPB_N, t = own ? (complete ? XPB_E : t0) : ruledField(XPB_E, XPB_E.w), N = [1, 0, 0], T = [0, 0, -1], mid = s * (a + b) / 2, up = own && !e && !complete ? 5 * 0.0701 : 0;
  return textPanel(`apadana-${side}-text`, t, { O: [X, y0 + h - 0.12 - up, mid + t.w / 2], T, N },
    { complete, stone: () => apaMaterial('carved', { seed: 1.3, fresh: complete, stair: true, ...look }), skin: () => apaRowLight(skinBase()), grey: complete ? 0 : 0.35, ochre: 0.45, dark: own ? 0.35 : 0, cracks: own ? (e ? EAST : NORTH) : [], flakes: own && e ? BROKEN : [], from: 50 });
}
export const meta = {
  id: 'persepolis-site/apadana-texts', name: { fa: 'نوشته‌های پلکان آپادانا', en: 'The texts of the Apadana\'s stairs' }, kind: 'inscription', place: 'persepolis-site', made: 'code', generator: 'src/scenes/persepolis-site/cuneiform/tools/read.py',
  size: { w: 1.26, d: 0.01, h: 2.11 }, sources: ['places/persepolis-site/NOTES.md#inscriptions'], budget: { tris: 60000 },
};
export function build(ctx = {}) { return apadanaText('east', 1, ctx.era === 'complete', { X: 0, a: -0.63, b: 0.63, y0: 0, h: 2.3 }); }
