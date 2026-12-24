// The site map of Shapur Cave (format: src/lib/sitemap/README.md), in the scene's metres; north is 20 degrees left of -z's bearing (plan.js).
// The mouth, terraces, walls and statue are measured from solved photos; the stair, path, river, road and villages are OpenStreetMap's; the dome
// hall's outline and all that lies behind it follow the travellers' paces and bearings only: no survey plan was found (NOTES.md, grade D).
// Update the `built` flags every pass, in the same commit as the scene.
import { PATH, RIVER, ROAD, VILLAGES } from './osm.js';
import { STAIR, lipZ, toScene, toTrue, wallZ } from './plan.js';
const r1 = (v) => +v.toFixed(1), box = (x0, z0, x1, z1) => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]], ell = (x, z, a, b, n = 20, t = 0) => Array.from({ length: n }, (_, i) => { const q = i / n * Math.PI * 2, u = a * Math.cos(q), v = b * Math.sin(q); return [r1(x + u * Math.cos(t) - v * Math.sin(t)), r1(z + u * Math.sin(t) + v * Math.cos(t))]; });
const foot = (x, z, yaw, pitch = 0.03) => ({ pos: [x, null, z], yaw, pitch }), fly = (x, y, z, yaw, pitch) => ({ pos: [x, y, z], yaw, pitch, fly: true });
const line = (P) => P.map(([e, s]) => toScene(e, s).map(r1)), W = [[-14.5, -46], [-15.3, -40], [-13.8, -31], [-13.8, -20], [-12, -11], [-10.6, -4]], E = [[27, -8], [24, -11], [19.5, -14.5], [16, -21], [14.6, -28], [13.6, -32], [11, -37], [8, -43], [6.6, -46]];
const strip = (z0, z1) => { const at = (L, z) => { const P = [...L].sort((a, b) => a[1] - b[1]); for (let i = 1; i < P.length; i++) if (z <= P[i][1]) { const t = (z - P[i - 1][1]) / (P[i][1] - P[i - 1][1]); return r1(P[i - 1][0] + (P[i][0] - P[i - 1][0]) * Math.min(1, Math.max(0, t))); } return P[P.length - 1][0]; }; const zs = [z0, (z0 + z1) / 2, z1]; return [...zs.map((z) => [at(W, z), z]), ...zs.reverse().map((z) => [at(E, z), z])]; };
const V = { 'Tang-e Chowgan-e Sofla-ye Dar Shuri': 'تنگ چوگان سفلی (دره‌شوری)', 'Tang-e Chowgan-e Olya-ye Kashkuli': 'تنگ چوگان علیا (کشکولی)', 'Tang-e Chowgan-e Vosta': 'تنگ چوگان وسطی', 'Tang-e Chowgan-e Olya': 'تنگ چوگان علیا' };
const O = toTrue(0, 0);

