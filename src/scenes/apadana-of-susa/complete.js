// The palace and the royal city about 500 BC: assembled from its parts.
import { build as palace } from './palace.js';
import { build as terrace } from './terrace.js';
import { build as columns } from './column.js';
import { build as gate } from './gate.js';
import { build as lamps, LAMPS } from './lamps.js';
import { build as city, plants } from './city.js';
import { build as furniture } from './furniture.js';
import { build as chambers } from './chambers.js';
import { grove } from './trees.js';
import { build as hallWalls } from './hallwall.js';
import { build as doors } from './doors.js';
import { build as gardens } from './gardens.js';
import { build as people } from './crowd.js';
import { lightField } from './indoor.js';
export const meta = { id: 'apadana-of-susa/complete', name: { fa: 'کاخ داریوش حدود ۵۰۰ پ.م.', en: 'The palace of Darius about 500 BC' }, kind: 'building', place: 'apadana-of-susa', made: 'code', size: { w: 700, d: 700, h: 42 }, sources: ['NOTES.md'], budget: { tris: 1400000 } };
export function* complete(env, times) {
  const add = (o, solid = true) => { env.root.add(o); if (solid) env.solids.push(o); if (o.userData.update) env.upd.push((t, d, c) => o.userData.update(c)); if (o.userData.posts) env.posts.push(...o.userData.posts); if (o.userData.floors) env.floors.push(...o.userData.floors); return o; }, T = (k, t) => { times[k] = Math.round(performance.now() - t); };
  let t = performance.now(); yield* lightField(env.u, LAMPS, { hall: 0.52, king: 0.3, res: 0.12, east: 0.12, store: 0.12, sh: 0.12, link: 0.1, portN: 0.5, portE: 0.5, portW: 0.5, gate: 0.16, prop: 0.3 }); T('field', t); yield;
  t = performance.now(); add(yield* palace(env)); T('palace', t); yield; t = performance.now(); add(terrace(env)); T('terrace', t); yield; t = performance.now(); add(yield* columns(env)); T('columns', t); yield; t = performance.now(); add(gate(env)); T('gate', t); yield; add(lamps(env)); add(gardens(env), false); add(doors(env)); add(hallWalls(env)); { const f = furniture(env), jars = f.getObjectByName('jars'); f.userData.update = (c) => { jars.visible = c.position.x < 40 && c.position.z > 90 && c.position.y < 30; }; add(f); } yield; add(chambers(env)); yield; t = performance.now(); add(city(env)); T('city', t); yield; const L = plants(); for (const p of L) if (p.x > -150 && p.x < 192 && p.z > -150 && p.z < 205 && !(p.x > 140 && p.z < 60)) p.y = 0; add(yield* grove(env, L, 45)); add(people(env), false);
  env.night.push((l, n) => { env.water.color.setRGB(0.13 * (1 - n * 0.8), 0.21 * (1 - n * 0.75), 0.17 * (1 - n * 0.7)); });
}
