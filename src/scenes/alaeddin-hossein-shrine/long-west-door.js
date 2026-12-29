// The glazed door beside the middle entrance on the west long wall, after 52450736187 (17 Sept 2022; outlines traced on it, 365 pixels a metre in the enlarged copy): brown timber; under the brick arch two dark panes that follow it,
// inside them a second pointed frame with fitted glass in crossing bars (green, white, blue, two brown ones; a row of pointed panes at the foot), a beam, a narrow light of four panes at either side, two leaves.
import { Bag, arch, box, face, moulding } from './kit.js';
import { shared } from './context.js';

export const meta = {
  id: 'alaeddin-hossein-shrine/long-west-door', name: { fa: 'در شیشه‌ای کنار درگاه میانی، دیوار غربی', en: 'Glazed door beside the middle entrance, west wall' },
  kind: 'building-part', place: 'alaeddin-hossein-shrine', made: 'code', size: { w: 2.9, d: 0.3, h: 4.85 },
  sources: ['places/alaeddin-hossein-shrine/NOTES.md#the-west-long-walls-bays-beside-the-middle-entrance-pass-29', 'reference photo 52450736187 (SOURCES.md)'], budget: { tris: 2500 },
};
export const DOOR = { x: 4.36, w: 2.9, y0: 0.001, spring: 3.55, apex: 4.85 };
const P = ([x, y], e = 1) => [DOOR.x + e * (x - 618) / 402, 4.85 - (y - 40) / 330];
const PANES = [['lwGreen', 0, [[618, 208], [700, 256], [620, 312], [535, 256]]], ['lwWhite', 2, [[518, 266], [604, 320], [518, 388], [430, 326]]], ['lwBlue', 0, [[618, 335], [702, 393], [655, 436], [632, 474], [618, 512], [604, 474], [581, 436], [534, 393]]], ['lwPane', 2, [[415, 335], [500, 393], [455, 438], [428, 480], [413, 522], [398, 470], [370, 432], [326, 405]]],
  ['lwGreen', 2, [[520, 416], [566, 452], [594, 496], [606, 548], [428, 548], [440, 496], [468, 452]]], ['lwWhite', 2, [[310, 420], [362, 462], [388, 508], [398, 552], [218, 552], [232, 508], [262, 460]]]];
const SIDE = [[600, 72], [600, 138], [470, 206], [330, 296], [232, 384], [176, 468], [152, 548], [78, 548], [90, 470], [130, 385], [220, 285], [370, 182]], INNER = [[186, 552], [204, 470], [262, 384], [380, 292], [510, 218], [618, 166]];
export function door(S, M) {
  const z = -0.42, { x, w } = DOOR, a = x - w / 2, b = x + w / 2, beam = 3.11, bar = (x0, x1, y0, y1, d = 0.07) => S.add(M.lwWood, box(Math.min(x0, x1), Math.max(x0, x1), y0, y1, z - 0.02, z + d));
  S.add(M.dark, face([[a, 0.02], [b, 0.02], [b, beam], [a, beam]]).translate(0, 0, z - 0.05)); S.add(M.lwWood, face(arch({ ...DOOR, y0: beam }, 14)).translate(0, 0, z)); S.add(M.lwWood, moulding(arch({ ...DOOR, w: w - 0.14, y0: 0.02, apex: DOOR.apex - 0.09 }, 14), 0.08, 0.1).translate(0, 0, z));
  const pane = (m, L, zz, t) => { S.add(M[m], face(L).translate(0, 0, z + zz)); S.add(M.lwWood, moulding(L, t, 0.045, true).translate(0, 0, z)); };
  for (const [m, n, L] of PANES) for (const e of n ? [1, -1] : [1]) pane(m, L.map((p) => P(p, e)), 0.012, 0.028);
  for (const e of [1, -1]) pane('paneDark', SIDE.map((p) => P(p, e)), 0.01, 0.02);
  S.add(M.lwWood, moulding([...INNER.map((p) => P(p, 1)), ...INNER.slice(0, -1).reverse().map((p) => P(p, -1))], 0.07, 0.08).translate(0, 0, z)); bar(a, b, beam, beam + 0.18, 0.1);
  // jambs, side lights, leaves
  for (const e of [-1, 1]) { bar(x + e * 1.06, x + e * 1.19, 0.02, beam, 0.1); bar(x + e * 1.37, x + e * 1.45, 0.02, beam, 0.07); bar(x + e * 1.19, x + e * 1.37, 0.02, 0.62, 0.05); for (const y of [0.62, 1.22, 1.84, 2.46, 3.03]) bar(x + e * 1.19, x + e * 1.37, y, y + 0.06, 0.05); S.add(M.paneDark, face([[x + e * 1.28 - 0.09, 0.6], [x + e * 1.28 + 0.09, 0.6], [x + e * 1.28 + 0.09, 3.08], [x + e * 1.28 - 0.09, 3.08]]).translate(0, 0, z - 0.03));
    bar(x + e * 0.01, x + e * 1.06, 0.03, 0.72, 0.02); for (const v of [0.05, 0.54, 1.03]) bar(x + e * v - 0.035, x + e * v + 0.035, 0.03, beam, 0.045); for (const y of [0.72, 1.62, 2.4]) bar(x + e * 0.05, x + e * 1.06, y, y + 0.05, 0.04); S.add(M.gold, box(x + e * 0.1 - 0.012, x + e * 0.1 + 0.012, 1.0, 1.22, z + 0.05, z + 0.085)); }
  S.add(M.plinth, box(a - 0.02, b + 0.02, 0, 0.05, z - 0.02, 0.12));
}
export function build(ctx) { const S = new Bag(); door(S, shared(ctx).M); return S.group(); }
