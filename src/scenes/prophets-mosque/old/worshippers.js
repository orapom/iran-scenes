// Worshippers in the old hall, few and calm: some rows and single ones sitting, standing in prayer, bowing or prostrating towards the qibla (south), some reading by the shelves, and
// walkers whose every way is tried out against the columns and furniture before it is taken (medina/strollers.js). Nobody is placed at the chamber's screen itself.
import { Group } from 'three';
import { makePeople } from '../../../lib/people.js';
import { whole } from '../../medina/slices.js';
import { strollers } from '../../medina/strollers.js';
import { rng } from '../../../tex.js';
import { MEDINA } from '../life.js';
import { HALL } from '../plan.js';
import { POSTS, WEST, EASTPIERS, CH, PLATFORMS, RAWDAH_MIHRAB, SULEYMANI, MINBAR, BOOKSTANDS, RAILS, ZQ } from './layout.js';
export const meta = {
  id: 'prophets-mosque/old-worshippers', name: { fa: 'نمازگزاران تالار کهن', en: 'Worshippers in the old hall' }, kind: 'person', place: 'prophets-mosque', made: 'code', size: { w: 80, d: 48, h: 2 },
  sources: ['src/lib/people/README.md', 'places/prophets-mosque/NOTES.md#old-hall-inside'], budget: { tris: 90000 },
};
export const ROUND = [...POSTS.map((q) => [q.x, q.z, q.kind === 'reed' || q.kind === 'court' ? 0.58 : 0.76]), ...WEST.map((q) => [q.x, q.z, 0.6]), ...EASTPIERS.map(([x, z]) => [x, z, 0.6])];
export const BOX = [[CH.x0 - 1.5, CH.x1 + 1.5, CH.z2 - 1.5, CH.z0 + 1.5], [-41, -34.6, -27.7, -22], ...PLATFORMS.map(([x, z]) => [x - 1.8, x + 1.8, z - 1.8, z + 1.8]), ...[RAWDAH_MIHRAB, SULEYMANI].map(([x, z]) => [x - 1.7, x + 1.7, z - 1.4, z + 0.95]), [MINBAR[0] - 0.75, MINBAR[0] + 0.75, MINBAR[1] - 2.4, MINBAR[1] + 2.4], ...BOOKSTANDS.map(([x, z]) => [x - 0.5, x + 0.5, z - 0.2, z + 0.2]), ...RAILS.map(([x, z, w]) => [x - w / 2 - 0.1, x + w / 2 + 0.1, z - 0.12, z + 0.12])];
export function* worshippers(cam, still) {
  const g = new Group(), r = rng(77), free = (x, z, m) => x > HALL.x0 + 1 && x < 44 && z < ZQ - 0.8 && z > HALL.z1 + 1.5 && !ROUND.some(([a, b, q]) => (a - x) ** 2 + (b - z) ** 2 < (q + m) ** 2) && !BOX.some(([a, b, c, d]) => x > a - m && x < b + m && z > c - m && z < d + m), P = [];
  // rows of two to six side by side on the carpet's lines, all doing the same or sitting; then single ones
  const taken = []; const put = (x, z, pose, rot = 0) => { if (!free(x, z, 0.62) || taken.some(([a, b]) => Math.abs(a - x) < 0.62 && Math.abs(b - z) < 1.25)) return; taken.push([x, z]); P.push({ x, z, rot: rot + (r() - 0.5) * 0.12, pose }); };
  const line = (z) => -24.12 - (Math.round((-24.12 - z) / 1.3) + 0.55) * 1.3;
  for (const [x, z, n, a, b] of [[-26, -38, 5, 'sitCross', 'sitCross'], [-13, -46, 6, 'prayStand', 'ruku'], [-22, -57, 4, 'sitCross', 'prayStand'], [3, -41.5, 4, 'sitCross', 'prayStand'], [13, -46, 6, 'prayStand', 'sujud'], [18, -42, 4, 'sitCross', 'sitCross'], [-4, -61, 5, 'sitCross', 'sitCross'], [12, -63, 5, 'prayStand', 'sitCross'], [-33, -49, 3, 'sitCross', 'prayStand'], [28, -66, 4, 'sitCross', 'prayStand'], [-9, -30, 3, 'sitCross', 'sitCross']]) for (let i = 0; i < n; i++) put(x + i * 0.74, line(z), i % 3 === 2 ? b : a);
  for (let i = 0; i < 34; i++) { const t = r(); put(HALL.x0 + 2 + r() * 80, line(-27 - r() * 44), t < 0.62 ? 'sitCross' : t < 0.86 ? 'prayStand' : t < 0.93 ? 'ruku' : 'sujud'); }
  const pal = { ...MEDINA, mix: { ...MEDINA.mix, robe: 0.74, chador: 0, shirt: 0.24, manteau: 0, boy: 0, girlScarf: 0, thobe: 0 } }, lod = { near: 9, far: 24, dot: 42, max: 60 };
  const sit = makePeople({ points: P, palette: pal, seed: 41, camera: cam, qibla: 0, still, lod }); g.add(sit.group); yield;
  const all = [sit], W = (x, z, n, seed) => { const c = strollers({ count: n, walk: 0.8, pairs: 0.25, palette: pal, seed, camera: cam, qibla: 0, still, lod, area: { x, z }, round: [...ROUND, ...P.map((q) => [q.x, q.z, 0.55])], box: BOX }); all.push(c); g.add(c.group); };
  W([HALL.x0 + 1.2, 24], [-73, -52], 9, 51); yield; W([HALL.x0 + 1.2, 0], [-51, -25.2], 8, 52); yield; W([-6, 24], [-33.5, -25.2], 6, 53);
  g.userData = { noReflect: true, noCollide: true, crowds: all, count: all.reduce((s, c) => s + c.people.length, 0), update(t, dt, c) { for (const a of all) a.update(t, dt, c); }, applyColors(col, night) { for (const a of all) { a.applyColors(col, night); a.setFill(0.80 * night, 0.76 * night, 0.69 * night); } } }; return g;
}
// alone: the whole company on a bare floor
export function build(ctx) { const g = whole(worshippers({ x: 0, y: 1.6, z: -30 }, ctx?.STILL)), o = new Group(); g.position.z = 48; o.add(g); o.userData.update = (t, dt, cam) => g.userData.update(t, dt, cam); return o; }
