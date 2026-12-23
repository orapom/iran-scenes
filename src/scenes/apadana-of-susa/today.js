// The site as visitors see it: assembled from its parts.
import { build as stumps } from './stumps.js';
import { build as dig } from './dig.js';
import { build as remains } from './remains.js';
import { build as castle } from './castle.js';
import { build as props } from './props.js';
import { build as town } from './town.js';
import { grove } from './trees.js';
import { build as weeds, shrubs } from './scrub.js';
import { FEET } from './stumps.js';
import { build as beds } from './beds.js';
import { build as thistles } from './thistles.js';
import { build as pitFace } from './pitface.js';
import { trackDist } from './land.js';
import { build as people } from './crowd.js';
import { hash } from './tex.js';
import { COURTS, inside } from './plan.js';
export const meta = { id: 'apadana-of-susa/today', name: { fa: 'محوطهٔ امروز', en: 'The site today' }, kind: 'building', place: 'apadana-of-susa', made: 'code', size: { w: 700, d: 700, h: 30 }, sources: ['NOTES.md#today'], budget: { tris: 900000 } };
function plants() {
  const L = [], r = (k, m) => hash(k, m, 201), put = (kind, x, z, s) => L.push({ kind, x, z, s });
  // round the castle's hill: eucalyptus and tamarisk (refs c038, c055, c065)
  for (let k = 0; k < 74; k++) { const a = r(k, 1) * 6.28, d = 1.0 + r(k, 2) * 0.32, x = -122 + Math.cos(a) * 52 * d, z = 335 + Math.sin(a) * 60 * d; if (x > -112 && z > 385) continue; put(r(k, 3) < 0.48 ? 'eucalyptus' : r(k, 3) < 0.94 ? 'tamarisk' : 'konar', x, z, 0.7 + r(k, 4) * 0.5); }
  // the museum's garden and the road under the mound, the belt to the west
  for (let k = 0; k < 34; k++) { const x = -300 + r(k, 5) * 120, z = 170 + r(k, 6) * 120; if (Math.hypot(x + 183, z - 255) < 30) continue; put(['eucalyptus', 'cypress', 'konar', 'palm'][k % 4], x, z, 0.7 + r(k, 8) * 0.5); } for (let k = 0; k < 30; k++) put(k % 3 ? 'eucalyptus' : 'cypress', -222 + r(k, 9) * 14, -140 + k * 9.6, 0.75 + r(k, 10) * 0.5);
  for (let k = 0; k < 26; k++) put('eucalyptus', -190 + k * 10.5 + r(k, 11) * 5, -196 - r(k, 12) * 16, 0.7 + r(k, 13) * 0.45);
  // a few lone trees on the palace mound (satellite: by the western court, south-west corner, stores)
  put('konar', -76, 109, 0.62); put('konar', -113, 188, 1.35); put('tamarisk', -119, 88, 0.6); put('konar', 65, 122, 0.45); put('tamarisk', 60, 118, 0.35); put('tamarisk', 62, 60, 0.45); put('tamarisk', 116, 84, 0.8); put('tamarisk', 108, 62, 0.9); put('konar', 128, 100, 0.7); put('tamarisk', -108, 214, 0.9);
  for (let k = 0; k < 14; k++) { const x = -170 + r(k, 14) * 320, z = -190 + r(k, 15) * 125; put('tamarisk', x, z, 0.35 + r(k, 16) * 0.45); }
  // weeds in tufts: thick on the flanks and in the pits, thin on the palace floor
  for (let k = 0; k < 420; k++) { const x = -150 + r(k, 17) * 270, z = -110 + r(k, 18) * 330, c = [COURTS.west, COURTS.middle].some((b) => x > b[0] + 1 && x < b[2] - 1 && z > b[1] + 1 && z < b[3] - 1), flank = z < -57 || x > 104 || z > 206 || x < -146; if (!c && !flank && r(k, 19) > 0.12) continue; put('bush', x, z, (c || flank ? 0.35 : 0.18) + r(k, 20) * 0.5); }
  L.push(...shrubs()); return L;
}
export function* today(env, times) {
  const add = (o, solid = true) => { env.root.add(o); if (solid) env.solids.push(o); if (o.userData.update) env.upd.push((t, d, c) => o.userData.update(c)); if (o.userData.posts) env.posts.push(...o.userData.posts); return o; }, T = (k, t) => { times[k] = Math.round(performance.now() - t); };
  let t = performance.now(); const s = stumps(env); env.root.add(s); env.floors.push(s); T('stumps', t); yield; add(dig(env)); add(pitFace(env)); yield;
  t = performance.now(); add(yield* remains(env)); T('remains', t); yield; t = performance.now(); add(castle(env)); T('castle', t); yield; t = performance.now(); add(town(env)); T('town', t); yield; t = performance.now(); add(yield* grove(env, plants())); yield; add(weeds(env, FEET), false); add(beds(env, (x, z) => trackDist(x, z) < 2.6), false); add(thistles(env), false); T('trees', t); yield; add(props(env)); add(people(env), false);
  env.night.push((l, n) => { env.windows.color.setRGB(0.05 + l * 1.5, 0.06 + l * 1.0, 0.08 + l * 0.5); env.water.color.setRGB(0.11 * (1 - n * 0.8), 0.19 * (1 - n * 0.75), 0.14 * (1 - n * 0.7)); });
}
