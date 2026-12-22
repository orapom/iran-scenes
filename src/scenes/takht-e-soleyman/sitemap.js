// The site map of Takht-e Soleyman (src/lib/sitemap/README.md): the whole platform inside its ring wall, one floor, true
// north up. The outlines are the ones the scene is built from (geo.js, off the excavation plan with its 100 m grid) and
// agree with OpenStreetMap's outline of the wall and the lake to 2-3 m. Keep each `built` flag current every pass.
import { uv, toWorld, toUV, lakeOutline, ringPoint, TOWERS, CHANNEL, CHANNEL_N, HEADING, CAM_SITE } from './geo.js';

const r1 = (v) => Math.round(v * 10) / 10, W = (p) => toWorld(...p).map(r1);
const box = (u0, v0, u1, v1) => [[u0, v0], [u1, v0], [u1, v1], [u0, v1]].map(([u, v]) => W(uv(u, v)));
const circle = (x, z, r, n = 14) => Array.from({ length: n }, (_, k) => W([x + Math.cos(k / n * 6.2832) * r, z + Math.sin(k / n * 6.2832) * r]));
// stand at (u, v) looking along a compass bearing
const go = (u, v, bearing, pitch = 0) => { const [x, z] = W(uv(u, v)); return { pos: [x, null, z], yaw: (HEADING - bearing) * Math.PI / 180, pitch }; };
const goSite = (x, z, bearing, pitch = 0) => { const p = W([x, z]); return { pos: [p[0], null, p[1]], yaw: (HEADING - bearing) * Math.PI / 180, pitch }; };
const B = 344.7;   // the bearing one faces going up the fire temple's axis from the lake
const [cu, cv] = toUV(-115, 23), g = 'g', A = (id, fa, en, kind, poly, goto, more = {}) => ({ id, name: { fa, en }, kind, floor: g, built: true, poly, goto, ...more });

