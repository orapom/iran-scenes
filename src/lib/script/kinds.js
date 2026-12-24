// Every kind of writing through the one call (inscription.js), each after a real original: naskh in raised blue glaze (a frieze of lustre tiles, Kashan, about 1300: the basmala and the beginning of 2:285),
// nastaliq with a broad pen (two half-lines of a poem on a leaf written about 1600, here larger than it is), Kufic with leaves in stucco (Nishapur, 10th century: the name of God), Old Persian cuneiform cut
// in stone (Pasargadae, first line), square Kufic in glazed brick, Middle Persian cut in stone and worn (the votive column of Bishapur, AD 266: the middle of lines 1 to 4, from strokes: bake/strokes.py). The drawings are kinds/*.draw, their photos kinds/SOURCES.md. Of the originals only the writing is drawn, not the ornament of the ground.
import { Group } from 'three';
import { inscription } from './inscription.js';
export const meta = {
  id: 'shared/script-kinds', name: { fa: 'خط‌های گوناگون از روی اصل: نسخ، نستعلیق، کوفی، میخی، پارسی میانه', en: 'Every kind of writing after its original: naskh, nastaliq, Kufic, cuneiform, Middle Persian' },
  kind: 'inscription', place: 'shared', made: 'code', generator: 'src/lib/script/bake/propose.py',
  size: { w: 2.72, d: 0, h: 1.72 }, sources: ['src/lib/script/kinds/SOURCES.md'], budget: { tris: 200 },
};
const from = () => import('./kinds/pack.js'), brick = () => import('./kinds/bannai-pack.js'), cut = () => import('./kinds/cut-pack.js'), stucco = () => import('./kinds/stucco-pack.js');
export const KINDS = {
  naskh: { from, id: 'naskh', width: 1.02, height: 0.357, look: 'raised', depth: 0.007, bevel: 0.0045, ink: { color: '#46528f', rough: 0.2 }, edge: ['#e6cab4', 0.0055], ground: '#a27a66' },
  nastaliq1: { from, id: 'nast1', width: 0.7, height: 0.2, pad: 0.015, look: 'painted', ink: '#15120f', ground: '#e6c98f' },
  nastaliq2: { from, id: 'nast2', width: 0.653, height: 0.2, pad: 0.015, look: 'painted', ink: '#15120f', ground: '#e6c98f' },
  stucco: { from: stucco, id: 'stucco', width: 0.6, height: 0.6, look: 'raised', depth: 0.0115, bevel: 0.005, worn: 0.0011, grain: 0.8, shade: 1.35, ground: '#b8a992', ink: { color: '#fff4e2', share: 0.55 } },
  cuneiform: { from, id: 'cyrus', width: 1.26, height: 0.09, pad: 0.02, look: 'carved', depth: 0.013, ground: '#d6c8b6' },
  brick: { from: brick, id: 'bannai-allah', width: 0.9, height: 0.7, look: 'tile', tile: 0.1, pad: 0.1, ink: '#1f8f9c', ground: '#c39a68', frame: [[0.05, '#26336e']] },
  parsik: { from: cut, id: 'parsik', width: 0.3435, height: 0.2505, look: 'carved', depth: 0.0014, bevel: 0.0029, worn: 0.0013, grain: 1, shade: 0.15, ground: '#e2ceaa', ink: { color: '#c9a076', share: 0.55 } },
};
export function build(ctx) {
  const G = new Group(), put = (k, x, y) => { const m = inscription(ctx, KINDS[k]); m.position.set(x, y, 0); G.add(m); return m; };
  const all = [put('naskh', -0.85, 2.0), put('nastaliq1', 0.1, 2.06), put('nastaliq2', 0.1, 1.8), put('stucco', -1.06, 1.4), put('cuneiform', 0.1, 1.52), put('brick', 0.1, 0.94), put('parsik', -1.06, 0.9)];
  G.userData.applyColors = (...q) => { for (const m of all) m.userData.applyColors(...q); }; return G;
}
