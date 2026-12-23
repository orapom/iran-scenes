// The two minarets at the ends of the front, from the one minaret of minaret.js.
import { shared } from './context.js';
import { Group } from 'three';
import { MINARET } from './plan.js';
import { build as one } from './minaret.js';

import { inscription } from '../../lib/script/inscription.js';
import { ZALZALA } from '../../lib/script/drawn.js';
import { firstPicture, nightGlow } from './verse-of-light.js';
import { ZALZALA_FIRST } from './letters/band-first.js';
export const meta = {
  id: 'alaeddin-hossein-shrine/minarets', name: { fa: 'دو گلدسته', en: 'The two minarets' },
  kind: 'building-part', place: 'alaeddin-hossein-shrine', made: 'code',
  size: { w: 33.2, d: 5.1, h: 30 },
  sources: ['src/scenes/alaeddin-hossein-shrine/PLAN.md#minarets', 'places/alaeddin-hossein-shrine/NOTES.md#minarets'],
  budget: { tris: 80000 },
};
export function build(ctx) { const G = new Group(), a = one(ctx), b = a.clone(); G.name = 'minarets'; const { M } = shared(ctx);
  // the same sura stands on both upper bands, but turned: «يومئذ» faces the photographer of bl18 on the east minaret, 72 degrees from the front, and 15 on the west one (c2015-minaret).
  // The west minaret's lower band is another writing than the east one's, without the white line (bl20), and not read: plain scrolls
  a.traverse((o) => { if (o.material === M.qadr) o.material = M.qadrPlain; }); b.traverse((o) => { if (o.material === M.zalzala) o.rotation.y = 57.5 * Math.PI / 180; }); 
  // the west one's upper band as it is drawn in the script library after c2015-minaret, whose camera stood where the drawing's 0.53 looks; the east one's waits for a sure reading
  { const r = MINARET.r1 + 0.019, pack = import('../../lib/script/drawn/zalzala-west.js'), m = inscription(ctx, { ...ZALZALA, from: () => pack, width: Math.PI * 2 * r, height: Math.PI * 2 * r * 0.95 / 7.9, radius: r, frame: [], near: 95, calm: 0.1, rough: 0.32, env: 0.4 }); m.position.set(0, (MINARET.band[0] + MINARET.band[1]) / 2, r); m.name = 'zalzala-west'; firstPicture(m, ZALZALA_FIRST); const T = new Group(); T.position.set(-MINARET.x, 0, MINARET.z); T.rotation.y = -10.8 * Math.PI / 180; T.add(nightGlow(ctx, m, 0.42)); G.add(T); G.userData.applyColors = m.userData.applyColors; }
  a.position.set(-MINARET.x, 0, MINARET.z); b.position.set(MINARET.x, 0, MINARET.z); G.add(a, b); return G; }
