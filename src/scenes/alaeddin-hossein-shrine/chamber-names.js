// The lobed fields in the mirror work of the tomb chamber, two on each side over the blind arches, with names of the Imams in blue nastaliq of glass (int2015-1; «جعفر الصادق» on 25 film frames laid over each other): letters/chamber-names.draw.
// Three of the eight are read, and one name in the corner over the great arch of the north side; the other fields stand with their outline alone.
import { rng } from '../../tex.js';
import { draw } from '../../lib/script/ink.js';
import { nameLines } from './medallions.js';
import { canvas, tex } from './sheets.js';
import { face } from './kit.js';
import { rect } from './inner-kit.js';
import NAMES from './letters/chamber-names.js';

export const meta = {
  id: 'alaeddin-hossein-shrine/chamber-names', name: { fa: 'نام‌های امامان در آینه‌کاری حرم', en: 'Names of the Imams in the mirror work of the tomb chamber' },
  kind: 'inscription', place: 'alaeddin-hossein-shrine', made: 'code', size: { w: 1.0, d: 0, h: 0.9 },
  sources: ['places/alaeddin-hossein-shrine/NOTES.md#inscriptions', 'int2015-1, os0695, film O2lC8i2GUPM (SOURCES.md)'], budget: { tris: 20, textures: 2 },
};
const CELLS = ['sadiq', 'jawad', 'baqir', null], W = 1.0, H = 0.9, BOX = 0.8, INK = '#25306f';
// four fields side by side on panes the breadth of a finger, pale grey green
export function fieldSheet(k = 1) {
  const s = Math.round(560 * k), h = Math.round(s * H / W), [c, g] = canvas(s * 4, h), R = rng(41), T = nameLines(NAMES), d = s / 46;
  for (let y = -1; y < h / d + 1; y++) for (let x = -1; x < 4 * 46 + 1; x++) { const v = 118 + R() * 42 + (R() < 0.05 ? 60 : 0) - (R() < 0.12 ? 40 : 0); g.fillStyle = `rgb(${v * 0.84 | 0},${v | 0},${v * 0.9 | 0})`; g.beginPath(); const X = (x + (y % 2) / 2) * d, Y = y * d; g.moveTo(X, Y - d * 0.7); g.lineTo(X + d * 0.62, Y); g.lineTo(X, Y + d * 0.7); g.lineTo(X - d * 0.62, Y); g.fill(); }
  CELLS.forEach((n, i) => { const b = BOX / W * s, x = (i + 0.5) * s - b / 2, y = h / 2 - b / 2; draw(g, T, 'field', x, y, b, b, { ink: '#2c3a33' }); if (n) draw(g, T, n, x, y, b, b, { ink: INK }); }); const t = tex(c, false); t.anisotropy = 8; return t;
}
export function cornerSheet(k = 1) { const s = Math.round(512 * k), [c, g] = canvas(s, s); draw(g, nameLines(NAMES), 'rida', 0, 0, s, s, { ink: INK }); return tex(c, false); }
// the field in the middle of x, y; side: 0 north, 1, 2, 3 east; s: 1 the right one as one looks at it
export function field(S, M, side, s, x, y) { const n = side === 0 ? (s > 0 ? 0 : 1) : side === 3 && s < 0 ? 2 : 3; S.add(M.nameField, face(rect(x - W / 2, x + W / 2, y - H / 2, y + H / 2), [], { u0: x - W / 2 - n * W, su: 4 * W, v0: y - H / 2, sv: H }).translate(0, 0, 0.012)); }
export function corner(S, M, x, y) { S.add(M.nameCorner, face(rect(x - BOX / 2, x + BOX / 2, y - BOX / 2, y + BOX / 2), [], { u0: x - BOX / 2, su: BOX, v0: y - BOX / 2, sv: BOX }).translate(0, 0, 0.024)); }
export function build() { return null; }
