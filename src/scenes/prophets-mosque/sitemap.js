// The site map of the Prophet's Mosque (src/lib/sitemap/README.md), north up, in the scene's metres: the mosque's
// outline, domes, minarets, pavilions and the buildings round it are OpenStreetMap's (ODbL; NOTES.md#plan); the old hall
// inside is the measured plan p2-pln01; the Saudi halls' domes, courts and gates are read from air04 (NOTES.md#halls).
// Update the `built` flags every pass, in the same commit as the scene.
import { SAUDI, SAUDI_H, OTT, UPPER, GREEN, WHITE, MINARETS, HALL, GATES, UMBRELLAS, YARD } from './plan.js';
import { DOMES, COURTS, FIRST, SGATES, GAP } from './plan-halls.js';
import { OSM } from './city.js';

const rect = (a, b, c, d) => [[a, c], [b, c], [b, d], [a, d]], fa = (n) => String(n).replace(/\d/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[d]);
const ring = (x, z, r, n = 16) => Array.from({ length: n }, (_, i) => [x + Math.cos(i / n * Math.PI * 2) * r, z + Math.sin(i / n * Math.PI * 2) * r]);
const A = (id, f, en, kind, part, poly, at, yaw = 0, pitch = 0.08, more = {}) => ({ id, name: { fa: f, en }, kind, floor: 'g', built: true, part: 'prophets-mosque/' + part, poly, goto: { pos: [at[0], at.length > 2 ? at[1] : null, at.at(-1)], yaw, pitch, ...(at.length > 2 ? { fly: true } : {}) }, ...more });
const NO = (id, f, en, kind, poly, floor = 'g', more = {}) => ({ id, name: { fa: f, en }, kind, floor, built: false, poly, ...more });
const E = Math.PI / 2, { x0, x1, z0, z1 } = HALL;
const MN = { raisiyya: ['منارهٔ رئیسیه', 'Main minaret (al-Raisiyya)', 'minaret-raisiyya'], salam: ['منارهٔ باب‌السلام', 'Bab as-Salam minaret', 'minaret-salam'], saudi: ['منارهٔ سعودی', 'Saudi minaret', 'minaret-saudi'] };
let nm = 0;
const umb = (s) => UMBRELLAS.filter(([x]) => s * (x - 3) > 0), box = (L, m) => rect(Math.min(...L.map((q) => q[0])) - m, Math.max(...L.map((q) => q[0])) + m, Math.min(...L.map((q) => q[1])) - m, Math.max(...L.map((q) => q[1])) + m);

