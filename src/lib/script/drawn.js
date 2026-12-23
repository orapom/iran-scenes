// Thuluth drawn after the original, stroke by stroke (bake/draw.py), not set from a font: every letter, sign and small mark where the tile band has it, with its slant, length and swelling, under our own
// broad nib; behind them the vine ground and the gold crest. Two stretches of the shrine of Sayyid Ala al-Din Husayn, Shiraz: 24:35 over the front (3.3 m, «لنوره» to «عليم»), and 99:2-6 on the west
// minaret (90 degrees of the shaft). The drawings are drawn/*.draw, read off photos that are not shipped. The hand's example; a scene bakes its own whole bands.
import { Group } from 'three';
import * as T from './drawn/lines.js';
import { paintedBand } from './example.js';
export const meta = {
  id: 'shared/script-drawn', name: { fa: 'خط ثلث، حرف‌به‌حرف از روی اصل کشیده‌شده', en: 'Thuluth drawn after the original' },
  kind: 'inscription', place: 'shared', made: 'code', generator: 'src/lib/script/bake/draw.py',
  size: { w: 3.4, d: 0.06, h: 1.96 },
  sources: ['src/lib/script/README.md', 'places/alaeddin-hossein-shrine/NOTES.md#best-photos-of-the-texts'],
  budget: { tris: 2000 },
};
export const NUR = { ground: '#1d1838', ink: '#e9e3d3', edge: ['#120e22', 0.0015], pad: 0, px: 1100, under: [['nur-teal', '#4f8a86'], ['nur-rust', '#9c5b48']], frame: [[0.05, '#2f6f74'], [0.016, '#d8cba0']] };
export const ZALZALA = { ground: '#271a4a', ink: '#ecdfbd', edge: ['#150d2c', 0.0015], pad: 0, px: 1100, under: [['zalzala-gold', '#c8983a']], frame: [[0.05, '#1f6f70'], [0.028, '#e9dcba']] };
export function build(ctx) { const G = new Group(), a = paintedBand(ctx, T, 'nur', NUR, 1.95), b = paintedBand(ctx, T, 'zalzala', ZALZALA, 0.75); G.add(a, b); G.userData.applyColors = (...q) => { for (const m of [a, b]) m.userData.applyColors?.(...q); }; return G; }
