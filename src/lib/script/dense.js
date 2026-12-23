// Thuluth as closely written as on the old tile bands (`dense`, bake/bake.py and near.py): letters after a layout table, uprights through the row above, the pen as broad as
// the photo's share of ink asks, long vowel strokes, small signs in every gap. A stretch of 24:35 over the front of the shrine of Sayyid Ala al-Din Husayn, Shiraz, and under it a
// greeting from a dado panel in Najaf. Words, places and ink share after the photos; the strokes are ours. Signs without a clear place are left out. The library's example and test.
import { Group } from 'three';
import { D, paintedBand, vine } from './example.js';
export const meta = {
  id: 'shared/script-dense', name: { fa: 'خط ثلث پُر و فشرده، به تراکم کتیبه‌های کهن', en: 'Thuluth as dense as the old bands' },
  kind: 'inscription', place: 'shared', made: 'code',
  size: { w: 3.11, d: 0.06, h: 1.26 },
  sources: ['src/lib/script/README.md', 'places/alaeddin-hossein-shrine/NOTES.md#inscriptions'],
  budget: { tris: 2000 },
};
export const LOOK = { ground: '#1d1a3c', ink: '#ece2c0', signs: '#d9cfae', pad: 0.01, px: 1100, frame: [[0.05, '#2f6f74'], [0.01, '#d8c690']], scrolls: vine({ ground: '#1d1a3c', stem: '#3c7f7a', leaf: '#4f9489' }, { pitch: 0.14 }) };
export function build(ctx) { const G = new Group(), a = paintedBand(ctx, D, 'dense-nur', LOOK, 1.6), b = paintedBand(ctx, D, 'dense-salam', { ...LOOK, ground: '#14122a', ink: '#dedcd6', signs: '#cfcdc8' }, 1.1); G.add(a, b); G.userData.applyColors = (...q) => { for (const m of [a, b]) m.userData.applyColors?.(...q); }; return G; }
