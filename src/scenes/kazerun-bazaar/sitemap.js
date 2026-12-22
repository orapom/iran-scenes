// The site map (src/lib/sitemap/README.md): the lanes, squares and streets of layout.js, north up, with the neighbours of the
// bazaar that are not built yet. Outlines traced on the satellite image; the shrine and mosques after OpenStreetMap.
import { MOSQUE } from './mosque.js';
import { LANES, ALLEYS, STREETS, PLACES, SQ, sq, ROUND } from './layout.js';

const NAME = {
  now: ['بازار نو', 'Bazar-e Now'], 'now-north': ['دنبالهٔ بازار نو به سوی مدرسه', 'Bazar-e Now, towards the seminary'], middle: ['راستهٔ میانی', 'Middle lane'], 'main-1': ['راستهٔ اصلی، بخش میدان', 'Main lane, by the square'], 'main-2': ['راستهٔ اصلی، بخش سفیدکاری‌شده', 'Main lane, whitewashed vaults'],
  'main-3': ['راستهٔ اصلی، بخش سقف فلزی', 'Main lane, metal roof'], 'main-4': ['راستهٔ مسگرها', "Coppersmiths' vaults"], west: ['راستهٔ غربی', 'Western lane'], cross: ['سقف پهن رو به خیابان ابوذر', 'Broad roof to Abuzar Street'], south: ['راستهٔ جنوبی', 'Southern lane'],
  link: ['راستهٔ نمدمال‌ها (جای آن حدسی است)', "Felt makers' lane (its place is inferred)"], abafath: ['بازار اباالفتح', 'Abafath lane'], 'abafath-2': ['طاق‌های بازار اباالفتح', 'Vaults of the Abafath lane'], 'east-1': ['بازار شاه‌حمزه، بخش کهنه', 'Shah Hamzeh lane, the old vaults'], 'east-2': ['بازار شاه‌حمزه، بخش سقف چوبی', 'Shah Hamzeh lane, timber roof'], 'east-3': ['بازار شاه‌حمزه، بخش سفیدکاری‌شده', 'Shah Hamzeh lane, whitewashed vaults'],
};
const strip = (l) => { const q = l.path, h = l.w / 2, S = [0, ...q.corners.flatMap((c) => [c - 1.5, c, c + 1.5]), q.len].filter((s) => s >= 0 && s <= q.len); return [...S.map((s) => q.at(s, -h)), ...S.reverse().map((s) => q.at(s, h))].map((p) => p.map((v) => +v.toFixed(2))); };
const goIn = (l) => { const s = Math.min(3, l.path.len / 4), p = l.path.at(s, 0), d = l.path.dir(s); return { pos: [p[0], 0, p[1]], yaw: Math.atan2(-d[0], -d[1]), pitch: 0.04 }; };
const P = (L) => L.map(([e, n]) => [e, -n]), yawAt = (a, b) => Math.atan2(a[0] - b[0], a[1] - b[1]);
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
    { id: 'haj-taj', name: { fa: 'مسجد کوچک حاج‌تاج (نمای حدسی)', en: 'Small Haj Taj mosque (front inferred)' }, kind: 'building', floor: 'g', poly: [sq(-14, -0.4), sq(-14, -9), sq(-24, -9), sq(-24, -0.4)], built: true, h: 5.6, roof: 'dome', goto: { pos: [sq(-7, -1)[0], 0, sq(-7, -1)[1]], yaw: yawAt(sq(-7, -1), sq(-14, -4.7)), pitch: 0.1 } },
    { id: 'abafath-shrine', name: { fa: 'امامزاده اباالفتح', en: 'Abafath shrine' }, kind: 'building', floor: 'g', poly: P([[70, 0], [96, 0], [96, -24], [72, -30]]), built: false, h: 7 },
    { id: 'shohada-mosque', name: { fa: 'مسجد شهدای بازار', en: 'Shohada mosque of the bazaar' }, kind: 'building', floor: 'g', poly: P([[-214, 102], [-184, 112], [-178, 88], [-208, 76]]), built: true, h: 10.2, part: 'kazerun-bazaar/shohada-mosque', goto: { pos: [MOSQUE.x + 13 * Math.sin(MOSQUE.yaw), 0, MOSQUE.z + 13 * Math.cos(MOSQUE.yaw)], yaw: MOSQUE.yaw, pitch: 0.24 } },
    { id: 'shah-hamzeh', name: { fa: 'امامزاده شاه‌حمزه (جای آن حدسی است)', en: 'Shah Hamzeh shrine (its place is inferred)' }, kind: 'building', floor: 'g', poly: P([[172, -4], [196, 14], [210, -8], [186, -24]]), built: false, h: 9 },
    { id: 'seminary', name: { fa: 'مدرسهٔ علمیه و گنبد آن', en: 'Seminary and its dome' }, kind: 'building', floor: 'g', poly: P([[194, 312], [214, 322], [224, 300], [204, 291]]), built: false, h: 7, roof: 'dome' },
  ],
  paths: [...STREETS.map((s) => ({ id: s.id, name: s.name, kind: 'street', floor: 'g', line: s.pts, width: s.w })), ...ALLEYS.map((a) => ({ id: a.id, name: { fa: 'کوچه', en: 'Alley' }, kind: 'path', floor: 'g', line: a.pts, width: a.w }))],
  sources: ['Satellite image (traced)', 'OpenStreetMap contributors, ODbL 1.0', 'places/kazerun-bazaar/NOTES.md'],
};
