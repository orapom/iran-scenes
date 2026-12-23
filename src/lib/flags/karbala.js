// The flag over the dome of Imam Husayn at Karbala: «يا حسين», white on red through the year, red on black in Muharram and Safar; 385 x 300 cm. The letters are
// drawn after the black flag as photographed close by day (places/bayn-al-haramayn/SOURCES.md, ho110), its slope and folds taken out; the red one carries
// the same words in the same hand (p02, p04). Sewn on both faces, so it reads properly from both sides.
import { CanvasTexture, SRGBColorSpace } from 'three';
import { domeFlag } from './dome.js';

export const meta = {
  id: 'shared/karbala-dome-flag', name: { fa: 'پرچم گنبد کربلا', en: 'The flag of the dome at Karbala' }, kind: 'inscription', place: 'shared', made: 'code', size: { w: 4.2, d: 1.2, h: 5.6 }, budget: { tris: 12000, textures: 1 },
  sources: ['places/bayn-al-haramayn/NOTES.md#flag (size, words, colours)', 'places/bayn-al-haramayn/SOURCES.md ho110, p02, p04'],
};
// the letters: closed outlines, 847 x 660 units for the whole flag (the hoist at x = 0); y up from the line the letters stand on, which lies 0.54 down the flag
const LETTERS = [
  'M 647.3 -7.1 L 680.4 177.4 Q 683.8 203.1 687.2 220.3 Q 702 204.5 717.5 178.3 Q 705.4 179.2 703.4 167.3 L 683.1 24.3 L 701.3 20.1 L 710.8 54.5 Q 710.8 63.7 705.4 66.5 Q 723.3 71.4 735.8 83.3 Q 727 44.8 730.4 -12.8 Z',   // ya and alif
  'M 429.6 17.5 L 450.2 128.7 Q 428 100.6 403.7 94.7 Q 407.7 88 405.7 77.6 L 392.9 18.8 L 382.7 18.5 L 403 113.3 Q 379 85.9 356.4 80.4 Q 361.8 74.1 359.8 65 L 349.7 16.5 L 339.9 17.8 L 354.4 99 Q 331.8 72.3 307.1 65.5 Q 313.9 61 313.9 48.9 L 315.2 21 Q 289.6 21 273.4 31.5 Q 264.6 56.8 268.3 108.1 Q 249.1 88 224.1 79.5 Q 245.7 77.8 246.4 62.4 Q 247.7 48.6 239 32.7 Q 222.1 29.3 209.2 37.3 Q 193.7 51.8 183.3 81.6 Q 178.2 63.6 168.8 52.4 Q 180.2 45 190.4 16.6 Q 162 7.1 139.7 20.6 Q 119.5 35.4 129.6 59.5 Q 136.4 74.4 153.2 70.2 Q 143.1 81.5 133.7 103.5 Q 133 86.5 120.8 73 Q 108.7 56.7 110 38.3 Q 116.1 -3.5 171.5 -5 Q 208.6 -8.7 224.1 5.1 Q 266 15.3 309.8 -0.4 Q 336.8 -14.2 370.6 -15.7 L 617 -1.6 Q 604.1 14.8 600.1 40.6 Q 593.3 27.4 579.8 25.9 Q 559.6 23.2 552.8 34.1 Q 548.1 52.6 563 85 Q 579.8 118 576.5 141.9 Q 572.4 172 546.1 174 Q 519.1 171.6 488.7 168.6 Q 499.5 152.1 501.5 126.4 Q 509 140.5 522.5 142.7 Q 543.4 144.9 544.1 122.4 Q 543.4 104.5 529.2 75.8 Q 519.8 52 518.4 26.1 Z',   // ha, sin with its three teeth, ya, nun
];
const DOTS = [[679.4, -44.4, 16, 13], [715.5, -41.6, 19, 11], [259.2, -28, 17, 11], [292.3, -28.5, 14, 12], [158.6, 122.3, 12, 15]];
const made = {};
export function yaHusaynTexture(kind) {
  if (made[kind]) return made[kind]; const k = 2, W = 847 * k, H = 660 * k, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'), red = kind === 'red';
  g.fillStyle = red ? '#b01019' : '#1d1e24'; g.fillRect(0, 0, W, H); let a = 31; const r = () => { a = (a * 48271) % 2147483647; return a / 2147483647; }; for (let i = 0; i < H; i += 2) { g.fillStyle = `rgba(${r() < 0.5 ? '0,0,0' : '255,255,255'},${0.02 * r()})`; g.fillRect(0, i, W, 2); }
  for (const x of [0.334, 0.667]) { g.fillStyle = 'rgba(0,0,0,0.16)'; g.fillRect(W * x, 0, 3, H); }   // the breadths of cloth it is sewn of
  g.save(); g.scale(k, -k); g.translate(0, -660 * 0.54); g.fillStyle = red ? '#f4efe6' : '#d3141f'; g.strokeStyle = red ? 'rgba(120,10,16,0.35)' : 'rgba(60,0,4,0.6)'; g.lineWidth = 1.2; g.lineJoin = 'round';
  for (const d of LETTERS) { const p = new Path2D(d); g.fill(p); g.stroke(p); } for (const [x, y, u, v] of DOTS) { g.beginPath(); g.ellipse(x, y, u, v, 0.15, 0, 7); g.fill(); g.stroke(); } g.restore();
  const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.anisotropy = 8; t.userData.shared = true; return (made[kind] = t);
}
export function yaHusayn(kind) { return { map: yaHusaynTexture(kind), back: 'same', thru: kind === 'red' ? 0.42 : 0.1, hem: 0.03, hemEnd: 0.05, thread: kind === 'red' ? '#7c0c12' : '#08080a', stitch: 0.5, crease: 0.16, roughness: 0.58, sheen: kind === 'red' ? 0.7 : 0.9 }; }
export function build(ctx) { return domeFlag(ctx, { design: 'karbala-red', w: 3.85, h: 3, mast: { h: 5 } }); }
