// The site map of Mount Damavand and the Lar plain (src/lib/sitemap/README.md): the whole of the ground one can walk,
// 18.6 x 25.7 km, in the scene's own metres: the summit crater, the glaciers, the camps and shelters, the villages, the
// reservoir, rivers, roads and footpaths where they are mapped, on the land's own elevation data. The third camp's hut
// is drawn room by room on both its floors. Update the `built` flags every pass, in the same commit as the scene.
import { CORE, FRAME } from './data/dem.js';
import { grid } from './data/decode.js';
import { makeLines } from './waters.js';
import { PLACE } from './camp/hut.js';

const H = grid(CORE), L = makeLines(), r1 = (v) => +v.toFixed(1);
function land(x, z) {
  const u = Math.min(CORE.nx - 1.001, Math.max(0, (x - CORE.x0) / CORE.d)), v = Math.min(CORE.nz - 1.001, Math.max(0, (z - CORE.z0) / CORE.d)), i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j, k = j * CORE.nx + i;
  return (H[k] * (1 - a) + H[k + 1] * a) * (1 - b) + (H[k + CORE.nx] * (1 - a) + H[k + CORE.nx + 1] * a) * b;
}
const BOX = [-8000, -19700, 10600, 6000], inside = (x, z) => x > BOX[0] && x < BOX[2] && z > BOX[1] && z < BOX[3];
// a line thinned out: a point only where it has turned away by more than `tol` metres, and only inside the map
function thin(p, dim, tol) {
  const P = []; for (let k = 0; k < p.length; k += dim) if (inside(p[k], p[k + 1])) P.push([p[k], p[k + 1]]);
  const keep = (a, b) => { let m = 0, q = -1; const [ax, az] = P[a], dx = P[b][0] - ax, dz = P[b][1] - az, l = Math.hypot(dx, dz) || 1; for (let i = a + 1; i < b; i++) { const d = Math.abs((P[i][0] - ax) * dz - (P[i][1] - az) * dx) / l; if (d > m) { m = d; q = i; } } return m > tol ? [...keep(a, q), ...keep(q, b).slice(1)] : [a, b]; };
  return P.length < 2 ? [] : keep(0, P.length - 1).map((i) => [r1(P[i][0]), r1(P[i][1])]);
}
const len = (l) => l.reduce((s, p, i) => (i ? s + Math.hypot(p[0] - l[i - 1][0], p[1] - l[i - 1][1]) : 0), 0);
const ring = (x, z, r, n = 24) => Array.from({ length: n }, (_, i) => [r1(x + Math.cos(i / n * 6.2832) * r), r1(z + Math.sin(i / n * 6.2832) * r)]);
const look = (x, z, tx, tz, pitch = 0, up = null) => ({ pos: [x, up, z], yaw: Math.atan2(x - tx, z - tz), pitch, ...(up == null ? {} : { fly: true }) });

