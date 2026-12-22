// The site map (src/lib/sitemap/README.md): the lanes, squares and streets of layout.js, north up, with the neighbours of the
// bazaar that are not built yet. Outlines traced on the satellite image; the shrine and mosques after OpenStreetMap.
import { MOSQUE } from './mosque.js';
import { MARKET } from './market.js';
import { SHRINE } from './mir-abdollah.js';
import { SEMINARY } from './seminary.js';
import { LANES, ALLEYS, STREETS, PLACES, SQ, sq, ROUND } from './layout.js';

const NAME = {
  now: ['بازار نو', 'Bazar-e Now'], 'now-north': ['دنبالهٔ بازار نو به سوی مدرسه', 'Bazar-e Now, towards the seminary'], middle: ['راستهٔ میانی', 'Middle lane'], 'main-1': ['راستهٔ اصلی، بخش میدان', 'Main lane, by the square'], 'main-2': ['راستهٔ اصلی، بخش سفیدکاری‌شده', 'Main lane, whitewashed vaults'],
  'main-3': ['راستهٔ اصلی، بخش سقف فلزی', 'Main lane, metal roof'], 'main-4': ['راستهٔ مسگرها', "Coppersmiths' vaults"], west: ['راستهٔ غربی', 'Western lane'], cross: ['سقف پهن رو به خیابان ابوذر', 'Broad roof to Abuzar Street'], south: ['راستهٔ جنوبی', 'Southern lane'],
  link: ['راستهٔ نمدمال‌ها (جای آن حدسی است)', "Felt makers' lane (its place is inferred)"], abafath: ['بازار اباالفتح', 'Abafath lane'], 'abafath-2': ['طاق‌های بازار اباالفتح', 'Vaults of the Abafath lane'], 'east-1': ['بازار شاه‌حمزه، بخش کهنه', 'Shah Hamzeh lane, the old vaults'], 'east-2': ['بازار شاه‌حمزه، بخش سقف چوبی', 'Shah Hamzeh lane, timber roof'], 'east-3': ['بازار شاه‌حمزه، بخش سفیدکاری‌شده', 'Shah Hamzeh lane, whitewashed vaults'],
};
const strip = (l) => { const q = l.path, h = l.w / 2, S = [0, ...q.corners.flatMap((c) => [c - 1.5, c, c + 1.5]), q.len].filter((s) => s >= 0 && s <= q.len); return [...S.map((s) => q.at(s, -h)), ...S.reverse().map((s) => q.at(s, h))].map((p) => p.map((v) => +v.toFixed(2))); };
const goIn = (l) => { const s = Math.min(3, l.path.len / 4), p = l.path.at(s, 0), d = l.path.dir(s); return { pos: [p[0], 0, p[1]], yaw: Math.atan2(-d[0], -d[1]), pitch: 0.04 }; };
const P = (L) => L.map(([e, n]) => [e, -n]), yawAt = (a, b) => Math.atan2(a[0] - b[0], a[1] - b[1]);
const at = (s, L) => L.map(([a, b]) => { const c = Math.cos(s.yaw), i = Math.sin(s.yaw); return [+(s.x + a * c + b * i).toFixed(1), +(s.z - a * i + b * c).toFixed(1)]; }), rect = (s, x0, x1, z0, z1) => at(s, [[x0, z0], [x1, z0], [x1, z1], [x0, z1]]), before = (s, d, u = 0, turn = 0) => ({ pos: [s.x + d * Math.sin(s.yaw) + u * Math.cos(s.yaw), 0, s.z + d * Math.cos(s.yaw) - u * Math.sin(s.yaw)], yaw: s.yaw + turn, pitch: 0.08 });
const c0 = sq(6, 6), c1 = sq(SQ.mouth, -9);

