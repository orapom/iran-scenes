// The site map of Shazdeh Garden, Mahan (src/lib/sitemap/README.md): the walled terraced garden from the gatehouse up
// the water axis to the pavilion, north up. The garden wall, the pavilion's outline, the channel, the pond before the
// gate, the parking, the roads and the walks and steps are OpenStreetMap's (ODbL; ways and relations in SOURCES.md), in
// lat/lon; what the scene has built is in the scene's metres (layout.js). The scene frame against the earth: the axis
// of the OSM channel gives `north` (214.97°: the camera looks up the garden to the SW) and the pools' centres the
// origin (NOTES.md, "Site map": the scene's pools and pavilion sit within ~5 m of the OSM ones along the axis).
// Update the `built` flags every pass, in the same commit as the scene.
import { WALLS, WALL_H, TOP, NB, X, bay, sideX, BIG, UP, COURT, FRONT, PAV } from './layout.js';
import { FACE } from './gate-plan.js';
import { CT, POOL } from './gate-plan.js';
import { toScene } from '../../lib/sitemap/geo.js';
const rect = (xa, xb, za, zb) => [[xa, za], [xb, za], [xb, zb], [xa, zb]], fa = (n) => String(n).replace(/\d/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[d]);
const area = (id, faN, en, kind, part, poly, goto, more) => ({ id, name: { fa: faN, en }, kind, floor: 'garden', built: true, part: 'shazdeh-garden/' + part, poly, goto, ...more });
// the garden climbs 1.36 m at every cross wall (layout.js): the long strips are given to the 3D map bay by bay
const climb = (xa, xb, za, zb, up = 0.65) => ({ parts: Array.from({ length: NB + 1 }, (_, k) => { const [a, b] = bay(k); return { poly: rect(xa, xb, Math.min(a, za), Math.max(b, zb)), base: k * WALL_H + up, on: Math.min(a, za) > Math.max(b, zb) + 0.1 }; }).filter((p) => p.on) });
const ZC = PAV.z - 2.6, ZW = PAV.z - 3.5, ZB = PAV.z - 12.6;
const built = [
  area('forecourt', 'میانسرای پشت سردر', 'Forecourt inside the gate', 'garden', 'terraces', rect(-X.side, X.side, FRONT, WALLS[0]), { pos: [7.6, null, -10], yaw: 0.2, pitch: 0.05 }, { label: [0, -4] }),
  area('pool-bay', 'سکوی حوض بزرگ', 'Terrace of the big pool', 'terrace', 'terraces', rect(-sideX(1), sideX(1), WALLS[0], WALLS[1]), { pos: [-15.4, null, -30.5], yaw: -0.8, pitch: -0.05 }, { label: [0, -51.5], base: WALL_H }),
  area('big-pool', 'حوض بزرگ پایین', 'Lower big pool', 'water', 'water', rect(-BIG.out.hw, BIG.out.hw, BIG.out.z0, BIG.out.z1), { pos: [-14.8, null, -39], yaw: -1.5708, pitch: -0.12 }, { base: WALL_H }),
  ...WALLS.slice(1, NB - 1).map((z, i) => { const [a, b] = bay(i + 2); return area('terrace-' + (i + 1), 'سکوی ' + fa(i + 1), 'Terrace ' + (i + 1), 'terrace', 'terraces', rect(-X.side, X.side, a, b), { pos: [8, null, a - 5], yaw: 0.12, pitch: 0.06 }, { label: [6.5, (a + b) / 2], base: (i + 2) * WALL_H }); }),
  area('channel', 'جوی و آبشارها', 'Channel and cascades', 'water', 'water', rect(-X.water, X.water, BIG.out.z1, UP.z0), { pos: [3.2, null, -155], yaw: 0.25, pitch: -0.2 }, { nolabel: true, detail: climb(-X.water, X.water, BIG.out.z1, UP.z0, 0.12) }),
  ...[[-1, 'left', 'چپ'], [1, 'right', 'راست']].flatMap(([s, en, f]) => [
    area('trees-' + en, 'ردیف درختان ' + f, 'Tree rows, ' + en, 'garden', 'trees', rect(s * X.side, s * 25, -6, -288), { pos: [s * 12, null, s < 0 ? -112 : -200], yaw: 0, pitch: 0.25 }, { label: [s * 18, -110], detail: { ...climb(s * X.side, s * 25, -6, -288), treeH: 15, slim: true, trees: 90 } }),
    area('orchard-' + en, 'باغ میوهٔ ' + f, 'Fruit grove, ' + en, 'garden', 'trees', rect(s * 25, s * X.edge, 6, -308), { pos: [s * 30.8, null, -120], yaw: 0, pitch: 0.05 }, { label: [s * 42, -160], detail: { ...climb(s * 25, s * X.edge, 6, -308), treeH: 6 } })]),
  area('upper-terrace', 'سکوی حوض بالا', 'Terrace of the upper pool', 'terrace', 'terraces', rect(-sideX(NB), sideX(NB), WALLS[NB - 1], COURT.z), { pos: [15.5, null, -291], yaw: 0.4, pitch: 0.08 }, { label: [0, -311], base: TOP }),
  area('upper-pool', 'حوض بالا', 'Upper pool', 'water', 'water', rect(-UP.hw, UP.hw, UP.z0, UP.z1), { pos: [-15, null, -300], yaw: -1.1, pitch: 0.05 }, { base: TOP }),
  area('court', 'میدان جلوی عمارت', 'Court before the pavilion', 'court', 'terraces', rect(-32, 32, COURT.z, PAV.z), { pos: [14, null, -317.5], yaw: 0.9, pitch: 0.1 }, { label: [20, -318], base: COURT.y }),
  // the pavilion: the plan of pavilion.js (Z.c the block's front, Z.w the wings', Z.b the back)
  area('pavilion', 'عمارت', 'Pavilion', 'building', 'pavilion', [[-26.6, ZW], [-5.73, ZW], [-5.73, ZC], [5.73, ZC], [5.73, ZW], [26.6, ZW], [26.6, ZB], [-26.6, ZB]], { pos: [1.5, null, -319.6], yaw: 0, pitch: 0.38 }, { nolabel: true, base: PAV.y, h: 9.1, detail: { parts: [{ poly: rect(-5.73, 5.73, ZC, ZB), h: 9.1 }, { poly: rect(-26.6, -5.73, ZW, ZB), h: 4.25 }, { poly: rect(5.73, 26.6, ZW, ZB), h: 4.25 }] } }),
  area('pavilion-hall', 'تالار پایین', 'Lower hall', 'hall', 'pavilion', rect(-2.35, 2.35, ZC - 0.7, ZB + 0.5), { pos: [0, null, -329.5], yaw: 3.14, pitch: 0 }),
  area('pavilion-stair', 'پلکان درون عمارت', 'Inner stair', 'stair', 'pavilion', rect(2.75, 5.3, ZC - 2.1, ZB + 0.5), { pos: [3.4, null, -326.75], yaw: -0.6, pitch: 0.1 }),
  area('pavilion-side-room', 'اتاق کناری تالار', 'Room beside the hall', 'room', 'pavilion', rect(-5.3, -2.75, ZC - 2.1, ZB + 0.5), { pos: [-4, null, -328], yaw: 0, pitch: 0 }),
  ...[[-1, 'left', 'چپ'], [1, 'right', 'راست']].flatMap(([s, en, f]) => [
    area('pavilion-alcove-' + en, 'ایوانچهٔ ' + f, 'Alcove, ' + en, 'iwan', 'pavilion', rect(s * 5.75, s * 9.6, ZW, ZW - 1.9), { pos: [s * 7.7, null, ZW - 0.9], yaw: 3.14, pitch: 0 }, { nolabel: true }),
    area('pavilion-room-a-' + en, 'اتاق بلند ' + f, 'Long room, ' + en, 'room', 'pavilion', rect(s * 5.75, s * 12.4, ZW - 2.2, ZB + 0.5), { pos: [s * 9, null, ZW - 3.4], yaw: 0, pitch: -0.05 }),
    area('pavilion-room-b-' + en, 'اتاق میانی ' + f, 'Middle room, ' + en, 'room', 'pavilion', rect(s * 12.8, s * 18, ZW - 0.6, ZB + 0.5), { pos: [s * 15.4, null, ZW - 1.8], yaw: 0, pitch: -0.05 }),
    area('pavilion-room-c-' + en, 'اتاق گوشهٔ ' + f, 'Corner room, ' + en, 'room', 'pavilion', rect(s * 18.4, s * 26, ZW - 2.5, ZB + 0.5), { pos: [s * 22.4, null, ZW - 3.4], yaw: 0, pitch: -0.05 }),
    area('pavilion-loggia-' + en, 'ایوان سه‌دهانهٔ ' + f, 'Three-arched loggia, ' + en, 'iwan', 'pavilion', rect(s * 18.6, s * 22.6, ZW, ZW - 2.2), { pos: [s * 20.6, null, ZW - 1.2], yaw: 3.14, pitch: 0 }, { nolabel: true })]),
  { ...area('pavilion-upper-hall', 'تالار ارسی', 'Upper hall of the orsi', 'hall', 'pavilion', rect(-2.35, 2.35, ZC - 0.7, ZB + 0.5), { pos: [0, null, -329.5], yaw: 3.14, pitch: 0.05, level: 'pavilion-upper' }), floor: 'pavilion-upper' },
  { ...area('pavilion-upper-room', 'اتاق بالا', 'Upper side room', 'room', 'pavilion', rect(-5.3, -2.75, ZC - 2.1, ZB + 0.5), { pos: [-4, null, -329], yaw: -1.4, pitch: 0, level: 'pavilion-upper' }), floor: 'pavilion-upper' },
  // the gatehouse and the front (gatehouse.js, front.js)
  area('gatehouse', 'سردر', 'Gatehouse', 'gate', 'gatehouse', [...FACE, ...FACE.slice().reverse().map(([x, z]) => [-x, z]), [-10.85, 18.7], [10.85, 18.7]], { pos: [0, null, -4], yaw: 3.14, pitch: 0.2 }, { nolabel: true, h: 10.5 }),
  area('gate-vestibule', 'هشتی سردر', 'Vestibule', 'hall', 'gatehouse', rect(-3.1, 3.1, 14.3, 8.1), { pos: [0, null, 13], yaw: 0, pitch: 0.4 }),
  ...[[-1, 'left', 'چپ'], [1, 'right', 'راست']].flatMap(([s, en, f]) => [
    area('gate-room-' + en, 'اتاق رو به باغ، ' + f, 'Room to the garden, ' + en, 'room', 'gatehouse', rect(s * 4.15, s * 10.4, 12.4, 4.95), { pos: [s * 5.4, null, 11.4], yaw: -s * 0.5, pitch: 0 }),
    area('gate-front-room-' + en, s < 0 ? 'اتاق پلکان' : 'اتاق جلو', s < 0 ? 'Stair room' : 'Front room', s < 0 ? 'stair' : 'room', 'gatehouse', rect(s * 3.9, s * 10.4, 18.2, 12.7), { pos: [s * 5.4, null, 13.8], yaw: s < 0 ? 2.2 : 3.6, pitch: 0 }),
    { ...area('gate-upper-room-' + en, 'بالاخانهٔ ' + f, 'Upper room, ' + en, 'room', 'gatehouse', rect(s * 3.6, s * 7.7, 15.6, 8.4), { pos: [s * 5.6, null, 14.4], yaw: 0, pitch: 0, level: 'gate-upper' }), floor: 'gate-upper' },
    area('front-rooms-' + en, 'اتاق‌های جلوی باغ، ' + f + ' (نما)', 'Front rooms, ' + en + ' (outside)', 'building', 'front', rect(s * 13.6, s * 57.5, 18.4, 11.4), { pos: [s * 24, null, 6], yaw: s * 2.6, pitch: 0.05 }, { h: 5.2 }),
  ]),
  { ...area('gate-veranda', 'ایوان جلوی سردر', 'Front veranda', 'iwan', 'gatehouse', rect(-10.8, 10.8, 18.7, 15.6), { pos: [0, null, 16.8], yaw: 3.14, pitch: -0.05, level: 'gate-upper' }), floor: 'gate-upper' },
  { ...area('gate-balcony', 'ایوان رو به باغ', 'Veranda to the garden', 'iwan', 'gatehouse', rect(-3.6, 3.6, 15.6, 4.6), { pos: [0, null, 7.2], yaw: 0, pitch: 0, level: 'gate-upper' }), floor: 'gate-upper' },
  area('front-platform', 'سکوی جلوی سردر', 'Platform before the gate', 'court', 'front', rect(-CT.hw, CT.hw, CT.z0, 18.7), { pos: [0, null, 25], yaw: 0, pitch: 0.12 }, { label: [0, 22.5] }),
  area('oval-pool', 'حوض بیضی', 'Oval pool', 'water', 'front', Array.from({ length: 24 }, (_, i) => [Math.cos(i * Math.PI / 12) * POOL.rx, POOL.z + Math.sin(i * Math.PI / 12) * POOL.rz]), { pos: [0, null, 39.2], yaw: 0, pitch: 0.05 }),
  area('front-walk', 'گذر ورودی', 'Entrance walk', 'path', 'front', rect(-CT.hw, CT.hw, CT.z1, CT.zs), { pos: [0, null, 58], yaw: 0, pitch: 0.08 }),
  area('parking', 'پارکینگ', 'Parking', 'area', 'front', rect(13.5, 49.5, 62, 22), { pos: [30, 14, 66], yaw: 0.3, pitch: -0.2, fly: true }),
];
const ORIGIN = { lat: 30.0252044, lon: 57.2831394, alt: 2007 }, NORTH = 214.97;
const BACK = [[30.0230717, 57.2806804], [30.0228457, 57.2805063], [30.0225431, 57.280574], [30.022378, 57.2806983], [30.0222608, 57.2809028], [30.0222153, 57.2811128], [30.022247, 57.2814105]].map((p) => toScene(ORIGIN, NORTH, ...p));   // the OSM wall behind the pavilion
export const sitemap = {
  meta: { id: 'shazdeh-garden/sitemap', name: { fa: 'نقشهٔ باغ شازده', en: 'Site map of Shazdeh Garden' }, kind: 'sitemap', place: 'shazdeh-garden', made: 'code',
    sources: ['OpenStreetMap (ODbL): relation 7680243 (the garden), ways 429009949, 479883187, 430107236, 479880200, relation 7680237, ways 23061121, 430107469 and the footways and steps', 'src/scenes/shazdeh-garden/layout.js (the built plan)', 'places/shazdeh-garden/NOTES.md#site-map'] },
  // scene (0, 0, 0): the gate's garden face on the axis, at the forecourt's level (2007 m: dem.js)
  origin: ORIGIN,
  north: NORTH,
  miniSpan: 140,
  floors: [
    { id: 'garden', name: { fa: 'باغ', en: 'Garden' }, z: 0 },
    { id: 'gate-upper', name: { fa: 'طبقهٔ بالای سردر', en: 'Gatehouse upper floor' }, z: 5.1 },
    { id: 'pavilion-upper', name: { fa: 'طبقهٔ بالای عمارت', en: 'Pavilion upper floor' }, z: 22.0 },
  ],
  // the plain ground behind and beside the pavilion, at the court's level (NOTES.md: the garden wall's curve; DEM)
  ground: [{ poly: [[-60.5, -308], [60.5, -308], ...BACK], base: COURT.y }, { poly: rect(-25, 25, WALLS[NB - 1], -308), base: TOP }],
  areas: [
    // ---- built
    ...built,
    // ---- not built yet
    { id: 'bath', name: { fa: 'گرمابه و ساختمان‌های گوشهٔ بالا', en: 'Bath and buildings at the upper corner' }, kind: 'building', floor: 'garden', built: false, base: COURT.y, h: 4, poly: [[-61, -300], [-76, -300], [-76, -366], [-61, -366]] },
    { id: 'service-right', name: { fa: 'ساختمان‌های گوشهٔ بالا، راست', en: 'Buildings at the upper corner, right' }, kind: 'building', floor: 'garden', built: false, base: COURT.y, h: 4, poly: [[61, -328], [76, -328], [76, -366], [61, -366]] },
    { id: 'pavilion-basement', name: { fa: 'زیرزمین عمارت', en: 'Pavilion basement' }, kind: 'room', floor: 'garden', built: false, nolabel: true, base: COURT.y, h: 1.8, poly: [[-26.6, -334], [-20, -334], [-20, -335], [-26.6, -335]] },
  ],
  paths: [
    { id: 'osm-429009949', name: { fa: 'دیوار باغ', en: 'Garden wall' }, kind: 'wall', floor: '*', coords: 'latlon', line: [[30.0239225,57.2813205],[30.0232918,57.2808144],[30.0233193,57.2807646],[30.0232033,57.2806735],[30.0230717,57.2806804],[30.0228457,57.2805063],[30.0225431,57.280574],[30.022378,57.2806983],[30.0222608,57.2809028],[30.0222153,57.2811128],[30.022247,57.2814105]] },
    { id: 'osm-23061121', name: { fa: 'جاده', en: 'Road' }, kind: 'street', floor: 'garden', coords: 'latlon', line: [[30.0258063,57.2833613],[30.027785,57.2849747],[30.0281788,57.2852315],[30.0289858,57.2857458],[30.0293632,57.2860435],[30.0297277,57.2864391],[30.0300703,57.2869072],[30.0303487,57.2873715]] },
    { id: 'osm-430107469', name: { fa: 'جاده', en: 'Road' }, kind: 'street', floor: 'garden', coords: 'latlon', line: [[30.0281788,57.2852315],[30.0282624,57.2846603],[30.0282058,57.2840813],[30.0279147,57.2835022],[30.024486,57.2807189],[30.0233458,57.2797942],[30.0232813,57.2797952],[30.023236,57.2798475],[30.022933,57.2803879]] },
    { id: 'osm-479870963', kind: 'path', floor: 'garden', coords: 'latlon', line: [[30.0229189,57.2813411],[30.0228545,57.2814401],[30.0230242,57.2815774]] },
    { id: 'osm-479870982', kind: 'path', floor: 'garden', coords: 'latlon', line: [[30.0232682,57.2816239],[30.0231069,57.2814933],[30.0230826,57.2815306],[30.0232439,57.2816613],[30.0232682,57.2816239]] },
    { id: 'osm-479870983', kind: 'path', floor: 'garden', coords: 'latlon', line: [[30.0234526,57.2817732],[30.0232866,57.2816388],[30.0232623,57.2816761],[30.0234283,57.2818106],[30.0234526,57.2817732]] },
    { id: 'osm-479870984', kind: 'path', floor: 'garden', coords: 'latlon', line: [[30.023471,57.2817881],[30.0234467,57.2818254],[30.0236079,57.281956],[30.0236322,57.2819186],[30.023471,57.2817881]] },
    { id: 'osm-479870985', kind: 'path', floor: 'garden', coords: 'latlon', line: [[30.0238164,57.2820678],[30.0236506,57.2819335],[30.0236263,57.2819708],[30.0237921,57.2821051],[30.0238164,57.2820678]] },
    { id: 'osm-479870986', kind: 'path', floor: 'garden', coords: 'latlon', line: [[30.0240016,57.2822177],[30.0238348,57.2820826],[30.0238105,57.28212],[30.0239773,57.2822551],[30.0240016,57.2822177]] },
    { id: 'osm-479870987', kind: 'path', floor: 'garden', coords: 'latlon', line: [[30.0241833,57.2823648],[30.02402,57.2822326],[30.0239957,57.2822699],[30.024159,57.2824022],[30.0241833,57.2823648]] },
    { id: 'osm-479870988', kind: 'path', floor: 'garden', coords: 'latlon', line: [[30.0244245,57.2825601],[30.0242017,57.2823797],[30.0241774,57.282417],[30.0244002,57.2825974],[30.0244245,57.2825601]] },
    { id: 'osm-479870989', kind: 'path', floor: 'garden', coords: 'latlon', line: [[30.0246227,57.2827205],[30.0244428,57.282575],[30.0244185,57.2826123],[30.0245984,57.2827579],[30.0246227,57.2827205]] },
    { id: 'osm-479870990', kind: 'path', floor: 'garden', coords: 'latlon', line: [[30.024641,57.2827354],[30.0246167,57.2827728],[30.0247953,57.2829174],[30.0248185,57.2828791],[30.024641,57.2827354]] },
    { id: 'osm-479870991', kind: 'path', floor: 'garden', coords: 'latlon', line: [[30.0240631,57.2821232],[30.0238963,57.2819881],[30.023872,57.2820254],[30.0240389,57.2821605],[30.0240631,57.2821232]] },
    { id: 'osm-479870992', kind: 'path', floor: 'garden', coords: 'latlon', line: [[30.0238779,57.2819732],[30.0237121,57.2818389],[30.0236878,57.2818763],[30.0238536,57.2820105],[30.0238779,57.2819732]] },
    { id: 'osm-479870993', kind: 'path', floor: 'garden', coords: 'latlon', line: [[30.0235141,57.2816786],[30.0233481,57.2815442],[30.0233238,57.2815816],[30.0234898,57.281716],[30.0235141,57.2816786]] },
    { id: 'osm-479870994', kind: 'path', floor: 'garden', coords: 'latlon', line: [[30.0233297,57.2815294],[30.0231684,57.2813987],[30.0231441,57.2814361],[30.0233054,57.2815667],[30.0233297,57.2815294]] },
    { id: 'osm-479870995', kind: 'path', floor: 'garden', coords: 'latlon', line: [[30.0247025,57.2826408],[30.0246782,57.2826782],[30.024854,57.2828205],[30.0248771,57.2827822],[30.0247025,57.2826408]] },
    { id: 'osm-479870996', kind: 'path', floor: 'garden', coords: 'latlon', line: [[30.0245043,57.2824804],[30.0244801,57.2825177],[30.0246599,57.2826633],[30.0246842,57.282626],[30.0245043,57.2824804]] },
    { id: 'osm-479870997', kind: 'path', floor: 'garden', coords: 'latlon', line: [[30.0242632,57.2822851],[30.0242389,57.2823225],[30.0244617,57.2825029],[30.024486,57.2824655],[30.0242632,57.2822851]] },
    { id: 'osm-479870998', kind: 'path', floor: 'garden', coords: 'latlon', line: [[30.0240815,57.282138],[30.0240572,57.2821754],[30.0242205,57.2823076],[30.0242448,57.2822703],[30.0240815,57.282138]] },
    { id: 'osm-479870999', kind: 'path', floor: 'garden', coords: 'latlon', line: [[30.0235325,57.2816935],[30.0235082,57.2817309],[30.0236694,57.2818614],[30.0236937,57.2818241],[30.0235325,57.2816935]] },
    { id: 'osm-479871000', kind: 'path', floor: 'garden', coords: 'latlon', line: [[30.0227916,57.281935],[30.0230024,57.2816109],[30.0230242,57.2815774],[30.0230642,57.2815158],[30.0230885,57.2814784],[30.0231069,57.2814933]] },
    { id: 'osm-479871001', kind: 'path', floor: 'garden', coords: 'latlon', line: [[30.0231892,57.2813236],[30.0230196,57.2811863],[30.0229561,57.2812839]] },
    { id: 'osm-479871004', kind: 'path', floor: 'garden', coords: 'latlon', line: [[30.0231441,57.2814361],[30.0231257,57.2814212],[30.02315,57.2813839],[30.0231892,57.2813236],[30.023211,57.2812901],[30.023431,57.2809519]] },
    { id: 'osm-479871007', kind: 'path', floor: 'garden', coords: 'latlon', line: [[30.0251299,57.2831882],[30.025153,57.2831499],[30.0250408,57.2830591],[30.0250177,57.2830974]] },
    { id: 'osm-479871008', kind: 'path', floor: 'garden', coords: 'latlon', line: [[30.0250994,57.2829622],[30.0250763,57.2830005],[30.0251885,57.2830913],[30.0252116,57.283053]] },
    { id: 'osm-479871012', kind: 'path', floor: 'garden', coords: 'latlon', line: [[30.0249914,57.2830761],[30.0250177,57.2830974],[30.0251299,57.2831882],[30.0251655,57.2832171]] },
    { id: 'osm-479871013', kind: 'path', floor: 'garden', coords: 'latlon', line: [[30.0252472,57.2830819],[30.0252116,57.283053],[30.0250994,57.2829622],[30.0250742,57.2829418]] },
    { id: 'osm-479871014', kind: 'path', floor: 'garden', coords: 'latlon', line: [[30.0248185,57.2828791],[30.0248509,57.2829053],[30.024828,57.2829438],[30.0247936,57.2830016],[30.0249587,57.2831292],[30.0249914,57.2830761],[30.0250149,57.2830381],[30.0250408,57.2830591]] },
    { id: 'osm-479871018', kind: 'path', floor: 'garden', coords: 'latlon', line: [[30.0250763,57.2830005],[30.0250508,57.2829798],[30.0250742,57.2829418],[30.0251092,57.2828851],[30.0249416,57.2827528],[30.0249088,57.2828079],[30.0248859,57.2828464],[30.024854,57.2828205]] },
    { id: 'osm-479872714', kind: 'path', floor: 'garden', coords: 'latlon', line: [[30.0253676,57.2831004],[30.0255865,57.2827385],[30.0255752,57.2826765],[30.023431,57.2809519],[30.023241,57.2807991],[30.0231284,57.2808389],[30.0230169,57.2807487],[30.022844,57.2806087],[30.0227816,57.2805582],[30.0225258,57.2806154],[30.022397,57.2807124],[30.0223872,57.2807198],[30.0222857,57.2808969],[30.0222803,57.2809221],[30.0222469,57.2810761],[30.0222822,57.2814077],[30.0223191,57.281437],[30.0224931,57.2815753],[30.0226053,57.2816644],[30.022613,57.2817901],[30.0227916,57.281935],[30.0249496,57.2836854],[30.0250192,57.2836763],[30.0252217,57.2833415],[30.0251334,57.28327],[30.0251655,57.2832171],[30.0252064,57.2831494],[30.0252472,57.2830819],[30.0252793,57.2830289],[30.0253676,57.2831004]] },
    { id: 'osm-479872717', kind: 'path', floor: 'garden', coords: 'latlon', line: [[30.023241,57.2807991],[30.0231861,57.2808857],[30.0230252,57.2811396],[30.0229413,57.2812719],[30.0229048,57.2813297],[30.0228201,57.2814633],[30.0226634,57.2817106],[30.022613,57.2817901]] },
    { id: 'osm-479874008', kind: 'path', floor: 'garden', coords: 'latlon', line: [[30.0231861,57.2808857],[30.0231284,57.2808389]] },
    { id: 'osm-479874009', kind: 'path', floor: 'garden', coords: 'latlon', line: [[30.0226053,57.2816644],[30.0226634,57.2817106]] },
    { id: 'osm-479874010', kind: 'path', floor: 'garden', coords: 'latlon', line: [[30.0229413,57.2812719],[30.0229144,57.2812501]] },
    { id: 'osm-479874013', kind: 'path', floor: 'garden', coords: 'latlon', line: [[30.0228778,57.2813078],[30.0229048,57.2813297]] },
    { id: 'osm-479874015', kind: 'path', floor: 'garden', coords: 'latlon', line: [[30.0227931,57.2814415],[30.0228201,57.2814633],[30.0230024,57.2816109]] },
    { id: 'osm-479874016', kind: 'path', floor: 'garden', coords: 'latlon', line: [[30.023211,57.2812901],[30.0230252,57.2811396],[30.0229982,57.2811178]] },
    { id: 'osm-479874017', kind: 'path', floor: 'garden', coords: 'latlon', line: [[30.0230214,57.2810078],[30.0229982,57.2811178],[30.0229144,57.2812501],[30.0228778,57.2813078],[30.0227931,57.2814415],[30.0227179,57.2814866]] },
    { id: 'osm-479876478', kind: 'path', floor: 'garden', coords: 'latlon', line: [[30.022844,57.2806087],[30.022649,57.2809165],[30.0225853,57.281017],[30.0225216,57.2811175],[30.0223191,57.281437]] },
    { id: 'osm-479878945', kind: 'path', floor: 'garden', coords: 'latlon', line: [[30.0252064,57.2831494],[30.0253826,57.2832919]] },
    { id: 'osm-479880191', kind: 'path', floor: 'garden', coords: 'latlon', line: [[30.0256978,57.2835407],[30.0255718,57.2834387]] },
    { id: 'osm-479880192', kind: 'path', floor: 'garden', coords: 'latlon', line: [[30.0257585,57.2834404],[30.0255872,57.283302],[30.0255069,57.283237],[30.0254457,57.2831875],[30.0253826,57.2832919],[30.025326,57.2833854],[30.0253872,57.2834349],[30.0254675,57.2834999],[30.0256388,57.2836383],[30.0256978,57.2835407],[30.0257585,57.2834404]] },
    { id: 'osm-479880194', kind: 'path', floor: 'garden', coords: 'latlon', line: [[30.0254675,57.2834999],[30.0254824,57.2834752],[30.0255118,57.2834266],[30.0255359,57.2834461],[30.0255718,57.2834387],[30.0255654,57.2833972],[30.0255414,57.2833777],[30.0255723,57.2833266],[30.0255872,57.283302]] },
    { id: 'osm-479880196', kind: 'path', floor: 'garden', coords: 'latlon', line: [[30.0254919,57.2832616],[30.0255069,57.283237]] },
    { id: 'osm-479880197', kind: 'path', floor: 'garden', coords: 'latlon', line: [[30.0253872,57.2834349],[30.0254021,57.2834102]] },
    { id: 'osm-479880199', kind: 'path', floor: 'garden', coords: 'latlon', line: [[30.0255723,57.2833266],[30.0254919,57.2832616],[30.0254753,57.2832481],[30.0253854,57.2833968],[30.0254021,57.2834102],[30.0254824,57.2834752]] },
    { id: 'osm-479880721', kind: 'path', floor: 'garden', coords: 'latlon', line: [[30.0258063,57.2833613],[30.0257585,57.2834404]] },
    { id: 'osm-479883184', kind: 'path', floor: 'garden', coords: 'latlon', line: [[30.0227179,57.2814866],[30.0226064,57.2813964]] },
    { id: 'osm-479883185', kind: 'path', floor: 'garden', coords: 'latlon', line: [[30.0229099,57.2809175],[30.0230214,57.2810078]] },
    { id: 'osm-479883186', kind: 'path', floor: 'garden', coords: 'latlon', line: [[30.0224931,57.2815753],[30.0226064,57.2813964],[30.0227582,57.281157],[30.0229099,57.2809175],[30.0230169,57.2807487]] },
    { id: 'osm-479903049', kind: 'path', floor: 'garden', coords: 'latlon', line: [[30.0225853,57.281017],[30.0227582,57.281157]] },
    { id: 'osm-479903667', kind: 'path', floor: 'garden', coords: 'latlon', line: [[30.0227179,57.2814866],[30.0226053,57.2816644]] },
    { id: 'osm-479903668', kind: 'path', floor: 'garden', coords: 'latlon', line: [[30.0231284,57.2808389],[30.0230214,57.2810078]] },
    { id: 'osm-637387817', kind: 'path', floor: 'garden', coords: 'latlon', line: [[30.0222803,57.2809221],[30.0225216,57.2811175]] },
    { id: 'osm-637387818', kind: 'path', floor: 'garden', coords: 'latlon', line: [[30.022397,57.2807124],[30.022649,57.2809165]] },
    { id: 'osm-479870964', kind: 'stair', floor: 'garden', coords: 'latlon', line: [[30.0247953,57.2829174],[30.024828,57.2829438]] },
    { id: 'osm-479870965', kind: 'stair', floor: 'garden', coords: 'latlon', line: [[30.0245984,57.2827579],[30.0246167,57.2827728]] },
    { id: 'osm-479870966', kind: 'stair', floor: 'garden', coords: 'latlon', line: [[30.0244002,57.2825974],[30.0244185,57.2826123]] },
    { id: 'osm-479870967', kind: 'stair', floor: 'garden', coords: 'latlon', line: [[30.024159,57.2824022],[30.0241774,57.282417]] },
    { id: 'osm-479870968', kind: 'stair', floor: 'garden', coords: 'latlon', line: [[30.0239773,57.2822551],[30.0239957,57.2822699]] },
    { id: 'osm-479870969', kind: 'stair', floor: 'garden', coords: 'latlon', line: [[30.0237921,57.2821051],[30.0238105,57.28212]] },
    { id: 'osm-479870970', kind: 'stair', floor: 'garden', coords: 'latlon', line: [[30.0236079,57.281956],[30.0236263,57.2819708]] },
    { id: 'osm-479870971', kind: 'stair', floor: 'garden', coords: 'latlon', line: [[30.0234283,57.2818106],[30.0234467,57.2818254]] },
    { id: 'osm-479870972', kind: 'stair', floor: 'garden', coords: 'latlon', line: [[30.0232439,57.2816613],[30.0232623,57.2816761]] },
    { id: 'osm-479870973', kind: 'stair', floor: 'garden', coords: 'latlon', line: [[30.0249088,57.2828079],[30.0248771,57.2827822]] },
    { id: 'osm-479870974', kind: 'stair', floor: 'garden', coords: 'latlon', line: [[30.0247025,57.2826408],[30.0246842,57.282626]] },
    { id: 'osm-479870975', kind: 'stair', floor: 'garden', coords: 'latlon', line: [[30.0245043,57.2824804],[30.024486,57.2824655]] },
    { id: 'osm-479870976', kind: 'stair', floor: 'garden', coords: 'latlon', line: [[30.0242632,57.2822851],[30.0242448,57.2822703]] },
    { id: 'osm-479870977', kind: 'stair', floor: 'garden', coords: 'latlon', line: [[30.0240815,57.282138],[30.0240631,57.2821232]] },
    { id: 'osm-479870978', kind: 'stair', floor: 'garden', coords: 'latlon', line: [[30.0238963,57.2819881],[30.0238779,57.2819732]] },
    { id: 'osm-479870979', kind: 'stair', floor: 'garden', coords: 'latlon', line: [[30.0237121,57.2818389],[30.0236937,57.2818241]] },
    { id: 'osm-479870980', kind: 'stair', floor: 'garden', coords: 'latlon', line: [[30.0235325,57.2816935],[30.0235141,57.2816786]] },
    { id: 'osm-479870981', kind: 'stair', floor: 'garden', coords: 'latlon', line: [[30.0233481,57.2815442],[30.0233297,57.2815294]] },
    { id: 'osm-479871002', kind: 'stair', floor: 'garden', coords: 'latlon', line: [[30.0230642,57.2815158],[30.0230826,57.2815306]] },
    { id: 'osm-479871003', kind: 'stair', floor: 'garden', coords: 'latlon', line: [[30.0231684,57.2813987],[30.02315,57.2813839]] },
    { id: 'osm-479874011', kind: 'stair', floor: 'garden', coords: 'latlon', line: [[30.0229561,57.2812839],[30.0229413,57.2812719]] },
    { id: 'osm-479874012', kind: 'stair', floor: 'garden', coords: 'latlon', line: [[30.0229048,57.2813297],[30.0229189,57.2813411]] },
  ],
  labels: [],
  sources: ['OpenStreetMap contributors, ODbL 1.0 (the garden wall, the pavilion outline, the water axis, the pond, parking, roads, walks and steps)', 'places/shazdeh-garden/NOTES.md (the plan: layout.js)', 'SRTM-based DEM in dem.js (the gate at 2007 m)'],
};