// ---- the hut of the third camp, room by room (the plan of camp/hut.js, in its own metres, +z the front)
const c = Math.cos(PLACE.yaw), s = Math.sin(PLACE.yaw), W = (x, z) => [r1(PLACE.x + x * c + z * s), r1(PLACE.z - x * s + z * c)];
const rect = (a, b, d, e) => [W(a, b), W(d, b), W(d, e), W(a, e)], turn = (y) => PLACE.yaw + y;
const room = (id, fa, en, kind, [a, b, d, e], x, z, yaw, floor = 'g') => ({ id: `hut-${id}`, name: { fa, en }, kind, floor, built: true, h: 2.6, poly: rect(a, b, d, e), part: 'damavand/third-camp-hut', goto: { pos: [W(x, z)[0], null, W(x, z)[1]], yaw: turn(yaw), pitch: -0.05, level: floor } });
const HUT = [
  { id: 'hut', name: { fa: 'پناهگاه بارگاه سوم', en: 'Third camp hut' }, kind: 'building', floor: ['g', 'hut-up'], built: true, h: 5.7, roof: 'gable', detail: { rise: 3.3 }, poly: [[-7.85, -11.15], [7.85, -11.15], [7.85, 4.65], [7, 4.65], [7, 9.6], [-4.7, 9.6], [-4.7, 4.65], [-7.85, 4.65]].map((p) => W(...p)), part: 'damavand/third-camp-hut', goto: look(...W(-13, 16), PLACE.x, PLACE.z, 0.06) },
  room('hall', 'سالن غذاخوری', 'Dining hall', 'hall', [-4.2, 4.65, 6.5, 9.1], 1.6, 8.4, 0.7),
  room('corridor', 'راهرو', 'Corridor', 'room', [-1.05, -10.65, 1.05, 4.15], 0, 3.4, 0),
  room('room-1', 'اتاق یکم', 'Room 1', 'room', [-7.35, -10.65, -1.2, -6.5], -1.7, -8.85, 1.4),
  room('room-2', 'اتاق دوم', 'Room 2', 'room', [-7.35, -6.3, -1.2, -1.7], -1.7, -4.15, 1.4),
  room('kitchen', 'آشپزخانه', 'Kitchen', 'room', [-7.35, -1.5, -1.2, 4.15], -1.7, 0.85, 1.4),
  room('dorm', 'خوابگاه همکف', 'Ground dormitory', 'room', [1.2, -10.65, 7.35, 4.15], 2.4, 0.8, 0.15),
  { ...room('stair', 'پلکان', 'Stair', 'stair', [5.9, -5.4, 7.35, -0.9], 6.6, -0.3, 0), detail: { up: turn(0) } },
  room('upper', 'خوابگاه بالا', 'Upper dormitory', 'room', [-7.35, -10.65, 7.35, 4.15], 3.4, -3, 0.35, 'hut-up'),
  { id: 'hut-terrace', name: { fa: 'ایوان جلوی پناهگاه', en: 'Hut terrace' }, kind: 'terrace', floor: 'g', built: true, h: 1.2, poly: rect(-5.3, 9.6, 7.85, 12.2), goto: { pos: [W(1.2, 11)[0], null, W(1.2, 11)[1]], yaw: turn(Math.PI), pitch: -0.05 } },
];

// ---- buildings mapped but not yet built
const later = (id, fa, en, poly, kind = 'building', o = {}) => ({ id, name: { fa, en }, kind, floor: 'g', built: false, poly, ...(kind === 'building' ? { h: 3.5, roof: 'gable' } : {}), ...o });
const small = (x, z) => [[x - 2, z - 2.5], [x + 2, z - 2.5], [x + 2, z + 2.5], [x - 2, z + 2.5]];

const lake = L.lakes.find((l) => l.y != null), half = Math.floor(lake.p.length / 4) * 2, LAR = [...thin(lake.p.slice(0, half + 2), 2, 12), ...thin(lake.p.slice(half), 2, 12).slice(1, -1)], KIND = ['street', 'street', 'path', 'path'], WIDE = [9, 6, 3.4, 1];
const NAMED = {   // names of the ways and rivers that have one
  72515400: ['یال جنوبی', 'South Spur route'], 278696178: ['یال غربی', 'West Spur route'], 539213745: ['یال شمال شرقی', 'North-east Spur route'], 705355970: ['یال شمالی', 'North Spur route'], 539808496: ['یال داغ', 'Dagh Spur route'], 539808508: ['درهٔ یخار', 'Yakhar valley route'], 539808509: ['یال ملاخوران', 'Mollakhoran Spur route'], 539808510: ['یال شمال جنوب غربی', 'NSW Spur route'], 705355969: ['دور کاسه', 'Crater rim path'],
  316529257: ['رود دلی‌چای', 'Delichai river'], 157452570: ['رود لار', 'Lar river'],
};
const line_ = (w, kind, width, fa, en, tol) => { const l = thin(w.p, w.p.length % 3 === 0 && w.hw && kind === 'water' ? 3 : 2, tol), n = NAMED[w.id]; return { id: `${kind}-${w.id}`, name: { fa: n?.[0] ?? fa, en: n?.[1] ?? en }, kind, floor: 'g', width, line: l }; };

