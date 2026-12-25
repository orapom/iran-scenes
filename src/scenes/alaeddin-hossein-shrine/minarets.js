// The two minarets at the ends of the front, from the one minaret of minaret.js.
import { shared } from './context.js';
import { Group } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { MINARET } from './plan.js';
import { build as one } from './minaret.js';

import { inscription } from '../../lib/script/inscription.js';
import { ZALZALA_EAST, ZALZALA_WEST } from '../../lib/script/drawn.js';
import { nightGlow } from './verse-of-light.js';
import FARE from './letters/qadr2.far.js';
import WEST2 from './letters/zalzala-w2.far.js';
import EAST2 from './letters/zalzala-e2.far.js';
import SHARH2 from './letters/sharh2.far.js';
import { feet } from './minaret-foot.js';
export const meta = {
  id: 'alaeddin-hossein-shrine/minarets', name: { fa: 'دو گلدسته', en: 'The two minarets' },
  kind: 'building-part', place: 'alaeddin-hossein-shrine', made: 'code',
  size: { w: 33.2, d: 5.1, h: 30 },
  sources: ['src/scenes/alaeddin-hossein-shrine/PLAN.md#minarets', 'places/alaeddin-hossein-shrine/NOTES.md#minarets'],
  budget: { tris: 80000 },
};
export function build(ctx) { const G = new Group(), a = one(ctx); G.name = 'minarets';
  // sura al-Zalzala round both upper bands, each with its own layout, drawn stroke by stroke after its own photos in the script library. How far each is turned: the cameras of c2015-minaret, c2015-masjed and
  // the site's picture os0476 solved from the building, and the word that stands in the middle of the shaft there (NOTES.md: west 14 and 17 degrees, east 49 and 52)
  const L = [];
  for (const [s, B, turn] of [[-1, { ...ZALZALA_WEST, from: () => import('./letters/zalzala-w2.js'), far: WEST2, ground: '#1e1a5a', edge: ['#100d2e', 0.0015] }, -14], [1, { ...ZALZALA_EAST, from: () => import('./letters/zalzala-e2.js'), far: EAST2, ground: '#1e1a5a', edge: ['#100d2e', 0.0015] }, 50]]) {
    const r = MINARET.r1 + 0.019, len = Math.PI * 2 * r, m = inscription(ctx, { ...B, first: true, width: len, height: len * 0.95 / 7.9, radius: r, frame: [], near: 95, calm: 0.1, rough: 0.32, env: 0.4 });
    m.position.set(0, (MINARET.band[0] + MINARET.band[1]) / 2, r); m.name = s < 0 ? 'zalzala-west' : 'zalzala-east'; const T = new Group(); T.position.set(s * MINARET.x, 0, MINARET.z); T.rotation.y = turn * Math.PI / 180; T.add(nightGlow(ctx, m, 0.42)); G.add(T); L.push(m);
  }
  // the lower bands, sura 94 west and 97 east, each drawn after its own pictures (letters/foot-draw.py); 0 of the drawing's turn is the front (NOTES.md, "Minaret, lower band")
  for (const [s, id] of [[-1, 'sharh'], [1, 'qadr']]) { const r = MINARET.r0 + 0.012, [y0, y1] = MINARET.low, m = inscription(ctx, { from: s < 0 ? () => import('./letters/sharh2.js') : () => import('./letters/qadr2.js'), far: s < 0 ? SHARH2 : FARE, id, look: 'tile', ink: '#ece6da', ground: '#1e1a5a', edge: ['#120e2e', 0.0012], width: Math.PI * 2 * r, height: y1 - y0, radius: r, frame: [], near: 60, calm: 0.1, rough: 0.3, env: 0.4 });
    m.position.set(0, (y0 + y1) / 2, r); m.name = `${id}-foot`; const T = new Group(); T.position.set(s * MINARET.x, 0, MINARET.z); T.add(nightGlow(ctx, m, 0.3), feet(ctx, s)); G.add(T); L.push(m); }
  G.userData.applyColors = (...q) => { for (const m of L) m.userData.applyColors?.(...q); };
  G.add(both(a, MINARET.x, MINARET.z)); return G; }
// the two shafts stand at x and -x, each kind of surface of both in one mesh
function both(a, x, z) { a.updateMatrixWorld(true); a.traverse((o) => { if (o.isMesh) o.geometry = mergeGeometries([-x, x].map((d) => o.geometry.clone().applyMatrix4(o.matrixWorld).translate(d, 0, z))); }); a.traverse((o) => { o.position.set(0, 0, 0); o.quaternion.identity(); o.scale.set(1, 1, 1); }); return a; }
