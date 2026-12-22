// The site map of Dowlatabad Garden, Yazd (src/lib/sitemap/README.md). The garden's walls, buildings, pool, tower and
// walks are OpenStreetMap's (ODbL; ways named below), turned into the scene's metres along the pool's axis; the
// pavilion's rooms are the scene's own plan (layout.js, from the published plan: NOTES.md, "The plan"). Every floor and
// every building of the place is here, built or not. Update the `built` flags every pass, in the commit of the scene.
import { ZF, CZ, FW, CD, HX, DEEP, SOUTH, PL, F2, HALL, ARM, HC, TOWER, POOL, WALK, COURT_X, SARDAR, WALLS, TURN, BASIN } from './layout.js';
import { FRONT, REAR } from './inside/corridors.js';
import { PALM } from './garden/palm.js';
import { STAIR } from './inside/corner-rooms.js';

const osm = (pts) => pts.map(([x, z]) => [+(x + 1).toFixed(1), +(z - 71).toFixed(1)]);   // the axis frame of NOTES.md, "Site map"
const rect = (xa, xb, za, zb) => [[xa, za], [xb, za], [xb, zb], [xa, zb]], P = (s, pts) => pts.map(([a, b]) => [s * a, CZ + b]);
const oct = (r, x, z) => Array.from({ length: 8 }, (_, i) => { const a = (i + 0.5) * Math.PI / 4; return [x + Math.sin(a) * r, z + Math.cos(a) * r]; });
const A = (id, fa, en, kind, part, poly, goto, more) => ({ id, name: { fa, en }, kind, floor: 'garden', built: true, ...(part ? { part: 'dowlatabad-garden/' + part } : {}), poly, ...(goto ? { goto } : {}), ...more });
const no = (id, fa, en, kind, poly, h, more) => ({ id, name: { fa, en }, kind, floor: 'garden', built: false, poly, ...(h ? { h } : {}), ...more });
const up = (a) => ({ ...a, floor: 'pavilion-upper', goto: { ...a.goto, level: 'pavilion-upper' } }), E = HC - 0.55, S = HX - 0.55, both = (f) => [[-1, 'left', 'چپ'], [1, 'right', 'راست']].flatMap(([s, en, fa]) => f(s, en, fa));
const corner = (s, w1, h1) => { const q = Math.SQRT1_2, cx = FW / 2 + CD / 2, cb = HC - CD / 2, at = (u, w) => [cx + u * q + w * q, cb - u * q + w * q]; return P(s, [at(-1.7, 0), at(-1.7, -1.5), at(-h1, w1), at(h1, w1), at(1.7, -1.5), at(1.7, 0)]); };
const pav = [[-FW / 2, ZF], [FW / 2, ZF], [HX, ZF - CD], [HX, SOUTH], [-HX, SOUTH], [-HX, ZF - CD]], in0 = { base: PL, h: 3.2 }, in1 = { base: F2, h: 3.8 };

