// The texts over the four colossi of the Gate of All Nations, high on the passage faces: three fields side by side on each jamb, the Old Persian in the middle, the Elamite toward the
// doorway's outer edge, the Babylonian inward. The Old Persian ones are cut here sign by sign, each after its own stone with its own line ends (cuneiform/text-xpa-*.js; NOTES.md "Inscriptions").
// The other two are only ruled: their signs are not read one by one yet, and nothing is made up. Today the stones' long cracks run through them; where no photograph or engraving shows a sign, none is cut.
import { Group } from 'three';
import { textPanel, open } from './cuneiform/panel.js';
import { XPA_NW } from './cuneiform/text-xpa-nw.js';
import { XPA_NE } from './cuneiform/text-xpa-ne.js';
import { XPA_SW } from './cuneiform/text-xpa-sw.js';
import { XPA_SE } from './cuneiform/text-xpa-se.js';
import { taStone } from './tachara-stone.js';

// open cracks, dark, after the plate of 1953 [x, y, half breadth]
const NW = [[[27,66,10],[160,147,26],[544,95,30],[1001,177,12],[1385,125,14],[1606,83,26],[1857,73,22],[2064,177,10],[2182,236,20],[2477,155,10],[2621,95,22]],[[20,466,18],[219,444,24],[366,533,22],[676,488,30],[1001,451,34],[1252,434,8],[1532,474,16],[1872,399,18],[1931,348,20],[2182,232,24],[2610,325,30]],[[20,1364,20],[381,1379,18],[558,1401,20],[1001,1395,8],[1355,1389,8],[1562,1312,8],[2152,1349,8],[2285,1215,14],[2632,1186,10]],[[2123,348,3],[2137,867,4],[2174,1178,4],[2152,1342,14]],[[551,1401,8],[544,1520,4],[647,1683,4],[603,1980,5]]].map(open);
const NE = [[[33,293,16],[391,325,18],[612,190,22],[849,197,10],[1085,190,16]],[[922,308,16],[1159,263,40],[1395,249,42],[1528,167,40],[1768,175,30]],[[1769,27,9],[1777,928,7],[1768,1740,14],[1782,2021,6]],[[21,1176,14],[494,1161,14],[922,1147,18],[1174,1159,18],[1454,1224,6],[1768,1246,4]],[[1779,1349,14],[1957,1349,18],[2119,1334,6],[2400,1297,12],[2555,1290,12]],[[29,1910,12],[287,1866,8],[524,1740,6],[671,1699,4],[937,1733,3],[1233,1763,3]],[[1425,308,14],[1410,529,10],[1366,780,3],[1381,1061,3]],[[1768,1873,14],[1691,1947,16],[1646,2036,10]]].map(open);
export const ruledField = (t, w) => ({ ...t, w, x: [t.x[0], Math.round(w * t.unit) - t.x[0]], up: null, rules: t.rules.map((r) => [r[0], r[0]]), lines: [], lost: '' });

// G: the gate's plan (gate.js), in the gate's own frame; the fields' foot at y0
export function gateTexts(G, complete, y0 = 6.95) {
  const g = new Group(); g.name = 'gate-texts'; const stone = () => taStone({ tone: [0.2, 0.4, 0.2], fresh: complete, seed: 2.3 });
  const size = (t, k = 0.852) => ({ ...t, w: t.w * k, h: t.h * k, unit: t.unit / k });   // 1.5 m broad: a third of the jamb, as on the plate and the engraving
  for (const [s, west, big, cracks] of [[-1, true, XPA_NW, NW], [-1, false, XPA_NE, NE], [1, true, XPA_SW, []], [1, false, XPA_SE, []]]) {
    const t = size(big), N = [0, 0, -s], T = [-s, 0, 0], a = west ? G.xWo : G.xEi, b = west ? G.xWi : G.xEo, mid = (a + b) / 2, z = s * (G.jIn - 0.006), top = y0 + (west ? 0 : 1.1) + t.h, o = { complete, stone, grey: 0, dark: 0.55, from: 55 };
    g.add(textPanel(`gate-text-${s < 0 ? 'n' : 's'}${west ? 'w' : 'e'}`, t, { O: [mid - T[0] * t.w / 2, top, z], T, N }, { ...o, cracks }));
    for (const k of [-1, 1]) { const w = 1.02, f = ruledField(t, w), c = mid + T[0] * k * (t.w / 2 + 0.27 + w / 2); g.add(textPanel('gate-ruled', f, { O: [c - T[0] * w / 2, top, z], T, N }, { ...o, dark: 0 })); }
  }
  return g;
}
export const meta = {
  id: 'persepolis-site/gate-texts', name: { fa: 'نوشته‌های دروازهٔ ملل', en: 'The texts of the Gate of All Nations' }, kind: 'inscription', place: 'persepolis-site', made: 'code', generator: 'src/scenes/persepolis-site/cuneiform/tools/read.py',
  size: { w: 4.9, d: 0.01, h: 1.4 }, sources: ['places/persepolis-site/NOTES.md#inscriptions'], budget: { tris: 160000 },
};
export function build(ctx = {}) { return gateTexts({ xWo: 21.6, xWi: 26.5, xEi: 51.25, xEo: 56.15, jIn: 1.9 }, ctx.era === 'complete', 0.1); }
