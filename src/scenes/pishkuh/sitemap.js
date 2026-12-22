// The site map of Pishkuh (src/lib/sitemap/README.md): the park from its upper garden to the great roundabout at its
// gate, north up, on the plan the scene is built from (site.js, traced from satellite imagery; x east, z south).
// Update the `built` flags every pass, in the same commit as the scene.
import { TERRACE, LOT, SQUARE, PROMENADE, ISLAND, CIRCLE, SANDLOT, GRAVEL, POOL, KIOSK, PAVILION, ROADS, FOUNTAINS, RUNNEL, axis, gardenAt, offset } from './site.js';
import { HALLS } from './halls.js';

const ring = ([x, z], r, n = 16) => Array.from({ length: n }, (_, k) => [+(x + Math.cos(k / n * 6.28319) * r).toFixed(1), +(z + Math.sin(k / n * 6.28319) * r).toFixed(1)]);
const ax = (u0, u1, v0, v1) => [axis(u0, v0), axis(u1, v0), axis(u1, v1), axis(u0, v1)], ga = (u0, u1, v0, v1) => [gardenAt(u0, v0), gardenAt(u1, v0), gardenAt(u1, v1), gardenAt(u0, v1)];
const D = Math.PI / 180, go = (p, bearing, pitch = 0) => ({ pos: [p[0], null, p[1]], yaw: -bearing * D, pitch }), fly = (x, y, z, bearing, pitch) => ({ pos: [x, y, z], yaw: -bearing * D, pitch, fly: true });
const HN = { 'sports-hall': ['سالن ورزشی', 'Sports hall'], 'blue-hall': ['سالن با بام آبی', 'Blue-roofed hall'], restaurant: ['تالار رستوران', 'Restaurant hall'], 'restaurant-b': ['ساختمان کنار رستوران', 'Annex of the restaurant'], 'school-a': ['مجموعهٔ آموزشی، بخش شمالی', 'School, north block'], 'school-b': ['مجموعهٔ آموزشی، بخش باختری', 'School, west block'], 'school-c': ['مجموعهٔ آموزشی، بخش جنوبی', 'School, south block'], 'gate-house': ['ساختمان کنار میدان', 'House by the roundabout'], 'gate-block': ['ساختمان بزرگ کنار میدان', 'Block by the roundabout'], 'gate-hall': ['سالن آبی بیرون پارک', 'Blue hall outside the park'], 'white-house': ['ساختمان سفید راه خاوری', 'White house on the east road'] };
const interior = (id, fa, en, poly) => ({ id, name: { fa, en }, kind: 'room', floor: 'g', built: false, nolabel: true, poly });

