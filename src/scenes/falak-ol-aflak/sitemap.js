// The site map of Falak-ol-Aflak (src/lib/sitemap/README.md): the castle on its hill in Khorramabad, north up, on two
// floors that are explore mode's levels: 'g' the park, the road, the courts and every room; 'roof' the roofs and ramparts.
// The castle is drawn from the scene's own measured plan (plan.js, rooms-plan.js), so the map and the scene are one.
// `north` and `origin`: a rigid fit of the plan's two courts (8 corners) to OpenStreetMap's (relation 9202596, inner ways
// 662019237 and 662025734; ODbL): corners within 1.1-3.1 m. Streets, the park and the houses are OpenStreetMap's too.
// Update the `built` flags every pass, in the same commit as the scene.
import { relief } from './relief.js';
import { S, G0, H, TOWERS, OUTLINE, YARD } from './plan.js';
import { ROOMS, NAMES } from './rooms-plan.js';
import { roadPoint, ROAD_LEN } from './land.js';

const r2 = (p) => [+p[0].toFixed(2), +p[1].toFixed(2)], P = (a) => a.map((p) => r2(S(...p))), box = (x0, y0, x1, y1) => P([[x0, y0], [x1, y0], [x1, y1], [x0, y1]]);
const circle = ([x, z], r, n = 18) => Array.from({ length: n }, (_, k) => r2([x + Math.cos(k / n * 2 * Math.PI) * r, z + Math.sin(k / n * 2 * Math.PI) * r]));
const yawTo = ([x, z], [a, b]) => +Math.atan2(-(a - x), -(b - z)).toFixed(3);
// stand at a drawing point and look at another
const at = (a, b, pitch = 0.05, level = 'g') => { const p = r2(S(...a)); return { pos: [p[0], null, p[1]], yaw: yawTo(p, S(...b)), pitch, level }; };
const above = (x, y, h, d = 34) => { const c = S(x, y), m = S(400, 290), l = Math.hypot(c[0] - m[0], c[1] - m[1]) || 1, p = [c[0] + (c[0] - m[0]) / l * d, c[1] + (c[1] - m[1]) / l * d]; return { pos: [+p[0].toFixed(1), G0 + h, +p[1].toFixed(1)], yaw: yawTo(p, c), pitch: -0.4, fly: true, level: 'g' }; };
const road = (() => { const a = [], b = [], n = 26; for (let i = 0; i <= n; i++) { const s = ROAD_LEN * i / n, w = roadPoint(s, 0)[5]; a.push(r2(roadPoint(s, w))); b.push(r2(roadPoint(s, -w))); } return [...a, ...b.reverse()]; })();
const roadAt = (k) => { const a = roadPoint(ROAD_LEN * k, 0), b = roadPoint(ROAD_LEN * Math.min(1, k + 0.05), 0); return { pos: [+a[0].toFixed(1), null, +a[1].toFixed(1)], yaw: yawTo(a, b), pitch: 0.1, level: 'g' }; };
const TN = { 1: ['برج گرد کنار دروازه', 'Round tower by the gate'], 2: ['برج جنوبی حیاط نخست', 'South tower of the first court'], 3: ['برج سوم', 'Tower 3'], 4: ['برج چهارم', 'Tower 4'], 5: ['برج پنجم', 'Tower 5'], 6: ['برج ششم', 'Tower 6'], 7: ['برج هفتم، بلند و باریک', 'Tower 7, tall and slim'], 8: ['برج بزرگ گوشه', 'Great corner tower'] };
const room = ([id, x0, y0, x1, y1, ax, f]) => ({ id: 'room-' + id, name: { fa: NAMES[id][0], en: NAMES[id][1] }, kind: 'room', floor: 'g', built: true, h: 3.4, base: +(G0 + f).toFixed(2), poly: box(x0, y0, x1, y1),
  goto: ax === 'x' ? at([x0 + 9, (y0 + y1) / 2 + 3], [x1, (y0 + y1) / 2]) : at([(x0 + x1) / 2 + 2, y0 + 11], [(x0 + x1) / 2, y1]) });

