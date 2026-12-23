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
    { id: 'gate', name: { fa: 'در غربی (تنها دو پایه)', en: 'West gate (two piers only)' }, kind: 'gate', floor: 'g', h: 5, poly: rect(GATE.x, GATE.z, 3, 13), built: true, goto: { pos: [250, null, 1.5], yaw: -1.57, pitch: 0 } },
    { id: 'lamp-poles', name: { fa: 'تیرهای بلند چراغ', en: 'The tall lamp poles' }, kind: 'area', floor: 'g', h: 22, nolabel: true, built: true, part: 'baqi/lamp-poles', poly: [...POLES.map(([x, z]) => [x, z - 1.5]), ...[...POLES].reverse().map(([x, z]) => [x, z + 1.5])], goto: { pos: [430, null, -112], yaw: 0, pitch: 0.45 } },
    { id: 'malik', name: { fa: 'محوطه‌ای که به مالک و نافع نسبت می‌دهند', en: 'Enclosure attributed to Malik and Nafi' }, kind: 'area', floor: 'g', h: 0.4, poly: rect(301, -31, 6, 7), built: false },
...[['service', 'غسالخانه و دفترها', 'House for washing the dead, with offices', 'building', [[252, 118], [268, 102], [282, 104], [298, 118], [320, 150], [306, 162], [256, 162]]], ['yard', 'حیاط و سایبان خودروها', 'Yard with car shades', 'area', [[243, 70], [300, 82], [348, 140], [348, 166], [243, 166]]],
      ['forecourt', 'محوطهٔ سنگ‌فرش ورودی', 'Paved forecourt', 'court', rect(256, 36, 12, 63)], ['west-building', 'بنای کنار دیوار غربی', 'Building by the west wall', 'building', rect(240, 55, 6, 54)], ['ramps', 'شیب‌راه‌ها و پله‌های بیرون دیوار', 'Ramps and stairs outside the wall', 'stair', rect(231, 22, 5, 68)], ['booths', 'سایبان و اتاقک‌های درون در', 'Shade and booths inside the gate', 'building', rect(255, -7, 9, 4)],
      ['retaining', 'دیوارهای پله‌ای کنار راه', 'Stepped retaining walls', 'wall', rect(271, 2, 16, 4)], ['north-passage', 'گذر کنار دیوار شمالی', 'Passage along the north wall', 'path', [[242, -76], [400, -124], [400, -118], [242, -70]]], ['path-300', 'راه کوتاه شمالی', 'Short northern path', 'path', [[295, -82], [299, -82], [308, -38], [304, -38]]], ['north-road', 'خیابان و بریدگی شمال دیوار', 'Road and cutting north of the wall', 'street', [[345, -135], [560, -165], [800, -172], [800, -200], [560, -195], [345, -165]]]]
      .map(([id, fa, en, kind, poly]) => ({ id, name: { fa, en }, kind, floor: 'g', poly, built: false })),
  ],
  paths: PATHS.map(({ w, p }, i) => ({ id: 'way-' + i, name: { fa: 'راه', en: 'Path' }, kind: 'path', floor: 'g', width: w, line: p })),
  sources: ['OpenStreetMap contributors, ODbL 1.0 (way 65541621)', 'Satellite tracing on a metre grid, +/-1 m'],
};
