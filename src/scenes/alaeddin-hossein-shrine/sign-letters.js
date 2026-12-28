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

// the same sign with the slender strokes of the shrine's lectern (eitaa 4635-1, straight on, 26 pixels to its tenth part): the flag over the dome has it so. Fills, then the thin hairlines of the nun
const SLIM = ['M540 75C440 125 330 175 270 240C225 290 210 330 212 388L275 450C275 380 290 310 330 245C370 185 420 150 480 125C510 112 545 106 580 112C672 152 762 206 822 272C862 322 883 390 883 490L890 490C893 390 870 318 830 264C770 194 688 142 600 102Z',
  'M738 312L770 285C775 400 780 520 790 640C795 720 790 770 765 815C745 850 725 870 700 885C735 845 752 810 752 760C752 620 742 460 738 312Z', 'M622 645C615 695 640 725 675 775C700 812 700 850 675 880C650 905 620 912 610 898C590 900 565 918 540 916C522 912 522 895 528 868C500 880 460 890 428 886C416 840 418 740 418 665L440 650C446 720 440 790 452 845C485 850 515 840 547 832L540 878C570 872 600 855 628 842L622 880C650 870 668 845 655 815C635 780 600 745 598 700C598 675 608 655 622 645Z',
  'M366 405L402 380C404 540 402 700 405 830C408 860 420 880 430 886C425 910 405 920 390 912C375 890 378 850 374 800C370 660 364 530 366 405Z', 'M420 428L442 395L495 465L465 525L503 588L485 612L428 548L462 478Z', 'M212 530L238 503L286 580L264 608Z',
  'M127 515C95 545 85 610 115 670C145 730 195 775 222 802C215 840 218 890 245 908C275 915 300 890 302 850C300 815 275 785 252 762C190 740 134 660 124 600C122 560 132 535 127 515ZM258 822C238 826 234 868 254 878C276 880 284 836 258 822Z'];
export function slimEmblem(g, x, y, h, col) { const s = h / 842; g.save(); g.translate(x, y); g.scale(s, s); g.translate(-490, -75); g.fillStyle = g.strokeStyle = col; g.lineCap = 'round'; g.lineWidth = 7; for (const d of SLIM) { g.fill(path(d), 'evenodd'); g.stroke(path(d)); } g.lineWidth = 14; g.stroke(path('M124 588C180 660 290 725 325 780C350 830 352 860 351 893M240 768L306 652C320 632 342 640 334 668C318 706 280 744 252 768M232 782C200 820 188 850 184 890')); g.restore(); }
