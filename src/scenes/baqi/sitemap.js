// The site map of Al-Baqi today, from plan.js (OpenStreetMap outline; paths and enclosures read from satellite).
import { OUTLINE, POLES, PATHS, ENCLOSURES, IMAMS, GATE } from './plan.js';
const rect = (x, z, w, d) => [[x - w / 2, z - d / 2], [x + w / 2, z - d / 2], [x + w / 2, z + d / 2], [x - w / 2, z + d / 2]];
const N = [['daughters', 'قبور دختران پیامبر', 'Daughters of the Prophet'], ['wives', 'قبور همسران پیامبر', 'Wives of the Prophet'], ['aqil', 'قبور عقیل و عبدالله بن جعفر', 'Aqil and Abdullah ibn Ja\'far'],
  ['ibrahim', 'قبر ابراهیم', 'Ibrahim'], ['harra', 'قبور شهدای حره (نمونهٔ ساده)', 'Martyrs of al-Harra (a generic kerb)'], ['halimah', 'قبر حلیمه', 'Halimah'], ['uthman', 'قبر عثمان', 'Uthman'], ['unnamed', 'محوطهٔ ناشناخته (نمونهٔ ساده)', 'Unidentified enclosure (a generic kerb)']];
export const sitemap = {
  meta: { id: 'baqi/sitemap', name: { fa: 'نقشهٔ بقیع', en: 'Map of Al-Baqi' }, kind: 'sitemap', place: 'baqi', made: 'code', sources: ['src/scenes/baqi/PLAN.md'] },
  origin: { lat: 24.4672, lon: 39.6111, alt: 600 }, north: 0, miniSpan: 160,
  floors: [{ id: 'g', name: { fa: 'همکف', en: 'Ground' }, z: 0 }],
  areas: [
    { id: 'field', name: { fa: 'جنت‌البقیع: قبور و راه‌ها', en: 'Al-Baqi cemetery: graves and paths' }, kind: 'area', floor: 'g', poly: OUTLINE, built: true, part: 'baqi/terrain', goto: { pos: [345, null, 16], yaw: 1.3, pitch: 0 } },
    { id: 'imams', name: { fa: 'قبور چهار امام', en: 'Graves of the four Imams' }, kind: 'area', floor: 'g', h: 1.9, built: true, part: 'baqi/imams-enclosure', goto: { pos: [281, null, 27], yaw: -1.57, pitch: -0.15 },
      poly: [...Array(8)].map((_, i) => { const a = Math.PI / 8 + i * Math.PI / 4, r = IMAMS.across / 2 / Math.cos(Math.PI / 8); return [IMAMS.x + r * Math.cos(a), IMAMS.z + r * Math.sin(a)]; }) },
    ...ENCLOSURES.map(([x, z, w, d], i) => ({ id: N[i][0], name: { fa: N[i][1], en: N[i][2] }, kind: 'area', floor: 'g', h: 0.4, poly: rect(x, z, w, d), built: true, goto: { pos: [x, null, z + d / 2 + 2.5], yaw: 0, pitch: -0.3 } })),
    { id: 'gate', name: { fa: 'در غربی (لنگه‌های در حدسی)', en: 'West gate (its leaves a guess)' }, kind: 'gate', floor: 'g', h: 5, poly: rect(GATE.x, GATE.z, 3, 13), built: true, goto: { pos: [250, null, 1.5], yaw: -1.57, pitch: 0 } },
    { id: 'lamp-poles', name: { fa: 'تیرهای بلند چراغ', en: 'The tall lamp poles' }, kind: 'area', floor: 'g', h: 22, nolabel: true, built: true, part: 'baqi/lamp-poles', poly: [...POLES.map(([x, z]) => [x, z - 1.5]), ...[...POLES].reverse().map(([x, z]) => [x, z + 1.5])], goto: { pos: [430, null, -112], yaw: 0, pitch: 0.45 } },
    { id: 'malik', name: { fa: 'قبوری که به مالک و نافع نسبت می‌دهند', en: 'Graves attributed to Malik and Nafi' }, kind: 'area', floor: 'g', h: 0.4, poly: rect(300.5, -32, 7, 4.5), built: true, goto: { pos: [304, null, -28.6], yaw: 0.9, pitch: -0.3 } },
    ...[['service', 'غسالخانه و دفترها (نما حدسی، درون ساخته نشده)', 'House for washing the dead (fronts a guess, no inside)', 'building', [[249, 107], [259, 102.5], [270, 102.5], [283, 115], [293, 118.5], [317, 150], [305, 163.5], [252, 160.5], [249, 152]], 10, 'yard', [330, 45, 60], 2.5, -0.5, 1], ['yard', 'حیاط و سایبان خودروها', 'Yard with car shades', 'area', [[243, 70], [300, 82], [348, 140], [338, 166], [243, 166]], 3, 'yard', [330, 45, 60], 2.5, -0.5, 1],
      ['forecourt', 'محوطهٔ سنگ‌فرش ورودی', 'Paved forecourt', 'court', [[248, 9], [250, 14], [250.2, 50], [252, 56.5], [264.3, 68.8], [258.4, 9.5]], 0.1, 'entrance', [253, null, 20], Math.PI, -0.03], ['west-gallery', 'رواق کنار دیوار غربی', 'Gallery on the west wall', 'building', rect(241.3, 55.2, 7, 54.6), 6.6, 'entrance', [249, null, 40], 1.2, 0.05],
      ['terrace', 'سکو و پله‌های بیرون در', 'Terrace and steps outside the gate', 'terrace', rect(235.5, 7.5, 11.6, 95), 1.2, 'entrance', [235, null, 6], -1.5, 0], ['booths', 'اتاقک‌ها و سایبان‌های درون در (نما حدسی)', 'Booths and shades inside the gate (look a guess)', 'building', rect(252, -8, 12, 8), 2.9, 'entrance', [260, null, -3], 1.2, 0],
      ['retaining', 'دیوارهای سنگ لاشه کنار راه', 'Rubble walls along the ways', 'wall', [[274.6, 4], [287, 19.8], [287.6, 19.2], [275.4, 3.6]], 1.3, 'entrance', [272, null, 8], -2.4, 0]].map(([id, fa, en, kind, poly, h, part, pos, yaw, pitch, fly]) => ({ id, name: { fa, en }, kind, floor: 'g', poly, h, built: true, part: 'baqi/' + part, goto: { pos, yaw, pitch, ...(fly ? { fly: true } : {}) } })),
    ...[['north-passage', 'گذر کنار دیوار شمالی', 'Passage along the north wall', 'path', [[242, -76], [400, -124], [400, -118], [242, -70]]], ['north-road', 'خیابان و بریدگی شمال دیوار', 'Road and cutting north of the wall', 'street', [[345, -135], [560, -165], [800, -172], [800, -200], [560, -195], [345, -165]]]].map(([id, fa, en, kind, poly]) => ({ id, name: { fa, en }, kind, floor: 'g', poly, built: false })),
  ],
  paths: PATHS.map(({ w, p }, i) => ({ id: 'way-' + i, name: { fa: 'راه', en: 'Path' }, kind: 'path', floor: 'g', width: w, line: p })),
  sources: ['OpenStreetMap contributors, ODbL 1.0 (way 65541621)', 'Satellite tracing on a metre grid, +/-1 m'],
};
