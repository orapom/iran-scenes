// The site map of the Nasir al-Mulk Mosque (src/lib/sitemap/README.md), north up, two floors. The parts are in the
// scene's own metres, which follow the measured plan (SOURCES.md p02); the frame is set on the earth by the courtyard's
// four corners in OpenStreetMap (relation 2982490), which fall within 0.6 m of the scene's (NOTES.md "Site map").
// Update the `built` flags every pass, in the same commit as the scene.
import { SITE, HALL } from './layout.js';
import { YARD } from './north-yard.js';

const C = SITE.CY, E = SITE.ENTRY, N = SITE.NI, box = (x0, x1, z0, z1) => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];
const zm = C.zc, b1 = SITE.EAST.back + SITE.EAST.wall;
const go = (x, z, yaw, pitch = 0.05) => ({ pos: [x, null, z], yaw, pitch });
const TO_X = -Math.PI / 2, TO_NX = Math.PI / 2;   // yaw 0 looks along -z; + turns left (toward -x)

export const sitemap = {
  meta: { id: 'nasir-al-mulk/sitemap', name: { fa: 'نقشهٔ مسجد نصیرالملک', en: 'Site map of the Nasir al-Mulk Mosque' }, kind: 'sitemap', place: 'nasir-al-mulk', made: 'code',
    sources: ['SOURCES.md p02 (measured ground plan)', 'OpenStreetMap (ODbL): relation 2982490, way 836745690, way 135418771', 'places/nasir-al-mulk/NOTES.md#site-map'] },
  origin: { lat: 29.608655, lon: 52.548302, alt: 1500 },
  north: 142,
  floors: [{ id: 'g', name: { fa: 'همکف', en: 'Ground floor' }, z: 0 }, { id: 'u', name: { fa: 'بالا و بام', en: 'Upper floor and roofs' }, z: 5.5 }],
  startFloor: 'g', miniSpan: 90,
  areas: [
    { id: 'west-hall', name: { fa: 'شبستان غربی', en: 'West prayer hall' }, kind: 'hall', floor: 'g', built: true, part: 'nasir-al-mulk/hall',
      poly: box(-HALL.END_X - HALL.T_N, HALL.END_X + HALL.T_S, SITE.FRONT, HALL.WALL_Y + HALL.T_BACK), goto: go(-8.2, 0, TO_X + 0.25, 0.08) },
    { id: 'court', name: { fa: 'حیاط', en: 'Courtyard' }, kind: 'court', floor: 'g', built: true, part: 'nasir-al-mulk/courtyard', poly: box(C.x0, C.x1, C.z0, C.z1), label: [-13.5, C.z1 - 4], goto: go(-13, zm + 0.1, TO_X, 0.1) },
    { id: 'pool', name: { fa: 'حوض', en: 'Pool' }, kind: 'water', floor: 'g', built: true, part: 'nasir-al-mulk/pool', poly: box(C.xc - 8.6, C.xc + 8.6, zm - 2.6, zm + 2.6), goto: go(C.xc + 10.6, zm - 3.4, TO_NX - 0.15, 0.02) },
    { id: 'south-iwan', name: { fa: 'ایوان جنوبی و گلدسته‌ها', en: 'South iwan and its lanterns' }, kind: 'iwan', floor: 'g', built: true, part: 'nasir-al-mulk/south-iwan',
      poly: [[C.x1, zm - 12.05], [C.x1 + 1.9, zm - 12.05], [C.x1 + 1.9, zm - 5.35], [C.x1 + 3.7, zm - 5.35], [C.x1 + 3.7, zm + 5.35], [C.x1 + 1.9, zm + 5.35], [C.x1 + 1.9, zm + 12.05], [C.x1, zm + 12.05]], goto: go(C.x1 - 6.5, zm + 3.6, TO_X + 0.35, 0.3) },
    { id: 'north-iwan', name: { fa: 'ایوان شمالی، طاق مروارید', en: 'North iwan (Morvarid arch)' }, kind: 'iwan', floor: 'g', built: true, part: 'nasir-al-mulk/north-iwan',
      poly: [[C.x0, zm - 3.65], [C.x0 - N.T, zm - 3.65], [C.x0 - N.T, zm - 7.75], [C.x0 - N.T - N.sq, zm - 7.75], [C.x0 - N.T - N.sq, zm - 2.7], [C.x0 - 12, zm - 2.7], [C.x0 - 12, zm + 2.7], [C.x0 - N.T - N.sq, zm + 2.7], [C.x0 - N.T - N.sq, zm + 7.75], [C.x0 - N.T, zm + 7.75], [C.x0 - N.T, zm + 3.65], [C.x0, zm + 3.65]], goto: go(C.x0 - 6.4, zm, TO_X, 0.12) },
    { id: 'north-room-w', name: { fa: 'اتاق شمالی کنار ورودی', en: 'North room by the entrance' }, kind: 'room', floor: 'g', built: true, nolabel: true, poly: box(C.x0 - 6.7, C.x0, C.z1 - 3.4, C.z1 - 0.4), goto: go(C.x0 - 3.6, C.z1 - 1.9, TO_X, 0.05) },
    { id: 'north-room-e', name: { fa: 'اتاق شمال‌شرقی', en: 'North-east room' }, kind: 'room', floor: 'g', built: true, nolabel: true, poly: box(C.x0 - 6.7, C.x0, C.z0 + 0.4, C.z0 + 3.4), goto: go(C.x0 - 3.6, C.z0 + 1.9, TO_X, 0.05) },
    { id: 'portico', name: { fa: 'ایوان شرقی', en: 'East portico' }, kind: 'terrace', floor: 'g', built: true, part: 'nasir-al-mulk/east-wing', poly: box(C.x0, C.x1, C.z0 - SITE.EAST.back, C.z0), goto: go(-15.6, C.z0 - 3.4, TO_X, 0.1) },
    { id: 'east-hall', name: { fa: 'شبستان شرقی', en: 'East prayer hall' }, kind: 'hall', floor: 'g', built: true, part: 'nasir-al-mulk/east-wing', poly: box(C.x0, C.x1, C.z0 - b1 - SITE.EAST.hallIn - 0.9, C.z0 - b1), goto: go(-13.5, C.z0 - b1 - 2.1, TO_X - 0.12, 0.08) },
    { id: 'entrance-bay', name: { fa: 'دهانهٔ ورودی', en: 'Entrance bay' }, kind: 'hall', floor: 'g', built: true, part: 'nasir-al-mulk/entrance', poly: box(E.x0, E.x1, SITE.FRONT, E.z1), goto: go(-16.6, -3.2, 0, 0.05) },
    { id: 'hashti', name: { fa: 'هشتی', en: 'Vestibule' }, kind: 'room', floor: 'g', built: true, part: 'nasir-al-mulk/entrance', poly: Array.from({ length: 6 }, (_, k) => [E.hashti[0] + E.R * Math.cos(k * Math.PI / 3), E.hashti[1] + E.R * Math.sin(k * Math.PI / 3)]), goto: go(E.hashti[0], E.hashti[1], 0.6, 0.1) },
    { id: 'portal', name: { fa: 'سردر ورودی', en: 'Entrance portal' }, kind: 'gate', floor: 'g', built: true, part: 'nasir-al-mulk/entrance', poly: [[-18.1, 5.5], [-21.9, -0.4], [-20.4, -1.3], [-16.6, 4.6]], goto: go(-26.5, 6.8, -0.999, 0.18) },
    // ---- the stairs, the side rooms, the upper floor; `built: false`: known from the plan, not built yet
    { id: 'stair-w', name: { fa: 'پلکان کنار ورودی', en: 'Stair by the entrance' }, kind: 'stair', floor: ['g', 'u'], built: true, part: 'nasir-al-mulk/stair-entrance', poly: box(-21.6, -18.7, -7.3, -1.8), goto: go(-19.6, -5.3, Math.PI, 0.3) },
    { id: 'south-vestibule', name: { fa: 'دالان در جنوبی', en: 'South door vestibule' }, kind: 'room', floor: 'g', built: true, nolabel: true, part: 'nasir-al-mulk/east-wing', poly: box(C.x1 - 4.1, C.x1, C.z0 - SITE.EAST.back, C.z0), goto: go(C.x1 - 2.6, C.z0 - 3.4, TO_X, 0.05) },
    { id: 'stair-e', name: { fa: 'پلکان شمال‌شرقی', en: 'North-east stair' }, kind: 'stair', floor: ['g', 'u'], built: true, part: 'nasir-al-mulk/north-east', poly: [[C.x0 - 1.3, C.z0 - 3.1], [C.x0 - 1.3, C.z0], [C.x0 - 4.2, C.z0], [C.x0 - 4.2, C.z0 + 3.7], [C.x0 - 5.5, C.z0 + 3.7], [C.x0 - 5.5, C.z0 - 1.9], [C.x0 - 2.8, C.z0 - 1.9], [C.x0 - 2.8, C.z0 - 3.1]], goto: go(C.x0 - 2.1, C.z0 - 1.2, TO_NX, 0.2) },
    { id: 'stair-s', name: { fa: 'پلکان گلدسته‌ها', en: 'Stair to the lanterns' }, kind: 'stair', floor: ['g', 'u'], built: true, part: 'nasir-al-mulk/lantern-stair', poly: [[C.x1 + 0.7, zm + 3.5], [C.x1 + 2.3, zm + 3.5], [C.x1 + 2.3, zm + 2.6], [C.x1 + 5, zm + 2.6], [C.x1 + 5, zm + 5.2], [C.x1 + 2.3, zm + 5.2], [C.x1 + 2.3, zm + 4.5], [C.x1 + 0.7, zm + 4.5]], goto: go(C.x1 + 1.3, zm + 3.98, TO_X, 0.1) },
    { id: 'roof-s', name: { fa: 'بام ایوان جنوبی', en: 'South iwan roof, by the lanterns' }, kind: 'roof', floor: 'u', built: true, part: 'nasir-al-mulk/south-iwan', poly: box(C.x1 - 0.1, C.x1 + 5, zm - 5.3, zm + 5.3), goto: { pos: [C.x1 + 1.2, 10.1, zm], yaw: TO_NX, pitch: -0.12 } },
    { id: 'well', name: { fa: 'گاوچاه', en: 'Well chamber' }, kind: 'room', floor: 'g', built: true, part: 'nasir-al-mulk/well-chamber', poly: [[C.x1 - 7.15, C.z0 - 17.75], [C.x1 - 15.4, C.z0 - 17.4], [C.x1 - 15.85, C.z0 - 20.5], [C.x1 - 7.75, C.z0 - 21.5]], goto: go(6.2, C.z0 - 18.1, 1.25, -0.25) },
    { id: 'east-recesses', name: { fa: 'شاه‌نشین‌های شبستان شرقی', en: 'Recesses of the east hall' }, kind: 'room', floor: 'g', built: true, nolabel: true, part: 'nasir-al-mulk/east-recesses', poly: [[2.08, -45.6], [2.08, -47.7], [-2.05, -47.7], [-2.05, -50], [-6.17, -50], [-6.17, -48.85], [-10.3, -48.85], [-10.3, -47.5], [-14.4, -47.5], [-14.4, -45.6]], goto: go(-4.1, -44.6, 0, 0.05) },
    { id: 'south-porch', name: { fa: 'پیش‌طاق در جنوبی', en: 'South door porch' }, kind: 'gate', floor: 'g', built: true, part: 'nasir-al-mulk/south-porch', poly: [[C.x1, -35.7], [C.x1 + 1.3, -36.4], [C.x1 + 2.8, -36.4], [C.x1 + 2.8, -33.2], [C.x1 + 1.3, -33.2], [C.x1, -33.9]], goto: go(19.6, -34.8, TO_NX, 0.1) },
    { id: 'north-east-room', name: { fa: 'اتاق شمال‌شرقی پشت رواق', en: 'North-east room behind the portico' }, kind: 'room', floor: 'g', built: true, part: 'nasir-al-mulk/north-east', poly: [[-8.7, 0.3], [-7.5, 0.3], [-6.35, 1.6], [-3.5, 0.95], [-3.1, 2.75], [-2.1, 5.55], [-5.3, 6.75], [-5.75, 8.0], [-6.6, 8.2]].map(([u, v]) => [C.x0 - v, C.z0 + u]), goto: go(C.x0 - 3.4, C.z0 - 5.2, TO_NX, 0.05) },
    { id: 'north-yard', name: { fa: 'حیاط کوچک شمال‌شرقی', en: 'Small north-east yard' }, kind: 'court', floor: 'g', built: true, part: 'nasir-al-mulk/north-yard', poly: YARD.map(([u, v]) => [C.x0 - v, C.z0 + u]), goto: go(C.x0 - 8.2, C.z0 - 8.6, -0.9, 0.05) },
    { id: 'upper-north', name: { fa: 'غرفه‌های شمال‌غربی و ایوانچه', en: 'North-west upper room and gallery' }, kind: 'room', floor: 'u', built: true, part: 'nasir-al-mulk/upper-rooms', poly: [[C.x0, C.z1 - 7.9], [C.x0, C.z1], [C.x0 - 7.1, C.z1], [C.x0 - 7.1, C.z1 - 3.8], [C.x0 - 1.5, C.z1 - 3.8], [C.x0 - 1.5, C.z1 - 7.9]], goto: { pos: [C.x0 - 4.5, 7.5, C.z1 - 1.9], yaw: TO_X, pitch: 0.05 } },
    { id: 'upper-north-e', name: { fa: 'غرفه‌های شمال‌شرقی', en: 'North-east upper room and gallery' }, kind: 'room', floor: 'u', built: true, part: 'nasir-al-mulk/upper-gallery', goto: { pos: [C.x0 - 2.9, 7.6, C.z0 + 1.9], yaw: TO_NX, pitch: 0.0 }, poly: [[C.x0, C.z0], [C.x0, C.z0 + 7.9], [C.x0 - 1.5, C.z0 + 7.9], [C.x0 - 1.5, C.z0 + 3.8], [C.x0 - 7.1, C.z0 + 3.8], [C.x0 - 7.1, C.z0]] },
    { id: 'upper-w', name: { fa: 'بالاخانهٔ ورودی', en: 'Room over the entrance' }, kind: 'room', floor: 'u', built: true, part: 'nasir-al-mulk/upper-rooms', poly: box(C.x0, -14.5, C.z1, C.z1 + 5.4), goto: { pos: [-16.6, 7.5, C.z1 + 3.4], yaw: 0, pitch: 0.0 } },
    { id: 'upper-e', name: { fa: 'بالاخانهٔ شرقی', en: 'East upper room' }, kind: 'room', floor: 'u', built: true, part: 'nasir-al-mulk/upper-rooms', poly: box(C.x0, -14.5, C.z0 - 5.4, C.z0), goto: { pos: [-16.6, 7.5, C.z0 - 3.6], yaw: Math.PI, pitch: 0 } },
    { id: 'roof-w', name: { fa: 'بام شبستان غربی', en: 'West hall roof' }, kind: 'roof', floor: 'u', built: true, part: 'nasir-al-mulk/hall-facade', poly: box(-14.5, HALL.END_X + HALL.T_S, SITE.FRONT, HALL.WALL_Y + HALL.T_BACK), goto: { pos: [-12.6, 7.3, -2.1], yaw: TO_X, pitch: -0.05 } },
    { id: 'roof-e', name: { fa: 'بام رواق و شبستان شرقی', en: 'East roofs' }, kind: 'roof', floor: 'u', built: true, part: 'nasir-al-mulk/east-wing', poly: box(-14.5, C.x1, C.z0 - 15, C.z0), goto: { pos: [-12.6, 7.3, C.z0 - 2.0], yaw: TO_X, pitch: -0.05 } },
    { id: 'shrine', name: { fa: 'امامزاده زنجیری (بیرون از مسجد)', en: 'Emamzadeh Zanjiri (not part of the mosque)' }, kind: 'building', floor: 'g', built: false, poly: [[-27.6, -38.8], [-40.5, -33.4], [-42.9, -38.6], [-39.3, -45.1], [-30.7, -47.4]] },
  ],
  paths: [{ id: 'alley', name: { fa: 'کوچهٔ نصیرالملک', en: 'Nasir-ol-Molk Alley' }, kind: 'street', floor: 'g', coords: 'latlon', line: [[29.6094333, 52.5489638], [29.6092197, 52.5487954], [29.6091724, 52.5487587], [29.6090507, 52.5486641], [29.6087908, 52.5484675]] }],
  sources: ['OpenStreetMap contributors, ODbL 1.0', 'Measured ground plan published in WJET 2019 (SOURCES.md p02)'],
};