export function make(era = 'today') {
  const today = era !== 'complete', T = (a) => (today ? [a] : []);
  return {
    meta: { id: 'shapur-cave/sitemap', name: { fa: 'نقشهٔ غار شاپور', en: 'Site map of Shapur Cave' }, kind: 'sitemap', place: 'shapur-cave', made: 'code',
      sources: ['OpenStreetMap (ODbL): node 4100344940, ways 408009928, 408009929, 459551634', 'places/shapur-cave/NOTES.md'] },
    origin: { lat: 29.80784 - O[1] / 110850, lon: 51.61180 + O[0] / 96600, alt: 1320 }, north: 20, apart: false, startFloor: 't', miniSpan: 70,
    floors: [{ id: 'c', name: { fa: 'راه و دامنه', en: 'Climb and slope' }, z: -36 }, { id: 'h', name: { fa: 'تالار گنبدی و ژرفا', en: 'Dome hall and depth' }, z: -12.5 }, { id: 't', name: { fa: 'دهانه و سکوها', en: 'Mouth and terraces' }, z: -4.6 }],
    areas: [
      ...(today ? [
        { id: 'terrace-1', name: { fa: 'سکوی نخست (دهانه)', en: 'First terrace (mouth)' }, kind: 'terrace', floor: 't', base: 4.6, h: 0.2, built: true, part: 'shapur-cave/floor', poly: [[-10.8, -3.1], [-11, r1(wallZ(-11))], [9, r1(wallZ(9))], [26, -1.4], [26, -3.1]], goto: foot(3, -1.2, 0.05) },
        { id: 'terrace-2', name: { fa: 'سکوی دوم', en: 'Second terrace' }, kind: 'terrace', floor: 't', base: 3.35, h: 0.2, built: true, part: 'shapur-cave/terraces', poly: strip(-12, -3.1), goto: foot(1, -9.6, 0.02, 0) },
        { id: 'terrace-3', name: { fa: 'سکوی سوم', en: 'Third terrace' }, kind: 'terrace', floor: 't', base: 1.95, h: 0.2, built: true, part: 'shapur-cave/terraces', poly: strip(-22.2, -12), goto: foot(1.2, -19.5, 0.05, 0.12) },
        { id: 'terrace-4', name: { fa: 'سکوی چهارم، سکوی تندیس', en: 'Fourth terrace, the statue\'s' }, kind: 'terrace', floor: 't', base: 0.35, h: 0.2, built: true, part: 'shapur-cave/terraces', poly: strip(-44.4, -22.2), goto: foot(6.3, -26, 0.75, 0.25), label: [-8, -38] },
        { id: 'ring', name: { fa: 'نرده و زنجیر', en: 'Posts and chain' }, kind: 'area', floor: 't', base: 0.55, h: 0.1, built: true, part: 'shapur-cave/ring', poly: ell(-0.4, -32.4, 5.5, 5.4), goto: foot(-6.8, -30.5, -1.1, 0.2), label: [3.4, -35.5] },
        { id: 'panels', name: { fa: 'دیوار باختری و لوح‌های نوشته‌دار', en: 'West wall and its written panels' }, kind: 'wall', floor: 't', base: 0.4, h: 5, built: true, part: 'shapur-cave/panels', poly: box(-14.6, -38.5, -13.6, -15.4), goto: foot(-9.4, -26, 1.57, 0.12) },
        { id: 'steps-12', name: { fa: 'دوازده پله به ژرفا', en: 'Twelve steps down' }, kind: 'stair', floor: 't', base: -1.5, h: 1.8, built: true, part: 'shapur-cave/terraces', poly: box(-1.2, -47.9, 1.8, -44.4), goto: foot(0.3, -43.6, 0.02, -0.25) },
        { id: 'mast', name: { fa: 'دکل پرچم', en: 'Flag mast' }, kind: 'tower', floor: 't', base: 4.6, h: 6, built: true, part: 'shapur-cave/mouth', poly: ell(15.4, -0.6, 0.5, 0.5, 8), goto: foot(11, -2.5, -2.2, 0.2) },
        { id: 'cabin', name: { fa: 'اتاقک نگهبان', en: 'Keeper\'s cabin' }, kind: 'building', floor: 't', base: 4.6, h: 2.1, built: true, part: 'shapur-cave/mouth', poly: box(-9.2, -2.6, -6.8, -0.6), goto: foot(-4, -1.6, 0.6, 0) },
        { id: 'stair', name: { fa: 'سر پلکان ۲۳۰ پله', en: 'Head of the 230 steps' }, kind: 'stair', floor: 'c', base: 30, h: 1, built: true, part: 'shapur-cave/stair', poly: box(14, 8, 17.5, 11.5), goto: foot(15.4, 9.2, 3.0, -0.15) },
        { id: 'stair-foot', name: { fa: 'پای پلکان', en: 'Foot of the stair' }, kind: 'stair', floor: 'c', base: 1, h: 1, built: true, part: 'shapur-cave/stair', poly: box(26.5, 46.5, 30, 49.8), goto: foot(28, 47.9, 1.5, 0.3) },
      ] : [
        { id: 'front-floor', name: { fa: 'کف شیب‌دار پیش از سکوها (حدسی)', en: 'Sloping floor before the terraces (assumed)' }, kind: 'area', floor: 't', base: -0.4, h: 0.2, built: true, part: 'shapur-cave/floor', poly: strip(-46, -5), goto: foot(3, -8, 0.05), label: [8, -20] },
      ]),
      { id: 'statue-bed', name: { fa: 'بستر سنگی و گودی پای تندیس', en: 'Rock bed and sunken floor of the statue' }, kind: 'area', floor: 't', base: 0.36, h: 0.25, built: true, part: 'shapur-cave/statue-bed', poly: [[-1.3, -34.6], [1.8, -34.6], [2.2, -32], [2.9, -30.6], [2.9, -28], [1.2, -27.5], [-1, -27.9], [-1.6, -29.4]], goto: foot(1.4, -29.2, 0.35, -0.35), label: [1.5, -29] },
      { id: 'statue', name: { fa: 'تندیس شاپور یکم', en: 'Statue of Shapur I' }, kind: 'tower', floor: 't', base: 0.7, h: today ? 6.7 : 7.9, built: true, part: 'shapur-cave/statue', poly: ell(0, -32, 1.1, 0.6, 12), goto: foot(0.6, today ? -25.6 : -24.8, 0.08, 0.32) },
      { id: 'passage', name: { fa: 'گذرگاه پشت تندیس', en: 'Passage behind the statue' }, kind: 'hall', floor: 't', base: -3, h: 0.2, built: true, part: 'shapur-cave/shell', poly: [[-12.8, -46], [-10.4, -52], [-6.4, -58], [6.4, -58], [6.4, -52], [7.4, -46]], goto: foot(0.3, -52, 3.14, 0.1), label: [-3, -53] },
      { id: 'dome-hall', name: { fa: 'تالار گنبدی بزرگ (شکل حدسی)', en: 'Great dome hall (shape assumed)' }, kind: 'hall', floor: 'h', h: 0.3, built: true, part: 'shapur-cave/dome-hall', poly: ell(-1, -73, 17.5, 17.5, 28), goto: foot(0, -63, 0.1, 0.2), label: [-3, -70] },
      { id: 'flowstone', name: { fa: 'چکیده‌ها و ستون‌ها (جای حدسی)', en: 'Flowstone and columns (place assumed)' }, kind: 'area', floor: 'h', base: 0.3, h: 3, built: true, part: 'shapur-cave/flowstone', poly: ell(9.4, -73, 4, 3.6), goto: foot(3, -70.5, -1.1, 0.05) },
      { id: 'cisterns', name: { fa: 'دو آب‌انبار با آبراهه', en: 'Two cisterns and their channel' }, kind: 'water', floor: 'h', base: 1.2, h: 0.4, built: true, part: 'shapur-cave/cisterns', poly: box(-16.6, -85.4, -8.2, -81.6), goto: foot(-9.6, -78.6, 0.6, -0.25) },
      { id: 'tank', name: { fa: 'حوض خشک سنگی', en: 'Dry stone tank' }, kind: 'water', floor: 'h', base: 4, h: 1.2, built: true, part: 'shapur-cave/cisterns', poly: box(6, -87.2, 12.4, -83.8), goto: fly(5.2, -4, -79.6, -0.6, -0.3) },
      { id: 'north-passage', name: { fa: 'راه شمالی', en: 'North passage' }, kind: 'hall', floor: 'h', h: 0.3, built: false, poly: [[1, -92], [7, -91], [12, -112], [5, -113]] },
      { id: 'stalactite-hall', name: { fa: 'تالار چکنده‌ها', en: 'Stalactite hall' }, kind: 'hall', floor: 'h', h: 0.3, built: false, poly: ell(36, -112, 17, 12) },
      { id: 'pool', name: { fa: 'آبگیر نعل‌اسبی', en: 'Horseshoe pool' }, kind: 'water', floor: 'h', h: 0.3, built: false, poly: ell(8, -128, 4.6, 3) },
      { id: 'pit-hall', name: { fa: 'تالار گودال', en: 'Pit hall' }, kind: 'hall', floor: 'h', h: 0.3, built: false, poly: ell(-62, -122, 46, 40, 26), label: [-55, -122] },
      { id: 'pit-floor', name: { fa: 'صفهٔ نیمه‌ساختهٔ ته گودال', en: 'Flat, partly made place in the pit' }, kind: 'area', floor: 'h', base: 0.4, h: 0.3, built: false, poly: ell(-94, -132, 8, 6) },
      { id: 'cliff', name: { fa: 'دیوارهٔ بالای دهانه', en: 'Cliff over the mouth' }, kind: 'area', floor: 'c', h: 1, built: true, part: 'shapur-cave/cliff', poly: [[-60, -3], [-40, 2], [-11.5, -2.5], [28, -8.5], [50, -12], [80, -18], [82, -22], [30, -13], [-14, -6], [-60, -8]], goto: fly(12, 10, 46, 0.05, 0.12), nolabel: true },
      { id: 'slope', name: { fa: 'دامنهٔ جلوی غار', en: 'Slope before the cave' }, kind: 'area', floor: 'c', h: 0.5, built: true, part: 'shapur-cave/cliff', poly: [[-36, 6], [r1(-11), 4.6], [28, r1(wallZ(28) + 0.6)], [58, -4], [58, 54], [-36, 54]], goto: fly(-20, 2, 40, -0.5, -0.1), label: [-18, 32] },
      { id: 'cliff-band', name: { fa: 'ادامهٔ رشتهٔ صخره‌ای', en: 'The long cliff band' }, kind: 'area', floor: 'c', h: 0.5, built: false, poly: [[-1000, 60], [-60, 0], [-60, -40], [-1000, 20]] },
      ...VILLAGES.map(([en, e, s], i) => { const [x, z] = toScene(e, s); return { id: 'village-' + i, name: { fa: V[en], en }, kind: 'area', floor: 'c', h: 0.5, built: false, poly: ell(r1(x), r1(z), 260, 95, 16) }; }),
    ],
    paths: [
      ...T({ id: 'stair-line', name: { fa: 'پلکان ۱۳۳۶، ۲۳۰ پله', en: 'Stair of 1958, 230 steps' }, kind: 'stair', floor: 'c', line: STAIR, width: 2.1 }),
      ...T({ id: 'climb', name: { fa: 'راه پیادهٔ دامنه', en: 'Footpath up the mountain' }, kind: 'path', floor: 'c', line: line(PATH), width: 1.6 }),
      ...T({ id: 'road', name: { fa: 'جادهٔ دره', en: 'Valley road' }, kind: 'street', floor: 'c', line: line(ROAD), width: 6 }),
      { id: 'river', name: { fa: 'رود شاپور', en: 'Shapur river' }, kind: 'water', floor: 'c', line: line(RIVER), width: 30 },
      { id: 'lip', name: { fa: 'لبهٔ دهانه', en: 'The mouth\'s line' }, kind: 'wall', floor: 't', line: [[-10.6, r1(lipZ(-10.6))], [27.6, r1(lipZ(27.6))]], width: 0.3, h: 0.2 },
    ],
    labels: [{ name: { fa: 'از اینجا به بعد پلان معتبری یافت نشد', en: 'No survey plan was found beyond here' }, at: [-20, -98], floor: 'h' }],
    sources: ['OpenStreetMap contributors, ODbL 1.0', 'Johnson 1818; Hamshahri; Kojaro (NOTES.md)'],
  };
}
export const sitemap = make('today');
