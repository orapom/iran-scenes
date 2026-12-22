// The site map of Falak-ol-Aflak (src/lib/sitemap/README.md): the castle on its hill in Khorramabad, north up, in
// three levels: the park and the town at the foot, the hill top with the castle's courts and halls, the ramparts.
// The castle's true outline and its two courts are OpenStreetMap's (relation 9202596: outer way 245101027, inner ways
// 662019237 and 662025734; ODbL), in lat/lon. The parts the scene has built are in the scene's own metres.
// The scene frame against the earth: `north` and `origin` are a least-squares fit of the scene's five towers to the
// real ones (places/falak-ol-aflak/NOTES.md, "Site map"): the gate front and the great corner tower sit within ~8-19 m
// of the real ones, but the scene's castle is broader than the real one (140 m against 87 m), so its far left tower
// lands ~30 m off. That is a gap in the scene, for its next pass, not in the map.
// Update the `built` flags every pass, in the same commit as the scene.
import { relief } from './relief.js';
const circle = (x, z, r, n = 16) => Array.from({ length: n }, (_, k) => [+(x + Math.cos(k / n * 2 * Math.PI) * r).toFixed(2), +(z + Math.sin(k / n * 2 * Math.PI) * r).toFixed(2)]);
// a tower seen from the air: a flying view from in front of it (the town side), looking down at it
const towerGoto = (x, z, h) => ({ pos: [x + 6, h + 30, z + 46], yaw: 0.13, pitch: -0.42, fly: true });

