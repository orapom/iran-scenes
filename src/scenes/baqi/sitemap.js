// The site map of Al-Baqi today, from plan.js (OpenStreetMap outline; paths and enclosures read from satellite).
import { OUTLINE, POLES, PATHS, ENCLOSURES, IMAMS, GATE } from './plan.js';
const rect = (x, z, w, d) => [[x - w / 2, z - d / 2], [x + w / 2, z - d / 2], [x + w / 2, z + d / 2], [x - w / 2, z + d / 2]];
const N = [['daughters', 'قبور دختران پیامبر', 'Daughters of the Prophet'], ['wives', 'قبور همسران پیامبر', 'Wives of the Prophet'], ['aqil', 'قبور عقیل و عبدالله بن جعفر', 'Aqil and Abdullah ibn Ja\'far'],
  ['ibrahim', 'قبر ابراهیم', 'Ibrahim'], ['harra', 'قبور شهدای حره', 'Martyrs of al-Harra'], ['halimah', 'قبر حلیمه', 'Halimah'], ['uthman', 'قبر عثمان', 'Uthman'], ['unnamed', 'محوطهٔ ناشناخته', 'Unidentified enclosure']];
export const sitemap = {
  meta: { id: 'baqi/sitemap', name: { fa: 'نقشهٔ بقیع', en: 'Map of Al-Baqi' }, kind: 'sitemap', place: 'baqi', made: 'code', sources: ['src/scenes/baqi/PLAN.md'] },
  origin: { lat: 24.4672, lon: 39.6111, alt: 600 }, north: 0, miniSpan: 160,
  floors: [{ id: 'g', name: { fa: 'همکف', en: 'Ground' }, z: 0 }],
  areas: [
    { id: 'field', name: { fa: 'جنت‌البقیع', en: 'Al-Baqi cemetery' }, kind: 'area', floor: 'g', poly: OUTLINE, built: true, part: 'baqi/terrain', goto: { pos: [345, null, 16], yaw: 1.3, pitch: 0 } },
    { id: 'imams', name: { fa: 'قبور چهار امام', en: 'Graves of the four Imams' }, kind: 'area', floor: 'g', h: 1.9, built: true, part: 'baqi/imams-enclosure', goto: { pos: [281, null, 27], yaw: -1.57, pitch: -0.15 },
      poly: [...Array(8)].map((_, i) => { const a = Math.PI / 8 + i * Math.PI / 4, r = IMAMS.across / 2 / Math.cos(Math.PI / 8); return [IMAMS.x + r * Math.cos(a), IMAMS.z + r * Math.sin(a)]; }) },
    ...ENCLOSURES.map(([x, z, w, d], i) => ({ id: N[i][0], name: { fa: N[i][1], en: N[i][2] }, kind: 'area', floor: 'g', h: 0.4, poly: rect(x, z, w, d), built: true, goto: { pos: [x, null, z + d / 2 + 2.5], yaw: 0, pitch: -0.3 } })),
    { id: 'gate', name: { fa: 'در غربی', en: 'West gate' }, kind: 'gate', floor: 'g', h: 5, poly: rect(GATE.x, GATE.z, 3, 13), built: true, goto: { pos: [250, null, 1.5], yaw: -1.57, pitch: 0 } },
    { id: 'lamp-poles', name: { fa: 'تیرهای بلند چراغ', en: 'The tall lamp poles' }, kind: 'area', floor: 'g', h: 22, nolabel: true, built: true, part: 'baqi/lamp-poles', poly: [...POLES.map(([x, z]) => [x, z - 1.5]), ...[...POLES].reverse().map(([x, z]) => [x, z + 1.5])], goto: { pos: [430, null, -112], yaw: 0, pitch: 0.45 } },
    { id: 'malik', name: { fa: 'قبور مالک و نافع', en: 'Malik and Nafi' }, kind: 'area', floor: 'g', h: 0.4, poly: rect(300, -34, 5, 5), built: false },
    { id: 'service', name: { fa: 'ساختمان خدمات', en: 'Service building' }, kind: 'building', floor: 'g', h: 10, poly: [[255, 103], [300, 100], [318, 150], [252, 160]], built: false },
  ],
  paths: PATHS.map(({ w, p }, i) => ({ id: 'way-' + i, name: { fa: 'راه', en: 'Path' }, kind: 'path', floor: 'g', width: w, line: p })),
  sources: ['OpenStreetMap contributors, ODbL 1.0 (way 65541621)', 'Satellite tracing on a metre grid, +/-1 m'],
};