const areas = [
  A('south-court', 'صحن جنوبی', 'South court', 'court', 'floor', rect(-47, 53, 100, OTT.zS), [6, 82], 0, 0.14, { label: [4, 45] }),
  A('west-umbrellas', 'چترهای صحن باختری', 'Umbrellas of the west court', 'court', 'umbrellas', box(umb(-1), 12.75), [-98, 26], 0.2, 0.25, { detail: { trees: false } }),
  A('east-umbrellas', 'چترهای صحن خاوری', 'Umbrellas of the east court', 'court', 'umbrellas', box(umb(1), 12.75), [104, 26], -0.2, 0.25, { detail: { trees: false } }),
  // the old hall and what stands in it
  A('old-hall', 'تالار عثمانی', 'The old (Ottoman) hall', 'building', 'old-hall', [[OTT.x0, OTT.zS - 5.2], [OTT.x1, OTT.zS - 5.2], [OTT.x1, OTT.zNE], [OTT.x0, OTT.zN]], [6, -62], 0, 0.1, { h: UPPER.h, label: [-20, -62] }),
  A('portico', 'رواق جنوبی', 'South portico', 'building', 'facade', rect(OTT.x0, OTT.x1, OTT.zS, OTT.zS - 5.2), [14, -9], 0.2, 0.2, { h: 7, nolabel: true }),
  A('qibla-aisle', 'راهرو قبله', 'The qibla aisle', 'hall', 'qibla-wall', rect(x0, x1, z0, -28), [-20, -25], -1.4, 0.05),
  A('prayer-hall', 'شبستان تالار کهن', 'Prayer hall of the old hall', 'hall', 'old-hall', rect(x0, 5, -28.6, z1), [-11.4, -57.8], 0.6, 0.12),
  A('rawdah', 'روضهٔ شریفه', 'The Rawdah', 'hall', 'old-hall', rect(6.6, 26.6, -33, -47.5), [16.4, -44], 3.3, 0.06, { fill: '#8f9a5c' }),
  A('nabawi-mihrab', 'محراب نبوی', "The Rawdah's mihrab", 'area', 'mihrab', rect(12.9, 16.1, -32.6, -34), [15.4, -38.6], 3.25, 0.06, { nolabel: true, h: 4.4 }),
  A('minbar', 'منبر', 'The minbar', 'area', 'minbar', rect(5.9, 7.3, -33.7, -38.2), [10, -42], 2.75, 0.12, { nolabel: true, h: 5 }),
  A('ottoman-mihrab', 'محراب دیوار قبله', 'Mihrab of the qibla wall', 'area', 'qibla-wall', rect(12.4, 16.2, z0, z0 - 1.1), [15.2, -27], 3.0, 0.08, { nolabel: true, h: 4.4 }),
  A('suleymani-mihrab', 'محراب سلیمانی', 'The Suleymani mihrab', 'area', 'mihrab', rect(-5.2, -2, -33.5, -34.9), [-2, -39.5], 2.9, 0.06, { nolabel: true, h: 4.4 }),
  A('muezzins', 'مکبّریه', "The muezzins' platform", 'area', 'muezzin-platform', rect(5.7, 9.3, -42.4, -46), [12.6, -49.4], 0.8, 0.1, { nolabel: true, h: 3.2 }),
  A('chamber', 'حجرهٔ شریفه (ضریح از بیرون)', 'The noble chamber (its screen, from outside)', 'room', 'chamber', rect(27.4, 42, -33, -54.9), [34.7, -26.2], 0, 0.06, { fill: '#3f6f3c', label: [34.7, -44] }),
  A('east-aisle', 'راهرو خاوری', 'East aisle', 'hall', 'old-hall', rect(42.8, x1, -28.6, z1), [45.6, -58], 0, 0.06, { nolabel: true }),
  ...GATES.map((g) => A('gate-' + g.id, g.name.fa, g.name.en, 'gate', 'old-hall', g.side === 'w' ? rect(OTT.x0, x0, g.z + g.w / 2, g.z - g.w / 2) : rect(x1, OTT.x1, g.z + g.w / 2, g.z - g.w / 2), [g.side === 'w' ? OTT.x0 - 9 : OTT.x1 + 9, g.z], g.side === 'w' ? -E : E, 0.12)),
  A('court-front', 'نمای سرخ رو به صحن', 'The red front to the court', 'wall', 'court-front', rect(-25, 27, -72.7, -73.6), [2, -90], Math.PI, 0.14, { nolabel: true, h: 13 }),
  A('west-carpets', 'فرش‌های صحن باختری', 'Carpets of the west court', 'area', 'carpets', rect(-172, -80, 16, -46), [-126, 20], 0, -0.05, { nolabel: true }),
  A('east-carpets', 'فرش‌های صحن خاوری', 'Carpets of the east court', 'area', 'carpets', rect(86, 178, 16, -46), [132, 20], 0, -0.05, { nolabel: true }),
  // the Saudi enlargements
  A('second-enlargement', 'شبستان گسترش دوم سعودی', 'Second Saudi enlargement', 'building', 'halls', SAUDI, [-108, -170], 0.3, 0.12, { h: SAUDI_H, label: [-110, -170] }),
  A('first-enlargement', 'شبستان گسترش نخست سعودی', 'First Saudi enlargement', 'hall', 'halls', rect(FIRST.x0, FIRST.x1, -76, FIRST.z1), [4, -190], 0, 0.12, { label: [2, -192] }),
  ...COURTS.map(([a, b, c, d], i) => A('inner-court-' + (i + 1), i ? 'صحن درونی شمالی' : 'صحن درونی جنوبی', i ? 'North inner court' : 'South inner court', 'court', 'umbrellas', rect(a, b, c, d), [(a + b) / 2 - 8, (c + d) / 2 + 4], -0.4, 0.25)),
  ...SGATES.map((g) => { const [nx, nz] = g.n, w = GAP, q = (s, t) => [g.at[0] + nx * t - nz * s, g.at[1] + nz * t + nx * s]; return A('gate-' + g.id, g.name.fa, g.name.en, 'gate', 'saudi-walls', [q(-w, 1.8), q(w, 1.8), q(w, -4), q(-w, -4)], [g.at[0] + nx * 17, g.at[1] + nz * 17], Math.atan2(nx, nz), 0.16, { nolabel: true, h: 17 }); }),
  ...MINARETS.map((m) => { const [f, e, p] = MN[m.kind], n = m.kind === 'saudi' ? ++nm : 0, r = m.kind === 'saudi' ? 4 : 2.6; return A('minaret-' + m.kind + (n || ''), f + (n ? ' ' + fa(n) : ''), e + (n ? ' ' + n : ''), 'tower', p, rect(m.x - r, m.x + r, m.z - r, m.z + r), [m.x + 26, m.h * 0.62, m.z + 26], Math.PI / 4, 0, { nolabel: true, h: m.h, floor: ['g', 'roof'] }); }),
  // the roofs
  A('saudi-roof', 'بام نمازگاه سعودی', 'The Saudi prayer deck', 'terrace', 'saudi-roof', SAUDI, [40, -84], 3.0, 0.06, { floor: 'roof', h: 0.4, goto: { pos: [40, null, -84], yaw: 3.0, pitch: 0.06, level: 'roof' }, label: [-170, -170] }),
  A('old-roof', 'بام تالار کهن و گنبدچه‌ها', "The old hall's roof and small domes", 'roof', 'roof', rect(OTT.x0, OTT.x1, -20.5, OTT.zN), [-20, 30, -10], -0.5, -0.5, { floor: 'roof', roof: 'flat', h: 0.4, label: [-18, -55] }),
  A('green-dome', 'گنبد سبز', 'The Green Dome', 'roof', 'green-dome', ring(GREEN.x, GREEN.z, 8.3), [35, 26, -4], 0, -0.02, { floor: 'roof', roof: 'dome', h: 19, fill: '#2f6a3a' }),
  A('white-dome', 'گنبد سفید', 'The White Dome', 'roof', 'white-dome', ring(WHITE.x, WHITE.z, 5.5), [13, 23, -2], 0, -0.08, { floor: 'roof', roof: 'dome', h: 11, fill: '#dfe3e6' }),
  ...DOMES.map(([x, z], i) => A('sliding-dome-' + (i + 1), 'گنبد لغزان ' + fa(i + 1), 'Sliding dome ' + (i + 1), 'roof', 'saudi-roof', rect(x - 9, x + 9, z - 9, z + 9), [x, z + 3], 0, 1.1, { floor: 'roof', roof: 'dome', h: 6, nolabel: true, goto: { pos: [x + 1, null, z + 3], yaw: 0, pitch: 1.1, level: 'g' } })),
  // the pavilions on the courts and the buildings round them
  ...OSM.filter((b) => b[5] === 'kiosk').map(([x, z, w, d], i) => A('pavilion-' + (i + 1), 'ورودی زیرزمینی ' + fa(i + 1), 'Stair pavilion ' + (i + 1), 'building', 'city', rect(x - w / 2, x + w / 2, z - d / 2, z + d / 2), [x + w / 2 + 6, z + d / 2 + 8], 0.7, 0.05, { nolabel: true, h: 4.4 })),
  // not built yet
  NO('basement', 'زیرزمین و تأسیسات', 'Basement and services', 'area', SAUDI, 'b', { label: [0, -190] }),
  NO('parking', 'پارکینگ زیر صحن', 'Car park under the courts', 'area', rect(-260, 280, 100, -14), 'b'),
  NO('library', 'اتاق‌های کنار دیوار باختری', 'Rooms by the west wall', 'room', rect(OTT.x0 + 0.9, x0 - 1, -34.6, -67.4), 'g', { nolabel: true }),
  NO('baqi', 'گورستان بقیع', "Al-Baqi cemetery", 'area', rect(236, 350, 50, -95)),
];
const S = (id, f, en, line, width) => ({ id, name: { fa: f, en }, kind: 'path', floor: 'g', line, width });
export const sitemap = {
  meta: { id: 'prophets-mosque/sitemap', name: { fa: 'نقشهٔ مسجدالنبی', en: "Site map of the Prophet's Mosque" }, kind: 'sitemap', place: 'prophets-mosque', made: 'code', sources: ['places/prophets-mosque/NOTES.md#site-map'] },
  origin: { lat: 24.4672, lon: 39.6111, alt: 600 }, north: 0, miniSpan: 150,
  floors: [{ id: 'b', name: { fa: 'زیرزمین', en: 'Basement' }, z: -8 }, { id: 'g', name: { fa: 'همکف', en: 'Ground' }, z: 0 }, { id: 'roof', name: { fa: 'بام', en: 'Roof' }, z: 12.75 }], startFloor: 'g',
  ground: [{ poly: rect(YARD.x0, YARD.x1, YARD.z1, YARD.z0), base: -0.1 }],
  areas,
  paths: [S('axis', 'محور صحن جنوبی', 'South court axis', [[6, 95], [6, -8]], 6), S('to-salam', 'راه باب‌السلام', 'Way to Bab as-Salam', [[-50, 40], [-54, -31.7], [-36, -31.7], [-20, -30.6], [22, -30.6]], 4), S('to-jibril', 'راه باب جبرئیل', 'Way to Bab Jibril', [[58, 40], [60, -58], [46, -58]], 4)],
  sources: ['OpenStreetMap contributors, ODbL 1.0', 'measured plan of the old mosque (p2-pln01)', 'aerial photo (air04)'],
};
