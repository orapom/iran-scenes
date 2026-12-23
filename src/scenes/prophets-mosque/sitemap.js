// The site map of the Prophet's Mosque (src/lib/sitemap/README.md), north up, in the scene's metres: the mosque's
// outline, domes, minarets, pavilions and the buildings round it are OpenStreetMap's (ODbL; NOTES.md#plan); the old hall
// inside is the measured plan p2-pln01; the Saudi halls' domes, courts and gates are read from air04 (NOTES.md#halls).
// Update the `built` flags every pass, in the same commit as the scene.
import { SAUDI, SAUDI_H, OTT, UPPER, GREEN, WHITE, MINARETS, HALL, GATES, UMBRELLAS, FENCE, COURT_GATES } from './plan.js';
import { DOMES, COURTS, FIRST, SGATES, GAP } from './plan-halls.js';
import { OSM, COURT_HOUSES } from './osm.js';
import { MARBLE } from '../medina/court-plan.js';
import { WEST_COURT, SAQIFAH } from '../medina/open-land.js';

const rect = (a, b, c, d) => [[a, c], [b, c], [b, d], [a, d]], fa = (n) => String(n).replace(/\d/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[d]);
const ring = (x, z, r, n = 16) => Array.from({ length: n }, (_, i) => [x + Math.cos(i / n * Math.PI * 2) * r, z + Math.sin(i / n * Math.PI * 2) * r]);
const A = (id, f, en, kind, part, poly, at, yaw = 0, pitch = 0.08, more = {}) => ({ id, name: { fa: f, en }, kind, floor: 'g', built: true, part: 'prophets-mosque/' + part, poly, goto: { pos: [at[0], at.length > 2 ? at[1] : null, at.at(-1)], yaw, pitch, ...(at.length > 2 ? { fly: true } : {}) }, ...more });
const NO = (id, f, en, kind, poly, floor = 'g', more = {}) => ({ id, name: { fa: f, en }, kind, floor, built: false, poly, ...more });
const E = Math.PI / 2, { x0, x1, z0, z1 } = HALL;
const MN = { raisiyya: ['منارهٔ رئیسیه', 'Main minaret (al-Raisiyya)', 'minaret-raisiyya'], salam: ['منارهٔ باب‌السلام', 'Bab as-Salam minaret', 'minaret-salam'], saudi: ['منارهٔ سعودی', 'Saudi minaret', 'minaret-saudi'] };
let nm = 0;
// what each built Saudi gate stands for: real doors by their numbers (plan04, OpenStreetMap), and what is not right yet
const one = (f, e, n = 3) => ['درهای ' + f + '، یک دهانه به‌جای ' + (n === 3 ? 'سه' : 'دو'), `doors ${e}, one opening for ${n === 3 ? 'three' : 'two'}`];
const PART = { s1: ['در ۵', 'door 5'], s2: ['در ۳۷', 'door 37'], s3: ['در ۴، جایش ۱۷ متر خطا دارد', 'door 4, 17 m out of place'], s4: ['در ۳۸، جایش ۱۴ متر خطا دارد', 'door 38, 14 m out of place'], w1: ['درهای ۷ تا ۹، یک دهانه و نابجا', 'doors 7-9, one opening and out of place'], w2: one('۱۰ و ۱۱', '10-11', 2), w3: one('۱۲ تا ۱۴', '12-14'),
  e1: one('۳۳ تا ۳۵', '33-35'), e2: one('۳۱ و ۳۲', '31-32', 2), e3: one('۲۸ تا ۳۰', '28-30'), n1: one('۲۴ تا ۲۶', '24-26'), n2: one('۲۰ تا ۲۲', '20-22'), n3: one('۱۶ و ۱۷', '16-17', 2) };
const umb = (...c) => UMBRELLAS.filter((u) => c.includes(u.court)), box = (L, m) => rect(Math.min(...L.map((q) => q[0])) - m, Math.max(...L.map((q) => q[0])) + m, Math.min(...L.map((q) => q[1])) - m, Math.max(...L.map((q) => q[1])) + m);

