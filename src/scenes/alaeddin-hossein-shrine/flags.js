// The flags before the front (photos bl07, bl08, nd15; NOTES.md, "Flags and banners"): the national flag in the middle, on a tall pole in the court, a plain green one on
// either side. Cloth, poles and wind are the shared ones (src/lib/flags.js), the national flag the official drawing of src/lib/flag.js.
import { CanvasTexture, Group, SRGBColorSpace } from 'three';
import { flagpole } from '../../lib/flags.js';
import { draw } from '../../lib/script/ink.js';
import * as GREETING from './letters/greeting.js';
import { slimEmblem } from './sign-letters.js';

export const meta = {
  id: 'alaeddin-hossein-shrine/flags', name: { fa: 'پرچم‌ها', en: 'Flags' },
  kind: 'prop', place: 'alaeddin-hossein-shrine', made: 'code',
  size: { w: 18, d: 3, h: 9.4 },
  sources: ['places/alaeddin-hossein-shrine/NOTES.md#flags-and-banners', 'reference photos bl07, bl08, nd15, os1572 (SOURCES.md)', 'src/scenes/alaeddin-hossein-shrine/letters/sign-type-notes.txt', 'src/lib/flags/README.md'],
  budget: { tris: 9000, textures: 1 },
};
// The flag over the dome (finial.js; os1801 of Jan 2025 near and flying, 5104-1, 147-1): dark satin green, in ochre the shrine's sign, «آستان» as a dome under an open arch, under it the greeting that also stands
// in red on the roof, in the same hand (letters/greeting.draw). On os1801 all of it is read but «ین حس», which lies in a fold (NOTES.md P29-35).
let cloth = null;
function shrineTexture() {
  if (cloth) return cloth; const W = 1024, H = 780, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'), gold = '#c2ac48'; g.fillStyle = '#12603f'; g.fillRect(0, 0, W, H);
  let a = 57; const r = () => { a = (a * 48271) % 2147483647; return a / 2147483647; }; for (let i = 0; i < H; i += 2) { g.fillStyle = `rgba(${r() < 0.5 ? '0,0,0' : '255,255,255'},${0.03 * r()})`; g.fillRect(0, i, W, 2); }
  g.fillStyle = '#2b7d58'; g.fillRect(W - 12, 0, 12, H);
  slimEmblem(g, W * 0.4, H * 0.17, H * 0.43, gold); const l = GREETING.LINES.greeting, s = W * 0.74 / l.w; draw(g, GREETING, 'greeting', W * 0.1, H * 0.66, l.w * s, l.h * s, { ink: gold, edge: [gold, 0.6], signs: null });
  cloth = new CanvasTexture(c); cloth.colorSpace = SRGBColorSpace; cloth.anisotropy = 8; cloth.userData.shared = true; return cloth;
}
export const SHRINE_FLAG = { ratio: 2.4 / 1.9, look: () => ({ map: shrineTexture(), back: 'same', thru: 0.45, hem: 0.014, hemEnd: 0.02, hoist: 0, thread: '#2b7d58', stitch: 0.4, crease: 0.2 }) };   // domeFlag(ctx, { design: SHRINE_FLAG, ... })
export function build(ctx) {
  const L = [flagpole(ctx, { design: 'iran', w: 2.6, calm: 0.35, at: [[-1.6, 0, 31.6]], pole: { h: 9, kind: 'steel', finial: 'ball' } }), flagpole(ctx, { design: 'green', w: 2, h: 1.25, calm: 0.35, at: [[-10.6, 0, 31.2], [6.2, 0, 31.4]], pole: { h: 8.2, kind: 'steel', finial: 'ball' } })];
  const G = new Group(); G.name = 'flags'; G.add(...L); return G;   // each has its own userData.update, which the scene finds
}
