// The site map of Masuleh (src/lib/sitemap/README.md): the whole town on its hill, north up, from the same plan the scene
// is built from (plan.js: houses traced from the satellite view and checked against open building footprints; paths,
// roads, river, names of the quarters from OpenStreetMap). The scene's metres are true metres east and north.
import { HOUSES, BAZAAR, BAZAAR_AREA, SHRINE, COURT, HOTEL, RESERVOIR, PATHS, ROADS, PARKING, RIVER } from './plan.js';
import { rawDem } from './ground.js';
import { SETTLED } from './forest.js';

const S = (P) => P.map(([x, n]) => [x, -n]), rect = ([xl, nl, xr, nr, d]) => { const w = Math.hypot(xr - xl, nr - nl), ux = (xr - xl) / w, un = (nr - nl) / w; return S([[xl, nl], [xr, nr], [xr - un * d, nr + ux * d], [xl - un * d, nl + ux * d]]).map((p) => p.map((v) => +v.toFixed(2))); };
// to stand before a front, looking at it
const before = ([xl, nl, xr, nr], out = 2.6) => { const w = Math.hypot(xr - xl, nr - nl), ux = (xr - xl) / w, un = (nr - nl) / w; return { pos: [+((xl + xr) / 2 + un * out).toFixed(2), null, +(-(nl + nr) / 2 + ux * out).toFixed(2)], yaw: +Math.atan2(un, ux).toFixed(3), pitch: 0.12 }; };
const clip = (p, lim) => p.filter(([x, n]) => Math.abs(x) < lim && Math.abs(n) < lim), H = (n) => n * 2.8 + 0.5;
const quarter = (n, x) => n > 95 || (n > 60 && x < 85) ? 0 : x > 62 && n > -58 ? 1 : x < -125 && n < -70 ? 4 : n > -60 && x < -52 ? 2 : n < -28 ? 3 : 5;
const Q = [['خانه در کشه‌سر', 'House in Kesheh Sar'], ['خانه در خانه‌بر', 'House in Khaneh Bar'], ['خانه در اسدمحله', 'House in Asad Mahalleh'], ['خانه در مسجدبر', 'House in Masjed Bar'], ['خانه در محلهٔ پایین', 'House in the lower cluster'], ['خانه نزدیک بازار', 'House near the bazaar']];

const houses = HOUSES.map((h, i) => {
  const o = h[5] || '', t = o === 't', q = Q[quarter((h[1] + h[3]) / 2, (h[0] + h[2]) / 2)];
  const [fa, en] = t ? ['خانهٔ تالاردار، همکف', 'The talar house, ground floor'] : o === 'r' ? ['خانهٔ نیمه‌ویران یا در دست ساخت', 'A ruined or half-built house'] : o.includes('b') ? ['تالار بزرگ', 'Large hall'] : o.includes('e') ? ['ساختمان بزرگ زیر بازار، قهوه‌خانه روی بام', 'The large building below the bazaar, the teahouse on its roof'] : q;
  return { id: `house-${i + 1}`, name: { fa, en }, kind: 'building', floor: t ? 'g' : '*', poly: rect(h), built: true, nolabel: !(t || o.includes('e')), h: o === 'r' ? 2.8 : o.includes('b') ? 4.7 : H(t ? 2 : 2), goto: before(h), fill: o.includes('m') ? '#b9bdbf' : '#c9ab7c', ...(t ? { part: 'masuleh/talar-house' } : {}) };
});

