// One map for the one world, whichever address it was opened from: the walled city, the river and Tang-e Chogan (../sitemap.js), the valley with its road,
// villages and the climb, and Shapur Cave floor by floor (../../shapur-cave/sitemap.js, turned into the world's frame here). Every built entry jumps there
// from everywhere. Set the `built` flags in those two files; only what lies between them is listed here.
import { sitemap as city } from '../sitemap.js';
import { make as makeCave } from '../../shapur-cave/sitemap.js';
import { BRIDGE, ROAD, TRACK } from '../../shapur-cave/valley-road.js';
import { toWorld, UP, yawToWorld } from './frame.js';
const r1 = (v) => +v.toFixed(1), pt = ([x, z]) => toWorld(x, z).map(r1), D = Math.PI / 180;
const stand = (x, z, bearing, pitch = 0.05) => ({ pos: [x, null, z], yaw: -bearing * D, pitch, level: 'valley' });
// what the cave's own map draws of the valley lies on the ground floor of the whole, not at the cave's height
const LOW = /^(village-|river$|road$|climb$)/;
function fromCave(o) {
  const q = { ...o, id: 'cave-' + o.id }; for (const k of ['poly', 'line']) if (o[k]) q[k] = o[k].map(pt); for (const k of ['label', 'at']) if (o[k]) q[k] = pt(o[k]);
  if (LOW.test(o.id)) q.floor = 'g';
  if (o.goto) { const { pos: [x, y, z], yaw } = o.goto, [a, b] = pt([x, z]); q.goto = { ...o.goto, pos: [a, y == null ? null : r1(y + UP), b], yaw: +yawToWorld(yaw ?? 0).toFixed(3), level: 'cave' }; }
  return q;
}
const VISIT = { 'village-1': stand(4702, -2196, 335), 'village-0': stand(2418, -1026, 335), 'village-2': stand(3812, -1826, 100), 'village-3': stand(4870, -1612, 95) };
// the valley's own parts (../valley/): what is there today and what is assumed for 270
export function make(era = 'today', home = 'city') {
  const cave = makeCave(era), today = era !== 'complete', mine = (L) => (L || []).filter((a) => !a.era || a.era === era);
  const areas = [
    ...mine(city.areas).map((a) => (a.goto ? { ...a, goto: { ...a.goto, level: a.goto.level ?? 'g' } } : a)),
    { id: 'valley-way', name: today ? { fa: 'آغاز جادهٔ دره، پس از واپسین نقش‌برجسته', en: 'Start of the valley road, past the last relief' } : { fa: 'آغاز راه دره (مسیر حدسی)', en: 'Start of the way up the valley (line assumed)' }, kind: 'area', floor: 'g', built: true, part: 'bishapur/valley-road', poly: [[1500, -215], [1580, -222], [1579, -166], [1500, -158]], goto: stand(1540, -192, 80), nolabel: true },
    { id: 'valley-middle', name: { fa: 'میانهٔ راه دره', en: 'Half way up the valley' }, kind: 'area', floor: 'g', built: true, part: 'bishapur/valley-road', poly: [[3290, -790], [3420, -835], [3410, -795], [3300, -755]], goto: stand(3352, -791, 22, 0.12), nolabel: true },
    ...(today ? [{ id: 'valley-bridge', name: { fa: 'پل روی رود شاپور', en: 'Bridge over the Shapur river' }, kind: 'building', floor: 'g', h: 2.4, built: true, part: 'bishapur/valley-road', poly: [[4840, -1770], [4848, -1767], [4840, -1740], [4832, -1743]], goto: stand(4855, -1700, 200, -0.03) }] : []),
    { id: 'climb-foot', name: { fa: 'پای راه غار', en: 'Foot of the climb to the cave' }, kind: 'area', floor: 'g', built: true, part: 'shapur-cave/land', poly: [[4476, -2462], [4508, -2458], [4506, -2432], [4474, -2436]], goto: stand(4497, -2446, 325, 0.3) },
    { id: 'valley-cliff-band', name: { fa: 'رشتهٔ صخره‌ای بالای دره', en: 'Escarpment over the valley' }, kind: 'area', floor: 'g', built: true, part: 'bishapur/valley-cliffs', poly: [[2960, -3212], [3190, -3212], [3420, -3288], [3560, -3303], [3880, -3232], [4060, -3238], [4300, -3170], [4620, -3090], [4800, -3068], [5000, -2950], [5120, -2800], [5160, -2835], [5040, -2995], [4840, -3130], [4640, -3215], [4420, -3250], [4160, -3310], [3990, -3340], [3750, -3405], [3560, -3392], [3320, -3375], [3200, -3345], [2965, -3335]], goto: stand(4330, -2985, 350, 0.35) },
    ...(today ? [
      { id: 'valley-orchards', name: { fa: 'باغ‌های دره', en: 'Orchards of the valley' }, kind: 'garden', floor: 'g', built: true, part: 'bishapur/valley-orchard', poly: [[3560, -910], [3990, -1140], [4480, -1375], [4700, -1520], [4640, -1640], [4200, -1590], [3800, -1590], [3640, -1440], [3560, -1330], [3440, -1210], [3060, -1060], [2600, -1050], [2480, -985], [2370, -720], [2300, -590], [2500, -600], [2560, -650], [3300, -795]], goto: stand(3575, -904, 330) },
      { id: 'valley-orchards-e', name: { fa: 'باغ‌های دره، خاور', en: 'Orchards of the valley, E' }, kind: 'garden', floor: 'g', built: true, part: 'bishapur/valley-orchard', nolabel: true, poly: [[4800, -1575], [5200, -1600], [5200, -1450], [5380, -1400], [5450, -1010], [5130, -780], [4800, -900], [4690, -1150], [4640, -1420]], goto: stand(4742, -1530, 120) },
      { id: 'village-sofla', name: { fa: 'تنگ چوگان سفلی', en: 'Tang-e Chowgan-e Sofla' }, kind: 'area', floor: 'g', built: 'shell', part: 'bishapur/valley-houses', poly: [[2170, -330], [2165, -390], [2260, -455], [2360, -500], [2440, -580], [2490, -560], [2440, -490], [2365, -435], [2260, -365]], goto: stand(2270, -360, 10) },
    ] : []),
    ...cave.areas.filter((a) => a.id !== 'cliff-band').map((a) => { const q = fromCave(a), v = today && VISIT[a.id]; return v ? { ...q, built: 'shell', part: 'bishapur/valley-houses', goto: v } : q; }),
  ];
  const paths = [...mine(city.paths), { id: 'valley-road-line', name: today ? { fa: 'جادهٔ دره', en: 'Valley road' } : { fa: 'راه دره (مسیر حدسی)', en: 'Way up the valley (line assumed)' }, kind: today ? 'street' : 'path', floor: 'g', line: ROAD.filter(([x]) => x > 1290), width: today ? 6 : 3 },
    { id: 'valley-track', name: { fa: 'راه خاکی تا پای کوه', en: 'Dirt track to the foot of the climb' }, kind: 'path', floor: 'g', line: TRACK, width: 3 }, ...cave.paths.map(fromCave)];
  return {
    ...city, meta: { id: 'bishapur/world-sitemap', name: { fa: 'نقشهٔ بیشاپور، تنگ چوگان و غار شاپور', en: 'Site map of Bishapur, Tang-e Chogan and Shapur Cave' }, kind: 'sitemap', place: 'bishapur', made: 'code', sources: [...city.meta.sources, ...cave.meta.sources] },
    floors: [...city.floors, ...cave.floors.map((f) => ({ ...f, z: f.z + UP, name: { fa: 'غار: ' + f.name.fa, en: 'Cave: ' + f.name.en } }))], startFloor: home === 'cave' ? 't' : city.startFloor, miniSpan: home === 'cave' ? 70 : city.miniSpan, apart: false,
    areas, paths, labels: [...mine(city.labels), ...(cave.labels || []).map(fromCave)], sources: [...new Set([...city.sources, ...cave.sources])],
  };
}
export const sitemap = make('today');