export const sitemap = {
  meta: { id: 'falak-ol-aflak/sitemap', name: { fa: 'نقشهٔ قلعهٔ فلک‌الافلاک', en: 'Site map of Falak-ol-Aflak' }, kind: 'sitemap', place: 'falak-ol-aflak', made: 'code',
    sources: ['OpenStreetMap (ODbL): relation 9202596, ways 245101027, 662019237, 662025734, 1225777985, 1225777983, 183003244, 223256212, 773701843, 182515324, 183003308, 487916438, 182372882, 1151900346', 'places/falak-ol-aflak/NOTES.md#site-map', 'src/scenes/falak-ol-aflak.js (the plan of what is built)'] },
  // scene (0, 0, 0): the foot of the great corner tower's axis at the park's level (SRTM 30 m: the park ~1190 m)
  origin: { lat: 33.483938, lon: 48.353191, alt: 1190 },
  north: 174,   // the scene's -z axis (the set camera's way) points a little east of south
  floors: [
    { id: 'park', name: { fa: 'پارک و شهر', en: 'Park and town' }, z: 0 },
    { id: 'hill', name: { fa: 'بالای تپه', en: 'Hill top' }, z: 24 },
    { id: 'roof', name: { fa: 'باروها', en: 'Ramparts' }, z: 46 },
  ],
  relief,                          // the scene's own hill (relief.js)
  areas: [
    // ---- built: the park, the ramp, the landing before the gate, the road round the bastion, the walls and towers outside
    { id: 'park', name: { fa: 'پارک، جای عکس معروف', en: 'Park, the classic view' }, kind: 'park', floor: 'park', built: true,
      poly: [[-120, 84], [120, 84], [120, 138], [-120, 138]], label: [22, 112], goto: { pos: [22, null, 104], yaw: 0.08, pitch: 0.22 } },
    { id: 'slope', name: { fa: 'دامنهٔ تپه', en: 'Hill slope' }, kind: 'hill', floor: 'park', built: true,
      poly: [[-120, 84], [-97, 57], [-60, 46], [52, 13], [80, 10], [120, 30], [120, 84]], label: [60, 58], goto: { pos: [40, null, 70], yaw: -0.05, pitch: 0.35 } },
    { id: 'ramp', name: { fa: 'راه شیب‌دار و دیوار حائل', en: 'Ramp and its retaining wall' }, kind: 'path', floor: 'park', built: true,
      poly: [[-95.1, 63.7], [51.9, 20.7], [49.8, 13.3], [-97.2, 56.3]], label: [-30, 42], goto: { pos: [-23, null, 39], yaw: -1.25, pitch: 0.05 } },
    { id: 'road', name: { fa: 'راه دور برج', en: 'Road round the bastion' }, kind: 'path', floor: 'hill', built: true,
      poly: [[36, 6], [46, 11.5], [51.5, 16.5], [52, 20], [55.5, 19.6], [57.6, 13.6], [48, 7.5], [38, 2]], goto: { pos: [47, null, 9.6], yaw: 1.05, pitch: 0.1 } },
    { id: 'landing', name: { fa: 'سکوی جلوی دروازه', en: 'Landing before the gate' }, kind: 'terrace', floor: 'hill', built: true,
      poly: [[9, -3], [38, -3], [38, 7.5], [9, 7.5]], goto: { pos: [23, null, 5.5], yaw: -0.83, pitch: 0.3 } },
    { id: 'gate', name: { fa: 'سردر و دروازه', en: 'Gate block' }, kind: 'gate', floor: 'hill', built: true, h: 16.6,
      poly: [[28.3, -4.7], [35.2, -4.7], [35.2, -0.7], [28.3, -0.7]], goto: { pos: [31.7, null, 5], yaw: 0, pitch: 0.42 } },
    { id: 'tower-great', name: { fa: 'برج بزرگ گوشه', en: 'Great corner tower' }, kind: 'tower', floor: ['hill', 'roof'], built: true, h: 25, poly: circle(0, 6, 10.8), goto: towerGoto(0, 6, 57) },
    { id: 'tower-slim', name: { fa: 'برج بلند باریک', en: 'Tall slim tower' }, kind: 'tower', floor: ['hill', 'roof'], built: true, h: 25, poly: circle(-27, -7, 5.7), goto: towerGoto(-27, -7, 57) },
    { id: 'tower-far', name: { fa: 'برج دور چپ', en: 'Far left tower' }, kind: 'tower', floor: ['hill', 'roof'], built: true, h: 18, poly: circle(-63, -27, 4.7), goto: towerGoto(-63, -27, 50) },
    { id: 'tower-right', name: { fa: 'برج گرد کنار دروازه', en: 'Round tower by the gate' }, kind: 'tower', floor: ['hill', 'roof'], built: true, h: 17.5, poly: circle(42, -3, 8.5), goto: towerGoto(42, -3, 50) },
    { id: 'tower-back', name: { fa: 'برج پشتی', en: 'Back corner tower' }, kind: 'tower', floor: ['hill', 'roof'], built: true, h: 16, poly: circle(66, -19, 6.2), goto: towerGoto(66, -19, 48) },
    { id: 'walls', name: { fa: 'دیوارهای بیرونی', en: 'Outer walls' }, kind: 'wall', floor: 'hill', built: true, h: 17, nolabel: true,
      poly: [[-63, -27], [-27, -7], [0, -1.5], [29, -1.5], [42, -3], [66, -18], [63, -54], [61, -54], [64, -19], [42, -5.5], [29, -4], [0, -4], [-27, -9.5], [-63, -29.5]], goto: { pos: [10, 70, 60], yaw: 0, pitch: -0.45, fly: true } },
    // ---- not built yet: the castle's true plan (OpenStreetMap), its courts, halls and ramparts, and its setting
    { id: 'castle', name: { fa: 'قلعه: تالارها و اتاق‌ها (طرح واقعی)', en: 'Castle: halls and rooms (true plan)' }, kind: 'building', floor: 'hill', built: false, h: 15, coords: 'latlon',
      poly: [[33.4834101,48.3535973],[33.4835219,48.3536992],[33.4835173,48.353726],[33.4835255,48.3537617],[33.4835546,48.3537644],[33.4835777,48.3537341],[33.4837201,48.3536356],[33.4839648,48.3533237],[33.4840042,48.3533165],[33.4840424,48.3533496],[33.484089,48.3532723],[33.4840431,48.3532325],[33.4840825,48.3531233],[33.4841116,48.3531287],[33.484137,48.3530957],[33.4841504,48.3530582],[33.4841348,48.3530206],[33.4841057,48.3529884],[33.4840325,48.3530441],[33.4840147,48.3530614],[33.4838868,48.3529747],[33.4839111,48.3529214],[33.4839178,48.3528624],[33.4839058,48.3528068],[33.4838775,48.3527765],[33.4838551,48.3527765],[33.4838238,48.3527873],[33.4837903,48.3528329],[33.4837232,48.3528865],[33.4836672,48.3528409],[33.4836359,48.352849],[33.4836083,48.3528685],[33.4835912,48.3529133],[33.4835912,48.3529482],[33.4835979,48.352975],[33.4836114,48.352996],[33.4834368,48.3531574],[33.4834159,48.3531528],[33.4833943,48.3531547],[33.4833786,48.3531762],[33.4833764,48.3532218],[33.4834159,48.3532682],[33.4833563,48.3535168],[33.4833376,48.3535284],[33.4833205,48.3535517],[33.4833205,48.3535785],[33.4833294,48.3536053],[33.4833557,48.3536256],[33.4833809,48.3536214]] },
    { id: 'court-1', name: { fa: 'حیاط نخست', en: 'First court' }, kind: 'court', floor: 'hill', built: false, coords: 'latlon', poly: [[33.4839991,48.3530804],[33.4839071,48.3532554],[33.4836721,48.3530778],[33.483764,48.3529028]] },
    { id: 'court-2', name: { fa: 'حیاط دوم', en: 'Second court' }, kind: 'court', floor: 'hill', built: false, coords: 'latlon', poly: [[33.4836227,48.3535904],[33.4834441,48.3534515],[33.4835898,48.3531821],[33.4837684,48.353321]] },
    { id: 'ramparts', name: { fa: 'بام‌ها و راه باروها', en: 'Roofs and rampart walks' }, kind: 'roof', floor: 'roof', built: false, h: 1.2, coords: 'latlon', poly: [[33.4834101,48.3535973],[33.4835219,48.3536992],[33.4835173,48.353726],[33.4835255,48.3537617],[33.4835546,48.3537644],[33.4835777,48.3537341],[33.4837201,48.3536356],[33.4839648,48.3533237],[33.4840042,48.3533165],[33.4840424,48.3533496],[33.484089,48.3532723],[33.4840431,48.3532325],[33.4840825,48.3531233],[33.4841116,48.3531287],[33.484137,48.3530957],[33.4841504,48.3530582],[33.4841348,48.3530206],[33.4841057,48.3529884],[33.4840325,48.3530441],[33.4840147,48.3530614],[33.4838868,48.3529747],[33.4839111,48.3529214],[33.4839178,48.3528624],[33.4839058,48.3528068],[33.4838775,48.3527765],[33.4838551,48.3527765],[33.4838238,48.3527873],[33.4837903,48.3528329],[33.4837232,48.3528865],[33.4836672,48.3528409],[33.4836359,48.352849],[33.4836083,48.3528685],[33.4835912,48.3529133],[33.4835912,48.3529482],[33.4835979,48.352975],[33.4836114,48.352996],[33.4834368,48.3531574],[33.4834159,48.3531528],[33.4833943,48.3531547],[33.4833786,48.3531762],[33.4833764,48.3532218],[33.4834159,48.3532682],[33.4833563,48.3535168],[33.4833376,48.3535284],[33.4833205,48.3535517],[33.4833205,48.3535785],[33.4833294,48.3536053],[33.4833557,48.3536256],[33.4833809,48.3536214]] },
    { id: 'osm-1225777985', name: { fa: 'پارک پای قلعه', en: 'Park below the castle' }, kind: 'park', floor: 'park', built: false, coords: 'latlon', poly: [[33.4849144,48.3534937],[33.4849047,48.3539314],[33.4850182,48.353935],[33.4850127,48.3541826],[33.4850423,48.3541835],[33.485024,48.3550047],[33.4843357,48.3549826],[33.4843585,48.3539604],[33.4844801,48.3539643],[33.4844909,48.3534802]] },
    { id: 'osm-1225777983', name: { fa: 'ساختمان', en: 'Building' }, kind: 'building', floor: 'park', built: false, coords: 'latlon', poly: [[33.4847944,48.3533985],[33.4848335,48.3533994],[33.4848366,48.3532083],[33.484583,48.3532023],[33.4845798,48.353394],[33.4846172,48.3533949],[33.4846176,48.3533698],[33.4847948,48.353374]] },

  ],
  paths: [
    { id: 'osm-183003244', name: { fa: 'خیابان اصلی شهر', en: 'Main street' }, kind: 'street', floor: 'park', coords: 'latlon', line: [[33.4828967,48.3524117],[33.482815,48.3523657],[33.4819526,48.352287],[33.4818589,48.3522877],[33.4816945,48.3522889]] },
    { id: 'osm-223256212', name: { fa: 'خیابان اصلی شهر', en: 'Main street' }, kind: 'street', floor: 'park', coords: 'latlon', line: [[33.4828967,48.3524117],[33.4839738,48.3524595],[33.4845404,48.3524846],[33.4848328,48.3524976],[33.484892,48.3525002],[33.4858214,48.3525415],[33.4862573,48.3525499]] },
    { id: 'osm-773701843', name: { fa: 'خیابان اصلی شهر', en: 'Main street' }, kind: 'street', floor: 'park', coords: 'latlon', line: [[33.4816863,48.3523647],[33.4818543,48.3523604],[33.4820376,48.3523697],[33.4828153,48.3524077],[33.4828967,48.3524117]] },
    { id: 'osm-182515324', name: { fa: 'راه پیاده', en: 'Footway' }, kind: 'street', floor: 'park', coords: 'latlon', line: [[33.4846747,48.3499363],[33.4846415,48.3506567],[33.4845404,48.3524846]] },
    { id: 'osm-183003308', name: { fa: 'پیاده‌روی قلعه', en: 'Castle footway' }, kind: 'street', floor: 'park', coords: 'latlon', line: [[33.484892,48.3525002],[33.4856878,48.353618],[33.486255,48.3536554]] },
    { id: 'osm-487916438', name: { fa: 'راه پیاده به قلعه', en: 'Footpath up to the castle' }, kind: 'street', floor: 'park', coords: 'latlon', line: [[33.4848328,48.3524976],[33.4848218,48.3529132],[33.4845637,48.3530821],[33.484511,48.3531712],[33.4844808,48.3533669],[33.4843661,48.3534276],[33.4844156,48.3532122],[33.4845115,48.3528091],[33.4844788,48.3527652],[33.484431,48.352752],[33.4842479,48.352787],[33.4841117,48.3527054],[33.4840371,48.3527792],[33.4841614,48.3529606],[33.4841326,48.3529866],[33.4839954,48.352915],[33.4840147,48.3530614]] },
    { id: 'osm-182372882', name: { fa: 'خیابان', en: 'Street' }, kind: 'street', floor: 'park', coords: 'latlon', line: [[33.4824836,48.3495236],[33.4825094,48.3497653],[33.4825192,48.3498837],[33.4825954,48.3504908],[33.4827181,48.3514677],[33.4827414,48.3516531],[33.482815,48.3523657],[33.4828153,48.3524077]] },
    { id: 'osm-1151900346', name: { fa: 'خیابان', en: 'Street' }, kind: 'street', floor: 'park', coords: 'latlon', line: [[33.4826093,48.3495473],[33.4825642,48.3496177],[33.4825553,48.3496982],[33.4825676,48.3498082],[33.4826565,48.3505047],[33.4828085,48.351696],[33.4828967,48.3524117]] },
  ],
  labels: [],
  sources: ['OpenStreetMap contributors, ODbL 1.0 (the castle outline, its courts, the park and the streets)', 'fa.wikipedia.org/wiki/فلک‌الافلاک (two courts, 22.5 × 31 m and 21 × 29 m; the entrance on the north)', 'SRTM 30 m via opentopodata (the park level)'],
};
