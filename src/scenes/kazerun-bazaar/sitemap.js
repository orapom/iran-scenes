// The site map (src/lib/sitemap/README.md): the lanes, squares and streets of layout.js, north up, with the neighbours of the
// bazaar that are not built yet. Outlines traced on the satellite image; the shrine and mosques after OpenStreetMap.
import { MOSQUE } from './mosque.js';
import { ISLES, BB, GG } from './north-street.js';
import { OUTLINE as BALUSTRADE } from './balustrade-house.js';
import { MARKET, FOOT } from './market.js';
import { SHRINE } from './mir-abdollah.js';
import { SEMINARY } from './seminary.js';
import { BM, toWorld } from './bazaar-mosque.js';
import { HO, toWorld as inHo } from './hosseiniyeh.js';
import { LANES, ALLEYS, STREETS, PLACES, SQ, sq, ROUND, beWorld } from './layout.js';

const NAME = {
  now: ['بازار نو', 'Bazar-e Now'], 'now-north': ['دنبالهٔ بازار نو به سوی مدرسه', 'Bazar-e Now, towards the seminary'], middle: ['راستهٔ میانی', 'Middle lane'], 'main-1': ['راستهٔ اصلی، بخش میدان', 'Main lane, by the square'], 'main-2': ['راستهٔ اصلی، بخش سفیدکاری‌شده', 'Main lane, whitewashed vaults'],
  'main-3': ['راستهٔ اصلی، بخش سقف فلزی', 'Main lane, metal roof'], 'main-4': ['راستهٔ مسگرها', "Coppersmiths' vaults"], west: ['راستهٔ غربی', 'Western lane'], cross: ['سقف پهن رو به خیابان ابوذر', 'Broad roof to Abuzar Street'], south: ['راستهٔ جنوبی', 'Southern lane'],
  'brothers-1': ['گذر سرپوشیدهٔ یکم میان راستهٔ غربی و اصلی (شاید بازار برادران)', 'First roofed passage between the western and main lanes (perhaps the Baradaran bazaar)'], 'brothers-2': ['گذر سرپوشیدهٔ دوم میان راستهٔ غربی و اصلی', 'Second roofed passage between the western and main lanes'], 'brothers-3': ['گذر میان آن دو', 'Passage between the two'], 'berlian-passage': ['گذر برلیان', 'Berlian passage'],
  link: ['راستهٔ نمدمال‌ها (جای آن حدسی است)', "Felt makers' lane (its place is inferred)"], abafath: ['بازار اباالفتح', 'Abafath lane'], 'abafath-2': ['طاق‌های بازار اباالفتح', 'Vaults of the Abafath lane'], 'east-1': ['بازار شاه‌حمزه، بخش کهنه', 'Shah Hamzeh lane, the old vaults'], 'east-2': ['بازار شاه‌حمزه، بخش سقف چوبی', 'Shah Hamzeh lane, timber roof'], 'east-3': ['بازار شاه‌حمزه، بخش سفیدکاری‌شده', 'Shah Hamzeh lane, whitewashed vaults'],
};
const strip = (l) => { const q = l.path, h = l.w / 2, S = [0, ...q.corners.flatMap((c) => [c - 1.5, c, c + 1.5]), q.len].filter((s) => s >= 0 && s <= q.len); return [...S.map((s) => q.at(s, -h)), ...S.reverse().map((s) => q.at(s, h))].map((p) => p.map((v) => +v.toFixed(2))); };
const goIn = (l) => { const s = Math.min(3, l.path.len / 4), p = l.path.at(s, 0), d = l.path.dir(s); return { pos: [p[0], 0, p[1]], yaw: Math.atan2(-d[0], -d[1]), pitch: 0.04 }; };
const P = (L) => L.map(([e, n]) => [e, -n]), yawAt = (a, b) => Math.atan2(a[0] - b[0], a[1] - b[1]);
const at = (s, L) => L.map(([a, b]) => { const c = Math.cos(s.yaw), i = Math.sin(s.yaw); return [+(s.x + a * c + b * i).toFixed(1), +(s.z - a * i + b * c).toFixed(1)]; }), rect = (s, x0, x1, z0, z1) => at(s, [[x0, z0], [x1, z0], [x1, z1], [x0, z1]]), before = (s, d, u = 0, turn = 0) => ({ pos: [s.x + d * Math.sin(s.yaw) + u * Math.cos(s.yaw), 0, s.z + d * Math.cos(s.yaw) - u * Math.sin(s.yaw)], yaw: s.yaw + turn, pitch: 0.08 });
// what stands there in the real place and is not built yet, from the satellite image and OpenStreetMap [east, north]
const MISSING = [
  ['zeytoun', 'مجتمع تجاری زیتون', 'Zeytoun shopping complex', 'building', [[4, 84], [40, 116], [62, 93], [27, 60]], 8],
  ['berlian-north', 'مجتمع تجاری برلیان، بخش شمال‌شرقی', 'Berlian shopping complex, north-eastern part', 'building', [[1, 143], [24, 119], [56, 136], [27, 172]], 8],
  ['block-west', 'بنای جدا میان راستهٔ غربی و راستهٔ اصلی (نام نامعلوم)', 'Free-standing block between the western and main lanes (name unknown)', 'building', [[-83, 32], [-71, 42], [-51, 23], [-62, 13]], 5],
];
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
    { id: 'haj-taj', name: { fa: 'مسجد کوچک حاج‌تاج (فقط نما، حدسی)', en: 'Small Haj Taj mosque (front only, inferred)' }, kind: 'building', floor: 'g', poly: [sq(-14, -0.4), sq(-14, -9), sq(-24, -9), sq(-24, -0.4)], built: true, h: 5.6, roof: 'dome', goto: { pos: [sq(-7, -1)[0], 0, sq(-7, -1)[1]], yaw: yawAt(sq(-7, -1), sq(-14, -4.7)), pitch: 0.1 } },
    { id: 'bazaar-mosque', name: { fa: 'مسجد بازار (نما و درون حدسی)', en: 'Bazaar Mosque (elevations and inside inferred)' }, kind: 'building', floor: 'g', poly: rect(BM, -8.5, 16.3, -13.5, 9.5), built: true, h: 5.6, roof: 'dome', part: 'kazerun-bazaar/bazaar-mosque', goto: { pos: [toWorld(9, -8)[0], 0, toWorld(9, -8)[1]], yaw: BM.yaw + 2.2, pitch: 0.08 } },
    { id: 'bazaar-hall', name: { fa: 'تالار بزرگ کنار مسجد بازار (فقط بیرون، نما حدسی)', en: 'Large hall beside the Bazaar Mosque (outside only, elevations inferred)' }, kind: 'building', floor: 'g', poly: rect(BM, 19.6, 41, -11.2, 14), built: true, h: 7.4, part: 'kazerun-bazaar/bazaar-hall', goto: { pos: [toWorld(24, -16)[0], 0, toWorld(24, -16)[1]], yaw: BM.yaw + Math.PI, pitch: 0.1 } },
    { id: 'hosseiniyeh', name: { fa: 'حسینیهٔ بازار (نما و درون حدسی)', en: 'Hosseiniyeh of the bazaar (elevations and inside inferred)' }, kind: 'building', floor: 'g', poly: rect(HO, -17, 17, -8, 8), built: true, h: 7, part: 'kazerun-bazaar/hosseiniyeh', goto: { pos: [inHo(4, 4)[0], 0, inHo(4, 4)[1]], yaw: HO.yaw + 1.8, pitch: 0.06 } },
    { id: 'hosseiniyeh-yard', name: { fa: 'حیاط حسینیه', en: 'Yard of the hosseiniyeh' }, kind: 'court', floor: 'g', poly: rect(HO, -15.5, 14, 8, 17.5), built: true, goto: { pos: [inHo(0, 16)[0], 0, inHo(0, 16)[1]], yaw: HO.yaw, pitch: 0.1 } },
    { id: 'hosseiniyeh-square', name: PLACES.find((p) => p.id === 'hosseiniyeh-square').name, kind: 'court', floor: 'g', poly: PLACES.find((p) => p.id === 'hosseiniyeh-square').poly, built: true, part: 'kazerun-bazaar/hosseiniyeh-square', goto: { pos: [143, 0, -13], yaw: 1.4, pitch: 0.05 } },
    { id: 'abuzar-parking', name: PLACES.find((p) => p.id === 'abuzar-parking').name, kind: 'court', floor: 'g', poly: PLACES.find((p) => p.id === 'abuzar-parking').poly, built: true, part: 'kazerun-bazaar/car-park', goto: { pos: [-90, 0, 44], yaw: 1.7, pitch: 0 } },
    ...ISLES.map((poly, k) => ({ id: `kheyrat-island-${k + 1}`, name: { fa: `باغچهٔ سه‌گوش شمال میدان، ${k ? 'دوم' : 'یکم'}`, en: `Planted triangle north of the square, ${k + 1}` }, kind: 'garden', floor: 'g', poly, built: true, part: 'kazerun-bazaar/north-street', goto: { pos: [-116, 0, -121], yaw: yawAt([-116, -121], poly[0]), pitch: 0 } })),
    { id: 'north-corner', name: { fa: 'ساختمان نبش خیابان شهدای شمالی (فقط بیرون)', en: 'Corner building of North Shohada Street (outside only)' }, kind: 'building', floor: 'g', poly: BB, built: true, h: 10.9, part: 'kazerun-bazaar/north-street', goto: { pos: [-92, 0, -146], yaw: yawAt([-92, -146], [-104, -157.5]), pitch: 0.2 } },
    { id: 'glass-block', name: { fa: 'بنای شیشه‌ای در دست ساخت (فقط بیرون)', en: 'Glass block under construction (outside only)' }, kind: 'building', floor: 'g', poly: GG, built: true, h: 19, part: 'kazerun-bazaar/north-street', goto: { pos: [-54, 0, -172], yaw: yawAt([-54, -172], [-66, -181]), pitch: 0.3 } },
    { id: 'berlian', name: { fa: 'مجتمع تجاری برلیان، دو تالار نورگیردار (درون آن حدسی است)', en: 'Berlian shopping complex, the two skylit halls (inside inferred)' }, kind: 'building', floor: 'g', poly: [beWorld(-12.5, -15.8), beWorld(12.5, -15.8), beWorld(12.5, 15.8), beWorld(-12.5, 15.8)], built: true, h: 8.6, part: 'kazerun-bazaar/berlian', goto: { pos: [beWorld(-10, -6.4)[0], 0, beWorld(-10, -6.4)[1]], yaw: yawAt(beWorld(-10, -6.4), beWorld(10, -5)), pitch: 0.12 } },
    ...MISSING.map(([id, fa, en, kind, L, h]) => ({ id, name: { fa, en }, kind, floor: 'g', poly: P(L), built: false, ...(h ? { h } : {}) })),
    { id: 'abafath-shrine', name: { fa: 'امامزاده اباالفتح (یحیی)', en: 'Abafath shrine (Yahya)' }, kind: 'building', floor: 'g', poly: P([[70, 0], [96, 0], [96, -24], [72, -30]]), built: false, h: 7 },
    { id: 'shohada-hall', name: { fa: 'شبستان مسجد شهدا (حدسی)', en: 'Prayer hall of the Shohada mosque (inferred)' }, kind: 'building', floor: 'g', poly: rect(MOSQUE, -12.3, 12.3, -20.4, -MOSQUE.d), built: true, h: 6.1, part: 'kazerun-bazaar/mosque-hall', goto: { pos: [MOSQUE.x - 22.4 * Math.sin(MOSQUE.yaw), 0, MOSQUE.z - 22.4 * Math.cos(MOSQUE.yaw)], yaw: MOSQUE.yaw, pitch: 0.03 } },
    { id: 'shohada-mosque', name: { fa: 'مسجد شهدای بازار', en: 'Shohada mosque of the bazaar' }, kind: 'building', floor: 'g', poly: rect(MOSQUE, -12.3, 12.3, 0, -20.4), built: true, h: 10.2, part: 'kazerun-bazaar/shohada-mosque', goto: { pos: [MOSQUE.x + 13 * Math.sin(MOSQUE.yaw), 0, MOSQUE.z + 13 * Math.cos(MOSQUE.yaw)], yaw: MOSQUE.yaw, pitch: 0.24 } },
    { id: 'shah-hamzeh', name: { fa: 'امامزاده شاه‌حمزه (جای آن حدسی است)', en: 'Shah Hamzeh shrine (its place is inferred)' }, kind: 'building', floor: 'g', poly: P([[172, -4], [196, 14], [210, -8], [186, -24]]), built: false, h: 9 },
    { id: 'seminary', name: { fa: 'مدرسهٔ علمیه و گنبد آن (نماها حدسی است)', en: 'Seminary and its dome (elevations inferred)' }, kind: 'building', floor: 'g', poly: rect(SEMINARY, -25, 25, -21, 21), built: true, h: 7.6, roof: 'dome', part: 'kazerun-bazaar/seminary', goto: before(SEMINARY, 24, 1.8) },
    { id: 'seminary-hall', name: { fa: 'تالار زیر گنبد مدرسه (درون آن حدسی است)', en: "Hall under the seminary's dome (inside inferred)" }, kind: 'hall', floor: 'g', poly: rect(SEMINARY, -24.45, -14.05, -6.5, 3.9), built: true, h: 7.4, roof: 'dome', part: 'kazerun-bazaar/seminary-hall', goto: { pos: rect(SEMINARY, -15.5, 0, 0, 0)[0].reduce((a, v, i) => (a[i * 2] = v, a), [0, 0, 0]), yaw: SEMINARY.yaw + Math.PI / 2, pitch: 0.1 } },
    { id: 'balustrade-house', name: { fa: 'خانهٔ نرده‌دار کنار میدان‌بار (فقط بیرون)', en: 'House with a balustrade (outside only)' }, kind: 'building', floor: 'g', poly: BALUSTRADE, built: true, h: 8, part: 'kazerun-bazaar/balustrade-house', goto: { pos: [-121, 0, -22], yaw: yawAt([-121, -22], [-132, -6]), pitch: 0.18 } },
    { id: 'market', name: { fa: 'بازار میوه و تره‌بار سنگ‌فرش', en: 'Sang-farsh fruit and vegetable market' }, kind: 'building', floor: 'g', poly: at(MARKET, FOOT), built: true, h: 6.1, roof: 'gable', part: 'kazerun-bazaar/market', goto: before(MARKET, 9) },
    { id: 'mir-abdollah', name: { fa: 'امامزاده سید میرعبدالله (فقط بیرون)', en: 'Shrine of Sayyed Mir Abdollah (outside only)' }, kind: 'building', floor: 'g', poly: rect(SHRINE, -10.4, 6.25, 0, -14), built: true, h: 4.4, roof: 'dome', part: 'kazerun-bazaar/mir-abdollah', goto: before(SHRINE, 3.3, -7, -0.85) },
  ],
  paths: [...STREETS.map((s) => ({ id: s.id, name: s.name, kind: 'street', floor: 'g', line: s.pts, width: s.w })), ...ALLEYS.map((a) => ({ id: a.id, name: { fa: 'کوچه', en: 'Alley' }, kind: 'path', floor: 'g', line: a.pts, width: a.w }))],
  sources: ['Satellite image (traced)', 'OpenStreetMap contributors, ODbL 1.0', 'places/kazerun-bazaar/NOTES.md'],
};