export const sitemap = {
  meta: { id: 'falak-ol-aflak/sitemap', name: { fa: 'نقشهٔ قلعهٔ فلک‌الافلاک', en: 'Site map of Falak-ol-Aflak' }, kind: 'sitemap', place: 'falak-ol-aflak', made: 'code', sources: ['NOTES.md#site-map', 'NOTES.md#the-plan'] },
  origin: { lat: 33.484066, lon: 48.353094, alt: 1190 },   // scene (0, 0, 0) on the earth (SRTM 30 m: the park ~1190 m)
  north: 165,                                              // the bearing of the scene's -z axis (the set camera's way)
  floors: [{ id: 'g', name: { fa: 'پارک، حیاط‌ها و تالارها', en: 'Park, courts and halls' }, z: 0 }, { id: 'roof', name: { fa: 'بام‌ها و باروها', en: 'Roofs and ramparts' }, z: G0 + H.roof - 1 }],
  relief,
  areas: [
    { id: 'park', name: { fa: 'پارک، جای عکس معروف', en: 'Park, the classic view' }, kind: 'park', floor: 'g', built: true, poly: [[-80, 78], [80, 78], [80, 108], [-80, 108]], label: [22, 97], goto: { pos: [1, null, 99.3], yaw: -0.02, pitch: 0.166, level: 'g' } },
    { id: 'road', name: { fa: 'راه بالا رفتن به قلعه', en: 'Road up to the castle' }, kind: 'path', floor: 'g', built: true, poly: road, goto: roadAt(0.3) },
    { id: 'yard', name: { fa: 'جلوخان دروازه', en: 'Forecourt of the gate' }, kind: 'terrace', floor: 'g', built: true, poly: YARD.map((p) => r2(p)), goto: at([88, 235], [103, 262], 0.15) },
    { id: 'gate', name: { fa: 'سردر و دروازه', en: 'Gate' }, kind: 'gate', floor: 'g', built: true, h: 10.8, poly: P([[92, 267.5], [125, 252], [128, 262], [96, 278]]), goto: at([92, 240], [105, 262], 0.25) },
    { id: 'lobby', name: { fa: 'هشتی', en: 'Vaulted lobby' }, kind: 'room', floor: 'g', built: true, h: 3.8, base: G0 + H.gate, poly: P([[96, 282.5], [138.7, 270], [146, 291], [105, 305]]), goto: at([112, 296], [140, 281]) },
    { id: 'ramp', name: { fa: 'راه شیب‌دار به حیاط نخست', en: 'Ramp up to the first court' }, kind: 'path', floor: 'g', built: true, poly: P([[107, 309], [149.5, 297], [150, 316], [161, 360], [249, 357], [249, 387], [161, 387], [126, 375]]), goto: at([150, 374], [240, 372]) },
    { id: 'court-1', name: { fa: 'حیاط نخست', en: 'First court' }, kind: 'court', floor: 'g', built: true, poly: P([[150, 150], [311, 150], [311, 387], [249, 387], [249, 357], [161, 360], [150, 316]]), goto: at([180, 300], [311, 200], 0.12) },
    { id: 'passage', name: { fa: 'گذر رو‌باز پشت سردر جنوب شرقی', en: 'Open passage behind the south-east gateway' }, kind: 'path', floor: 'g', built: true, poly: box(290, 387, 311, 445), goto: at([300, 392], [300, 440]) },
    { id: 'corridor', name: { fa: 'دالان به حیاط دوم', en: 'Vaulted corridor to the second court' }, kind: 'path', floor: 'g', built: true, h: 3.4, base: G0 + 0.5, poly: P([[311, 427.5], [383, 427.5], [383, 387], [400, 387], [400, 444], [311, 444]]), goto: at([320, 436], [390, 436]) },
    { id: 'court-2', name: { fa: 'حیاط دوم', en: 'Second court' }, kind: 'court', floor: 'g', built: true, poly: box(381, 236, 586.5, 386), goto: at([560, 350], [381, 260], 0.1) },
    { id: 'stair', name: { fa: 'پلهٔ بام', en: 'Stair to the roof' }, kind: 'stair', floor: ['g', 'roof'], built: true, h: 6.9, base: G0 + H.court2, poly: box(384, 449, 404.5, 483), goto: at([389, 446], [389, 473], 0.25) },
    ...ROOMS.map(room),
    ...TOWERS.map((t) => { const c = S(...t.c); return { id: 'tower-' + t.id, name: { fa: TN[t.id][0], en: TN[t.id][1] }, kind: 'tower', floor: 'g', built: true, h: +(t.top - t.foot).toFixed(1), base: +(G0 + t.foot).toFixed(1), poly: circle(c, (t.r0 + t.r1) / 2), goto: above(...t.c, 14) }; }),
    { id: 'roof-main', name: { fa: 'بام اصلی و باروها', en: 'Main roof and ramparts' }, kind: 'roof', floor: 'roof', built: true, h: 0.3, base: G0 + H.roof - 0.3, poly: P([[265, 82], [311, 84], [400, 105], [470, 127], [585, 141], [640, 168], [716, 208], [740, 240], [702, 262], [701, 380], [722, 420], [690, 446], [527, 482], [488, 530], [453, 509], [311, 462], [311, 384], [381, 384], [381, 386], [586.5, 386], [586.5, 236], [381, 236], [381, 380], [311, 380], [311, 146], [265, 146]]), label: r2(S(350, 200)), goto: at([345, 140], [560, 310], -0.1, 'roof') },
    { id: 'roof-north', name: { fa: 'بام کوتاه شمالی', en: 'Lower north roof' }, kind: 'roof', floor: 'roof', built: true, h: 0.3, base: G0 + H.roofLow - 0.3, poly: P([[138, 72], [262, 63], [265, 146], [145, 141]]), goto: at([230, 130], [150, 90], 0, 'roof') },
    { id: 'roof-south', name: { fa: 'بام کوتاه جنوبی', en: 'Lower south roof' }, kind: 'roof', floor: 'roof', built: true, h: 0.3, base: G0 + H.roofLow - 0.3, poly: P([[290, 387], [311, 445], [311, 462], [290, 455], [260, 488], [215, 488], [176, 408], [161, 397], [161, 387]]), goto: at([280, 440], [180, 395], 0, 'roof') },
    // ---- not built yet
    { id: 'tower-1-rooms', name: { fa: 'اتاق‌های برج کنار دروازه', en: 'Rooms of the tower by the gate' }, kind: 'room', floor: 'g', built: false, h: 3.4, base: G0 + 0.1, poly: circle(S(101, 328), 5.2) },
    { id: 'tower-8-room', name: { fa: 'درون برج بزرگ', en: 'Inside the great corner tower' }, kind: 'room', floor: 'g', built: false, h: 3.4, base: G0 + 0.1, poly: circle(S(106.5, 83), 3.6) },
    { id: 'tower-4-room', name: { fa: 'اتاق برج چهارم', en: 'Room of tower 4' }, kind: 'room', floor: 'g', built: false, h: 3.4, base: G0 + H.floor, poly: circle(S(690, 413), 3.6) },
    { id: 'tower-6-room', name: { fa: 'اتاق برج ششم', en: 'Room of tower 6' }, kind: 'room', floor: 'g', built: false, h: 3.4, base: G0 + H.floor, poly: circle(S(585, 150), 2.4) },
    { id: 'well-shaft', name: { fa: 'چاه ۴۱ متری', en: 'The well shaft, 41 m deep' }, kind: 'water', floor: 'g', built: false, poly: box(271, 88, 290, 107) },
    { id: 'osm-1225777985', name: { fa: 'پارک پای قلعه', en: 'Park below the castle' }, kind: 'park', floor: 'g', built: false, coords: 'latlon', poly: [[33.4849144,48.3534937],[33.4849047,48.3539314],[33.4850182,48.353935],[33.4850127,48.3541826],[33.4850423,48.3541835],[33.485024,48.3550047],[33.4843357,48.3549826],[33.4843585,48.3539604],[33.4844801,48.3539643],[33.4844909,48.3534802]] },
    { id: 'osm-1225777983', name: { fa: 'ساختمان', en: 'Building' }, kind: 'building', floor: 'g', built: false, coords: 'latlon', poly: [[33.4847944,48.3533985],[33.4848335,48.3533994],[33.4848366,48.3532083],[33.484583,48.3532023],[33.4845798,48.353394],[33.4846172,48.3533949],[33.4846176,48.3533698],[33.4847948,48.353374]] },
  ],
  paths: [
    { id: 'osm-183003244', name: { fa: 'خیابان اصلی شهر', en: 'Main street' }, kind: 'street', floor: 'g', coords: 'latlon', line: [[33.4828967,48.3524117],[33.482815,48.3523657],[33.4819526,48.352287],[33.4818589,48.3522877],[33.4816945,48.3522889]] },
    { id: 'osm-223256212', name: { fa: 'خیابان اصلی شهر', en: 'Main street' }, kind: 'street', floor: 'g', coords: 'latlon', line: [[33.4828967,48.3524117],[33.4839738,48.3524595],[33.4845404,48.3524846],[33.4848328,48.3524976],[33.484892,48.3525002],[33.4858214,48.3525415],[33.4862573,48.3525499]] },
    { id: 'osm-773701843', name: { fa: 'خیابان اصلی شهر', en: 'Main street' }, kind: 'street', floor: 'g', coords: 'latlon', line: [[33.4816863,48.3523647],[33.4818543,48.3523604],[33.4820376,48.3523697],[33.4828153,48.3524077],[33.4828967,48.3524117]] },
    { id: 'osm-182515324', name: { fa: 'راه پیاده', en: 'Footway' }, kind: 'street', floor: 'g', coords: 'latlon', line: [[33.4846747,48.3499363],[33.4846415,48.3506567],[33.4845404,48.3524846]] },
    { id: 'osm-183003308', name: { fa: 'پیاده‌روی قلعه', en: 'Castle footway' }, kind: 'street', floor: 'g', coords: 'latlon', line: [[33.484892,48.3525002],[33.4856878,48.353618],[33.486255,48.3536554]] },
    { id: 'osm-487916438', name: { fa: 'راه پیاده به قلعه', en: 'Footpath up to the castle' }, kind: 'street', floor: 'g', coords: 'latlon', line: [[33.4848328,48.3524976],[33.4848218,48.3529132],[33.4845637,48.3530821],[33.484511,48.3531712],[33.4844808,48.3533669],[33.4843661,48.3534276],[33.4844156,48.3532122],[33.4845115,48.3528091],[33.4844788,48.3527652],[33.484431,48.352752],[33.4842479,48.352787],[33.4841117,48.3527054],[33.4840371,48.3527792],[33.4841614,48.3529606],[33.4841326,48.3529866],[33.4839954,48.352915],[33.4840147,48.3530614]] },
    { id: 'osm-182372882', name: { fa: 'خیابان', en: 'Street' }, kind: 'street', floor: 'g', coords: 'latlon', line: [[33.4824836,48.3495236],[33.4825094,48.3497653],[33.4825192,48.3498837],[33.4825954,48.3504908],[33.4827181,48.3514677],[33.4827414,48.3516531],[33.482815,48.3523657],[33.4828153,48.3524077]] },
    { id: 'osm-1151900346', name: { fa: 'خیابان', en: 'Street' }, kind: 'street', floor: 'g', coords: 'latlon', line: [[33.4826093,48.3495473],[33.4825642,48.3496177],[33.4825553,48.3496982],[33.4825676,48.3498082],[33.4826565,48.3505047],[33.4828085,48.351696],[33.4828967,48.3524117]] },
  ],
  labels: [],
  sources: ['ensani.ir/fa/article/download/598989 (the measured plan of the castle, 24 numbered rooms)', 'OpenStreetMap contributors, ODbL 1.0 (the castle outline, its courts, the park and the streets)', 'fa.wikipedia.org/wiki/فلک‌الافلاک (two courts, 22.5 × 31 m and 21 × 29 m; the entrance on the north)', 'SRTM 30 m via opentopodata (the park level)'],
};
