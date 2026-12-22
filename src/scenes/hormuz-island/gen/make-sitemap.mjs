// Writes ../sitemap.js from island-data.js (OpenStreetMap outlines) and the list of places below: node make-sitemap.mjs
import { writeFileSync } from 'node:fs';
import { COAST, ROADS, AREAS, BUILDINGS, ORIGIN } from '../island-data.js';
const pts = (p) => { const o = []; for (let i = 0; i < p.length; i += 2) o.push([p[i], p[i + 1]]); return o; };
const simp = (P, t) => { if (P.length < 3) return P; const [a, b] = [P[0], P.at(-1)], L = Math.hypot(b[0] - a[0], b[1] - a[1]); let m = 0, k = 0; for (let i = 1; i < P.length - 1; i++) { const d = L < 1e-6 ? Math.hypot(P[i][0] - a[0], P[i][1] - a[1]) : Math.abs((b[0] - a[0]) * (a[1] - P[i][1]) - (a[0] - P[i][0]) * (b[1] - a[1])) / L; if (d > m) { m = d; k = i; } } return m < t ? [a, b] : [...simp(P.slice(0, k + 1), t).slice(0, -1), ...simp(P.slice(k), t)]; };
const S = (P) => P.map(([e, n]) => [Math.round(-n), Math.round(-e)]);   // scene x, z
const ll = (la, lo) => [(lo - ORIGIN.lon) * ORIGIN.ke, (la - ORIGIN.lat) * ORIGIN.kn];
const disc = ([e, n], a, b = a, t = 0) => Array.from({ length: 14 }, (_, i) => { const q = i / 14 * 2 * Math.PI, x = Math.cos(q) * a, y = Math.sin(q) * b; return [e + x * Math.cos(t) - y * Math.sin(t), n + x * Math.sin(t) + y * Math.cos(t)]; });
const way = (id) => pts([...AREAS, ...BUILDINGS].find((a) => a.id === id).p);
// a click: stand at e, n (metres), or fly at height y, looking to a compass bearing
const go = (e, n, bearing, pitch = 0, y = null) => ({ pos: [Math.round(-n), y, Math.round(-e)], yaw: +((90 - bearing) * Math.PI / 180).toFixed(3), pitch, ...(y != null && { fly: true }) });
const A = [];
const add = (id, fa, en, kind, poly, built, goto, o = {}) => A.push({ id, name: { fa, en }, kind, floor: 'g', built, poly: S(poly), ...(built && { goto }), ...o });
const C = pts(COAST);
const flags = JSON.parse(process.argv[2] || '{}');   // {"fort":true,...}: parts built since
add('island', 'جزیرهٔ هرمز', 'Hormuz Island', 'area', simp([...C, C[0]], 14).slice(0, -1), true, go(-600, -560, 0, -0.45, 420), { nolabel: true, fill: '#d9c4ab' });
add('red-beach', 'ساحل سرخ، جای عکس معروف', 'Red Beach, the classic view', 'area', [[-25, -77], [52, -84], [137, -69], [297, -56], [422, -47], [484, -60], [500, -31], [413, -16], [298, -21], [194, -28], [54, -39], [-15, -42]], true, go(130, -50, 82), { fill: '#c9665a' });
add('red-yard', 'محوطهٔ سرخ و غرفه‌ها', 'Red yard and its stalls', 'terrace', [[8, 9], [8, -4], [28, -3], [42, 7], [64, 18], [86, 11], [109, 5], [103, 21], [83, 31], [47, 29], [24, 12]], true, go(20, -2, 60));
add('red-crag', 'صخرهٔ سرخ تیره', 'Maroon crag', 'hill', disc([300, 45], 85, 45), true, go(220, 40, 95, 0.15));
add('yellow-hill', 'تپهٔ اخرایی', 'Ochre hill', 'hill', disc([620, 10], 70, 50), true, go(470, -30, 85, 0.2));
add('white-bay', 'ساحل درهٔ سفید', 'White valley beach', 'area', [[868, -2], [843, 10], [792, 20], [743, 13], [703, -40], [743, -19], [830, 0], [934, -12], [989, -43], [962, -6], [918, 6]], true, go(740, -5, 95));
add('white-valley', 'درهٔ سفید', 'White Valley', 'hill', disc(ll(27.03485, 56.4715), 110, 34), true, go(820, 8, 0, 0.3));
add('headland', 'دماغه و ستون سنگی', 'Headland and its pinnacle', 'hill', disc([1120, -45], 130, 62, 0.15), true, go(1040, -10, 100, 0.2));
add('statues', 'درهٔ مجسمه‌ها', 'Valley of the Statues', 'hill', disc(ll(27.0391, 56.4504), 130, 70, -0.4), true, go(...ll(27.0403, 56.4522), 230));
add('sunset', 'پرتگاه غروب', 'Sunset cliff', 'hill', disc(ll(27.03835, 56.4482), 80, 45, -0.4), true, go(...ll(27.0386, 56.4484), 235));
add('mofannegh', 'ساحل مفنق', 'Mofannegh beach', 'area', disc(ll(27.0404, 56.4349), 140, 40, -0.5), true, go(...ll(27.0405, 56.4350), 120));
add('snowy', 'کوه‌های برفی', 'Snowy mountains', 'hill', disc([-1530, 1300], 380, 85, -0.52), true, go(-1450, 1150, 0, 0.1));
add('rainbow', 'درهٔ رنگین‌کمان', 'Rainbow Valley', 'hill', disc([-2440, 1800], 250, 150, -0.5), true, go(-2440, 1760, 330));
add('rainbow-mts', 'کوه‌های رنگین‌کمان', 'Rainbow Mountains', 'hill', disc(ll(27.0531, 56.4375), 150, 90), true, go(...ll(27.0522, 56.4378), 350));
add('bibi-gol', 'قصر بی‌بی‌گل', 'Bibi Gol Palace', 'hill', disc(ll(27.0565, 56.4232), 90), true, go(...ll(27.0560, 56.4238), 270));
add('salt-caves', 'غارهای نمکی', 'Salt caves', 'hill', disc(ll(27.0536, 56.426), 110, 60), false);
add('salt-goddess', 'الههٔ نمک', 'Goddess of Salt', 'hill', disc(ll(27.0663, 56.4377), 110, 70), true, go(...ll(27.0658, 56.4371), 45));
add('crystal', 'درهٔ کریستال', 'Crystal Valley', 'hill', disc(ll(27.0633, 56.4359), 120, 60), true, go(...ll(27.0633, 56.4353), 90));
add('dome', 'میانهٔ گنبد نمکی', 'Heart of the salt dome', 'hill', disc([-610, 3760], 1150, 950), true, go(-610, 3760, 180, -0.05));
add('saffron', 'درهٔ زعفران', 'Saffron Valley', 'hill', disc(ll(27.0685, 56.482), 200, 130), true, go(...ll(27.0685, 56.482), 200));
add('rainbow-cave', 'غار رنگین‌کمان', 'Rainbow Cave', 'hill', disc(ll(27.045, 56.4836), 70), false);
add('silver-coast', 'ساحل نقره‌ای', 'Silver Coast', 'area', disc(ll(27.0749, 56.498), 70, 200), true, go(...ll(27.0749, 56.4976), 60));
add('black-mountain', 'کوه سیاه', 'Black Mountain', 'hill', disc(ll(27.0633, 56.4999), 130), true, go(...ll(27.0633, 56.499), 90));
add('spanish-beach', 'ساحل اسپانیایی', 'Spanish Beach', 'area', disc(ll(27.0416, 56.4906), 130, 40, 0.5), true, go(...ll(27.0419, 56.4906), 100));
add('environment', 'پاسگاه محیط زیست', 'Environment station', 'building', disc(ll(27.0434, 56.4938), 30), false);
add('khezr', 'قدمگاه خضر نبی', 'Khezr footprint shrine', 'building', disc(ll(27.0799, 56.4893), 40), false);
add('mangrove', 'جنگل حرا', 'Mangrove forest', 'park', way('1174102834'), !!flags.mangrove, go(1700, 5950, 0));
add('majara', 'اقامتگاه ماجرا', 'Majara domes', 'building', way('1327880236'), !!flags.majara, go(-3585, 4138, 270));
add('port', 'اسکلهٔ هرمز', 'Hormuz harbour', 'area', [...way('469134389')], !!flags.port, go(-1700, 6500, 290, -0.2, 26));
add('town', 'شهر هرمز', 'Hormuz town', 'area', way('262112459'), !!flags.town, go(-886, 6563, 20));
add('fort', 'قلعهٔ پرتغالی‌ها', 'Portuguese castle', 'building', [...way('485411136'), ...way('568597531').slice(1)], !!flags.fort, go(-1095, 7440, 180));
add('castle-church', 'کلیسای قلعه', 'Castle church', 'hall', [[-1096.8, 7363.4], [-1102.4, 7373], [-1120.8, 7362.3], [-1115.2, 7352.7]], true, { ...go(-1112, 7361.5, 60, 0.05), level: 'church' }, { floor: 'church' });
add('castle-cistern', 'آب‌انبار قلعه', 'Castle cistern', 'hall', [[-1078, 7322], [-1080.7, 7328.5], [-1094.5, 7322.7], [-1091.8, 7316.2]], true, { ...go(-1082, 7323.8, 247, 0.05), level: 'cistern' }, { floor: 'cistern' });
const P = ROADS.filter((r) => /tertiary|unclassified|track|service|footway/.test(r.k)).map((r) => ({ id: 'w' + r.id, name: { fa: 'راه', en: r.k === 'tertiary' ? 'Ring road' : 'Track' }, kind: r.k.startsWith('tertiary') ? 'street' : 'path', floor: 'g', line: S(simp(pts(r.p), 4)) }));
const J = (o) => JSON.stringify(o).replace(/"(\w+)":/g, '$1: ').replace(/"/g, "'").replace(/,(?=\w+: )/g, ', ');
writeFileSync(new URL('../sitemap.js', import.meta.url), `// The site map of Hormuz Island (src/lib/sitemap/README.md): the whole island, north up. Made by gen/make-sitemap.mjs from
// OpenStreetMap's coast, roads and outlines and the elevations' relief; edit that script, not this file. Every scene metre is
// a true metre: x = south, z = west of 27.0342 N 56.4632 E. The land is all there to walk; \`built: false\` marks what still
// waits for its buildings, trees or caves.
export const sitemap = {
  meta: { id: 'hormuz-island/sitemap', name: { fa: 'نقشهٔ جزیرهٔ هرمز', en: 'Site map of Hormuz Island' }, kind: 'sitemap', place: 'hormuz-island', made: 'code', sources: ['places/hormuz-island/SOURCES.md', 'places/hormuz-island/NOTES.md#terrain'] },
  origin: { lat: ${ORIGIN.lat}, lon: ${ORIGIN.lon}, alt: 0 },
  north: 90,   // the scene's -z axis looks due east
  floors: [{ id: 'church', name: { fa: 'کلیسای قلعه', en: 'Castle church' }, z: -1 }, { id: 'cistern', name: { fa: 'آب‌انبار قلعه', en: 'Castle cistern' }, z: -0.5 }, { id: 'g', name: { fa: 'جزیره', en: 'Island' }, z: 0 }],
  startFloor: 'g',
  miniSpan: 700,
  areas: [
${A.map((a) => '    ' + J(a) + ',').join('\n')}
  ],
  paths: [
${P.map((a) => '    ' + J(a) + ',').join('\n')}
  ],
  sources: ['OpenStreetMap contributors, ODbL 1.0', 'Copernicus DEM GLO-30'],
};
`);