export const sitemap = {
  meta: { id: 'kazerun-bazaar/sitemap', name: { fa: 'نقشهٔ بازار قدیم کازرون', en: 'Site map of the old bazaar of Kazerun' }, kind: 'sitemap', place: 'kazerun-bazaar', made: 'code', sources: ['places/kazerun-bazaar/NOTES.md#plan'] },
  origin: { lat: 29.6182, lon: 51.6555, alt: 850 }, north: 0, miniSpan: 110, startFloor: 'g',
  floors: [{ id: 'g', name: { fa: 'همکف', en: 'Ground' }, z: 0 }],
  areas: [
    ...LANES.filter((l) => !l.old).map((l) => ({ id: l.id, name: { fa: NAME[l.id][0], en: NAME[l.id][1] }, kind: 'street', floor: 'g', poly: strip(l), built: true, goto: goIn(l), h: 4.6, roof: l.roof.startsWith('vault') ? 'vault' : 'gable', part: l.roof.startsWith('vault') ? 'kazerun-bazaar/vault' : 'kazerun-bazaar/shed' })),
    { id: 'coppersmiths', name: PLACES[0].name, kind: 'court', floor: 'g', poly: PLACES[0].poly, built: true, part: 'kazerun-bazaar/coppersmiths-square', goto: { pos: [c0[0], 0, c0[1]], yaw: yawAt(c0, c1), pitch: 0.06 } },
    { id: 'dyers', name: PLACES[1].name, kind: 'court', floor: 'g', poly: PLACES[1].poly, built: true, goto: { pos: [108, 0, 74], yaw: -0.9, pitch: 0.05 } },
    { id: 'shohada', name: PLACES[2].name, kind: 'court', floor: 'g', poly: PLACES[2].poly, built: true, part: 'kazerun-bazaar/streets', goto: { pos: [-103, 0, -86], yaw: yawAt([-103, -86], ROUND.c), pitch: 0.12 } },
    { id: 'garden', name: { fa: 'باغچهٔ میدان شهدا', en: 'Garden of Shohada Square' }, kind: 'garden', floor: 'g', poly: P([[-158.6, 78], [-166, 87], [-175, 97], [-178, 107], [-176, 113], [-168, 117], [-155, 120], [-140, 120], [-125, 117], [-110, 111], [-101, 104], [-100, 98], [-108, 88], [-125.4, 78], [-128, 69], [-135, 63], [-142, 61.4], [-149, 63], [-156, 69]]), built: true, part: 'kazerun-bazaar/garden', goto: { pos: [-150, 0, -97], yaw: yawAt([-150, -97], ROUND.c), pitch: 0.2 } },
    { id: 'haj-taj', name: { fa: 'مسجد کوچک حاج‌تاج (نمای حدسی)', en: 'Small Haj Taj mosque (front inferred)' }, kind: 'building', floor: 'g', poly: [sq(-14, -0.4), sq(-14, -9), sq(-24, -9), sq(-24, -0.4)], built: true, h: 5.6, roof: 'dome', goto: { pos: [sq(-7, -1)[0], 0, sq(-7, -1)[1]], yaw: yawAt(sq(-7, -1), sq(-14, -4.7)), pitch: 0.1 } },
    { id: 'abafath-shrine', name: { fa: 'امامزاده اباالفتح', en: 'Abafath shrine' }, kind: 'building', floor: 'g', poly: P([[70, 0], [96, 0], [96, -24], [72, -30]]), built: false, h: 7 },
    { id: 'shohada-hall', name: { fa: 'شبستان مسجد شهدا (حدسی)', en: 'Prayer hall of the Shohada mosque (inferred)' }, kind: 'building', floor: 'g', poly: rect(MOSQUE, -12.3, 12.3, -20.4, -MOSQUE.d), built: true, h: 6.1, part: 'kazerun-bazaar/mosque-hall', goto: { pos: [MOSQUE.x - 22.4 * Math.sin(MOSQUE.yaw), 0, MOSQUE.z - 22.4 * Math.cos(MOSQUE.yaw)], yaw: MOSQUE.yaw, pitch: 0.03 } },
    { id: 'shohada-mosque', name: { fa: 'مسجد شهدای بازار', en: 'Shohada mosque of the bazaar' }, kind: 'building', floor: 'g', poly: rect(MOSQUE, -12.3, 12.3, 0, -20.4), built: true, h: 10.2, part: 'kazerun-bazaar/shohada-mosque', goto: { pos: [MOSQUE.x + 13 * Math.sin(MOSQUE.yaw), 0, MOSQUE.z + 13 * Math.cos(MOSQUE.yaw)], yaw: MOSQUE.yaw, pitch: 0.24 } },
    { id: 'shah-hamzeh', name: { fa: 'امامزاده شاه‌حمزه (جای آن حدسی است)', en: 'Shah Hamzeh shrine (its place is inferred)' }, kind: 'building', floor: 'g', poly: P([[172, -4], [196, 14], [210, -8], [186, -24]]), built: false, h: 9 },
    { id: 'seminary', name: { fa: 'مدرسهٔ علمیه و گنبد آن (نماها حدسی است)', en: 'Seminary and its dome (elevations inferred)' }, kind: 'building', floor: 'g', poly: rect(SEMINARY, -25, 25, -21, 21), built: true, h: 7.6, roof: 'dome', part: 'kazerun-bazaar/seminary', goto: before(SEMINARY, 24, 1.8) },
    { id: 'seminary-hall', name: { fa: 'تالار زیر گنبد مدرسه (درون آن حدسی است)', en: "Hall under the seminary's dome (inside inferred)" }, kind: 'hall', floor: 'g', poly: rect(SEMINARY, -24.45, -14.05, -6.5, 3.9), built: true, h: 7.4, roof: 'dome', part: 'kazerun-bazaar/seminary-hall', goto: { pos: rect(SEMINARY, -15.5, 0, 0, 0)[0].reduce((a, v, i) => (a[i * 2] = v, a), [0, 0, 0]), yaw: SEMINARY.yaw + Math.PI / 2, pitch: 0.1 } },
    { id: 'market', name: { fa: 'بازار میوه و تره‌بار سنگ‌فرش', en: 'Sang-farsh fruit and vegetable market' }, kind: 'building', floor: 'g', poly: at(MARKET, [[-8, 0], [43, 0], [43, -14.5], [41.5, -30.5], [24.5, -30.5], [24.5, -14.5], [19, -14.5], [19, -50], [-8, -50]]), built: true, h: 6.1, roof: 'gable', part: 'kazerun-bazaar/market', goto: before(MARKET, 9) },
    { id: 'mir-abdollah', name: { fa: 'امامزاده سید میرعبدالله', en: 'Shrine of Sayyed Mir Abdollah' }, kind: 'building', floor: 'g', poly: rect(SHRINE, -10.4, 6.25, 0, -14), built: true, h: 4.4, roof: 'dome', part: 'kazerun-bazaar/mir-abdollah', goto: before(SHRINE, 3.3, -7, -0.85) },
  ],
  paths: [...STREETS.map((s) => ({ id: s.id, name: s.name, kind: 'street', floor: 'g', line: s.pts, width: s.w })), ...ALLEYS.map((a) => ({ id: a.id, name: { fa: 'کوچه', en: 'Alley' }, kind: 'path', floor: 'g', line: a.pts, width: a.w }))],
  sources: ['Satellite image (traced)', 'OpenStreetMap contributors, ODbL 1.0', 'places/kazerun-bazaar/NOTES.md'],
};