export const sitemap = {
  meta: { id: 'dowlatabad-garden/sitemap', name: { fa: 'نقشهٔ باغ دولت‌آباد', en: 'Site map of Dowlatabad Garden' }, kind: 'sitemap', place: 'dowlatabad-garden', made: 'code',
    sources: ['OpenStreetMap (ODbL): ways 440601775-778, 474167378, 474168733, 592848985-592849008, 168679645', 'src/scenes/dowlatabad-garden/layout.js (the built plan)', 'places/dowlatabad-garden/NOTES.md'] },
  origin: { lat: 31.9022237, lon: 54.3532341, alt: 1220 },   // scene (0, 0, 0): the set camera's foot, on the pool's axis
  north: 131.5,
  miniSpan: 120,
  floors: [{ id: 'garden', name: { fa: 'همکف و باغ', en: 'Ground and garden' }, z: 0 }, { id: 'pavilion-upper', name: { fa: 'طبقهٔ بالای عمارت', en: 'Pavilion, upper floor' }, z: F2 }],
  areas: [
    // ---- the garden
    A('garden', 'باغ درونی', 'Inner garden', 'garden', 'planting', rect(WALLS.west, WALLS.east, SOUTH, WALLS.north), { pos: [-22, null, -12], yaw: -0.9, pitch: 0.12 }, { label: [-34, 60] }),
    A('court', 'محوطهٔ جلوی عمارت', 'Court of the pavilion', 'court', 'ground', rect(-COURT_X, COURT_X, SOUTH, POOL.z1 - POOL.cope), { pos: [-9.5, null, -38], yaw: -0.75, pitch: 0.2 }, { label: [0, -40.5] }),
    A('long-pool', 'استخر دراز', 'Long pool', 'water', 'basin', rect(-POOL.hw, POOL.hw, POOL.z0, POOL.z1), { pos: [4.5, null, 0], yaw: 0.1, pitch: 0.12 }, { label: [0, 60] }),
    A('orsi-basin', 'حوض جلوی ارسی', 'Basin before the orsi', 'water', 'basin', rect(-BASIN.hw, BASIN.hw, BASIN.z0, BASIN.z1), { pos: [3.6, null, -34.4], yaw: 0.6, pitch: 0 }, { nolabel: true }),
    ...both((s, en, fa) => [
      A('walk-' + en, 'خیابان ' + fa + ' استخر', 'Pool walk, ' + en, 'path', 'ground', rect(s * WALK.a, s * WALK.b, POOL.z1, SARDAR.z), { pos: [s * 4.6, null, 40], yaw: 0, pitch: 0.06 }, { label: [s * 4.5, 100] }),
      A('outer-walk-' + en, 'خیابان نیمکت‌ها، ' + fa, 'Bench walk, ' + en, 'path', 'furniture', rect(s * WALK.c, s * WALK.d, POOL.z1, TURN), { pos: [s * 7.4, null, -8], yaw: 0, pitch: 0.1 }, { nolabel: true }),
      A('pines-' + en, 'ردیف کاج‌ها، ' + fa, 'Pine rows, ' + en, 'garden', 'pine', rect(s * 6.9, s * 19.5, TURN, 168), { pos: [s * 14, null, 70], yaw: 0, pitch: 0.1 }, { label: [s * 13, 40] }),
      A('wing-' + en, 'حجره‌های ' + fa, 'Arcaded wing, ' + en, 'building', 'wings', rect(s < 0 ? WALLS.west : HX, s < 0 ? -HX : WALLS.east, SOUTH, SOUTH - 6), { pos: [s * 24, null, SOUTH + 6], yaw: s * -0.3, pitch: 0.1 }, { h: 6 }),
    ]),
    A('watchtower', 'برج گرد گوشهٔ باغ', 'Round corner watchtower', 'tower', 'walls', oct(2.35, 57.6, 11.8), { pos: [46, null, 6], yaw: -2.0, pitch: 0.2 }, { h: 9.2 }),
    // ---- the pavilion, ground floor
    A('pavilion', 'عمارت هشتی', 'Hashti pavilion', 'building', 'pavilion', pav, { pos: [7.6, null, -36], yaw: 0.35, pitch: 0.2 }, { floor: ['garden', 'pavilion-upper'], h: 8.5 }),
    A('hall', 'تالار حوض‌خانه', 'Hall under the karbandi dome', 'hall', 'hall', P(1, [[HALL.hw, HALL.ap], [HALL.ap, HALL.hw], [HALL.ap, -HALL.hw], [HALL.hw, -HALL.ap], [-HALL.hw, -HALL.ap], [-HALL.ap, -HALL.hw], [-HALL.ap, HALL.hw], [-HALL.hw, HALL.ap]]), { pos: [1.6, null, CZ + 3.2], yaw: 0.4, pitch: 0.35 }, { base: PL, h: 8.9 }),
    A('shahneshin-front', 'شاه‌نشین رو به استخر', 'Front shahneshin', 'iwan', 'shahneshin', rect(-ARM.hw, ARM.hw, CZ + ARM.r0, CZ + E), { pos: [1.55, null, CZ + 5.95], yaw: 2.9, pitch: 0.15 }, { base: PL, h: 7.3 }),
    ...both((s, en, fa) => [
      A('shahneshin-' + en, 'شاه‌نشین ' + fa, 'Shahneshin, ' + en, 'iwan', 'shahneshin', rect(s * ARM.r0, s * S, CZ - ARM.hw, CZ + ARM.hw), { pos: [s * 5.95, null, CZ - 1.55], yaw: -s * 1.4, pitch: 0.15 }, { base: PL, h: 7.3 }),
      A('corridor-front-' + en, 'راهروی جلو، ' + fa, 'Front corridor, ' + en, 'path', 'corridors', P(s, FRONT), { pos: [s * 4.54, null, CZ + 10.6], yaw: 0, pitch: 0 }, { ...in0, nolabel: true }),
      A('corridor-back-' + en, 'راهروی پشت، ' + fa, 'Back corridor, ' + en, 'path', 'corridors', P(s, REAR), { pos: [s * 11, null, CZ - 4.54], yaw: s * Math.PI / 2, pitch: 0 }, { ...in0, nolabel: true }),
      A('corner-room-' + en, 'اتاق کنج ' + fa, 'Corner room, ' + en, 'room', 'corner-rooms', corner(s, -2.6, 0.95), { pos: [s * 8.4, null, CZ + 8], yaw: Math.PI - s * -0.785, pitch: 0 }, in0),
      A('stair-' + en, 'پلکان ' + fa, 'Stair, ' + en, 'stair', 'corner-rooms', P(s, [[STAIR.x0, 6.95], [STAIR.x0, 11.75], [6.47, 11.45], [7.15, 10.77], [STAIR.x1, 10.6], [STAIR.x1, 6.95]]), { pos: [s * 6.38, null, CZ + 10.8], yaw: 0, pitch: 0.4 }, { ...in0, nolabel: true }),
      no('back-room-' + en, 'اتاق‌های پشت، ' + fa, 'Back rooms, ' + en, 'room', rect(s * 2.8, s * 12.1, CZ - 6.1, SOUTH + 0.55), 3.2, { base: PL }),
      // ---- upstairs
      up(A('upper-corridor-front-' + en, 'راهروی بالا، جلو، ' + fa, 'Upper front corridor, ' + en, 'path', 'corridors', P(s, FRONT), { pos: [s * 4.54, null, CZ + 10.6], yaw: 0, pitch: 0 }, in1)),
      up(A('upper-corridor-back-' + en, 'راهروی بالا، پشت، ' + fa, 'Upper back corridor, ' + en, 'path', 'corridors', P(s, REAR), { pos: [s * 11, null, CZ - 4.54], yaw: s * Math.PI / 2, pitch: 0 }, { ...in1, nolabel: true })),
      { ...no('upper-back-room-' + en, 'بالاخانهٔ پشت، ' + fa, 'Upper back rooms, ' + en, 'room', rect(s * 2.8, s * 12.1, CZ - 6.1, SOUTH + 0.55), 3.8, { base: F2 }), floor: 'pavilion-upper' },
      { ...up(A('loggia-' + en, 'ایوانچهٔ کنج ' + fa, 'Corner loggia, ' + en, 'iwan', 'corner-rooms', corner(s, -2.4, 1.27), { pos: [s * 8.5, null, CZ + 8.2], yaw: Math.PI - s * -0.785, pitch: 0 }, in1)) },
    ]),
    A('chamber', 'حوض‌خانهٔ زیر بادگیر', 'Chamber under the windcatcher', 'room', 'windcatcher-chamber', rect(-2.2, 2.2, CZ - 6.9, CZ - 11.3), { pos: [1.6, null, CZ - 7.5], yaw: 0.6, pitch: 0.1 }, { base: PL, h: 4.7 }),
    A('windcatcher', 'بادگیر', 'Windcatcher', 'tower', 'windcatcher', oct(TOWER.r / Math.cos(Math.PI / 8), TOWER.x, TOWER.z), { pos: [16, 24, TOWER.z + 18], yaw: 0.73, pitch: 0.05, fly: true }, { floor: '*', base: 8, h: 25.8 }),
    // ---- the rest of the place, from OpenStreetMap
    A('sardar', 'عمارت سردر', 'Sardar (gate pavilion)', 'building', 'sardar', rect(-SARDAR.w / 2, SARDAR.w / 2, SARDAR.z, SARDAR.z + SARDAR.d), { pos: [4.4, null, 152], yaw: 3.35, pitch: 0.18 }, { h: 10.6 }),
    no('sardar-rooms', 'درون عمارت سردر', 'Inside the Sardar', 'room', rect(-SARDAR.w / 2 + 2, SARDAR.w / 2 - 2, SARDAR.z + 2, SARDAR.z + SARDAR.d - 2), 4, { nolabel: true }),
    A('palm', 'نخل کنار سردر', 'Date palm', 'garden', 'palm', oct(3, PALM.x, PALM.z), { pos: [-4.6, null, 164], yaw: 3.7, pitch: 0.1 }, { nolabel: true }),
    no('outer-pool', 'استخر باغ بیرونی', 'Pool of the outer garden', 'water', osm([[-10.6, 372.2], [-11.7, 310.1], [2.2, 309.8], [3.3, 371.9]])),
    no('outer-garden', 'باغ بیرونی', 'Outer garden', 'garden', osm([[-75.7, 273.3], [-14.7, 272], [7, 271.5], [56.7, 267.4], [134.3, 250.9], [133.3, 298.6], [141.8, 297.9], [156.2, 358.6], [157.1, 411.3], [-35.1, 410.6], [-75.6, 379.9], [-75.2, 306.5]]), 0, { label: [-30, 280] }),
    no('far-corner-building', 'ساختمان‌های گوشهٔ دور باغ', 'Buildings at the far corner', 'building', osm([[53.4, 298.9], [52.1, 267.5], [68.2, 266.9], [68.7, 278], [80.8, 277.5], [81.4, 291.7], [64.8, 292.4], [65, 298.5]]), 6),
    no('west-building', 'ساختمان باختری', 'West building', 'building', osm([[-74.7, 274.4], [-59.7, 274.2], [-59.2, 307.4], [-74.3, 307.6]]), 5),
    no('side-rooms', 'حجره‌های کنار باغ', 'Side rooms of the garden', 'building', osm([[-56.7, 23.3], [-53.8, 23.4], [-53.4, 4.9], [-54.4, 4.9], [-54.2, -2.5], [-58.2, -2.5], [-58.7, 23.3]]), 5),
    no('stable-court', 'حیاط و ساختمان‌های گوشهٔ جنوبی', 'Court buildings, south corner', 'building', osm([[58, 22.6], [58.5, -0.3], [58.6, -6.2], [81.6, -5.7], [81.7, -9.9], [109.5, -9.3], [108.9, 18.9], [81.8, 18.4], [81.7, 23.1], [71.1, 22.9]]), 5),
    no('gate-court', 'ساختمان‌های حیاط ورودی', 'Buildings of the entrance court', 'building', osm([[57.4, 54.2], [58, 22.6], [71.1, 22.9], [70.7, 45], [62.8, 44.8], [62.7, 53.2], [59.2, 53.2], [59.2, 54.2]]), 5),
    no('gate-passage', 'دالان ورود به باغ', 'Passage into the garden', 'gate', osm([[53.1, 59.8], [53.1, 57.9], [53.2, 54.1], [57.4, 54.2], [59.2, 54.2], [59.1, 60]]), 5),
    no('entrance', 'ساختمان ورودی', 'Entrance building', 'gate', osm([[107.2, 83.2], [93.7, 82.9], [94.1, 57.6], [94.4, 44.5], [108.3, 44.7], [107.9, 57.5]]), 5),
    no('street-building', 'ساختمان کنار خیابان', 'Building on the street', 'building', osm([[107.1, 110.9], [101.2, 110.8], [101.4, 92.5], [103.6, 92.5], [103.6, 90.3], [107.4, 90.3]]), 4),
  ],
  paths: [
    { id: 'wall-west', name: { fa: 'دیوار باغ', en: 'Garden wall' }, kind: 'wall', floor: '*', line: [[WALLS.west, SOUTH], [WALLS.west, WALLS.north]] },
    { id: 'wall-east', name: { fa: 'دیوار باغ', en: 'Garden wall' }, kind: 'wall', floor: '*', line: [[WALLS.east, SOUTH], [WALLS.east, WALLS.north]] },
    { id: 'osm-592848988', kind: 'path', floor: 'garden', line: osm([[111.4, 57.4], [107.9, 57.5], [94.1, 57.6], [59.1, 57.9], [53.1, 57.9], [51.5, 57.9], [3.3, 58.3]]) },
    { id: 'osm-592849003', kind: 'path', floor: 'garden', line: osm([[52, 21.9], [14.4, 22.7], [12.4, 22.8], [3.1, 33.4], [3.3, 58.3], [4.8, 243.8], [-6.4, 244.5], [-7.9, 58.7], [-8.1, 33.5], [3.1, 33.4]]) },
    { id: 'osm-592848991', kind: 'path', floor: 'garden', line: osm([[-7.9, 58.7], [-38.2, 59], [-36.5, 244.7], [-6.4, 244.5]]) },
    { id: 'osm-592849002', kind: 'path', floor: 'garden', line: osm([[14.4, 22.7], [14.7, 1.6], [52.3, 2.1], [52, 21.9], [51.5, 57.9], [51.6, 61.5], [54.6, 61.6], [54.2, 80.7], [54.1, 86.3], [50.7, 241.8], [4.8, 243.8]]) },
    { id: 'osm-35460763', name: { fa: 'کوی انقلاب', en: 'Enghelab alley' }, kind: 'street', floor: 'garden', line: osm([[131.5, 8], [127.5, 53], [124.5, 98.1], [125, 131.6], [131.2, 188.8], [141.5, 234.7], [153.9, 284.5]]) },
    { id: 'osm-401897016', name: { fa: 'کوچهٔ پشت عمارت', en: 'Alley behind the pavilion' }, kind: 'street', floor: 'garden', line: osm([[118.1, -22.9], [56.9, -21.1], [-1, -19.4]]) },
  ],
  labels: [],
  sources: ['OpenStreetMap contributors, ODbL 1.0 (walls, buildings, pool, tower, walks, streets)', 'places/dowlatabad-garden/NOTES.md (the plan of the pavilion)'],
};
