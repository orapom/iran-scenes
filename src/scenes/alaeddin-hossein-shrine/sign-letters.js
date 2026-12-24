// The letters of the shrine's own signs (piers, cabins, the small stars of the lower arches, the flag of the dome, the lending room's plate), drawn after the photos: letters/sign-type.draw. Here they are laid out in their
// words and set on a canvas: a word is a list [letter, its left edge, and the scale of a title letter taken into another line]; heights are those of the photo they were followed on, the writing line of each hand: LINE.
import { PEN, TYPE } from './letters/sign-type.js';

export const meta = {
  id: 'alaeddin-hossein-shrine/sign-letters', name: { fa: 'حروف تابلوهای آستان', en: "The letters of the shrine's signs" },
  kind: 'inscription', place: 'alaeddin-hossein-shrine', made: 'code', size: { w: 1.67, d: 0, h: 0.64 },
  sources: ['src/scenes/alaeddin-hossein-shrine/letters/sign-type-notes.txt', 'reference photos os1990, os1984, os1572 (SOURCES.md)'], budget: { tris: 0, textures: 0 },
};
export const LINE = { title: 488, small: 768, light: 1286 };
export const WORDS = {
  // the cabins, 2600 units to the sign's breadth: «ورودی خواهران» after os1990; «ورودی برادران» in the same letters, their places after bl02
  women: [['waw', 2165], ['re', 2015], ['waw', 1855], ['dal', 1690], ['yeh', 1430], ['khw', 1030], ['alef', 940], ['hr', 588], ['alef', 500], ['nun', 250]],
  men: [['waw', 2098], ['re', 1948], ['waw', 1790], ['dal', 1624], ['yeh', 1364], ['br', 1026], ['alef', 938], ['dal', 768], ['re', 600], ['alef', 514], ['nun', 262]],
  nisa: [['md', 1710], ['khl', 1556], ['alf', 1532], ['lnsa', 1318], ['hmz', 1276]],                                        // مدخل النساء
  rijal: [['md', 1710], ['khl', 1556], ['alf', 1537], ['lrj', 1440], ['jal', 1256]],                                       // مدخل الرجال
  // the piers' plates, scale 0.5 of the title letters: places in 1100ths of the plate (os1572, 1530-2)
  tasharrof: [['tshr', 455 / 0.45], ['fe', 322 / 0.45]],                                                                  // تشرف
  sisters: [['khw', 752 / 0.52], ['alef', 698 / 0.52], ['hr+', 300 / 0.52], ['alef', 246 / 0.52], ['nun', 102 / 0.52]],    // خواهران, brothers: برادران, their joining strokes drawn out as there
  brothers: [['br+', 590 / 0.5], ['alef', 532 / 0.5], ['dal', 432 / 0.5], ['re', 334 / 0.5], ['alef', 268 / 0.5], ['nun', 118 / 0.5]],
  lightNisa: [['l-tshr', 684], ['l-fe', 546], ['l-alef', 457], ['l-lnsa', 180], ['l-hamza', 116]],                          // تشرف النساء
  lightRijal: [['l-tshr', 684], ['l-fe', 546], ['l-alef', 472], ['l-lre', 338], ['l-jal', 96]],                            // تشرف الرجال
  // the small stars: بوابة النساء, بوابة الرجال
  gateNisa: [['bw', 1738, 0.34], ['alf', 1712], ['bte', 1598, 0.34], ['alf', 1532], ['lnsa', 1318], ['hmz', 1276]],
  gateRijal: [['bw', 1738, 0.34], ['alf', 1712], ['bte', 1598, 0.34], ['alf', 1537], ['lrj', 1440], ['jal', 1256]],
};
const KEPT = new Map(), path = (d) => { if (!KEPT.has(d)) KEPT.set(d, new Path2D(d)); return KEPT.get(d); };
// draw(g): called with the canvas moved so that the word's units stand at x, y (its writing line `line` at y), scale s
export function word(g, W, { x, y, s, line = LINE.title, tall = 1, paint }) { g.save(); g.translate(x, y); g.scale(s, s * tall); g.translate(0, -line); for (const [k, at, q] of W) { g.save(); g.translate(at, 0); if (q) { g.translate(0, line); g.scale(q, q); g.translate(0, -LINE.title); } paint(g, path(TYPE[k])); g.restore(); } g.restore(); }
export const flatInk = (col) => (g, p) => { g.fillStyle = col; g.fill(p); };
// letters cut from a thick sheet and set on the plate, lit from above left as on os1572: the shadow on the plate, their brown side below and right, the face, a light upper edge. d: how thick they look, in the word's units
export function raised(g, W, o, { face = '#ecca9c', side = '#8a4c30', edge = '#fff0d2', d = 14, cast = 'rgba(4,28,44,0.45)' } = {}) {
  const pass = (dx, dy, f) => word(g, W, { ...o, x: o.x + dx * o.s, y: o.y + dy * o.s, paint: f });
  pass(d * 1.7, d * 1.9, flatInk(cast)); for (let i = 5; i > 0; i--) pass(d * i / 5 * 0.7, d * i / 5, flatInk(side)); pass(0, 0, flatInk(edge)); pass(0, 0, (q, p) => { q.save(); q.clip(p); q.translate(d * 0.16, d * 0.22); q.fillStyle = face; q.fill(p); q.restore(); });
}
// strokes of an even, round pen
export function penned(g, W, { x, y, s, col, line = 0 }) { g.save(); g.translate(x, y); g.scale(s, s); g.translate(0, -line); g.strokeStyle = col; g.lineCap = g.lineJoin = 'round'; for (const [k, at] of W) { g.save(); g.translate(at, 0); for (const [w, d] of PEN[k]) { g.lineWidth = w; g.stroke(path(d)); } g.restore(); } g.restore(); }
// English capitals of the signs: a plain sans in the breadth and height the photo gives them
export function latin(g, text, x0, x1, y, h, { font = 'Arial, sans-serif', weight = 900, col, dx = 0, dy = 0 }) { g.save(); g.font = `${weight} 100px ${font}`; g.textAlign = 'left'; g.textBaseline = 'alphabetic'; const w = g.measureText(text).width || 1; g.translate(x0 + dx, y + dy); g.scale((x1 - x0) / w, h / 72); g.fillStyle = col; g.fillText(text, 0, 0); g.restore(); }
// the shrine's sign, «آستان» as a dome under an open arch, in a box h high with its middle at x, its top at y; 0.95 as broad as high
export const EMBLEM = { x0: 0, x1: 966, y0: 150, y1: 1168 };
export function emblem(g, x, y, h, paint, tall = 1) { const s = h / (EMBLEM.y1 - EMBLEM.y0) / tall; g.save(); g.translate(x, y); g.scale(s, s * tall); g.translate(-(EMBLEM.x0 + EMBLEM.x1) / 2, -EMBLEM.y0); paint(g, path(TYPE.emblem)); g.restore(); }