const areas = [
  A('south-court', 'صحن جنوبی', 'South court', 'court', 'floor', rect(-47, 53, 100, OTT.zS), [6, 82], 0, 0.14, { label: [4, 45] }),
  A('west-umbrellas', 'چترهای جنوب باختری', 'Umbrellas, south-west', 'court', 'umbrellas', box(umb('s', 'belt').filter((u) => u[0] < 0), 12.2), [-98, 26], 0.2, 0.25, { detail: { trees: false } }),
  A('east-umbrellas', 'چترهای جنوب خاوری', 'Umbrellas, south-east', 'court', 'umbrellas', box(umb('s', 'belt').filter((u) => u[0] > 0), 12.2), [104, 26], -0.2, 0.25, { detail: { trees: false } }),
  A('north-court', 'صحن شمالی: چترها و سنگ‌فرش (بی‌تیر چراغ)', 'North court: umbrellas and paving (no lamp columns yet)', 'court', 'umbrellas', rect(-328, 328, -311, -418), [10, -365], -1.2, 0.12, { detail: { trees: false } }),
  A('west-court', 'صحن باختری: چترها و سنگ‌فرش (بی‌تیر چراغ)', 'West court: umbrellas and paving (no lamp columns yet)', 'court', 'umbrellas', rect(-329, -204, -73, -304), [-271, -150], 0.2, 0.12, { detail: { trees: false } }),
  A('east-court', 'صحن خاوری: چترها و سنگ‌فرش (بی‌تیر چراغ)', 'East court: umbrellas and paving (no lamp columns yet)', 'court', 'umbrellas', rect(218, 327, -112, -302), [260, -176], 0.2, 0.12, { detail: { trees: false } }),
  A('fence', 'نردهٔ صحن‌ها', 'The fence of the courts', 'wall', 'fence', rect(-330.6, 197.6, 127.2, 124.6), [40, 112], Math.PI, 0.06, { nolabel: true, h: 3.6 }),
  ...COURT_GATES.map(([n, x, z]) => { const v = Math.abs(x) > 190 && z > -410 && z < 122, w = n.length * 4.1, c = n.join(', '), dx = v ? (x < 0 ? 6 : -6) : 0, dz = v ? 0 : z < 0 ? 9 : -9; return A('court-gate-' + n[0], 'دروازهٔ صحن ' + fa(n.join('، ')), 'Court gate ' + c, 'gate', 'fence', v ? rect(x - 1, x + 1, z + w, z - w) : rect(x - w, x + w, z + 1, z - 1), [x + dx, z + dz], Math.atan2(dx, dz), 0.05, { nolabel: true, h: 4 }); }),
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
  A('west-carpets', 'فرش‌های صحن باختری', 'Carpets of the west court', 'area', 'carpets', rect(-198, -50, -14, -60), [-124, -8], 0, -0.05, { nolabel: true }),
  A('east-carpets', 'فرش‌های صحن خاوری', 'Carpets of the east court', 'area', 'carpets', rect(56, 200, -14, -60), [128, -8], 0, -0.05, { nolabel: true }),
  // the Saudi enlargements
  A('second-enlargement', 'شبستان گسترش دوم سعودی', 'Second Saudi enlargement', 'building', 'halls', SAUDI, [-108, -170], 0.3, 0.12, { h: SAUDI_H, label: [-110, -170] }),
  A('first-enlargement', 'شبستان گسترش نخست سعودی (با ستون‌های گسترش دوم)', 'First Saudi enlargement (with the second one’s columns)', 'hall', 'halls', rect(FIRST.x0, FIRST.x1, -76, FIRST.z1), [4, -190], 0, 0.12, { label: [2, -192] }),
  ...COURTS.map(([a, b, c, d], i) => A('inner-court-' + (i + 1), i ? 'صحن درونی شمالی' : 'صحن درونی جنوبی', i ? 'North inner court' : 'South inner court', 'court', 'umbrellas', rect(a, b, c, d), [(a + b) / 2 - 8, (c + d) / 2 + 4], -0.4, 0.25)),
  ...SGATES.map((g) => { const [nx, nz] = g.n, w = GAP, q = (s, t) => [g.at[0] + nx * t - nz * s, g.at[1] + nz * t + nx * s]; return A('gate-' + g.id, g.name.fa + (PART[g.id] ? '، ' + PART[g.id][0] : ''), g.name.en + (PART[g.id] ? ', ' + PART[g.id][1] : ''), 'gate', 'saudi-walls', [q(-w, 1.8), q(w, 1.8), q(w, -4), q(-w, -4)], [g.at[0] + nx * 17, g.at[1] + nz * 17], Math.atan2(nx, nz), 0.16, { nolabel: true, h: 17 }); }),
  ...MINARETS.map((m) => { const [f, e, p] = MN[m.kind], n = m.kind === 'saudi' ? ++nm : 0, r = m.kind === 'saudi' ? 4 : 2.6; return A('minaret-' + m.kind + (n || ''), f + (n ? ' ' + fa(n) : ''), e + (n ? ' ' + n : ''), 'tower', p, rect(m.x - r, m.x + r, m.z - r, m.z + r), [m.x + 26, m.h * 0.62, m.z + 26], Math.PI / 4, 0, { nolabel: true, h: m.h, floor: ['g', 'roof'] }); }),
  // the roofs
  A('saudi-roof', 'بام نمازگاه سعودی', 'The Saudi prayer deck', 'terrace', 'saudi-roof', SAUDI, [40, -84], 3.0, 0.06, { floor: 'roof', h: 0.4, goto: { pos: [40, null, -84], yaw: 3.0, pitch: 0.06, level: 'roof' }, label: [-170, -170] }),
  A('old-roof', 'بام تالار کهن و گنبدچه‌ها', "The old hall's roof and small domes", 'roof', 'roof', rect(OTT.x0, OTT.x1, -20.5, OTT.zN), [-20, 30, -10], -0.5, -0.5, { floor: 'roof', roof: 'flat', h: 0.4, label: [-18, -55] }),
  A('green-dome', 'گنبد سبز', 'The Green Dome', 'roof', 'green-dome', ring(GREEN.x, GREEN.z, 8.3), [35, 26, -4], 0, -0.02, { floor: 'roof', roof: 'dome', h: 19, fill: '#2f6a3a' }),
  A('white-dome', 'گنبد سفید', 'The White Dome', 'roof', 'white-dome', ring(WHITE.x, WHITE.z, 5.5), [13, 23, -2], 0, -0.08, { floor: 'roof', roof: 'dome', h: 11, fill: '#dfe3e6' }),
  ...DOMES.map(([x, z], i) => A('sliding-dome-' + (i + 1), 'گنبد لغزان ' + fa(i + 1), 'Sliding dome ' + (i + 1), 'roof', 'saudi-roof', rect(x - 9, x + 9, z - 9, z + 9), [x, z + 3], 0, 1.1, { floor: 'roof', roof: 'dome', h: 6, nolabel: true, goto: { pos: [x + 1, null, z + 3], yaw: 0, pitch: 1.1, level: 'g' } })),
  // the pavilions on the courts: plain boxes so far, so not counted as built
  ...COURT_HOUSES.map(({ n, use, x, z, w, d }, i) => NO(n ? 'pavilion-' + n : use + '-' + i, n ? 'ورودی زیرزمین ' + fa(n) + ' (فعلاً جعبهٔ ساده)' : use === 'shop' ? 'فروشگاه (فعلاً جعبهٔ ساده)' : 'برج پله‌برقی بام (فعلاً جعبهٔ ساده)', n ? `Stair pavilion ${n} (a plain box so far)` : use === 'shop' ? 'Shop (a plain box so far)' : 'Escalator tower to the roof (a plain box so far)', use === 'escalator' ? 'stair' : 'building', rect(x - w / 2, x + w / 2, z - d / 2, z + d / 2), 'g', { nolabel: true, h: 4.4 })),
  // not built yet
  NO('basement', 'زیرزمین و تأسیسات', 'Basement and services', 'area', SAUDI, 'b', { label: [0, -190] }),
  NO('parking', 'پارکینگ زیر صحن', 'Car park under the courts', 'area', rect(-260, 280, 100, -14), 'b'),
  NO('library', 'اتاق‌های کنار دیوار باختری', 'Rooms by the west wall', 'room', rect(OTT.x0 + 0.9, x0 - 1, -34.6, -67.4), 'g', { nolabel: true }),
  NO('baqi', 'جنت‌البقیع', "Al-Baqi cemetery", 'area', rect(236, 350, 50, -95)),
  // doors of the mosque that are missing (numbers on the visitors' map; places from OpenStreetMap, those of 6, 15, 27, 36 read from the map)
  ...[[2, 'باب ابوبکر صدیق', 'Bab Abu Bakr as-Siddiq', -44, -41], [39, 'باب‌النساء', 'Bab an-Nisa', 49, -69], [18, 'در', 'Door', -103, -298], [19, 'باب بدر', 'Bab Badr', -57, -292], [23, 'باب احد', 'Bab Uhud', 66, -295], [6, 'در', 'Door', -181, -73], [15, 'در', 'Door', -194, -289], [27, 'در', 'Door', 199, -292], [36, 'در', 'Door', 199, -71]]
    .map(([n, f, e, x, z]) => NO('door-' + n, f === 'در' ? 'در شمارهٔ ' + fa(n) : `${f} (در ${fa(n)})`, e === 'Door' ? 'Door ' + n : `${e} (door ${n})`, 'gate', rect(x - 3, x + 3, z - 2, z + 2), 'g', { nolabel: true })),
  // inside and beside the mosque
  NO('mosque-library', 'کتابخانهٔ مسجدالنبی', "The mosque's library", 'room', rect(-199, -188, -215, -285)), NO('audio-library', 'کتابخانهٔ صوتی', 'Audio library', 'room', rect(-100, -88, -284, -290), 'g', { nolabel: true }), NO('women-library', 'کتابخانهٔ زنان', "Women's library", 'room', rect(106, 120, -284, -292), 'g', { nolabel: true }),
  NO('health-jibril', 'درمانگاه باب جبرئیل', 'Bab Jibril health centre', 'building', rect(233, 241, -62, -74), 'g', { nolabel: true }), NO('lost-children', 'مرکز کودکان گم‌شده', 'Centre for lost children', 'building', rect(243, 276, -104, -116), 'g', { nolabel: true }),
  ...[[-22, 123, 12, 4], [168, 122, 11, 4], [-196, 122, 11, 3], [-105, -415, 11, 3], [182, -415, 11, 3], [-212, -415, 11, 4]].map(([x, z, w, d], i) => NO('lockers-' + (i + 1), 'صندوق امانات ' + fa(i + 1), 'Luggage lockers ' + (i + 1), 'building', rect(x - w / 2, x + w / 2, z - d / 2, z + d / 2), 'g', { nolabel: true })),
  NO('zamzam', 'جای برداشتن آب زمزم', 'Zamzam filling place', 'building', rect(-328, -318, 116, 123), 'g', { nolabel: true }), NO('south-lamps', 'تیرهای چراغ دیگر صحن‌ها', "The other courts' lamp columns", 'area', rect(-205, -110, 10, 14), 'g', { nolabel: true }),
  // the six red-roofed buildings: one plain block stands there
  ...[[-300, -221, 'نمایشگاه گسترش مسجد', 'Exhibition of the mosque’s enlargement'], [-206, -143, 'موزهٔ سیره', "Museum of the Prophet's biography"], [-131, -71, 'درمانگاه صافیه', 'Safiyyah health centre'], [-38, 21, 'ساختمان خدمات', 'Services building'], [35, 97, 'ساختمان خدمات', 'Services building'], [110, 192, 'اشیای گم‌شده', 'Lost property']].map(([a, b, f, e], i) => NO('red-' + (i + 1), f + ' (فعلاً جعبهٔ ساده)', e + ' (a plain box so far)', 'building', rect(a, b, 176, 133), 'g', { h: 12 })),
  // the third enlargement
  A('east-enlargement', 'گسترش خاوری: اسکلت ناتمام در عکس ۴ مهر ۱۴۰۴ (بلندی‌ها تخمینی)', 'Eastern enlargement: the unfinished frame in the picture of 26 Sept 2025 (heights estimated)', 'building', 'east-site', rect(345, 505, -203, -421), [300, 70, -170], -1.0, -0.32, { h: 15, part: 'medina/east-site' }),
  NO('third-west-court', 'صحن باختری گسترش سوم (تنها زمین سنگ‌فرش)', 'Western court of the third enlargement (ground only)', 'court', WEST_COURT), NO('saqifah', 'سقیفهٔ بنی‌ساعده: زمین حصارکشی‌شده در عکس ۴ مهر ۱۴۰۴', "Saqifah Bani Sa'idah: a fenced site in the picture of 26 Sept 2025", 'area', SAQIFAH),
  // round about
  ...[['ghamamah', 'مسجد غمامه', 'Ghamamah mosque', -420, 154, 35, 27], ['abu-bakr', 'مسجد ابوبکر', 'Abu Bakr mosque', -480, 113, 24, 18], ['ali', 'مسجد علی', 'Ali mosque', -480, 23, 31, 12], ['nurayn', 'مسجد ذوالنورین', 'Dhu al-Nurayn mosque', -162, 400, 27, 17], ['museum', 'موزهٔ السلام', 'As-Salam museum', -356, -78, 35, 60], ['authority', 'ادارهٔ امور مسجد', "The mosque's administration", -358, 37, 33, 61], ['court-of-law', 'دادگاه', 'Court of law', 22, 234, 107, 51], ['safiyyah', 'موزه و باغ صفیه', 'Safiyyah museum and park', -11, 381, 65, 74]].map(([id, f, e, x, z, w, d]) => NO(id, f + ' (فعلاً جعبهٔ ساده)', e + ' (a plain box so far)', 'building', rect(x - w / 2, x + w / 2, z - d / 2, z + d / 2), 'g', { h: 12 })),
  NO('umar', 'مسجد عمر', 'Umar mosque', 'building', rect(-467, -441, 297, 331)), NO('south-street', 'خیابان جنوبی با ردیف درختان', 'The street in the south with its rows of trees', 'street', rect(-300, 241, 205, 180)), NO('salam-street', 'خیابان السلام', 'As-Salam street', 'street', rect(-540, -385, -4, -40)), NO('north-street', 'خیابان شمالی', 'The street in the north', 'street', rect(-15, 30, -425, -620)),
];
const S = (id, f, en, line, width) => ({ id, name: { fa: f, en }, kind: 'path', floor: 'g', line, width });
export const sitemap = {
  meta: { id: 'prophets-mosque/sitemap', name: { fa: 'نقشهٔ مسجدالنبی', en: "Site map of the Prophet's Mosque" }, kind: 'sitemap', place: 'prophets-mosque', made: 'code', sources: ['places/prophets-mosque/NOTES.md#site-map'] },
  origin: { lat: 24.4672, lon: 39.6111, alt: 600 }, north: 0, miniSpan: 150,
  floors: [{ id: 'b', name: { fa: 'زیرزمین', en: 'Basement' }, z: -8 }, { id: 'g', name: { fa: 'همکف', en: 'Ground' }, z: 0 }, { id: 'roof', name: { fa: 'بام', en: 'Roof' }, z: 12.75 }], startFloor: 'g',
  ground: [{ poly: MARBLE, base: -0.1 }],
  areas,
  paths: [S('fence-line', 'نردهٔ صحن‌ها', 'The fence of the courts', [...FENCE, FENCE[0]], 0.9), S('axis', 'محور صحن جنوبی', 'South court axis', [[6, 95], [6, -8]], 6), S('to-salam', 'راه باب‌السلام', 'Way to Bab as-Salam', [[-50, 40], [-54, -31.7], [-36, -31.7], [-20, -30.6], [22, -30.6]], 4), S('to-jibril', 'راه باب جبرئیل', 'Way to Bab Jibril', [[58, 40], [60, -58], [46, -58]], 4)],
  sources: ['OpenStreetMap contributors, ODbL 1.0', 'measured plan of the old mosque (p2-pln01)', 'aerial photo (air04)', 'satellite picture of 26 Sept 2025, looked at and measured only', "visitors' map of the courts (plan04)"],
};
