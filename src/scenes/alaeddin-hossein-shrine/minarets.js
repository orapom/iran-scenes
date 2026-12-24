// The two minarets at the ends of the front, from the one minaret of minaret.js.
import { shared } from './context.js';
import { Group } from 'three';
import { MINARET } from './plan.js';
import { build as one } from './minaret.js';

import { inscription } from '../../lib/script/inscription.js';
import { ZALZALA_EAST, ZALZALA_WEST } from '../../lib/script/drawn.js';
import { nightGlow } from './verse-of-light.js';
export const meta = {
  id: 'alaeddin-hossein-shrine/minarets', name: { fa: 'دو گلدسته', en: 'The two minarets' },
  kind: 'building-part', place: 'alaeddin-hossein-shrine', made: 'code',
  size: { w: 33.2, d: 5.1, h: 30 },
  sources: ['src/scenes/alaeddin-hossein-shrine/PLAN.md#minarets', 'places/alaeddin-hossein-shrine/NOTES.md#minarets'],
  budget: { tris: 80000 },
};
export function build(ctx) { const G = new Group(), a = one(ctx), b = a.clone(); G.name = 'minarets'; const { M } = shared(ctx);
  // the west minaret's lower band is another writing than the east one's (sura 94), without the white line: plain scrolls until it is drawn
  a.traverse((o) => { if (o.material === M.qadr) o.material = M.qadrPlain; });
  // sura al-Zalzala round both upper bands, each with its own layout, drawn stroke by stroke after its own photos in the script library. How far each is turned: the cameras of c2015-minaret, c2015-masjed and
  // the site's picture os0476 solved from the building, and the word that stands in the middle of the shaft there (NOTES.md: west 14 and 17 degrees, east 49 and 52)
  const L = [];
  for (const [s, B, turn] of [[-1, ZALZALA_WEST, -14], [1, ZALZALA_EAST, 50]]) {
    const r = MINARET.r1 + 0.019, len = Math.PI * 2 * r, m = inscription(ctx, { ...B, first: true, width: len, height: len * 0.95 / 7.9, radius: r, frame: [], near: 95, calm: 0.1, rough: 0.32, env: 0.4 });
    m.position.set(0, (MINARET.band[0] + MINARET.band[1]) / 2, r); m.name = s < 0 ? 'zalzala-west' : 'zalzala-east'; const T = new Group(); T.position.set(s * MINARET.x, 0, MINARET.z); T.rotation.y = turn * Math.PI / 180; T.add(nightGlow(ctx, m, 0.42)); G.add(T); L.push(m);
  }
  G.userData.applyColors = (...q) => { for (const m of L) m.userData.applyColors?.(...q); };
  a.position.set(-MINARET.x, 0, MINARET.z); b.position.set(MINARET.x, 0, MINARET.z); G.add(a, b); return G; }