export const sitemap = {
  meta: { id: 'masuleh/sitemap', name: { fa: 'نقشهٔ ماسوله', en: 'Site map of Masuleh' }, kind: 'sitemap', place: 'masuleh', made: 'code', sources: ['OpenStreetMap (ODbL): ways 126086802, 1214723773, 231028026, 44448119-44448204, 231028028-231028043, 349291232, 527288054-56, 1189514168-9, 1189515157-8, 1214723772', 'places/masuleh/NOTES.md#site-plan', 'doi.org/10.22034/44.191.3 (quarters, house types)'] },
  origin: { lat: 37.1551, lon: 48.99, alt: 950 }, north: 0, miniSpan: 130,
  floors: [{ id: 'g', name: { fa: 'شهر', en: 'Town' }, z: 0 }, { id: 'talar-1', name: { fa: 'طبقهٔ بالای خانهٔ تالاردار', en: 'Talar house, upper floor' }, z: 9.2 }],
  startFloor: 'g', view: { az: 13, tilt: 55 },
  relief: { box: [-330, -330, 330, 330], fn: (x, z) => rawDem(x, -z) },
  areas: [
    { id: 'town', name: { fa: 'شهر تاریخی ماسوله', en: 'Historic town of Masuleh' }, kind: 'area', floor: 'g', poly: S(SETTLED), built: true, nolabel: true, goto: { pos: [-60, 70, 230], yaw: -0.1, pitch: -0.3, fly: true } },
    { id: 'view', name: { fa: 'جای عکس معروف، آن سوی رودخانه', en: 'The classic view, across the river' }, kind: 'park', floor: 'g', poly: [[-90, 385], [-40, 385], [-40, 415], [-90, 415]], built: true, goto: { pos: [-65, 74, 405], yaw: -0.22, pitch: 0, fly: true } },
    { id: 'bazaar', name: { fa: 'بازار ماسوله', en: 'Masuleh Bazaar' }, kind: 'area', floor: 'g', poly: S(BAZAAR_AREA), built: true, goto: { pos: [-22, null, -17], yaw: 1.5, pitch: 0.05 } },
    ...BAZAAR.map((b, i) => ({ id: `shop-${i + 1}`, name: { fa: i < 4 ? 'دکان‌های ردیف میانی بازار' : i < 7 ? 'دکان‌های ردیف بالای بازار' : 'دکان‌های ردیف پایین بازار', en: i < 4 ? 'Bazaar shops, middle tier' : i < 7 ? 'Bazaar shops, upper tier' : 'Bazaar shops, lower tier' }, kind: 'building', floor: 'g', poly: rect(b), built: true, nolabel: true, h: i > 3 && i < 7 ? 6 : 3.3, fill: '#b98f5a', goto: before(b, 2.2) })),
    { id: 'shrine', name: { fa: 'امامزاده عون بن علی', en: 'Imamzadeh Own ibn Ali' }, kind: 'building', floor: 'g', poly: rect([...SHRINE.front, SHRINE.depth]), built: true, h: 10.6, fill: '#c8a266', part: 'masuleh/shrine', goto: { pos: [-34.7, null, 48.2], yaw: Math.PI, pitch: 0.12 }, solids: [{ kind: 'dome', at: [SHRINE.dome[0], -SHRINE.dome[1]], r: 3.8, h: 7 }, { kind: 'minaret', at: [-38.2, 52], r: 1.2, h: 10 }, { kind: 'minaret', at: [-30.3, 51.4], r: 1.2, h: 10 }] },
    { id: 'shrine-hall', name: { fa: 'درون امامزاده، زیر گنبد', en: 'Inside the shrine, under the dome' }, kind: 'hall', floor: 'g', poly: [[-40.5, 50.4], [-28.5, 49.4], [-27.4, 62.2], [-39.4, 63.3]], built: true, part: 'masuleh/shrine', goto: { pos: [-33.1, 8, 52.5], yaw: 2.9, pitch: 0, level: 'shrine' } },
    { id: 'shrine-west', name: { fa: 'اتاق‌های باختری ساختمان امامزاده', en: 'West rooms of the shrine building' }, kind: 'room', floor: 'g', poly: [[-58, 53.2], [-41, 51.7], [-40, 64.2], [-57, 65.8]], built: false },
    { id: 'court', name: { fa: 'حیاط سنگ‌مزارها', en: 'Yard of the grave slabs' }, kind: 'court', floor: 'g', poly: S(COURT), built: true, goto: { pos: [-20, null, 47], yaw: 1.4, pitch: 0.05 } },
    ...houses,
    { id: 'teahouse', name: { fa: 'قهوه‌خانهٔ روی بام', en: 'Teahouse on the roof' }, kind: 'hall', floor: 'g', poly: rect([-26, -19, -11, -14, 6]), built: true, h: 2.8, part: 'masuleh/teahouse', goto: { pos: [-20.5, null, 10], yaw: 2.6, pitch: 0 } },
    { id: 'talar-winter', name: { fa: 'زمستان‌نشین', en: 'Winter room' }, kind: 'room', floor: 'g', poly: [[9.4, 33.6], [14.3, 33.6], [14.3, 38.6], [9.4, 38.6]], built: true, part: 'masuleh/talar-house', goto: { pos: [12.6, 7, 37.6], yaw: 0.3, pitch: -0.05, level: 'talar-0' } },
    { id: 'talar-store', name: { fa: 'انبار', en: 'Store' }, kind: 'room', floor: 'g', poly: [[17.2, 33.6], [21.6, 33.6], [21.6, 38.6], [17.2, 38.6]], built: true, part: 'masuleh/talar-house', goto: { pos: [18.4, 7, 37.6], yaw: -0.4, pitch: -0.1, level: 'talar-0' } },
    { id: 'talar', name: { fa: 'تالار و تالارپیش', en: 'Talar and its open front' }, kind: 'hall', floor: 'talar-1', poly: [[9.4, 33.1], [14.3, 33.1], [14.3, 39], [9.4, 39]], built: true, part: 'masuleh/talar-house', goto: { pos: [12.2, 11, 34.2], yaw: 3.1, pitch: 0, level: 'talar-1' } },
    { id: 'talar-landing', name: { fa: 'چغم، پاگرد بالا', en: 'Chogham, the landing' }, kind: 'room', floor: 'talar-1', poly: [[14.65, 27.5], [16.85, 27.5], [16.85, 38.6], [14.65, 38.6]], built: true, part: 'masuleh/talar-house', goto: { pos: [15.6, 11, 29.5], yaw: 3.1, pitch: -0.1, level: 'talar-1' } },
    { id: 'someh', name: { fa: 'سومعه، اتاق گرم پشتی', en: 'Someh, the warm back room' }, kind: 'room', floor: 'talar-1', poly: [[10.3, 27.5], [14.3, 27.5], [14.3, 32.7], [10.3, 32.7]], built: true, part: 'masuleh/talar-house', goto: { pos: [12.6, 11, 31.6], yaw: 0.2, pitch: -0.1, level: 'talar-1' } },
    { id: 'window-room', name: { fa: 'اتاق پنجره‌دار', en: 'Window room' }, kind: 'room', floor: 'talar-1', poly: [[17.2, 33.1], [21.6, 33.1], [21.6, 38.6], [17.2, 38.6]], built: true, part: 'masuleh/talar-house', goto: { pos: [18.8, 11, 34.2], yaw: 2.9, pitch: 0, level: 'talar-1' } },
    { id: 'kitchen', name: { fa: 'مطبخ', en: 'Kitchen' }, kind: 'room', floor: 'talar-1', poly: [[17.2, 27.5], [21.6, 27.5], [21.6, 32.7], [17.2, 32.7]], built: true, part: 'masuleh/talar-house', goto: { pos: [18.2, 11, 31.4], yaw: -0.7, pitch: -0.1, level: 'talar-1' } },
    { id: 'hotel', name: { fa: 'هتل ماسوله', en: 'Masuleh hotel' }, kind: 'building', floor: 'g', poly: rect(HOTEL), built: true, h: 9.5, fill: '#d6c08a', goto: before(HOTEL, 5) },
    { id: 'hotel-inside', name: { fa: 'درون هتل', en: 'Inside the hotel' }, kind: 'room', floor: 'g', poly: rect([37, -135, 55, -136, 10]), built: false },
    { id: 'museum', name: { fa: 'موزهٔ میراث فرهنگی، درون', en: 'Heritage museum, inside' }, kind: 'room', floor: 'g', poly: rect([-78, 75.6, -69.5, 71.8, 8]), built: false },
    { id: 'yard', name: { fa: 'محوطهٔ دیواردار بتنی', en: 'Walled concrete yard' }, kind: 'court', floor: 'g', poly: rect(RESERVOIR), built: true, h: 2, goto: { pos: [124, null, -180], yaw: 0, pitch: 0.1 } },
    ...PARKING.map((p, i) => ({ id: `parking-${i + 1}`, name: { fa: ['پارکینگ باختری', 'پارکینگ ورودی پایین', 'پارکینگ ورودی ۵'][i], en: ['West car park', 'Lower entrance car park', 'Entrance 5 car park'][i] }, kind: 'area', floor: 'g', poly: S(p), built: true, goto: { pos: [[-250, null, 215], [60, null, 152], [208, null, -67]][i], yaw: 0, pitch: 0.1 } })),
  ],
  paths: [
    { id: 'river', name: { fa: 'ماسوله‌رودخان', en: 'Masuleh river' }, kind: 'water', floor: 'g', line: S(clip(RIVER, 620)), width: 6 },
    ...ROADS.map((r, i) => ({ id: `road-${i + 1}`, name: { fa: ['جادهٔ فومن به ماسوله', 'جادهٔ ماجولان', 'راه خاکی بالای شهر', 'راه خاکی خاوری', 'راه جنگلی جنوبی'][i], en: ['Fuman to Masuleh road', 'Majulan road', 'Upper track', 'East track', 'South forest track'][i] }, kind: 'street', floor: 'g', line: S(clip(r.p, 620)), width: r.w })),
    ...PATHS.map((p, i) => ({ id: `walk-${i + 1}`, name: { fa: p.k === 'steps' ? 'پله' : 'گذر', en: p.k === 'steps' ? 'Stairs' : 'Lane' }, kind: p.k === 'steps' ? 'stair' : 'path', floor: 'g', line: S(p.p), width: p.w })),
  ],
  labels: [{ name: { fa: 'کشه‌سر', en: 'Kesheh Sar' }, at: [-23, -109], floor: 'g' }, { name: { fa: 'خانه‌بر', en: 'Khaneh Bar' }, at: [102, 11], floor: 'g' }, { name: { fa: 'اسدمحله', en: 'Asad Mahalleh' }, at: [-121, 34], floor: 'g' }, { name: { fa: 'مسجدبر', en: 'Masjed Bar' }, at: [62, 109], floor: 'g' }],
  sources: ['OpenStreetMap contributors, ODbL 1.0 (paths, stairs, roads, river, bazaar outline, hotel, quarters)', 'Open machine-made building footprints, ODbL (130 near the town), to check the traced houses', 'Satellite view under a metre grid (houses traced by eye)', 'SRTM 1 arc-second (heights)', 'doi.org/10.22034/44.191.3 (house types and rooms)'],
};