export const sitemap = {
  meta: { id: 'takht-e-soleyman/sitemap', name: { fa: 'نقشهٔ تخت سلیمان', en: 'Site map of Takht-e Soleyman' }, kind: 'sitemap', place: 'takht-e-soleyman', made: 'code',
    sources: ['places/takht-e-soleyman/NOTES.md#the-plan', 'OpenStreetMap (ODbL): ways 203537193, 314769016'] },
  origin: { lat: 36.604186, lon: 47.23505, alt: 2203 },
  north: HEADING,
  floors: [{ id: g, name: { fa: 'روی سکو', en: 'On the platform' }, z: 0 }],
  miniSpan: 180,
  areas: [
    A('platform', 'سکوی تخت سلیمان', 'Platform', 'park', Array.from({ length: 72 }, (_, i) => W(ringPoint(i / 72 * 6.2832))), goSite(60, 100, 300), { label: W([-90, 90]) }),
    A('lake', 'دریاچه', 'Lake', 'water', lakeOutline(72).map(W), goSite(CAM_SITE.x - 4, CAM_SITE.z - 4, 313, -0.12)),
    A('view', 'جای عکس معروف', 'The classic view', 'terrace', circle(CAM_SITE.x, CAM_SITE.z, 5), goSite(CAM_SITE.x, CAM_SITE.z, 313)),
    A('west-iwan', 'ایوان غربی', 'West iwan', 'iwan', box(-78, 33.5, -47.5, 52.5), go(-46, 45, 258, 0.16), { part: 'takht-e-soleyman/west-iwan' }),
    A('annex', 'تاق آهنگ کنار ایوان', 'Vaulted room', 'room', box(-76, 53, -49, 61.5), go(-63, 56.2, 255), { part: 'takht-e-soleyman/annex' }),
    A('fire-temple', 'آتشکدهٔ آذرگشنسب', 'Fire temple', 'hall', box(-17, -14.5, 14.5, 14.5), go(0, 9, B), { part: 'takht-e-soleyman/fire-temple' }),
    A('south-iwan', 'ایوان آتشکده', 'Iwan of the fire temple', 'iwan', box(-9, 14.5, 7.8, 33.5), go(-0.6, 32, B, 0.05), { part: 'takht-e-soleyman/fire-temple' }),
    A('north-court', 'حیاط شمالی', 'North court', 'court', box(-15.7, -52, 17, -22), go(0, -26, B)),
    A('hypostyle', 'تالار ستون‌دار', 'Hypostyle hall', 'hall', box(-38.2, -18.4, -21.2, 29), go(-29.6, 24, B), { part: 'takht-e-soleyman/hypostyle' }),
    A('anahita', 'معبد آناهیتا', 'Temple of Anahita', 'court', box(22.4, -34.6, 43, -14), go(32.7, -16.6, B), { part: 'takht-e-soleyman/east-halls' }),
    A('everlasting-fire', 'تالار آتش جاویدان', 'Room of the everlasting fire', 'room', box(14.5, -7, 26, 6), go(20, 3.4, B, -0.25), { part: 'takht-e-soleyman/east-halls' }),
    A('east-rooms', 'اتاق‌های جلویی', 'Front rooms', 'room', box(27, 5.5, 48.6, 28.9), go(34, 24, B)),
    A('west-halls', 'تالارهای بزم و بار', 'Banquet and reception halls', 'hall', box(-61.6, -43.5, -28, -23.5), go(-47, -26, B)),
    A('cells', 'حجره‌های غربی', 'Western cells', 'room', box(-61.4, -18, -39, 28), go(-53, 10, B)),
    A('passage', 'راهروی پیرامونی', 'Peripheral passage', 'path', box(-66, -92, -62, 27), go(-64.1, 14, B)),
    A('portico-west', 'رواق غربی', 'West portico', 'terrace', [[-51, 64], [-56, 180], [-62, 180], [-57, 64]].map(([u, v]) => W(uv(u, v))), go(-53.4, 100, 165), { part: 'takht-e-soleyman/portico' }),
    A('southwest-rooms', 'اتاق‌های جنوب باختری', 'South-west rooms', 'building', box(-78, 164, -62, 185), go(-68, 176, 200, 0.15), { part: 'takht-e-soleyman/southwest-rooms' }),
    A('stumps', 'چهار ستون‌بنای کنار آب', 'Four stumps by the shore', 'wall', box(-61, 137, -57.5, 160.5), go(-51, 146, 262, 0.08), { part: 'takht-e-soleyman/southwest-rooms' }),
    A('council-hall', 'تالار شورا (موزه)', 'Council hall (museum)', 'building', box(cu - 9.6, cv - 9.6, cu + 9.6, cv + 9.6), go(cu + 21, cv + 6, 262, 0.08), { part: 'takht-e-soleyman/council-hall' }),
    A('gate-southeast', 'دروازهٔ جنوب خاوری', 'South-east gate', 'gate', circle(...ringPoint(Math.atan2(128.2 + 48, 88.9 + 25)), 7), goSite(73, 109, 136, 0.06), { part: 'takht-e-soleyman/ring-wall' }),
    A('gate-north', 'دروازهٔ شمالی', 'North gate', 'gate', circle(...ringPoint(Math.atan2(-243 + 48, -66.5 + 25)), 7), goSite(-60, -222, 345, 0.06), { part: 'takht-e-soleyman/ring-wall' }),
    // not built yet
    { id: 'museum-inside', name: { fa: 'درون موزه', en: 'Inside the museum' }, kind: 'room', floor: g, built: false, poly: box(cu - 7, cv - 7, cu + 7, cv + 7), nolabel: true },
    { id: 'south-gate', name: { fa: 'دروازهٔ ایلخانی و ساختمان‌های جنوبی', en: 'Ilkhanid south gate and buildings' }, kind: 'gate', floor: g, built: false, poly: [[-10, 140], [36, 132], [38, 146], [-8, 156]].map(W) },
    { id: 'everyday-houses', name: { fa: 'خانه‌های جنوب باختری', en: 'South-west houses' }, kind: 'building', floor: g, built: false, poly: [[-133, 78], [-122, 72], [-100, 104], [-112, 110]].map(W) },
    { id: 'east-pavilion', name: { fa: 'چهارتاقی خاوری', en: 'Eastern domed pavilion' }, kind: 'building', floor: g, built: false, poly: [[66, -16], [82, -20], [86, -6], [70, -2]].map(W) },
  ],
  paths: [
    { id: 'outflow-south', name: { fa: 'جوی جنوبی', en: 'South outflow' }, kind: 'water', floor: g, line: CHANNEL.slice(0, 7).map(W) },
    { id: 'outflow-north', name: { fa: 'جوی شمالی', en: 'North outflow' }, kind: 'water', floor: g, line: CHANNEL_N.map(W) },
    { id: 'ring', name: { fa: 'باروی بیضی', en: 'Ring wall' }, kind: 'wall', floor: g, line: [...TOWERS, TOWERS[0]].map(W) },
  ],
  labels: [],
  sources: ['Excavation plan with a 100 m grid and the plan on the site\'s information board (places/takht-e-soleyman/SOURCES.md)', 'OpenStreetMap contributors, ODbL 1.0 (checked against the wall and the lake)'],
};
