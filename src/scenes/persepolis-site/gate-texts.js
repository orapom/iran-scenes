// The texts over the four colossi of the Gate of All Nations, high on the passage faces: three fields side by side on each jamb, the Old Persian in the middle, the Elamite toward the
// doorway's outer edge, the Babylonian inward. The Old Persian and the Elamite ones are cut here sign by sign, each after its own stone (cuneiform/text-xpa-*.js; NOTES.md "Inscriptions").
// The Babylonian is only ruled: its signs are not read one by one yet, and nothing is made up. Today the stones' long cracks run through them; where no photograph or engraving shows a sign, none is cut.
import { Group } from 'three';
import { textPanel, textCtx, seam } from './cuneiform/panel.js';
import { gateLight } from './gate-stone.js';
import { XPA_NW } from './cuneiform/text-xpa-nw.js';
import { XPA_NE } from './cuneiform/text-xpa-ne.js';
import { XPA_SW } from './cuneiform/text-xpa-sw.js';
import { XPA_SE } from './cuneiform/text-xpa-se.js';
import { XPA_NW_EL } from './cuneiform/text-xpa-nw-el.js';
import { XPA_NE_EL } from './cuneiform/text-xpa-ne-el.js';
import { XPA_SW_EL } from './cuneiform/text-xpa-sw-el.js';
import { XPA_SE_EL } from './cuneiform/text-xpa-se-el.js';

// the long cracks after the plate of 1953; pale filling and thin dark lines after the photographs goan1 and xerx [x, y, half breadth]
const NW = [[[27,66,10],[160,147,26],[544,95,30],[1001,177,12],[1385,125,14],[1606,83,26],[1857,73,22],[2064,177,10],[2182,236,20],[2477,155,10],[2621,95,22]],[[20,466,18],[219,444,24],[366,533,22],[676,488,30],[1001,451,34],[1252,434,8],[1532,474,16],[1872,399,18],[1931,348,20],[2182,232,24],[2610,325,30]],[[20,1364,20],[381,1379,18],[558,1401,20],[1001,1395,8],[1355,1389,8],[1562,1312,8],[2152,1349,8],[2285,1215,14],[2632,1186,10]],[[2123,348,3],[2137,867,4],[2174,1178,4],[2152,1342,14]],[[551,1401,8],[544,1520,4],[647,1683,4],[603,1980,5]]].flatMap(seam);
const NE = [[[33,293,16],[391,325,18],[612,190,22],[849,197,10],[1085,190,16]],[[922,308,16],[1159,263,40],[1395,249,42],[1528,167,40],[1768,175,30]],[[1769,27,9],[1777,928,7],[1768,1740,14],[1782,2021,6]],[[21,1176,14],[494,1161,14],[922,1147,18],[1174,1159,18],[1454,1224,6],[1768,1246,4]],[[1779,1349,14],[1957,1349,18],[2119,1334,6],[2400,1297,12],[2555,1290,12]],[[29,1910,12],[287,1866,8],[524,1740,6],[671,1699,4],[937,1733,3],[1233,1763,3]],[[1425,308,14],[1410,529,10],[1366,780,3],[1381,1061,3]],[[1768,1873,14],[1691,1947,16],[1646,2036,10]]].flatMap(seam);
const NW_EL = [[[0, 405, 16], [240, 408, 16], [430, 330, 12], [560, 385, 14], [660, 408, 22], [840, 378, 10], [1010, 340, 5]], [[0, 610, 14], [200, 525, 22], [430, 492, 18], [560, 520, 14], [700, 592, 14], [880, 600, 18], [990, 545, 14], [1070, 640, 26], [1260, 655, 34], [1500, 620, 20], [1760, 585, 10]], [[0, 1580, 14], [180, 1530, 26], [400, 1490, 34], [730, 1500, 30]], [[735, 1390, 16], [735, 1500, 12], [730, 1700, 10], [700, 2000, 8]], [[740, 1590, 14], [900, 1625, 26], [1080, 1690, 36], [1160, 1640, 30]], [[1100, 1850, 10], [1330, 1880, 22], [1760, 1970, 30]], [[1500, 640, 10], [1490, 1100, 7], [1500, 1400, 5]]].flatMap(seam);
const NE_EL = [[[935, 30, 14], [905, 150, 10], [890, 500, 7], [880, 620, 7], [815, 720, 20], [812, 880, 12], [832, 1080, 20]], [[0, 1165, 12], [250, 1152, 8], [650, 1168, 8], [830, 1130, 30], [1000, 1092, 40], [1240, 1076, 34], [1480, 1100, 22], [1850, 1162, 14]], [[0, 1735, 14], [270, 1712, 26], [520, 1718, 26], [880, 1690, 20], [1230, 1668, 5], [1640, 1655, 16], [1850, 1682, 6]], [[510, 1700, 12], [540, 1590, 6], [530, 1500, 4], [640, 1390, 5]]].flatMap(seam);
export const ruledField = (t, w) => ({ ...t, w, x: [t.x[0], Math.round(w * t.unit) - t.x[0]], up: null, rules: t.rules.map((r) => [r[0], r[0]]), lines: [], lost: '' });

