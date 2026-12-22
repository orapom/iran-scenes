// The site map of the Sabalan pastures (src/lib/sitemap/README.md): the knoll of the opening view, the stream, the summer
// camp, the flock and the ravine's wall, in the scene's own metres. The camp is a typical one put together from photos,
// not a survey of one place, so the origin is only the opening view's own estimate: about 9 km from the summit, which
// stands 6 degrees left of the view's axis (measured on the classic photo). The massif is a miniature in the scene
// (terrain.js), so the summit is a label at its true position, not an area.
// Update the `built` flags every pass, in the same commit as the scene.
import { CAMP, CLIFF } from './terrain.js';
import { relief } from './relief.js';

const D = Math.PI / 180, f = (v) => +v.toFixed(2);
const ring = (x, z, rx, rz = rx, n = 20) => Array.from({ length: n }, (_, k) => [f(x + Math.cos(k / n * 2 * Math.PI) * rx), f(z + Math.sin(k / n * 2 * Math.PI) * rz)]);
const box = ({ x, z, rot, L, W }) => [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => { const u = a * W / 2, v = b * L / 2, s = Math.sin(rot * D), c = Math.cos(rot * D); return [f(x + u * c + v * s), f(z - u * s + v * c)]; });
const before = (t, d) => ({ pos: [f(t.x + Math.sin(t.door * D) * d), null, f(t.z + Math.cos(t.door * D) * d)], yaw: t.door * D, pitch: 0.02 });
const [A, B2, C2, E2] = CAMP.tents, F = CAMP.fold;

export const sitemap = {
  meta: { id: 'sabalan/sitemap', name: { fa: 'نقشهٔ مراتع سبلان', en: 'Site map of the Sabalan pastures' }, kind: 'sitemap', place: 'sabalan', made: 'code',
    sources: ['src/scenes/sabalan/terrain.js (CAMP, CLIFF: the plan of what is built)', 'places/sabalan/NOTES.md (viewpoint, skyline)'] },
  origin: { lat: 38.3477, lon: 47.8261 },   // an estimate, see above
  north: 180,                               // the opening view looks south
  floors: [{ id: 'g', name: { fa: 'روی زمین', en: 'Ground' }, z: 0 }],
  startFloor: 'g', miniSpan: 150,
  view: { az: 180, tilt: 63 },              // the full map opens as the scene does, looking south to the massif (north up shows its back)
  relief,                                   // the scene's own land with its miniature massif, which stands far nearer here than in life
  areas: [
    { id: 'pasture', name: { fa: 'مرتع تابستانی', en: 'Summer pasture' }, kind: 'park', floor: 'g', built: true, label: [-90, -120],
      poly: [[-40, 60], [40, 60], [95, 0], [172, -120], [150, -226], [66, -240], [20, -238], [-70, -232], [-150, -190], [-172, -90], [-95, 0]], goto: { pos: [-60, 40, -20], yaw: -0.5, pitch: -0.3, fly: true } },
    { id: 'knoll', name: { fa: 'تپهٔ دیدگاه', en: 'Viewpoint knoll' }, kind: 'hill', floor: 'g', built: true, poly: ring(0, 0, 9), goto: { pos: [0, null, 2], yaw: 0, pitch: 0.08 } },
    { id: 'bridge', name: { fa: 'پل چوبی', en: 'Log footbridge' }, kind: 'path', floor: 'g', built: true, poly: [[-14.2, -47.5], [-11.8, -47.5], [-11.8, -40.5], [-14.2, -40.5]], goto: { pos: [-13, null, -37], yaw: 0, pitch: -0.05 } },
    { id: 'camp', name: { fa: 'اوبهٔ شاهسون', en: 'Shahsevan camp' }, kind: 'area', floor: 'g', built: true, label: [-20, -54], poly: [[-54, -56], [-10, -51], [12, -62], [12, -78], [-18, -80], [-30, -93], [-40, -84], [-56, -78]], goto: { pos: [-12, null, -52], yaw: 0.45, pitch: 0.02 } },
    { id: 'tent-1', name: { fa: 'آلاچیق باز (درون آن هم)', en: 'Open alachigh (inside too)' }, kind: 'building', floor: 'g', built: true, h: 1.1, roof: 'dome', detail: { rise: 1.7 }, fill: '#d9cbb0', part: 'sabalan/alachigh', poly: ring(A.x, A.z, A.R), goto: before(A, 1.4) },
    ...[[B2, 2, 'دوم', 'Second'], [C2, 3, 'سوم', 'Third'], [E2, 4, 'چهارم', 'Fourth']].map(([t, k, fa, en]) => ({ id: `tent-${k}`, name: { fa: `آلاچیق ${fa} (تنها بیرون)`, en: `${en} alachigh (outside only)` }, kind: 'building', floor: 'g', built: true, h: 1.1, roof: 'dome', detail: { rise: 1.7 }, fill: '#d9cbb0', poly: ring(t.x, t.z, t.R), goto: before(t, t.R + 4.5) })),
    { id: 'ridge-1', name: { fa: 'چادر برزنتی', en: 'Canvas ridge tent' }, kind: 'building', floor: 'g', built: true, h: 0.6, roof: 'gable', detail: { rise: 1.9 }, poly: box(CAMP.ridge[0]), goto: { pos: [5, null, -62], yaw: 0, pitch: 0 } },
    { id: 'ridge-2', name: { fa: 'چادر کوچک', en: 'Small ridge tent' }, kind: 'building', floor: 'g', built: true, h: 0.6, roof: 'gable', detail: { rise: 1.7 }, poly: box(CAMP.ridge[1]), goto: { pos: [-48, null, -66], yaw: 0.2, pitch: 0 } },
    { id: 'fold', name: { fa: 'آغل سنگ‌چین', en: 'Dry-stone fold' }, kind: 'court', floor: 'g', built: true, poly: ring(F.x, F.z, F.rx, F.rz), goto: { pos: [20, null, -78], yaw: -0.1, pitch: -0.05 } },
    { id: 'ravine', name: { fa: 'دیوارهٔ شیروان‌دره', en: 'Shirvan-Darreh wall' }, kind: 'wall', floor: 'g', built: true, h: 9, part: 'sabalan/ravine-wall',
      poly: [...CLIFF.map(([x, z]) => [x - 5, z + 6]), ...CLIFF.slice().reverse().map(([x, z]) => [x + 3, z - 5])], goto: { pos: [84, null, -182], yaw: -0.25, pitch: 0.12 } },
  ],
  paths: [
    { id: 'stream', name: { fa: 'جوی برفاب', en: 'Snow-melt stream' }, kind: 'water', floor: 'g', line: [[47, -250], [42, -205], [60, -165], [64, -122], [40, -80], [12, -53], [-14, -44], [-34, -46], [-58, -38], [-92, -42], [-140, -30]] },
    ...CAMP.paths.map((line, k) => ({ id: `path-${k + 1}`, name: { fa: 'کوره‌راه', en: 'Trodden path' }, kind: 'path', floor: 'g', line })),
  ],
  labels: [{ name: { fa: 'قلهٔ سبلان و دریاچهٔ آن (ساخته نشده)', en: 'Sabalan summit and crater lake (not built)' }, at: [38.2672, 47.8369], coords: 'latlon', floor: 'g' }],
  sources: ['the scene\'s own plan', 'classic photo from the north (viewpoint and bearing)'],
};
