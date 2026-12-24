// The flags before the front (photos bl07, bl08, nd15; NOTES.md, "Flags and banners"): the national flag in the middle, on a tall pole in the court, a plain green one on
// either side. Cloth, poles and wind are the shared ones (src/lib/flags.js), the national flag the official drawing of src/lib/flag.js.
import { CanvasTexture, Group, SRGBColorSpace } from 'three';
import { flagpole } from '../../lib/flags.js';
import { draw } from '../../lib/script/ink.js';
import { FORMS, LINES } from './letters/greeting.js';
import { emblem } from './sign-letters.js';

export const meta = {
  id: 'alaeddin-hossein-shrine/flags', name: { fa: 'پرچم‌ها', en: 'Flags' },
  kind: 'prop', place: 'alaeddin-hossein-shrine', made: 'code',
  size: { w: 18, d: 3, h: 9.4 },
  sources: ['places/alaeddin-hossein-shrine/NOTES.md#flags-and-banners', 'reference photos bl07, bl08, nd15, os1572 (SOURCES.md)', 'src/scenes/alaeddin-hossein-shrine/letters/sign-type-notes.txt', 'src/lib/flags/README.md'],
  budget: { tris: 9000, textures: 1 },
};
// The flag over the dome (dome.js; the channel's pictures 5104-1 and 147-1, os1572): green, a lighter hem, in the middle in ochre the shrine's sign, «آستان» as a dome under an open arch, under it one line of small nastaliq,
// «السلام علیک یا سید ...». The rest of the line lies in the folds on every picture: only the part that is read stands here, in the letters of the greeting on the roof (letters/greeting.draw), and the cloth after it is bare.
let cloth = null;
function shrineTexture() {
  if (cloth) return cloth; const W = 1024, H = 780, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'), gold = '#d9a93f'; g.fillStyle = '#17693c'; g.fillRect(0, 0, W, H);
  let a = 57; const r = () => { a = (a * 48271) % 2147483647; return a / 2147483647; }; for (let i = 0; i < H; i += 2) { g.fillStyle = `rgba(${r() < 0.5 ? '0,0,0' : '255,255,255'},${0.03 * r()})`; g.fillRect(0, i, W, 2); }
  g.fillStyle = '#5fae74'; g.fillRect(0, 0, 40, H); for (const q of [[0, 0, W, 12], [0, H - 12, W, 12], [W - 14, 0, 14, H]]) g.fillRect(...q);
  emblem(g, W * 0.52, H * 0.14, H * 0.44, (q, p) => { q.fillStyle = q.strokeStyle = gold; q.fill(p); q.lineWidth = 14; q.lineJoin = 'round'; q.stroke(p); });
  // forms 0 to 14 of the greeting: «السلام علیک یا سید», x 952 to 1569 of its 1600
  const l = LINES.greeting, T = { FORMS, LINES: { read: { ...l, g: l.g.filter((_, i) => l.g[i - i % 3] <= 14) } } }, s = 0.72; draw(g, T, 'read', W * 0.92 - 1569 * s, H * 0.6, l.w * s, l.h * s, { ink: gold, edge: [gold, 0.8], signs: null });
  cloth = new CanvasTexture(c); cloth.colorSpace = SRGBColorSpace; cloth.anisotropy = 8; cloth.userData.shared = true; return cloth;
}
export const SHRINE_FLAG = { ratio: 2.3 / 1.75, look: () => ({ map: shrineTexture(), back: 'same', thru: 0.45, hem: 0.014, hemEnd: 0.02, hoist: 0, thread: '#5fae74', stitch: 0.4, crease: 0.2 }) };   // domeFlag(ctx, { design: SHRINE_FLAG, ... })
export function build(ctx) {
  const L = [flagpole(ctx, { design: 'iran', w: 2.6, calm: 0.35, at: [[-1.6, 0, 31.6]], pole: { h: 9, kind: 'steel', finial: 'ball' } }), flagpole(ctx, { design: 'green', w: 2, h: 1.25, calm: 0.35, at: [[-10.6, 0, 31.2], [6.2, 0, 31.4]], pole: { h: 8.2, kind: 'steel', finial: 'ball' } })];
  const G = new Group(); G.name = 'flags'; G.add(...L); return G;   // each has its own userData.update, which the scene finds
}
