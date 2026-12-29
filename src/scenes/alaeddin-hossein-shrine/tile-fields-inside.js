// The tile inside the side iwans and their upper galleries (photo c2017-4 at 8320 px, bl18), field by field, darker and bluer than the
// faces outside. The iwan's back wall: iwan-wall.js; its vault: iwan-vault.js; its arch's underside: iwan-jamb.js. The galleries: dark panels
// of golden scrolls round a turquoise medallion, rows of white dots along the edges, a green field with a golden drop over the door.
import { tilePainter } from '../../lib/shrine/tiles.js';
import { arab, shamsa, shamsaPts } from '../../lib/shrine/ornament.js';
import { arch } from './kit.js';
import { shared } from './context.js';
import { spiral } from './tile-fields-side.js';
import { draw } from '../../lib/script/ink.js';
import SALAM from './letters/salam-door.js';
import SALAMW from './letters/salam-west.js';
import { nameLines } from './medallions.js';
import { canvas, tex } from './sheets.js';
import { tileMaterial } from '../../lib/shrine/tiles.js';

export const meta = {
  id: 'alaeddin-hossein-shrine/tile-fields-inside', name: { fa: 'کاشی درون ایوان‌ها و غرفه‌های کناری', en: 'Tile inside the side iwans and galleries' },
  kind: 'material', place: 'alaeddin-hossein-shrine', made: 'code',
  size: { w: 3.36, d: 0.02, h: 3.92 },
  sources: ['reference photos c2017-4, bl18 (SOURCES.md)', 'places/alaeddin-hossein-shrine/NOTES.md#sides'],
  budget: { tris: 0, textures: 6 },
};
const GOLD = '#d9b050', IV = '#e8e4d8', path = (P, L) => { P.g.beginPath(); L.forEach(([x, y], i) => P.g[i ? 'lineTo' : 'moveTo'](P.X(x), P.Y(y))); P.g.closePath(); };
const stroke = (P, L, w, col, dash) => { const { g, X, Y } = P, u = X(1) - X(0); g.save(); g.strokeStyle = col; g.lineWidth = Math.max(0.8, w * u); g.lineJoin = 'round'; if (dash) { g.lineCap = 'round'; g.setLineDash([0.01, dash * u]); } g.beginPath(); L.forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo'](X(x), Y(y))); g.stroke(); g.restore(); };
// the greeting in that panel, one line of ochre nastaliq drawn stroke by stroke after the original (4996-1 of the shrine's channel; letters/salam-door.draw, read back blind), cut out so that the panel's flowers stand between
// the letters; WORDS metres. East: salam-door; west: salam-west, the same hand and words but «بن» for «ابن», laid on hel-52450721102 (letters/salam-west-fit.py).
export const WORDS = [3.5, 0.35];
export function iwanWords(k = 1) { const W = Math.round(4096 * Math.max(0.5, k)), H = Math.round(W / 10), [c, g] = canvas(W, H), T = nameLines(SALAM), l = T.LINES['salam-door']; draw(g, T, 'salam-door', 0, 0, W, H, { ink: '#f6dfb2' }); void l; const t = tex(c, false); t.anisotropy = 8; return t; }
export const WORDSW = [2.9, 0.453];
export function iwanWordsWest(k = 1) { const W = Math.round(3072 * Math.max(0.5, k)), H = Math.round(W * WORDSW[1] / WORDSW[0]), [c, g] = canvas(W, H), T = nameLines(SALAMW); draw(g, T, 'salam-west', 0, 0, W, H, { ink: '#f6dfb2' }); const t = tex(c, false); t.anisotropy = 8; return t; }
export const GAL = { w: 3.36, h: 3.92, y0: 6.2, door: { w: 1.24, spring: 1.62, apex: 2.12 } };
export function build(ctx) { const C = shared(ctx); return tileMaterial(C.S, iwanWords(), null); }
