// Thuluth drawn after the original, stroke by stroke (bake/draw.py), not set from a font: every letter, sign and small mark where the tile band has it, with its slant, length and swelling, under our own
// broad nib; behind them the scrolls of the ground and the gold crest. Three bands of the shrine of Sayyid Ala al-Din Husayn, Shiraz, whole: 24:35 over the front (13.9 m), sura 99 round the west and round the
// east minaret (7.9 m each, laid out differently). Shown here is a stretch of two of them (drawn/pack.js); the whole bands are
// drawn/nur-whole.js, zalzala-west.js and zalzala-east.js (README, "Bands drawn"). The drawings are drawn/*.draw, read off photos that are not shipped.
import { Group } from 'three';
import { inscription } from './inscription.js';
export const meta = {
  id: 'shared/script-drawn', name: { fa: 'خط ثلث، حرف‌به‌حرف از روی اصل کشیده‌شده', en: 'Thuluth drawn after the original' },
  kind: 'inscription', place: 'shared', made: 'code', generator: 'src/lib/script/bake/draw.py',
  size: { w: 3.4, d: 0, h: 1.93 },
  sources: ['src/lib/script/README.md', 'places/alaeddin-hossein-shrine/NOTES.md#best-photos-of-the-texts'],
  budget: { tris: 100 },
};
const from = () => import('./drawn/pack.js');
export const NUR = { from, id: 'nur', look: 'tile', ground: '#1d1838', ink: '#e9e3d3', edge: ['#120e22', 0.0015], under: { blue: '#2b4059', teal: '#416377', pale: '#668d99' }, frame: [[0.05, '#2f6f74'], [0.018, '#ddd3b4']],
  deep: { soft: 0.0024, sink: 0.85, tones: ['#130f1f', '#251a4e'], share: 0.8 } };
export const ZALZALA = { from, id: 'zalzala', look: 'tile', ground: '#271a4a', ink: '#ecdfbd', edge: ['#150d2c', 0.0015], under: { gold: '#c8983a' }, frame: [[0.05, '#1f6f70'], [0.028, '#e9dcba']] };
export function build(ctx) {
  const G = new Group(), a = inscription(ctx, { ...NUR, width: 3.264, height: 0.68 }), b = inscription(ctx, { ...ZALZALA, width: 1.932, height: 0.95 }); a.position.y = 2.36; b.position.y = 1.3; G.add(a, b);
  G.userData.applyColors = (...q) => { for (const m of [a, b]) m.userData.applyColors(...q); }; return G;
}