export const sitemap = {
  meta: { id: 'pishkuh/sitemap', name: { fa: 'نقشهٔ پارک پیشکوه', en: 'Site map of Pishkuh park' }, kind: 'sitemap', place: 'pishkuh', made: 'code', sources: ['places/pishkuh/NOTES.md#plan', 'places/pishkuh/SOURCES.md'] },
  origin: { lat: 35.26983, lon: 59.18516, alt: 1482.5 }, north: 0, miniSpan: 150,
  floors: [{ id: 'g', name: { fa: 'زمین پارک', en: 'Park' }, z: -45 }],
  areas: [
    { id: 'slope', name: { fa: 'دامنهٔ خاوری', en: 'East slope' }, kind: 'hill', floor: 'g', built: true, poly: [[208, -78], [246, -106], [304, -96], [360, -56], [330, -48], [260, -30], [206, -32]], goto: go([232, -62], 60) },
    { id: 'lookout', name: { fa: 'نظرگاه، جای عکس معروف', en: 'Lookout, the classic view' }, kind: 'terrace', floor: 'g', built: true, part: 'pishkuh/upper-garden', poly: ga(-5, 5, -9, 9), goto: go(gardenAt(2.5, -1), 47.5, -0.04) },
    { id: 'upper-garden', name: { fa: 'باغچه‌های بالا', en: 'Upper garden' }, kind: 'garden', floor: 'g', built: true, part: 'pishkuh/upper-garden', poly: ga(5, 24, -9, 9), goto: go(gardenAt(8, 3.2), 40, -0.1) },
    { id: 'shell-pool', name: { fa: 'حوض آبی', en: 'Blue pool' }, kind: 'water', floor: 'g', built: true, part: 'pishkuh/upper-garden', poly: ring(POOL.c, POOL.r), goto: go([61.5, 3], -80, -0.15) },
    { id: 'stone-tiers', name: { fa: 'پلکان سنگی', en: 'Stone tiers' }, kind: 'stair', floor: 'g', built: true, part: 'pishkuh/water-garden', poly: ax(-39, -22, -8.6, 8.6), goto: go(axis(-37.5, 4), 43, -0.15) },
    { id: 'plaza', name: { fa: 'میدانچهٔ حوض', en: 'Pool plaza' }, kind: 'court', floor: 'g', built: true, part: 'pishkuh/water-garden', poly: ax(-9, 13, -10, 10), goto: go(axis(-7.4, -4), 43, -0.08) },
    { id: 'cascade', name: { fa: 'آبنمای پلکانی', en: 'Stepped basins' }, kind: 'water', floor: 'g', built: true, part: 'pishkuh/water-garden', poly: ax(13, 56, -6, 6), goto: go(axis(14.5, 8), 38, -0.1) },
    { id: 'plaza-low', name: { fa: 'آلاچیق‌ها', en: 'Picnic booths' }, kind: 'court', floor: 'g', built: true, part: 'pishkuh/water-garden', poly: ax(56, 86, -10, 10), goto: go(axis(58, 3), 43) },
    { id: 'court-low', name: { fa: 'حیاط پایین و سایبان', en: 'Lower court and canopy' }, kind: 'court', floor: 'g', built: true, part: 'pishkuh/water-garden', poly: [axis(92, -9), axis(142, -4), axis(142, 10), axis(92, 10)], goto: go(axis(95, 0), 43) },
    { id: 'sandlot', name: { fa: 'زمین خاکی', en: 'Bare lot' }, kind: 'area', floor: 'g', built: true, poly: SANDLOT, goto: go([170, -40], 55) },
    { id: 'gravel', name: { fa: 'پارکینگ خاکی', en: 'Gravel yard' }, kind: 'area', floor: 'g', built: true, poly: GRAVEL, goto: go([120, -90], 60) },
    { id: 'square', name: { fa: 'میدان کوهنورد', en: "Climber's square" }, kind: 'street', floor: 'g', built: true, part: 'pishkuh/square', poly: SQUARE, goto: go([252, -120], 70) },
    { id: 'climber', name: { fa: 'تندیس کوهنورد', en: 'The climber' }, kind: 'garden', floor: 'g', built: true, part: 'pishkuh/climber', poly: ring(ISLAND.c, ISLAND.r), goto: go([279, -139], -125, 0.12) },
    { id: 'memorial', name: { fa: 'صفهٔ یادمان', en: 'Memorial terrace' }, kind: 'terrace', floor: 'g', built: true, part: 'pishkuh/memorial-terrace', poly: TERRACE, label: [345, -150], goto: go([318, -126], 53, 0.08) },
    { id: 'memorial-bank', name: { fa: 'دیوارها و شیب یادمان', en: 'Walls and bank of the memorial' }, kind: 'wall', floor: 'g', built: true, nolabel: true, part: 'pishkuh/memorial-terrace', poly: offset(TERRACE, 11.6, 5), goto: go([303, -106], 40, 0.15) },
    { id: 'kiosk', name: { fa: 'یادمان گنبد طلایی', en: 'Gold-domed memorial' }, kind: 'building', floor: 'g', built: true, part: 'pishkuh/kiosk', poly: [[-3.7, -2.6], [-2.6, -3.7], [2.6, -3.7], [3.7, -2.6], [3.7, 2.6], [2.6, 3.7], [-2.6, 3.7], [-3.7, 2.6]].map(([x, z]) => [KIOSK[0] + x, KIOSK[1] + z]), goto: go([326.5, -131.5], 50, 0.25) },
    { id: 'car-park', name: { fa: 'پارکینگ یادمان', en: 'Memorial car park' }, kind: 'street', floor: 'g', built: true, poly: LOT, goto: go([378, -150], 100) },
    { id: 'pavilion', name: { fa: 'کلاه‌فرنگی هشت‌ضلعی', en: 'Eight-sided pavilion' }, kind: 'building', floor: 'g', built: true, part: 'pishkuh/pavilion', poly: ring(PAVILION, 5, 8), goto: go([389, -153], 105) },
    { id: 'promenade', name: { fa: 'پیاده‌راه حوض‌ها', en: 'Promenade of the fountains' }, kind: 'path', floor: 'g', built: true, part: 'pishkuh/promenade', poly: PROMENADE, goto: go([309, -168], 30) },
    ...FOUNTAINS.map((c, k) => ({ id: 'fountain-' + (k + 1), name: { fa: 'حوض هشت‌ضلعی ' + '۱۲۳'[k], en: 'Octagonal fountain ' + (k + 1) }, kind: 'water', floor: 'g', built: true, part: 'pishkuh/promenade', poly: ring(c, 2, 8), goto: go([c[0] - 4.6, c[1] - 1], 70, -0.15) })),
    { id: 'roundabout', name: { fa: 'میدان ورودی پارک', en: 'Roundabout at the gate' }, kind: 'garden', floor: 'g', built: true, part: 'pishkuh/roads', poly: ring(CIRCLE.c, CIRCLE.r, 24), goto: fly(405, -30, -305, 26, -0.25) },
    ...HALLS.map((h) => ({ id: h.id, name: { fa: HN[h.id][0], en: HN[h.id][1] }, kind: 'building', floor: 'g', built: true, part: 'pishkuh/halls', poly: h.q, goto: h.id === 'white-house' ? fly(405, -30, -130, 125, -0.2) : fly(405, -30, -305, 20, -0.15) })),
    { id: 'prayer-house', name: { fa: 'نمازخانهٔ گنبددار', en: 'Domed prayer house' }, kind: 'building', floor: 'g', built: true, part: 'pishkuh/halls', poly: [[494, -408], [502, -420], [508, -414], [500, -403]], goto: fly(418, -35, -305, 40, -0.15) },
    // ---- not built yet
    interior('sports-hall-inside', 'درون سالن ورزشی', 'Inside the sports hall', [[425, -537], [436, -553], [468, -532], [455, -514]]),
    interior('restaurant-inside', 'درون تالار رستوران', 'Inside the restaurant hall', [[421, -585], [434, -597], [444, -588], [432, -576]]),
    { id: 'west-pool', name: { fa: 'حوض و باغچهٔ راه باختری', en: 'Pool garden by the west road' }, kind: 'garden', floor: 'g', built: false, poly: [[388, -646], [402, -662], [425, -656], [432, -640], [410, -628], [392, -628]] },
    { id: 'long-pool', name: { fa: 'استخر پایین سالن آبی', en: 'Long pool below the blue hall' }, kind: 'water', floor: 'g', built: false, poly: [[494, -492], [500, -498], [525, -480], [521, -472], [514, -473]] },
    { id: 'white-house-pool', name: { fa: 'استخر ساختمان سفید', en: 'Pool of the white house' }, kind: 'water', floor: 'g', built: false, poly: [[556, -4], [566, -18], [582, -12], [586, 8], [568, 16]] },
    { id: 'yard-house', name: { fa: 'ساختمان محوطهٔ بالا', en: 'House in the upper yard' }, kind: 'building', floor: 'g', built: false, poly: [[-8, -4], [8, -6], [10, 6], [-7, 9]] },
    { id: 'nursery', name: { fa: 'باغ‌های خاوری', en: 'Eastern orchards' }, kind: 'garden', floor: 'g', built: false, poly: [[430, -260], [560, -430], [640, -420], [600, -260], [500, -170], [430, -180]] },
  ],
  paths: [...ROADS.map((r) => ({ id: 'road-' + r.id, name: { main: { fa: 'راه اصلی پارک', en: 'Main park road' }, east: { fa: 'راه خاوری', en: 'East road' }, knoll: { fa: 'راه یادمان', en: 'Memorial road' }, west: { fa: 'راه باختری', en: 'West road' }, upper: { fa: 'راه سه‌قله', en: 'Road to Se-Qolleh' }, lane: { fa: 'راه حوض آبی', en: 'Lane to the blue pool' }, back: { fa: 'راه پشت یادمان', en: 'Lane behind the memorial' }, ramp: { fa: 'شیب‌راه پارکینگ یادمان', en: 'Ramp to the car park' }, hillpath: { fa: 'راه پیادهٔ یادمان', en: 'Footpath to the memorial' }, link: { fa: 'راه نمازخانه', en: 'Lane to the prayer house' } }[r.id], kind: 'street', floor: 'g', line: r.pts })), { id: 'runnel', name: { fa: 'جوی پیاده‌راه', en: 'Promenade runnel' }, kind: 'water', floor: 'g', line: RUNNEL }],
  sources: ['Plan traced by hand from satellite imagery (places/pishkuh/NOTES.md, "Plan")', 'Photographs listed in places/pishkuh/SOURCES.md'],
};
