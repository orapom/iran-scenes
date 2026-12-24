// The texts near the ends of the wings of the Apadana's two stairways, in fields as high as the three rows of figures (the report of 1953, p. 82, plates 21 and 60; NOTES.md "Inscriptions"):
//   eastern stairs   southern wing Old Persian, 30 lines, cut here sign by sign; northern wing Elamite, 18 lines, cut here too, and under it the Babylonian: only ruled until it is read sign by sign too
//   northern stairs  western wing Old Persian: today the 25 lines that stand (the slab with the first five is lost), as built all 30, those five after the same text on the eastern stairs;
//                    eastern wing: the field was left blank in antiquity, and so were the middle fields of both stairs
import { Group } from 'three';
import { textPanel, textCtx, open } from './cuneiform/panel.js';
import { ruledField } from './gate-texts.js';
import { XPB_E } from './cuneiform/text-xpb-east.js';
import { XPB_E_EL } from './cuneiform/text-xpb-east-el.js';
import { XPB_N } from './cuneiform/text-xpb-north.js';
import { apaComplete, apaRowLight } from './apadana-stone.js';

// cracks and joints after the plates [x, y, half breadth]
const EAST = [[[640, -20, 6], [470, 300, 6], [400, 470, 12]], [[740, 700, 12], [735, 960, 5], [738, 3000, 3]], [[1060, 560, 4], [1062, 900, 5], [1120, 1500, 3], [1200, 2300, 4]], [[1462, -20, 7], [1462, 460, 7]]].map(open);
const BROKEN = [[[380, 430, 40], [560, 560, 150], [700, 640, 120], [830, 700, 60]], [[60, 2380, 40], [180, 2560, 90], [330, 2700, 120], [420, 2900, 90]], [[840, 2560, 30], [930, 2700, 60], [980, 2860, 50]]];
const NORTH = [[[380, 40, 2], [560, 1070, 3], [800, 1190, 14], [870, 1210, 10]], [[1180, 850, 4], [1260, 930, 8], [1390, 960, 14], [1690, 960, 16]], [[1400, 2360, 12], [1560, 2420, 16], [1700, 2440, 8]]].map(open);

// the gap between two courses through lines 8 and 9, and the joint and crack of the upper one
const ELAMITE = [[[-10, 822, 14], [400, 830, 12], [900, 818, 16], [1500, 820, 15], [2300, 826, 13]], [[1478, -10, 5], [1482, 800, 5]], [[880, 1220, 14], [780, 1330, 5], [560, 1600, 4], [480, 1800, 2]]].map(open);

// side 'east' | 'north' (apadana-stair.js), s the wing (its own frame: z = s * |z|), at { X, a, b (|z| of the field), y0, h }
export function apadanaText(side, s, complete, { X, a, b, y0, h }) {
  const own = side === 'east' ? s > 0 : s < 0; if (!own && side !== 'east') return null;
  const e = side === 'east', N = [1, 0, 0], T = [0, 0, -1], mid = s * (a + b) / 2, o = { complete, light: complete ? (m) => apaComplete(m) : apaRowLight, grey: complete ? 0 : 0.35, ochre: 0.45, dark: 0.35, from: 50, bright: 1.45, shadow: true };
  const put = (n, t, down, q) => textPanel(`apadana-${side}-${n}`, t, { O: [X, y0 + h - 0.12 - down, mid + t.w / 2], T, N }, { ...o, ...q });
  if (own) return put('text', e || complete ? XPB_E : XPB_N, !e && !complete ? 5 * 0.0701 : 0, { cracks: e ? EAST : NORTH, flakes: e ? BROKEN : [] });
  // the northern wing of the eastern stairs: Elamite, and a hand's breadth under it the field of the Babylonian, 19 lines
  const g = new Group(), k = XPB_E.w / XPB_E_EL.w, el = { ...XPB_E_EL, w: XPB_E.w, h: XPB_E_EL.h * k, unit: XPB_E_EL.unit / k }, r = XPB_E.rules.slice(0, 20), f = ruledField({ ...XPB_E, rules: r }, XPB_E.w);
  g.add(put('elamite', el, 0, { cracks: ELAMITE }), put('ruled', { ...f, h: (r[19][0] + r[0][0]) / XPB_E.unit }, el.h + 0.07, { dark: 0 })); return g;
}
export const meta = {
  id: 'persepolis-site/apadana-texts', name: { fa: 'نوشته‌های پلکان آپادانا', en: 'The texts of the Apadana\'s stairs' }, kind: 'inscription', place: 'persepolis-site', made: 'code', generator: 'src/scenes/persepolis-site/cuneiform/tools/read.py',
  size: { w: 1.26, d: 0.01, h: 2.11 }, sources: ['places/persepolis-site/NOTES.md#inscriptions'], budget: { tris: 60000 },
};
export function build(ctx = {}) { textCtx(ctx); return apadanaText('east', 1, ctx.era === 'complete', { X: 0, a: -0.63, b: 0.63, y0: 0, h: 2.3 }); }