// G: the gate's plan (gate.js), in the gate's own frame; the fields' foot at y0
export function gateTexts(G, complete, y0 = 6.95) {
  const g = new Group(); g.name = 'gate-texts';
  const size = (t, k = 0.852) => ({ ...t, w: t.w * k, h: t.h * k, unit: t.unit / k });   // 1.5 m broad: a third of the jamb, as on the plate and the engraving
  for (const [s, west, big, el, cracks, elCracks] of [[-1, true, XPA_NW, XPA_NW_EL, NW, NW_EL], [-1, false, XPA_NE, XPA_NE_EL, NE, NE_EL], [1, true, XPA_SW, XPA_SW_EL, [], []], [1, false, XPA_SE, XPA_SE_EL, [], []]]) {
    const t = size(big), N = [0, 0, -s], T = [-s, 0, 0], a = west ? G.xWo : G.xEi, b = west ? G.xWi : G.xEo, mid = (a + b) / 2, z = s * (G.jIn - 0.006), top = y0 + (west ? 0 : 1.1) + t.h, o = { complete, light: (m) => gateLight(m, { fresh: complete }), shadow: true, grey: 0, dark: 0.55, from: 55 };
    g.add(textPanel(`gate-text-${s < 0 ? 'n' : 's'}${west ? 'w' : 'e'}`, t, { O: [mid - T[0] * t.w / 2, top, z], T, N }, { ...o, cracks }));
    for (const k of [-1, 1]) { const elam = k === (west ? -1 : 1) * T[0], f = elam ? size(el, t.h / el.h) : ruledField(t, 1.02), w = f.w, c = mid + T[0] * k * (t.w / 2 + 0.27 + w / 2);
      g.add(textPanel(elam ? 'gate-elamite' : 'gate-ruled', f, { O: [c - T[0] * w / 2, top, z], T, N }, { ...o, ...(elam ? { cracks: elCracks } : { dark: 0 }) })); }
  }
  return g;
}
export const meta = {
  id: 'persepolis-site/gate-texts', name: { fa: 'نوشته‌های دروازهٔ ملل', en: 'The texts of the Gate of All Nations' }, kind: 'inscription', place: 'persepolis-site', made: 'code', generator: 'src/scenes/persepolis-site/cuneiform/tools/read.py',
  size: { w: 4.9, d: 0.01, h: 1.4 }, sources: ['places/persepolis-site/NOTES.md#inscriptions'], budget: { tris: 160000 },
};
export function build(ctx = {}) { textCtx(ctx); return gateTexts({ xWo: 21.6, xWi: 26.5, xEi: 51.25, xEo: 56.15, jIn: 1.9 }, ctx.era === 'complete', 0.1); }
