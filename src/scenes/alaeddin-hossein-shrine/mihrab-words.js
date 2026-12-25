// The end of the band round the mosque's prayer niche, the metre over its left foot: «... النار هم فيها خالدون» (2:257) and «صدق الله العلي العظيم وصدق رسوله النبي الكريم», white on navy, drawn after os0101 and os1579
// (letters/mihrab-frame.draw, its reading in mihrab-frame-notes.txt). The line runs down the arm, the letters' tops outward. Yellow, pale blue, green and red fill some of the letters' eyes, each where the photo has it.
// The rest of the band (2:255 to 257 up to there) is too small on every photo to be drawn letter by letter: its ground stands alone.
import { Group } from 'three';
import { inscription } from '../../lib/script/inscription.js';
import { quads } from './kit.js';
import { canvas, tex } from './sheets.js';
import FAR from './letters/mihrab-frame.far.js';

export const W = 0.996, H = 0.332;
export const meta = {
  id: 'alaeddin-hossein-shrine/mihrab-words', name: { fa: 'پایان کتیبهٔ دور محراب مسجد', en: "End of the band round the mosque's prayer niche" },
  kind: 'inscription', place: 'alaeddin-hossein-shrine', made: 'code', size: { w: H, d: 0.01, h: W },
  sources: ['places/alaeddin-hossein-shrine/NOTES.md#pass-25', 'reference photos os0101, os1579, eitaa-3023-1, eitaa-3023-2 (SOURCES.md)'], budget: { tris: 4, textures: 1 },
};
const COL = { y: '#d9a32c', b: '#86b4d6', g: '#2c6b3a', r: '#a8443c' };
// outlines in thousandths of the field's height, x from the band's end
const EYES = [
['y', '2675,120 2666,122 2644,179 2644,214 2679,205 2698,184 2694,147'],
['y', '1167,88 1165,107 1169,111 1197,118 1208,115 1208,105 1191,81 1176,81'],
['y', '1051,720 1021,720 976,742 953,771 951,793 955,805 968,816 979,816 1034,782 1054,752 1056,735'],
['y', '1782,774 1771,769 1722,773 1660,799 1659,812 1692,814 1750,805 1779,791'],
['y', '2287,577 2278,577 2218,635 2193,671 2195,682 2278,677 2278,641 2289,594'],
['b', '2651,88 2640,88 2597,133 2572,182 2565,207 2565,224 2615,222 2621,218 2621,184 2634,143 2655,105'],
['b', '1171,718 1171,729 1220,771 1236,765 1257,742 1257,729 1244,722 1212,716'],
['b', '2341,711 2225,714 2223,729 2250,748 2287,754 2310,748 2330,735 2341,722'],
['g', '1096,427 1083,419 1060,419 1030,430 994,457 979,474 979,487 1015,481 1075,459 1092,444'],
['g', '1546,502 1548,517 1582,555 1591,555 1642,513 1638,502'],
['g', '2182,906 2201,908 2308,880 2311,868 2268,855 2210,855 2193,870'],
['g', '2263,229 2266,267 2280,286 2308,286 2323,278 2323,271 2295,254 2274,227'],
['r', '1195,423 1193,447 1214,449 1216,438 1208,423'],
['r', '510,171 514,190 529,194 527,175 522,169'],
['r', '146,419 141,425 144,449 167,449 176,438 176,419']
];
let sheet = null;
// the navy field under the letters, their coloured eyes on it
export function ground() { if (sheet) return sheet; const k = 0.5, [c, g] = canvas(3000 * k, 1000 * k); g.fillStyle = '#23275a'; g.fillRect(0, 0, c.width, c.height); for (const [q, l] of EYES) { g.fillStyle = COL[q]; g.beginPath(); for (const p of l.split(' ')) { const [x, y] = p.split(',').map(Number); g.lineTo(x * k, y * k); } g.fill(); } return (sheet = tex(c, false)); }
// flat, its middle at the origin, the line level
export function plate() { const a = W / 2, b = H / 2; return quads([[[-a, -b, 0], [a, -b, 0], [a, b, 0], [-a, b, 0], [0, 0, 1], [[0, 0], [1, 0], [1, 1], [0, 1]]]]); }
export function words(ctx, material) { const m = inscription(ctx, { from: () => import('./letters/mihrab-frame.js'), far: FAR, id: 'mihrab-frame', look: 'painted', shadow: false, ...(material && { material }), ink: '#dfe2ea', ground: null, frame: [], width: W, height: H, near: 14, rough: 0.35 }); m.position.z = 0.002; const G = new Group(); G.name = 'mihrab-words'; G.add(m); return G; }
