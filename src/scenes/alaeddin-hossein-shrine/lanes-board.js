// The blue board of the notary's office at the mouth of the lane, «دفتر اسناد رسمی» in white nastaliq, drawn stroke by stroke with a broad pen over the film frame (v-209IE-123 enlarged five times, board 490 x 320 of its points); the small
// crest over it and the tiny line below cannot be read there: the crest is left out, the line only a thin rule. The white board on the pink building's roof carries a fund's name: left bare.
import { canvas, tex } from './sheets.js';

export const meta = {
  id: 'alaeddin-hossein-shrine/lanes-board', name: { fa: 'تابلوی دفتر اسناد رسمی', en: "The notary's board" },
  kind: 'inscription', place: 'alaeddin-hossein-shrine', made: 'code', size: { w: 2.7, d: 0.1, h: 1.76 }, sources: ['reference frame v-209IE-123 (SOURCES.md)'], budget: { tris: 12, textures: 1 },
};
// strokes [x, y, breadth] as they lie on that picture
const INK = [
  [[549, 236, 9], [557, 256, 15], [556, 277, 15], [545, 292, 11], [529, 299, 5]],                                                                                                       // د
  [[507, 222, 8], [519, 214, 13], [525, 228, 14], [515, 245, 14], [496, 254, 12], [480, 250, 10], [472, 262, 12], [462, 286, 15], [443, 310, 15], [424, 325, 10], [408, 333, 4]],        // فتر
  [[433, 232, 9], [430, 258, 13], [423, 290, 7]],                                                                                                                                      // ا
  [[410, 262, 8], [408, 282, 12], [396, 289, 10], [390, 276, 9], [384, 290, 11], [372, 296, 11], [357, 302, 13], [345, 296, 13], [339, 270, 12], [334, 226, 8]],                       // سنا
  [[303, 250, 8], [311, 268, 14], [308, 288, 14], [296, 299, 10], [283, 302, 5]],                                                                                                       // د
  [[271, 250, 7], [274, 270, 13], [264, 292, 14], [247, 307, 9], [234, 312, 4]],                                                                                                        // ر
  [[264, 221, 4], [252, 234, 9], [240, 244, 12], [228, 251, 10], [219, 247, 8], [211, 243, 9], [202, 249, 10], [199, 260, 9], [207, 267, 8], [216, 259, 7]],   // سم
  [[216, 259, 7], [216, 280, 11], [211, 303, 15], [200, 328, 18], [181, 350, 17], [161, 358, 14], [146, 351, 10], [138, 334, 7], [139, 314, 4]],   // ی
];
const DOTS = [[522, 164], [469, 189], [491, 185], [373, 211]];
export function officeBoard() {
  const W = 700, H = 456, [c, g] = canvas(W, H); g.fillStyle = '#c9ccd0'; g.fillRect(0, 0, W, H); g.fillStyle = '#17378c'; g.fillRect(8, 8, W - 16, H - 16); g.save(); g.scale(W / 490, H / 320); g.translate(-110, -95); g.fillStyle = '#eef0f2';
  // each stroke as a row of nibs, a flat pen held at 60 degrees, between the points a smooth curve
  for (const P of INK) { const at = (i) => P[Math.min(P.length - 1, Math.max(0, i))]; for (let i = 0; i < P.length - 1; i++) for (let k = 0; k <= 24; k++) { const t = k / 24, [a, b, d, e] = [at(i - 1), at(i), at(i + 1), at(i + 2)], f = (n) => 0.5 * (2 * b[n] + (d[n] - a[n]) * t + (2 * a[n] - 5 * b[n] + 4 * d[n] - e[n]) * t * t + (3 * b[n] - a[n] - 3 * d[n] + e[n]) * t * t * t); g.save(); g.translate(f(0), f(1)); g.rotate(-1.05); g.beginPath(); g.ellipse(0, 0, Math.max(1, f(2) * 0.56), Math.max(0.8, f(2) * 0.3), 0, 0, 7); g.fill(); g.restore(); } }
  for (const [x, y] of DOTS) { g.save(); g.translate(x, y); g.rotate(-0.5); g.fillRect(-6, -6, 12, 12); g.restore(); } g.fillStyle = 'rgba(238,240,242,0.55)'; g.fillRect(480, 385, 92, 3); g.restore(); return tex(c, false);
}
export function build() { return officeBoard(); }
