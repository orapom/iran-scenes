// The site map (src/lib/sitemap/README.md): the mound, its quarters, every dug building room by room, tracks, road and
// museum. Buildings and rooms are the scene's own traced plans (plan/); tracks, road and museum OpenStreetMap's; the
// quarters after the published map (PLAN.md, "Site map"). Update `built` every pass.
import { PLANS } from './plan/index.js';
import { WAYS } from './plan/ways.js';
import { FLATS } from './plan/spoil.js';
import { MUSEUM } from './today/museum.js';
import { CASES } from './today/museum-room.js';
import { RING as VRING, COURT, PARK } from './today/visitor-building.js';
import { PLOT } from './today/walled-house.js';
import { NEAR } from './relief.js';
import { height } from './land/height.js';
const mid = (r) => { let x = 0, z = 0; for (const p of r) { x += p[0]; z += p[1]; } return [+(x / r.length).toFixed(1), +(z / r.length).toFixed(1)]; };
const area = (r) => { let a = 0; for (let i = 0, j = r.length - 1; i < r.length; j = i++) a += r[j][0] * r[i][1] - r[i][0] * r[j][1]; return Math.abs(a / 2); };
const S = (P) => P.map(([x, z]) => [(x * 2.9257 - 2195) * 0.514, (z * 2.9257 - 1819) * 0.514].map((v) => +v.toFixed(0)));
const areas = [
  { id: 'mound', name: { fa: 'تپهٔ شهر سوخته', en: 'The mound' }, kind: 'hill', h: 0.1, poly: S([[600, 30], [830, 20], [1000, 50], [1110, 150], [1200, 200], [1300, 310], [1310, 450], [1300, 560], [1260, 660], [1190, 760], [1100, 830], [1000, 900], [900, 960], [830, 1000], [720, 1060], [700, 1150], [690, 1300], [640, 1420], [500, 1480], [350, 1470], [240, 1400], [210, 1250], [220, 1120], [265, 1020], [280, 900], [310, 780], [400, 690], [480, 640], [540, 500], [545, 400], [590, 340], [590, 180], [580, 90]]), goto: { pos: [250, 60, -380], yaw: 0, pitch: -0.4, fly: true } },
  { id: 'q-east', name: { fa: 'بخش مسکونی شرقی', en: 'Eastern residential area' }, kind: 'area', poly: S([[1090, 340], [1180, 250], [1270, 330], [1285, 450], [1270, 570], [1200, 640], [1110, 560]]), goto: { pos: [742, 34, -110], yaw: 0.5, pitch: -0.5, fly: true } },
  { id: 'q-graves', name: { fa: 'گورستان', en: 'Cemetery' }, kind: 'area', poly: S([[640, 470], [760, 480], [900, 700], [940, 860], [800, 960], [660, 900], [600, 700]]), goto: { pos: [-6, 28, 60], yaw: 0, pitch: -0.5, fly: true } },
  { id: 'q-craft', name: { fa: 'بخش صنعتی (تنها ترانشهٔ ۵)', en: "Craftsmen's quarter (only Trench 5)" }, kind: 'area', built: false, poly: S([[632, 90], [690, 100], [690, 190], [690, 330], [640, 330], [628, 200]]) },
  { id: 'q-monument', name: { fa: 'بخش یادمانی', en: 'Monumental area' }, kind: 'area', poly: S([[770, 90], [990, 120], [1010, 330], [900, 370], [780, 300]]), goto: { pos: [252, 45, -400], yaw: 0, pitch: -0.55, fly: true } },
  { id: 'q-centre', name: { fa: 'بخش مرکزی', en: 'Central quarters' }, kind: 'area', built: false, poly: S([[900, 380], [1080, 350], [1100, 560], [1090, 680], [980, 720], [960, 540], [880, 520]]) },
];
const stand = { b1: [262.2, -451.2, 0.1], b20: [126, -667, 0], a26: [448, -262, 1.4], burnt: [579, 80, 0.6], found: [716, -151, 0.1], pit: [716, -164, 0.1], stairs: [733, -168, 0.1], xh: [692, -146, -1.4], north: [708, -218, Math.PI], b33: [135, -423, 0], w28: [437, -331, 0.9], s20: [160, -624, 0], ridge: [-125, -463, 0], digs: [600, 17, 0], t5: [-143, -774, 0.6], strip: [458, 214, 1.2], cut: [-323, -562, 1.4], cem: [30, -4, 1.5] };
for (const [k, P] of Object.entries(PLANS)) {
  const [x, z, yaw] = stand[k], go = { pos: [x, null, z], yaw, pitch: -0.12 };
  P.dig.filter((d) => area(d) > 30).forEach((poly, i) => areas.push({ id: `${P.id}-${i}`, name: P.name, kind: k === 'cem' ? 'terrace' : 'building', h: 0.6, roof: 'none', poly, goto: i ? { pos: [mid(poly)[0], null, mid(poly)[1]], yaw, pitch: -0.12 } : go, nolabel: i > 0 }));
  P.walls.flatMap((w) => w.slice(1)).filter((r) => area(r) > 3).forEach((poly, i) => { const m = mid(poly); areas.push({ id: `${P.id}-room-${i}`, name: { fa: `اتاق، ${P.name.fa}`, en: `Room, ${P.name.en}` }, kind: 'room', h: 0.4, roof: 'none', poly, nolabel: true, goto: { pos: [m[0], null, m[1]], yaw, pitch: -0.1 } }); });
}
// modern things and what lies beside the digs; then what is known but not built, or not placed
const go = (x, z, yaw, up) => ({ pos: [x, up ? height(x, z, 20) + up : null, z], yaw, pitch: up ? -0.35 : -0.05, ...(up ? { fly: true } : {}) }), sq = (x, z, a, b = a) => [[x - a, z - b], [x + a, z - b], [x + a, z + b], [x - a, z + b]];
const add = (id, fa, en, kind, poly, o = {}) => areas.push({ id, name: { fa, en }, kind, poly, roof: 'none', h: 0.3, ...(o.built === false || o.goto ? {} : { goto: go(mid(poly)[0], Math.max(...poly.map((p) => p[1])) + 5, 0) }), ...o });
add('museum', 'موزه، ساختمان بلند', 'Museum: long building', 'building', MUSEUM.long, { h: 5.2, roof: 'flat', goto: go(742, 836, -1.4) });
add('museum-hall', 'موزه، تالار هشت‌گوش', 'Museum: octagonal hall', 'building', Array.from({ length: 8 }, (_, i) => [MUSEUM.hall[0] + Math.cos(i * Math.PI / 4 + 0.3) * 13.4, MUSEUM.hall[1] + Math.sin(i * Math.PI / 4 + 0.3) * 13.4].map((v) => +v.toFixed(1))), { h: 6, roof: 'cone', goto: go(842, 768, 2.2) });
add('museum-finds', 'تالار یافته‌ها (چیدمان از ما)', 'The room of the finds (its arrangement is ours)', 'hall', Array.from({ length: 8 }, (_, i) => [MUSEUM.hall[0] + Math.cos(i * Math.PI / 4 + 0.3) * 12.8, MUSEUM.hall[1] + Math.sin(i * Math.PI / 4 + 0.3) * 12.8].map((v) => +v.toFixed(1))), { nolabel: true, goto: { pos: [808.6, null, 782.4], yaw: -2.26, pitch: -0.12 } });
for (const c of CASES) add(`find-${c.id}`, c.name.fa, c.name.en, 'room', [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => [+(c.x + a * c.w * 0.6).toFixed(1), +(c.z + b * c.w * 0.6).toFixed(1)]), { nolabel: true, goto: { pos: [+(c.x + Math.sin(c.rot) * 0.92).toFixed(2), null, +(c.z + Math.cos(c.rot) * 0.92).toFixed(2)], yaw: +Math.atan2(Math.sin(c.rot), Math.cos(c.rot)).toFixed(3), pitch: -0.62 } });
add('museum-court', 'موزه، حیاط شش‌گوش', 'Museum: six-sided court', 'court', MUSEUM.court); add('museum-lodge', 'موزه، ساختمان جنوبی', 'Museum: south house', 'building', MUSEUM.lodge, { h: 3.4, roof: 'flat' });
MUSEUM.huts.forEach(([x, z], i) => add(`museum-hut-${i + 1}`, `کلبهٔ ${'۱۲۳۴۵۶'[i]} موزه`, `Museum hut ${i + 1}`, 'building', sq(x, z, 4.4, 3.8), { h: 2.9, roof: 'flat', nolabel: i > 0 }));
add('museum-garden', 'باغ موزه', 'Museum garden', 'garden', MUSEUM.garden, { nolabel: true, goto: go(700, 772, 3.1) }); add('museum-park', 'پارکینگ موزه و سایبان‌ها', 'Museum car park with roofs', 'area', MUSEUM.park, { goto: go(716, 736, 3.1) }); add('museum-yard', 'محوطهٔ خاکی پشت موزه (دیده در تصویر ماهواره‌ای)', 'Fenced ground behind the museum (seen on the satellite)', 'area', MUSEUM.yard, { built: false });
add('museum-inside', 'درون ساختمان بلند موزه', 'Inside the long building of the museum', 'hall', [[776, 812], [786, 812], [777, 850], [767, 848]], { built: false });
add('visitor', 'ساختمان بازدیدکنندگان', 'Visitor building', 'building', VRING, { h: 3.8, roof: 'flat', goto: go(684, 160, 0.1) }); add('visitor-court', 'حیاط ساختمان بازدیدکنندگان', 'Court of the visitor building', 'garden', COURT); add('visitor-park', 'پارکینگ', 'Car park', 'area', PARK, { goto: go(730, 128, 0.6) }); add('visitor-shades', 'سایبان‌های گرد', 'Round sunshades', 'area', [[682, 99], [700, 99], [707.6, 114], [707.6, 125], [701, 125], [700, 116], [688, 116]], { goto: go(680, 104, -1.3) });
add('visitor-south', 'ساختمان کوچک جنوب حیاط (دیده در تصویر ماهواره‌ای)', 'Small building south of the court (seen on the satellite)', 'building', [[677.6, 162], [689, 162], [689, 170], [677.6, 170]], { built: false });
add('plot', 'ساختمان محصور کنار راه (کاربری ناشناخته)', 'Building in a walled plot (use unknown)', 'building', PLOT, { h: 3.4, roof: 'flat', goto: go(500, 690, -0.6) });
add('shelter', 'سایبان کاوش (جای آن برآوردی)', 'Shelter over the dig (place judged)', 'building', [[703.6, -195.4], [711, -196], [711.4, -191.2], [704, -190.6]], { h: 2.2, roof: 'vault' });
add('walkway', 'گذرگاه چوبی ساختمان سوخته', 'Timber walkway of the Burnt Building', 'path', [[567.6, 40], [590.4, 48.2], [590.4, 63], [583.6, 77], [573, 79], [573, 77], [582, 75.4], [588.6, 62], [588.6, 49.6], [567, 41.8]], { goto: go(588, 54, 0.6) });
add('spoil-5', 'خاک‌ریز ترانشهٔ ۵', 'Spoil of Trench 5', 'hill', [[-172, -778], [-165, -802], [-152, -808], [-132, -804], [-133, -768], [-146, -760]], { goto: go(-128, -760, 0.8, 5) }); add('pale-digs', 'خاک‌ریز کاوش‌های شمال شرقی ساختمان ۱', 'Pale digs north-east of Building 1', 'hill', [[302, -528], [312, -531], [327, -513], [323, -509], [306, -518]], { goto: go(300, -510, -0.9) });
add('pink-flat', 'کفهٔ صورتی', 'Bare pink flat', 'area', FLATS[0][0], { goto: go(190, 170, 0.9, 4) }); add('lake-bed', 'بستر خشک دریاچهٔ کهن (گودی میانی، حدودی)', 'Dry bed of the ancient lake (central depression, about)', 'area', [[-60, -640], [40, -660], [100, -560], [90, -400], [40, -300], [-60, -300], [-100, -440]], { goto: go(-10, -430, -1.2, 12) });
// not built, with a place: the Central Quarters (squares map of the report vol. 2, PDF page 22: C, 18-33 m of error on four known digs; nothing of it shows on the satellite image)
add('cq', 'محصورهٔ بخش مرکزی (جای تقریبی، روی زمین پیدا نیست)', 'Walled compound of the Central Quarters (place about; not to be seen on the ground)', 'area', [[262, -262], [328, -267], [336, -180], [270, -173]], { built: false }); add('cq-dig', 'کاوش بخش مرکزی', 'Central Quarters dig, squares SC', 'area', [[296, -224], [350, -224], [350, -206], [312, -206], [312, -182], [296, -182]], { built: false, nolabel: true });
add('w29', 'کارگاه ۲۹ (جای تقریبی)', 'Workshop 29 (place about)', 'area', sq(430, -389, 8), { built: false });
// not built, place not known: listed on the open plain west of the mound, off the site itself
[['کارگاه‌های ۱۸ و ۱۹ (کف آجری)', 'Workshops 18 and 19 (brick pavements)'], ['گمانه‌های ۲۲ تا ۲۵، ۲۷ و ۳۶', 'Test trenches 22-25, 27, 36'], ['اتاق‌های ۲۷ و ۲۸', 'Rooms 27 and 28'], ['اتاق‌های ۸۸ و ۸۸ الف', 'Rooms 88 and 88a'], ['کارگاه‌های ۴، ۱۰ و ۳۵', 'Workshops 4, 10, 35'], ['کارگاه ۵ (سنگ)', 'Workshop 5 (stone)'], ['سایبان‌های دیگر', 'Other shelters named in the nomination file']].forEach(([fa, en], i) => add(`unplaced-${i + 1}`, `${fa}: جای آن را نمی‌دانیم`, `${en}: place not known`, 'area', sq(-640, -300 + i * 44, 34, 16), { built: false }));
for (const a of areas) { a.floor = 'g'; a.built ??= true; }
const clip = (l) => l.filter(([x, z]) => Math.abs(x) < 1400 && Math.abs(z) < 1400);
export const sitemap = {
  meta: { id: 'shahr-e-sukhteh/sitemap', name: { fa: 'نقشهٔ شهر سوخته', en: 'Map of Shahr-e Sukhteh' }, kind: 'sitemap', place: 'shahr-e-sukhteh', made: 'code', sources: ['src/scenes/shahr-e-sukhteh/PLAN.md'] },
  origin: { lat: 30.5953, lon: 61.3264, alt: 478 }, north: 0, floors: [{ id: 'g', name: { fa: 'زمین', en: 'Ground' }, z: 0 }], miniSpan: 120,
  relief: { box: [NEAR.x0 + 60, NEAR.z0 + 60, NEAR.x0 + 2100, NEAR.z0 + 2500], fn: (x, z) => height(x, z, 20) }, areas,
  paths: [...WAYS.roads.map(clip).filter((l) => l.length > 1).map((line, i) => ({ id: `road-${i}`, name: { fa: 'جادهٔ زابل به زاهدان', en: 'Zabol to Zahedan road' }, kind: 'street', floor: 'g', width: 10, line })), ...WAYS.tracks.map((t) => ({ ...t, p: clip(t.p) })).filter((t) => t.p.length > 1).map((t, i) => ({ id: `track-${i}`, name: { fa: 'راه محوطه', en: 'Site track' }, kind: 'path', floor: 'g', width: t.w, line: t.p }))],
  sources: ['OpenStreetMap contributors, ODbL 1.0', 'Published plans and aerial pictures listed in places/shahr-e-sukhteh/SOURCES.md'],
};