export const sitemap = {
  meta: { id: 'damavand/sitemap', name: { fa: 'نقشهٔ دماوند و دشت لار', en: 'Site map of Mount Damavand and the Lar plain' }, kind: 'sitemap', place: 'damavand', made: 'code', sources: ['SOURCES.md (OpenStreetMap, SRTM)', 'NOTES.md'] },
  origin: { lat: FRAME.lat, lon: FRAME.lon, alt: FRAME.alt }, north: FRAME.heading,
  apart: false,   // (a hut of 16 m on a map of 25 km: nothing to see apart)
  floors: [{ id: 'g', name: { fa: 'روی زمین', en: 'Ground' }, z: 0 }, { id: 'hut-up', name: { fa: 'طبقهٔ بالای پناهگاه', en: 'Hut, upper floor' }, z: r1(land(PLACE.x, PLACE.z) + PLACE.up + 2.95) }],
  startFloor: 'g', miniSpan: 150, view: { az: 50, tilt: 58 },
  relief: { box: BOX, fn: land },
  areas: [
    { id: 'viewpoint', name: { fa: 'چمن دیدگاه', en: 'The meadow of the opening view' }, kind: 'park', floor: 'g', built: true, poly: ring(0, 0, 90), goto: { pos: [0, null, 0], yaw: 0, pitch: 0.04 } },
    { id: 'mountain', name: { fa: 'کوه دماوند', en: 'Mount Damavand' }, kind: 'hill', floor: 'g', built: true, label: [1500, -9500], poly: ring(2350, -12000, 4200, 40), goto: look(-1500, -4200, 2321, -12085, 0.05, 900) },
    { id: 'crater', name: { fa: 'کاسهٔ قله', en: 'Summit crater' }, kind: 'hill', floor: 'g', built: true, poly: ring(2352, -12052, 88), part: 'damavand/summit-crag', goto: look(2362, -11968, 2400, -12100, -0.02) },
    { id: 'fumaroles', name: { fa: 'دودخان‌های گوگردی', en: 'Sulphur fumaroles' }, kind: 'area', floor: 'g', built: true, poly: ring(2404, -11968, 28, 14), part: 'damavand/fumaroles', goto: look(2376, -11948, 2389, -11963, -0.05) },
    { id: 'lar-lake', name: { fa: 'دریاچهٔ سد لار', en: 'Lar reservoir' }, kind: 'water', floor: 'g', built: true, poly: LAR, goto: look(0, 60, -700, 1800, -0.12, 160) },
    { id: 'delichai', name: { fa: 'درهٔ دلی‌چای', en: 'Delichai valley' }, kind: 'area', floor: 'g', built: true, nolabel: true, poly: ring(1200, -900, 260), goto: { pos: [1100, null, -760], yaw: -0.6, pitch: -0.03 } },
    ...HUT,
    { id: 'old-shelter', name: { fa: 'جانپناه قدیمی بارگاه سوم', en: 'Old shelter of the third camp' }, kind: 'building', floor: 'g', built: true, h: 1.8, roof: 'vault', poly: [[4353.5, -10215.6], [4349.9, -10225.5], [4355.2, -10227.5], [4358.8, -10217.5]], part: 'damavand/old-shelter', goto: look(4366, -10207, 4354, -10221, 0) },
    { id: 'camp-3', name: { fa: 'چادرگاه بارگاه سوم', en: 'Tents of the third camp' }, kind: 'area', floor: 'g', built: true, poly: [[4302.9, -10216], [4331.2, -10228.6], [4326.3, -10239.9], [4345.2, -10248.1], [4353.1, -10254.4], [4372.2, -10278.3], [4408.1, -10248], [4387.6, -10215.6], [4399, -10183.4], [4368.3, -10156.7], [4347.1, -10188.2], [4312.6, -10195.1]], part: 'damavand/tents', goto: look(4352, -10168, 4350, -10220, 0) },
    later('simorgh', 'پناهگاه سیمرغ', 'Simorgh shelter', [[654, -10280], [655.6, -10276], [647.7, -10273.4], [646.3, -10277.7]]),
    later('fereidun', 'پناهگاه تخت فریدون', 'Takht-e Fereidun shelter', [[2780.6, -14555.2], [2776.6, -14556.1], [2778.7, -14562.3], [2782.7, -14561]]),
    later('hut-5000', 'جانپناه ۵۰۰۰', 'Shelter 5000', small(1507, -13321)), later('hut-4000', 'جانپناه ۴۰۰۰', 'Shelter 4000', small(460, -13816)),
    later('mosque', 'مسجد صاحب‌الزمان', 'Sahebazzaman Mosque', [[6811.9, -8247.1], [6820.4, -8259.7], [6832.9, -8251.2], [6824.4, -8238.7]]),
    later('emamzadeh', 'امامزاده اسماعیل', 'Emamzadeh Esmail', [[5605, -1357], [5615, -1355], [5611, -1339], [5601, -1341]]),
    later('sheepfold', 'گوسفندسرای شمالی', 'Northern sheepfold', [[-846, -18638], [-854, -18658], [-866, -18656], [-873, -18651], [-869, -18636]]),
    later('ranger-delichai', 'پاسگاه محیط‌بانی دلی‌چای', 'Delichai ranger station', [[1336, -839], [1328, -836], [1329, -831], [1338, -828]]),
    later('ranger-17', 'پاسگاه محیط‌بانی ۱۷ اسفند', '17 Esfand ranger station', [[3305, -1190], [3308, -1181], [3299, -1179], [3297, -1187]]),
    later('ranger-pahnak', 'محیط‌بانی پهنک', 'Pahnak ranger station', [[-1832, 3505], [-1821, 3506], [-1820, 3492], [-1831, 3491]]),
    later('polour', 'روستای پلور', 'Polour village', [[8202, 1277], [7779, 1353], [7797, 1227], [7775, 417], [7880, 38], [8012, -33], [8200, 343], [8133, 798]], 'area'),
    later('malar', 'روستای ملار', 'Malar village', [[9799, -15760], [9716, -15759], [9615, -15662], [9608, -15602], [9632, -15560], [9789, -15475], [9867, -15595], [9891, -15674]], 'area'),
    later('glacier-khurtab', 'یخچال خورتاب‌سر', 'Khurtabsar glacier', [[2057, -13037], [2067, -12734], [2142, -12606], [2254, -12438], [2288, -12334], [2355, -12343], [2370, -12578], [2307, -12828], [2166, -12918]], 'area'),
    later('glacier-speleh', 'یخچال اسپله', 'Speleh glacier', [[1295, -13265], [1674, -12717], [1869, -12505], [2220, -12229], [2276, -12270], [2182, -12492], [1967, -12740], [1617, -13064]], 'area'),
    later('glacier-dubisel', 'یخچال دوبی‌سل', 'Dubi Sel glacier', [[952, -13077], [1110, -12843], [1331, -12524], [1507, -12349], [1710, -12263], [2180, -12171], [1933, -12429], [1406, -12730]], 'area'),
    later('glacier-siuleh', 'یخچال سیوله', 'Siuleh glacier', [[681, -11889], [989, -11947], [1488, -11966], [1305, -12204], [1823, -12217], [2084, -12129], [1552, -11951], [1086, -11812]], 'area'),
  ],
  paths: [
    ...L.waters.map((w) => line_(w, 'water', w.hw * 2, 'رود', 'Stream', 10)).filter((p) => p.line.length > 1 && len(p.line) > 1500),
    ...L.ways.map((w) => line_({ id: w.id, p: w.p }, KIND[w.kind], WIDE[w.kind], ['جادهٔ هراز', 'جاده', 'راه خاکی', 'کوره‌راه'][w.kind], ['Haraz road', 'Road', 'Dirt road', 'Footpath'][w.kind], 8)).filter((p) => p.line.length > 1 && len(p.line) > 700),
  ],
  labels: [
    [['قلهٔ دماوند ۵۶۰۹ متر', 'Summit, 5,609 m'], [2428, -12051]], [['تیزکوه', 'Tizkuh'], [2530, 2556]], [['کرنا', 'Karna'], [5498, -11550]], [['انر', 'Anar'], [-7298, -12962]], [['تاج کوه', 'Taj Kuh'], [-7741, -15218]], [['نمک‌کوه‌سر', 'Namak-Kuh Sar'], [-4589, -3125]], [['دشت چمن', 'Dasht-e Chaman'], [2409, -15130]], [['غار گل زرد', 'Gol-e Zard cave'], [5689, 3419]],
  ].map(([[fa, en], at]) => ({ name: { fa, en }, at, floor: 'g' })),
  sources: ['OpenStreetMap contributors, ODbL 1.0', 'SRTM 1 arc-second elevation data (public domain)', 'Rooms of the hut: a likely plan, see places/damavand/NOTES.md'],
};
