// The site map of Bishapur (format: src/lib/sitemap/README.md): the walled city between the Shapur river, the road and
// the plain, north up, in the scene's own metres (x east, z south, the origin between the two columns). The palace
// quarter is the published plan the scene is built from (palace/plan.js, f266 and b061), room by room; the outline of the
// site, the mosque, the rampart, the museum, the tracks and the road are OpenStreetMap's. The scene's temple and palace
// stand ~6 m S of OpenStreetMap's outlines (NOTES.md, "Site map"): a gap in the scene. The streets, the wall and the gates are the scene's own
// (outline.js: read off the satellite picture); they stand in the complete state, today only their lines in the ground.
// Update the `built` flags every pass, in the same commit as the scene.
import { SCARP, RELIEFS, along, THREAD, STREAM, PATH_N, ROAD, HIGHWAY, WEIR, CAUSEWAY, PIPE, ORCHARD } from './gorge/plan.js';
import { WALLS as FW, TERRACE } from './fortress/plan.js';
import { COURSE, WEST, TRACKS } from './bank/course.js';
import { FLOORS, northRooms, DIG_N, xz as rxz } from './rooms/plan.js';
import { SQUARE, WELL } from './city/plan.js';
import { MAD, CORNERS, POST, BLK, FLOOR } from './neighbours/plan.js';
import { US, VS, MAINU, MAINV, mainU, RING, WALL, GATES, inPoly, xz } from './outline.js';
const G = 35 * Math.PI / 180, C = Math.cos(G), S = Math.sin(G), r1 = (v) => +v.toFixed(1), rad = (b) => +(-b * Math.PI / 180).toFixed(3);
// from a frame turned with the palace grid (x NE, z SE) to the scene; a rectangle there; a place to stand looking along a grid bearing
const at = (o, x, z) => [r1(o[0] + x * C + z * S), r1(o[1] - x * S + z * C)];
const box = (o, x0, z0, x1, z1) => [at(o, x0, z0), at(o, x1, z0), at(o, x1, z1), at(o, x0, z1)];
const pts = (o, l) => l.map(([x, z]) => at(o, x, z));
const PAL = [519.9, -168.8], TEM = [476, -196], NE = 55, SE = 145, SW = 235, NW = 325;
const foot = (o, x, z, b, pitch = 0.02) => { const p = at(o, x, z); return { pos: [p[0], null, p[1]], yaw: rad(b), pitch }; };
const madAt = (u, v) => { const [x, z] = MAD.at(u, v); return [r1(x), FLOOR, r1(z)]; };
const fly = (x, y, z, b, pitch) => ({ pos: [x, y, z], yaw: rad(b), pitch, fly: true });
const oct = (x, z, r) => Array.from({ length: 8 }, (_, k) => [r1(x + r * Math.cos((k + 0.5) * Math.PI / 4)), r1(z + r * Math.sin((k + 0.5) * Math.PI / 4))]);
// the blocks of rooms round the columns, as city.js lays them: rows of rooms along bearing 160, each room along 70
const U = [Math.sin(70 * Math.PI / 180), -Math.cos(70 * Math.PI / 180)], V = [Math.sin(160 * Math.PI / 180), -Math.cos(160 * Math.PI / 180)];

// a street line's stretches inside the walls, 12 m clear of them
const inside = (f, a, b) => { const o = []; let s = null, e = null; for (let t = a; t <= b; t += 4) { const p = f(t), k = inPoly(RING, p[0], p[1]) && !(p[0] > 430 && p[0] < 668 && p[1] > 66 && p[1] < 236); if (k) { s ??= t; e = t; } else if (s !== null) { o.push([s, e]); s = null; } } if (s !== null) o.push([s, e]); return o.filter(([p, q]) => q - p > 40).map((r) => r.map((t) => xz(...f(t)).map(r1))); };
const streets = [...US.map((u) => [u, u === MAINU ? (t) => [mainU(t), t] : (t) => [u, t], -560, 600, 'u']), ...VS.map((v) => [v, (t) => [t, v], -795, 700, 'v'])].flatMap(([c, f, a, b, k]) => inside(f, a, b).map((line, i) => { const main = c === (k === 'u' ? MAINU : MAINV); return { id: `street-${k}${c}-${i}`, name: main ? (k === 'u' ? { fa: 'خیابان اصلی به سوی پل', en: 'Main street towards the bridge' } : { fa: 'خیابان از دروازهٔ جنوب غربی (در بودنش تردید هست)', en: 'Street from the SW gate (doubted)' }) : { fa: 'خیابان شهر (خط آن روی زمین)', en: 'City street (its line in the ground)' }, kind: 'street', floor: '*', width: main ? 11 : 5.5, line }; }));
const gateAt = (id) => { const g = GATES.find((q) => q.id === id), [x, z] = xz(...g.at); return [r1(x), r1(z)]; };
const sq = ([x, z], r) => box([x, z], -r, -r, r, r);

// Tang-e Chogan: the gorge's own plan (gorge/plan.js). A relief's place on the map is its panel, seen from above; until it is carved it is
// grey, "not built yet". One stands before each by its board: the places are areas of their own, built, to click
const panelAt = (r, o0, o1, e = 0) => { const t = along(r), k = r.w / 2 + e; return [[-k, o0], [k, o0], [k, o1], [-k, o1]].map(([u, o]) => [r1(r.at[0] + t[0] * u + r.n[0] * o), r1(r.at[1] + t[1] * u + r.n[1] * o)]); };
const REL = [['شاپور یکم، تاج‌گیری', 'Shapur I, investiture'], ['شاپور یکم، پیروزی بر رومیان', 'Shapur I, triumph over Rome'], ['شاپور یکم، پیروزی در پنج ردیف', 'Shapur I, triumph in five rows'], ['بهرام دوم و فرستادگان عرب (پس از ۲۷۶ م)', 'Bahram II, Arab envoys (after AD 276)'], ['بهرام یکم، تاج‌گیری (۲۷۳ تا ۲۷۶ م)', 'Bahram I, investiture (AD 273-276)'], ['شاپور دوم بر تخت (سدهٔ چهارم)', 'Shapur II enthroned (4th century)']], NUM = ['یکم', 'دوم', 'سوم', 'چهارم', 'پنجم', 'ششم'];
const CARVED = new Set([2, 3]);   // the panels whose figures are carved
const STAND = [7.5, 9.5, 11, 9.5, 11, 13], line = (P) => P.map(([x, z]) => [r1(x), r1(z)]);
const gorgeAreas = RELIEFS.flatMap((r, i) => { const o = STAND[i], b = Math.atan2(r.n[0], r.n[1]), pos = [r1(r.at[0] + r.n[0] * o), null, r1(r.at[1] + r.n[1] * o)];
  return [{ id: 'relief-' + r.id, name: { fa: 'نقش‌برجستهٔ ' + NUM[i] + ': ' + REL[i][0], en: `Relief ${r.id}: ${REL[i][1]}` }, kind: 'area', floor: 'g', built: CARVED.has(r.id), part: 'bishapur/relief-' + r.id, poly: panelAt(r, -3.5, 0), ...(CARVED.has(r.id) ? { goto: { pos, yaw: +b.toFixed(3), pitch: r.id === 3 ? 0.36 : 0.12, level: 'gorge' } } : {}) },
    { id: 'before-relief-' + r.id, name: { fa: 'جلوی نقش‌برجستهٔ ' + NUM[i] + (CARVED.has(r.id) ? '' : ' (قاب آن، هنوز بی‌نقش)'), en: `Before relief ${r.id}` + (CARVED.has(r.id) ? '' : ' (its panel, not yet carved)') }, kind: 'area', floor: 'g', built: true, part: 'bishapur/relief-panel', nolabel: true, poly: panelAt(r, 1.5, o + 1.5), goto: { pos, yaw: +b.toFixed(3), pitch: [0.05, 0.05, 0.34, 0.14, 0.24, 0.38][i], level: 'gorge' } }]; });

// the ruins round the columns, room by room, from the measured plan (rooms/plan.js); they stand in today's state only
const RN = { court: ['زمین پیرامون ستون‌ها، میان دیوارهایی که پس از شهر شاپور ساخته شده‌اند', "Ground round the columns, among walls built after Shapur's town", 'court'], ramp: ['شیب ورود', 'Ramp into the digs', 'path'], 'east-lane': ['کوچهٔ گرمابه', 'Lane by the bath', 'street'], 'stair-lane': ['کوچهٔ پله‌دار', 'Stepped lane', 'stair'], 'south-lane': ['کوچهٔ جنوبی با طاقچه‌ها', 'S lane with its niches', 'street'], 'south-way': ['راه جنوبی', 'Way to the S', 'path'], 'lane-room': ['اتاق کنار کوچه با دو تنور', 'Room by the lane, two ovens', 'room'], s5: ['تالار دراز ساختمان جنوبی', 'Long hall of the S building', 'hall'], s6: ['اتاق طاق‌دار (طاقش برجاست)', 'Vaulted room (its vault stands)', 'room'], 'bath-1': ['گرمابه، اتاق نخست با کف گرم', 'Bath, first room with its heated floor', 'room'], 'bath-2': ['گرمابه، اتاق دوم', 'Bath, second room', 'room'], 'bath-3': ['گرمابه، اتاق کوچک پشتی', 'Bath, small back room', 'room'], 'bath-4': ['اتاق دراز کنار گرمابه', 'Long room by the bath', 'room'] };
const BL = { w: ['خانهٔ جنوب غربی', 'House in the SW'], e: ['ساختمان شرقی', 'E building'], s: ['ساختمان جنوبی', 'S building'] }, mid = (P) => [P.reduce((s, p) => s + p[0], 0) / P.length, P.reduce((s, p) => s + p[1], 0) / P.length], faD = (n) => String(n).replace(/\d/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[d]);
const SPOT = { court: [880, 470], w4: [290, 540], w7: [430, 455], s3: [553, 1120], 'south-lane': [738, 860], 'lane-room': [842, 880], s5: [675, 1130], s6: [762, 1080], 'bath-1': [1126, 194], 'bath-2': [1215, 205], 'bath-3': [1235, 120], e2: [1200, 770] };
const ruins = [...FLOORS.filter(([id]) => !/niche|stair-top|s5-way/.test(id)).map(([id, P]) => { const n = id.slice(1), [fa, en, kind] = RN[id] || [BL[id[0]][0] + '، اتاق ' + faD(n), BL[id[0]][1] + ', room ' + n, 'room'], [x, z] = rxz(...(SPOT[id] || mid(P))); return { id: 'ruin-' + id, name: { fa: fa + ' (امروز؛ از دورهٔ اسلامی، ساخته‌شده روی تراز شهر شاپور)', en: en + " (today; Islamic period, built over the level of Shapur's town)" }, kind, floor: 'g', built: true, part: /bath/.test(id) ? 'bishapur/rooms-bath' : id === 's6' ? 'bishapur/rooms-vault' : 'bishapur/rooms', nolabel: !/court|bath-1|s6/.test(id), poly: P.map((q) => rxz(...q).map(r1)), goto: { pos: [r1(x), null, r1(z)], yaw: rad(id === 'south-lane' ? 141 : /bath-[12]/.test(id) ? 150 : Math.round(Math.atan2(-x, z) * 180 / Math.PI)), pitch: /bath-[12]/.test(id) ? -0.1 : 0.06 } }; }),
  ...northRooms.flatMap((R, i) => R.map((P, k) => { const [x, z] = mid(P).map(r1); return { id: 'ruin-n' + i + k, name: { fa: 'ردیف شمالی، اتاق ' + faD(i * 6 + k + 1) + ' (امروز، از عکس ماهواره، تقریبی)', en: 'N rows, room ' + (i * 6 + k + 1) + ' (today, off the satellite picture, approximate)' }, kind: 'room', floor: 'g', built: true, part: 'bishapur/rooms', nolabel: true, poly: P.map((q) => q.map(r1)), goto: fly(r1(x - 9), 9, r1(z + 6), 58, -0.45) }; })),
  { id: 'dig-n', name: { fa: 'ساختمان کاوش‌شدهٔ شمال ستون‌ها (تنها خط دیوارهای دیدنی از ماهواره)', en: 'Excavated building N of the columns (only the wall lines the satellite picture shows)' }, kind: 'building', floor: 'g', built: true, part: 'bishapur/rooms', poly: DIG_N.big, goto: fly(45, 14, -152, 45, -0.4) },
  { id: 'dig-n2', name: { fa: 'کاوش کوچک شمال ستون‌ها (تنها خط دیوارها)', en: 'Small dig N of the columns (wall lines only)' }, kind: 'building', floor: 'g', built: true, part: 'bishapur/rooms', nolabel: true, poly: DIG_N.small, goto: fly(116, 12, -144, 50, -0.45) }];
// the fortress over the gorge, from the published survey plan (fortress/plan.js). How high it stood in 270 is assumed
const thick = (id) => { const w = FW.find((q) => q.id === id), v = (i) => (Array.isArray(w.w) ? w.w[Math.min(i, w.w.length - 1)] : w.w) / 2, n = w.pts.length, side = (d) => w.pts.map(([x, z], i) => { const a = w.pts[Math.max(0, i - 1)], b = w.pts[Math.min(n - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [r1(x - (b[1] - a[1]) / l * v(i) * d), r1(z + (b[0] - a[0]) / l * v(i) * d)]; }); return [...side(1), ...side(-1).reverse()]; };
const fgo = (x, z, b, pitch = 0.05) => ({ pos: [x, null, z], yaw: rad(b), pitch, level: 'gorge' }), ffly = (x, y, z, b, pitch) => ({ pos: [x, y, z], yaw: rad(b), pitch, fly: true, level: 'gorge' });
const fort = [
  ['fortress', 'قلعه دختر (ساسانی؛ بلندی دیوارها در حالت کامل فرضی)', 'Fortress Qal\'eh Dokhtar (Sasanian; its height in the complete state is assumed)', 'building', [[886, -203], [902, -214], [930, -256], [936, -264], [960, -281], [990, -244], [962, -226], [978, -186], [980, -166], [970, -153], [954, -136], [932, -121], [919, -133], [900, -164]], ffly(845, 78, -120, 62, -0.28), 0],
  ['fort-keep', 'ارگ: برج‌های رو به کوه', 'Keep: the towers towards the mountain', 'tower', [[979, -186], [980, -166], [974, -155], [957, -137], [944, -130], [930, -121], [919, -134], [932, -141], [940, -150], [931, -178], [936, -181], [946, -164], [955, -158], [972, -178]], fgo(946, -199, 172, 0.12), 0],
  ['fort-terrace', 'سکوی بالای تنگ', 'Terrace over the gorge', 'court', TERRACE.map((p) => p.map(r1)), fgo(955, -200, 15, -0.12), 0],
  ['fort-ward', 'محوطهٔ بالا', 'Upper ward', 'court', [[891, -200], [908, -208], [928, -200], [932, -178], [940, -158], [936, -146], [925, -143], [912, -164], [904, -176]], fgo(921, -168, 130, 0.12), 0],
  ['fort-ward-w', 'دیوار غربی و برج آن', 'W wall and its tower', 'wall', thick('ward-w-n'), fgo(884, -172, 80, 0.12), 1],
  ['fort-ward-w2', 'دیوار غربی، بخش جنوبی', 'W wall, S part', 'wall', thick('ward-w-s'), fgo(897, -150, 85, 0.15), 1],
  ['fort-low', 'محوطهٔ پایین روی صخره', 'Lower ward on the rock', 'court', [[940, -253], [957, -230], [968, -236], [980, -248], [966, -262], [952, -262]], ffly(1000, 52, -285, 235, -0.1), 0],
  ['fort-n-block', 'دیوارهای ستبر شمالی', 'Thick walls on the N side', 'wall', thick('n-spine'), ffly(915, 74, -272, 120, -0.35), 1],
  ['fort-climb-1', 'دیوار شیب شمالی، یکم', 'First wall up the N slope', 'wall', thick('climb-1-w'), fgo(822, -319, 100, 0.15), 1],
  ['fort-climb-2', 'دیوار شیب شمالی، دوم', 'Second wall up the N slope', 'wall', thick('climb-2-w'), fgo(822, -287, 95, 0.15), 1],
  ['fort-houses-w', 'خانه‌های شیب غربی', 'Houses on the W slope', 'building', [[812, -210], [818, -230], [835, -246], [862, -222], [878, -204], [876, -166], [858, -170], [838, -184], [820, -176]], fgo(850, -192, 75, 0.08), 0],
  ['fort-houses-n', 'خانه‌های تیغهٔ شمالی', 'Houses on the N crest', 'building', [[893, -244], [912, -252], [923, -246], [938, -226], [932, -220], [912, -208], [903, -220]], fgo(889, -240, 110, 0.05), 0],
  ['fort-houses-s', 'خانه‌ها و دیوار پای باروی جنوبی', 'Houses and wall below the SW tower', 'building', [[861, -159], [874, -138], [888, -128], [902, -117], [908, -110], [916, -118], [908, -123], [890, -134], [878, -142], [866, -158]], fgo(866, -132, 60, 0.12), 0],
  ['fort-cut', 'بریدگی میان صخره و کوه', 'Cut between the rock and the mountain', 'area', [[944, -114], [968, -134], [988, -152], [994, -160], [986, -164], [968, -148], [946, -128], [936, -118]], fgo(958, -127, 40, 0.1), 0],
].map(([id, fa, en, kind, poly, goto, quiet]) => ({ id, name: { fa, en }, kind, floor: 'g', built: true, part: 'bishapur/fortress', nolabel: !!quiet, poly, goto }));
export const sitemap = {
  meta: { id: 'bishapur/sitemap', name: { fa: 'نقشهٔ شهر باستانی بیشاپور', en: 'Site map of Bishapur' }, kind: 'sitemap', place: 'bishapur', made: 'code',
    sources: ['OpenStreetMap (ODbL): ways 380125940, 591894123, 591894124, 591894143, 1346191140, 1346191142, 1346191143, 318206787, 380125941, 201110794, nodes 6903646362, 11377168047, 12451412988; the gorge: nodes 6903603923, 6903615783, 6903626748, 6903632013, 6903636571, 6903638550, ways 318203824, 318203826, 201110798, 380125931, 380125944, 458285300', 'the published palace plan (f266) and site plan (b061)', 'satellite picture z18', 'places/bishapur/NOTES.md#site-map', 'places/bishapur/NOTES.md#the-complete-city'] },
  origin: { lat: 29.778252, lon: 51.570787, alt: 807 },
  north: 0,
  floors: [{ id: 'court', name: { fa: 'حیاط گود معبد', en: 'Temple court' }, z: -0.9 }, { id: 'g', name: { fa: 'همکف', en: 'Ground' }, z: 1.5 }],
  startFloor: 'g', miniSpan: 150,
  areas: [
    // ---- Tang-e Chogan with its six reliefs
    ...gorgeAreas,
    ...fort,
    { id: 'gorge', name: { fa: 'تنگ چوگان', en: 'Tang-e Chogan' }, kind: 'area', floor: 'g', built: true, part: 'bishapur/gorge-cliffs', poly: [[905, -350], [938, -350], [938, -322], [905, -322]], goto: { pos: [850, 38, -395], yaw: rad(80), pitch: -0.1, fly: true, level: 'gorge' } },
    { id: 'south-scarp', name: { fa: 'دیوارهٔ کوه جنوبی', en: 'Wall of the S mountain' }, kind: 'area', floor: 'g', built: true, part: 'bishapur/gorge-south-scarp', poly: [...SCARP.slice(1, 12).map(([x, z]) => [x, z - 12]), ...SCARP.slice(1, 12).reverse().map(([x, z]) => [x, z + 10])], goto: { pos: [1180, null, -192], yaw: rad(68), pitch: 0.28, level: 'gorge' } },
    { id: 'gorge-weir', name: { fa: 'آب‌بند، راه گذشتن از رود', en: 'Weir, the way over the river' }, kind: 'area', floor: 'g', built: true, part: 'bishapur/gorge-roads', nolabel: true, poly: [[886, -367], [890, -360], [936, -382], [932, -389]], goto: { pos: [894, null, -355.5], yaw: rad(115), pitch: -0.05, level: 'gorge' } },
    { id: 'gorge-orchard', name: { fa: 'باغ پرتقال (حالت امروز)', en: 'Orange orchard (today)' }, kind: 'garden', floor: 'g', built: true, part: 'bishapur/gorge-plants', nolabel: true, poly: line(ORCHARD), goto: { pos: [1110, 26, -240], yaw: rad(10), pitch: -0.3, fly: true, level: 'gorge' } },
    // ---- the columns and the ruins round them
    { id: 'columns', name: { fa: 'ستون‌های یادبود شاپور', en: 'Votive columns' }, kind: 'hall', floor: 'g', built: true, part: 'bishapur/columns', poly: [[731, 575], [909, 575], [909, 663], [731, 663]].map((q) => rxz(...q).map(r1)), goto: { pos: [-6.5, null, -8], yaw: rad(141), pitch: 0.16 } },
    { id: 'crossing', name: { fa: 'زمین باز کنار چهارراه، پیرامون ستون‌ها، در ۲۷۰ م (دانسته نیست آن زمان اینجا چه بوده و اندازهٔ زمین باز فرضی است؛ دیوارهایی که امروز دیده می‌شوند پسین‌ترند، از دورهٔ اسلامی، و نزدیک ۲ متر بالاتر)', en: 'Open ground at the crossing, round the columns, in AD 270 (what stood here then is not known and its size is assumed; the walls seen today are later, of the Islamic period, and stand about 2 m higher)' }, kind: 'court', floor: 'g', built: true, part: 'bishapur/city-complete', nolabel: true, poly: [[SQUARE[0], SQUARE[1]], [SQUARE[2], SQUARE[1]], [SQUARE[2], SQUARE[3]], [SQUARE[0], SQUARE[3]]].map((q) => xz(...q).map(r1)), goto: { pos: [-9.3, null, -4.1], yaw: rad(100), pitch: 0.12 } },
    ...ruins,
    // ---- the Temple of Anahita
    { id: 'temple', name: { fa: 'معبد آناهیتا', en: 'Temple of Anahita' }, kind: 'building', floor: ['court', 'g'], built: true, part: 'bishapur/temple', poly: box(TEM, -10.2, -10.2, 10.2, 10.2), goto: fly(451, 13, -222, 137, -0.3) },
    { id: 'temple-court', name: { fa: 'حیاط گود معبد', en: 'The sunken court' }, kind: 'court', floor: 'court', built: true, part: 'bishapur/temple-floor', poly: box(TEM, -7, -7, 7, 7), goto: foot(TEM, 4, 3, SW, 0.12) },
    { id: 'temple-corridor', name: { fa: 'راهروی طاق‌دار میان دو دیوار', en: 'Vaulted corridor in the wall' }, kind: 'room', floor: 'court', built: true, part: 'bishapur/temple-corridor', nolabel: true, poly: box(TEM, 8, -9.1, 9.1, 9.1), goto: foot(TEM, 8.55, 5, NW) },
    { id: 'temple-stair', name: { fa: 'پلکان معبد', en: 'Temple stair' }, kind: 'stair', floor: 'court', built: true, part: 'bishapur/temple-stair', poly: box(TEM, 2, 9.1, 3.2, 14.6), goto: foot(TEM, 2.6, 15.1, NW, -0.3) },
    { id: 'upper-stair', name: { fa: 'پلکان کاخ به معبد', en: 'Stair from palace to temple' }, kind: 'stair', floor: 'g', built: true, part: 'bishapur/palace-upper-stair', poly: box(TEM, 2, 14.6, 3.2, 18.8), goto: foot(TEM, 2.6, 19.6, NW, -0.3) },
    // ---- the palace
    { id: 'hall', name: { fa: 'تالار تشریفات شاپور', en: 'Cruciform hall' }, kind: 'hall', floor: 'g', built: true, part: 'bishapur/palace-hall', goto: foot(PAL, -7, 1, NE, 0.1),
      poly: pts(PAL, [[-11.45, -11.6], [-4.3, -11.6], [-4.3, -19.3], [4.3, -19.3], [4.3, -11.6], [11.45, -11.6], [11.45, -4.55], [18.45, -4.55], [18.45, 4.55], [11.45, 4.55], [11.45, 11.6], [4.3, 11.6], [4.3, 19.3], [-4.3, 19.3], [-4.3, 11.6], [-11.45, 11.6], [-11.45, 4.55], [-18.45, 4.55], [-18.45, -4.55], [-11.45, -4.55]]) },
    ...[['ne', 'شمال شرقی', 'NE', 11.45, -4.55, 18.45, 4.55, 14, 0, NE], ['sw', 'جنوب غربی', 'SW', -18.45, -4.55, -11.45, 4.55, -14, 0, SW], ['nw', 'شمال غربی', 'NW', -4.3, -19.3, 4.3, -11.6, 1.5, -13.5, NW], ['se', 'جنوب شرقی', 'SE', -4.3, 11.6, 4.3, 19.3, 0, 13, SE]]
      .map(([k, fa, en, a, b, c, d, x, z, br]) => ({ id: 'iwan-' + k, name: { fa: 'ایوان ' + fa + ' تالار', en: en + ' arm of the hall' }, kind: 'iwan', floor: 'g', built: true, part: 'bishapur/palace-hall', nolabel: true, poly: box(PAL, a, b, c, d), goto: foot(PAL, x, z, br, 0.12) })),
    ...[['nw', 'شمال غربی', 'NW', -20.9, -23.6, 22.7, -21.6, -15, -22.6, NE], ['se', 'جنوب شرقی', 'SE', -20.9, 21.6, 22.7, 24, 15, 22.8, SW], ['sw', 'جنوب غربی', 'SW', -22.9, -25.5, -20.9, 24, -21.9, -20, SE], ['ne', 'شمال شرقی', 'NE', 20.9, -23.5, 22.7, 24, 21.8, 16, NW]]
      .map(([k, fa, en, a, b, c, d, x, z, br]) => ({ id: 'passage-' + k, name: { fa: 'راهروی ' + fa, en: en + ' passage' }, kind: 'path', floor: 'g', built: true, part: 'bishapur/palace-ambulatory', poly: box(PAL, a, b, c, d), nolabel: true, goto: foot(PAL, x, z, br) })),
    { id: 'mosaic-court', name: { fa: 'حیاط موزاییک (موزاییک‌ها در موزه‌اند)', en: 'Mosaic court (the mosaics are in museums)' }, kind: 'court', floor: 'g', built: true, part: 'bishapur/palace-mosaic-court', poly: box(PAL, -44.6, -31.1, -24.9, 17.9), goto: foot(PAL, -34, -20, SE) },
    { id: 'mosaic-portico', name: { fa: 'رواق جرزدار زیر سایه‌بان', en: 'Piered portico, under the shed' }, kind: 'iwan', floor: 'g', built: true, part: 'bishapur/palace-shelters', nolabel: true, poly: box(PAL, -42.4, 13.8, -26.3, 17.9), goto: foot(PAL, -34.4, 12.8, SE) },
    { id: 'mosaic-iwan', name: { fa: 'ایوان موزاییک (موزاییک‌ها در موزه‌اند)', en: 'Mosaic iwan (the mosaics are in museums)' }, kind: 'iwan', floor: 'g', built: true, part: 'bishapur/palace-mosaic-iwan', poly: box(PAL, 32.55, -6.95, 47, 8.5), goto: foot(PAL, 41, 6, NW) },
    { id: 'iwan-passage', name: { fa: 'گذرگاه پشت ایوان', en: 'Passage behind the iwan' }, kind: 'path', floor: 'g', built: true, part: 'bishapur/palace-mosaic-iwan', nolabel: true, poly: box(PAL, 33, -10.5, 53.8, -8.9), goto: foot(PAL, 35, -9.7, NE) },
    { id: 'north-room', name: { fa: 'اتاق دراز گوشهٔ شمالی', en: 'Long room, N corner' }, kind: 'room', floor: 'g', built: true, part: 'bishapur/palace-north-rooms', poly: box(PAL, 25.3, -29.4, 29, -12), goto: foot(PAL, 27, -14, NW) },
    { id: 'north-room-2', name: { fa: 'اتاق کوچک گوشهٔ شمالی', en: 'Small room, N corner' }, kind: 'room', floor: 'g', built: true, part: 'bishapur/palace-north-rooms', nolabel: true, poly: box(PAL, 21.05, -29.1, 23.85, -26.2), goto: foot(PAL, 22.4, -27.2, SW) },
    { id: 'cross-chamber', name: { fa: 'اتاقک چلیپایی', en: 'Little cross chamber' }, kind: 'room', floor: 'g', built: true, part: 'bishapur/palace-north-rooms', nolabel: true, poly: box(PAL, 30.5, -19.3, 32.7, -16.2), goto: foot(PAL, 31.6, -17, NW) },
    { id: 'vestibule', name: { fa: 'هشتی ایوان موزاییک', en: 'Vestibule' }, kind: 'room', floor: 'g', built: true, part: 'bishapur/palace-north-rooms', nolabel: true, poly: box(PAL, 25.9, -11, 30.7, -6.75), goto: foot(PAL, 28.3, -7.6, NW) },
    { id: 'west-room', name: { fa: 'اتاق بزرگ جنوب غربی', en: 'Large SW room' }, kind: 'room', floor: 'g', built: true, part: 'bishapur/palace-west-rooms', poly: box(PAL, -62, -1.5, -53.5, 16.2), goto: foot(PAL, -57.6, 0.5, SE) },
    { id: 'west-cells', name: { fa: 'ردیف اتاق‌های کنار حیاط', en: 'Row of cells by the court' }, kind: 'room', floor: 'g', built: true, part: 'bishapur/palace-west-rooms', nolabel: true, poly: box(PAL, -54.4, -27.5, -46.6, -5), goto: { ...foot(PAL, -57, -16, NE, -0.1) } },
    { id: 'se-wing', name: { fa: 'بال جنوب شرقی کاخ', en: 'SE wing' }, kind: 'building', floor: 'g', built: true, part: 'bishapur/palace-se-wing', poly: box(PAL, -29.8, 26.2, -8.7, 48.7), goto: foot(PAL, -13.1, 28.5, SE) },
    { id: 'valerian', name: { fa: 'دیوار کاوش‌شدهٔ کاخ والرین', en: 'Excavated wall of Valerian\'s palace' }, kind: 'building', floor: 'g', built: true, part: 'bishapur/valerian-palace', poly: [[600, -196.5], [627.4, -221], [632, -216], [605, -191]], label: [616, -205], goto: { pos: [623, null, -210.5], yaw: rad(238), pitch: -0.05 } },
    { id: 'valerian-rest', name: { fa: 'بخش کاوش‌نشدهٔ کاخ والرین', en: 'Valerian\'s palace, unexcavated' }, kind: 'building', floor: 'g', built: false, nolabel: true, poly: [[605, -191], [632, -216], [649.3, -189.6], [614, -164.1]] },
    // ---- the rampart and what stands by the river
    { id: 'rampart-w', name: { fa: 'باروی شمالی با برج‌های نیم‌گرد', en: 'North rampart, half-round towers' }, kind: 'wall', floor: 'g', built: true, part: 'bishapur/city', goto: fly(520, 24, -330, 175, -0.3),
      poly: [[435, -276.8], [441.6, -285.3], [454.5, -293.3], [461.2, -297.8], [473.6, -307.7], [480.3, -311], [537.4, -312.8], [582.6, -305.4], [598.5, -292.7], [594, -283.7], [580.1, -289.8], [521.6, -299.4], [479.7, -300.5], [439.2, -270.8]] },
    { id: 'rampart-e', name: { fa: 'باروی شمال شرقی', en: 'NE rampart' }, kind: 'wall', floor: 'g', built: true, part: 'bishapur/city', nolabel: true, goto: fly(640, 24, -300, 185, -0.3), poly: [[601.3, -290.7], [660, -262.8], [656.3, -254.9], [597.2, -282]] },
    { id: 'museum', name: { fa: 'موزهٔ بیشاپور (تنها شکل بیرونی ساده)', en: 'Site museum (plain outside only)' }, kind: 'building', floor: 'g', built: false, part: 'bishapur/museum', poly: [[379, -339.1], [412.4, -345.2], [416.8, -320.7], [383.4, -314.9]], goto: { pos: [394, null, -304], yaw: rad(2), pitch: 0.03 } },
    { id: 'madrasa', name: { fa: 'مسجد و مدرسهٔ دورهٔ اسلامی (سدهٔ چهارم هجری؛ تنها در حالت امروز)', en: 'Islamic-period mosque and school (10th c.; today\'s state only)' }, kind: 'building', floor: 'g', built: true, era: 'today', part: 'bishapur/madrasa', poly: ['w', 'n', 'e', 's'].map((k) => MAD.at(...CORNERS[k]).map(r1)), goto: { pos: [...madAt(10.6, 21.6)], yaw: rad(325), pitch: -0.12 } },
    { id: 'madrasa-court', name: { fa: 'میان مدرسه با پایه‌ستون‌های گوی‌شکل', en: 'Middle of the madrasa with its round column bases' }, kind: 'court', floor: 'g', built: true, era: 'today', part: 'bishapur/madrasa-column-base', nolabel: true, poly: [[5, 7.5], [15.6, 7.5], [15.6, 17.4], [5, 17.4]].map((p) => MAD.at(...p).map(r1)), goto: { pos: [...madAt(9.6, 18.4)], yaw: rad(300), pitch: -0.3 } },
    // ---- the rest of the city, not built yet
    { id: 'baths', name: { fa: 'گرمابهٔ هشت‌ضلعی، دورهٔ اسلامی', en: 'Octagonal bath, Islamic period' }, kind: 'building', floor: 'g', built: false, poly: oct(-273, 236, 9) },
    { id: 'ne-gate', name: { fa: 'درِ قوسی در برج گرد بارو (در حالت کامل بلندی برج فرضی)', en: 'Arched postern in the rampart\'s round tower (its height in the complete state is assumed)' }, kind: 'gate', floor: 'g', built: true, part: 'bishapur/postern', poly: [[-4.7, -3.4], [4.7, -3.4], [4.7, 3.4], [3.3, 6.7], [0, 8.1], [-3.3, 6.7], [-4.7, 3.4]].map((p) => POST.at(...p).map(r1)), goto: { pos: (([x, z]) => [r1(x), null, r1(z)])(POST.at(0.2, -11)), yaw: rad(28), pitch: 0.04 } },
    { id: 'block-building', name: { fa: 'ورودی ساسانی، شاید طاق پیروزی (بیرون بارو؛ بلندی در حالت کامل فرضی)', en: 'Sasanian entrance, perhaps a triumphal arch (outside the rampart; height in the complete state assumed)' }, kind: 'building', floor: 'g', built: true, part: 'bishapur/block-building', poly: [[-0.6, -15.6], [21, -15.6], [21, 7.4], [-0.6, 7.4]].map((p) => BLK.at(...p).map(r1)), goto: { pos: (([x, z]) => [r1(x), null, r1(z)])(BLK.at(-7, -5.2)), yaw: rad(62), pitch: 0.02 } },
    { id: 'laid-blocks-n', name: { fa: 'بلوک‌های تراشیدهٔ چیده نزدیک نیایشگاه', en: 'Dressed blocks laid out by the temple' }, kind: 'area', floor: 'g', built: true, era: 'today', part: 'bishapur/laid-blocks', nolabel: true, poly: [[478.5, -223], [486, -226], [491, -218], [484, -214.5]], goto: { pos: [474.6, null, -225], yaw: rad(112), pitch: -0.15 } },
    { id: 'laid-blocks-ne', name: { fa: 'ردیف بلوک‌ها کنار راه شمال شرقی', en: 'Row of dressed blocks by the NE path' }, kind: 'area', floor: 'g', built: true, era: 'today', part: 'bishapur/laid-blocks', nolabel: true, poly: [[586, -207], [580, -212.5], [583, -215], [588, -209.5]], goto: { pos: [589, null, -217], yaw: rad(232), pitch: -0.12 } },
    { id: 'laid-blocks-w', name: { fa: 'ردیف دوتایی بلوک‌ها روی شن‌فرش', en: 'Double row of dressed blocks on the gravel' }, kind: 'area', floor: 'g', built: true, era: 'today', part: 'bishapur/laid-blocks', nolabel: true, poly: [[446.4, -335], [450.4, -335], [450.4, -320.2], [446.4, -320.2]], goto: { pos: [439, null, -328], yaw: rad(88), pitch: -0.06 } },
    { id: 'main-street-shops', name: { fa: 'دکان‌های خیابان اصلی (بازسازی، حالت کامل)', en: 'Shops of the main street (reconstruction, complete state)' }, kind: 'area', floor: 'g', built: true, part: 'bishapur/city-street-front', nolabel: true, poly: oct(...xz(mainU(-88), -88).map(r1), 3), goto: { pos: [...xz(mainU(-80), -80).map(r1)].toSpliced(1, 0, null), yaw: rad(325), pitch: 0 } },
    { id: 'square-well', name: { fa: 'چاه و آبشخور کنار چهارراه (فرضی، حالت کامل)', en: 'Well and trough by the crossing (assumed, complete state)' }, kind: 'area', floor: 'g', built: true, part: 'bishapur/city-well', nolabel: true, poly: oct(WELL[0], WELL[1], 1.4), goto: { pos: [r1(WELL[0] - 3.8), null, r1(WELL[1] + 3)], yaw: rad(52), pitch: -0.05 } },
    { id: 'statue-base', name: { fa: 'پایهٔ تندیس شاپور (تندیس در حالت کامل)', en: 'Pedestal of the king\'s statue (the statue in the complete state)' }, kind: 'area', floor: 'g', built: true, part: 'bishapur/columns', nolabel: true, poly: [[0.5, 1.7], [1.9, 0.3], [3.1, 1.5], [1.7, 2.9]], goto: { pos: [-4.4, null, -4.4], yaw: rad(135), pitch: 0.08 } },
    { id: 'south-gate', name: { fa: 'دروازهٔ جنوب غربی (بازسازی، حالت کامل)', en: 'SW gate (reconstruction, complete state)' }, kind: 'gate', floor: 'g', built: true, part: 'bishapur/city-gate', poly: sq(gateAt('sw'), 7), goto: { pos: [-590, null, 412], yaw: rad(235), pitch: 0.1, level: 'bank' } },
    { id: 'nw-gate', name: { fa: 'دروازهٔ پل، شمال غربی (بازسازی، حالت کامل)', en: 'Bridge gate, NW (reconstruction, complete state)' }, kind: 'gate', floor: 'g', built: true, part: 'bishapur/city-gate', poly: sq(gateAt('nw'), 7), goto: { pos: [-283, null, -409], yaw: rad(303), pitch: 0.1, level: 'bank' } },
    // built in the complete state, but beyond the ground one can walk or fly over
    { id: 'se-gate', name: { fa: 'دروازهٔ جنوب شرقی (جای آن فرضی؛ حالت کامل، دور از دسترس)', en: 'SE gate (place assumed; complete state, out of reach)' }, kind: 'gate', floor: 'g', built: false, poly: sq(gateAt('se'), 7) },
    // ---- the river and the city's edge on it
    { id: 'bank-museum', name: { fa: 'کنارهٔ بریدهٔ رود، نزدیک موزه', en: 'Cut river bank near the museum' }, kind: 'area', floor: 'g', built: true, part: 'bishapur/bank-face', poly: [[196, -368], [262, -350], [310, -346], [310, -336], [258, -340], [190, -357]], goto: { pos: [214, null, -354.5], yaw: rad(108), pitch: -0.05, level: 'bank' } },
    { id: 'bank-bend', name: { fa: 'پیچ شمالی رود', en: 'North bend of the river' }, kind: 'area', floor: 'g', built: true, part: 'bishapur/bank-ground', poly: [[-60, -575], [-10, -571], [50, -549], [80, -531], [100, -560], [70, -600], [0, -606], [-60, -592]], goto: { pos: [-60, null, -567], yaw: rad(60), pitch: -0.05, level: 'bank' } },
    { id: 'bank-gravel', name: { fa: 'شن‌زار بستر رود', en: 'Gravel of the river bed' }, kind: 'area', floor: 'g', built: true, part: 'bishapur/gorge-gravel', poly: [[-592, -14], [-520, -36], [-462, -92], [-455, -150], [-490, -140], [-530, -100], [-585, -52]], goto: { pos: [-520, null, -70], yaw: rad(120), pitch: 0.02, level: 'bank' } },
    { id: 'bank-west', name: { fa: 'کنارهٔ غربی شهر', en: 'West end of the city\'s bank' }, kind: 'area', floor: 'g', built: true, part: 'bishapur/bank-face', nolabel: true, poly: [[-745, 172], [-715, 122], [-692, 88], [-682, 95], [-705, 130], [-735, 180]], goto: { pos: [-690, null, 97], yaw: rad(40), pitch: -0.05, level: 'bank' } },
    // ---- known, and not built yet (AUDIT of 23 Dec 2026: places from the satellite picture and the survey plan P1, good to some 3-15 m)
    ...[
      ['old-bridge', 'پل باستانی (ساسانی؛ پایه‌ای از آن مانده)', 'Ancient bridge (Sasanian; a stump is left)', 'path', [[-303, -429], [-313, -436], [-329, -457], [-319, -450]]],
      ['gorge-bridge', 'پل بزرگ دهانهٔ تنگ (ساسانی؛ جای احتمالی)', 'Great bridge at the gorge mouth (Sasanian; likely place)', 'path', oct(578, -421, 8)],
      ['fire-temple', 'چهارتاقی، شاید آتشکدهٔ بزرگ', 'Four piers, perhaps the great fire temple', 'building', oct(-440, 285, 7)],
      ['royal-quarter', 'محلهٔ شاهی (ساسانی؛ مرز پیشنهادی)', 'Royal quarter (Sasanian; proposed bounds)', 'area', [[309, -159], [572, -348], [789, -51], [548, 169]]],
      ['east-gate', 'پشتهٔ دروازهٔ شرقی (احتمالی)', 'Mound of the E gate (likely)', 'gate', oct(864, -68, 13)],
      ['lone-tower', 'برج تک، آن سوی جادهٔ کازرون', 'Lone tower across the Kazerun road', 'tower', oct(686, -203, 5)],
      ['se-wall-dug', 'دیوار کاوش‌شدهٔ جنوب شرقی', 'Dug face of the SE wall', 'wall', [[690, 163], [692, 168], [562, 273], [559, 268]]],
      ['house-se', 'خانهٔ کاوش‌شده نزدیک دیوار جنوب شرقی', 'Excavated house near the SE wall', 'building', box([660, 113], -10, -6.5, 10, 6.5)],
      ['court-building', 'ساختمان بزرگ حیاط‌دار (کاربری ناشناخته)', 'Large court building (use unknown)', 'building', box([-126, -155], -25, -25, 25, 25)],
      ['quarter-e', 'محله‌های فشردهٔ دورهٔ اسلامی، شرق', 'Dense quarters of the Islamic period, E', 'area', oct(394, 95, 55)],
      ['quarter-s', 'محله‌های فشردهٔ دورهٔ اسلامی، جنوب', 'Dense quarters of the Islamic period, S', 'area', oct(56, 304, 45)],
      ['quarter-sw', 'محله‌های دورهٔ اسلامی، جنوب غربی', 'Quarters of the Islamic period, SW', 'area', oct(-118, 386, 45)],
      ['round-figure', 'نقش گرد روی زمین (شاید تازه)', 'Round figure in the ground (perhaps modern)', 'area', oct(-122, -450, 12.5)],
      ['compound-bend', 'ساختمان و باغ تازه درون پیچ رود', 'Modern building and garden in the bend', 'building', [[1, -459], [51, -470], [54, -453], [5, -441]]],
      ['compound-road', 'محوطهٔ دیواردار کنار پل جاده', 'Walled compound by the road bridge', 'building', [[550, -378], [596, -405], [606, -368], [572, -341]]],
      ['sasan-spring', 'چشمهٔ ساسان و استخر آن', 'Spring of Sasan and its pool', 'water', oct(1450, -505, 15)],
      ['fortress-spring', 'چشمهٔ پای قلعه‌دختر', 'Spring at the foot of the fortress', 'water', oct(898, -6, 8)],   // the heritage base's town map (NOTES.md, "Places found")
      ['qaleh-pesar', 'قلعه‌پسر (جای تقریبی، تا حدود ۱۰ متر)', "Qal'eh Pesar (place good to some 10 m)", 'building', oct(1240, -640, 25)],
      ['hill-sw', 'پشته در جنوب غربی (شاید قلعه)', 'Mound in the SW (perhaps a castle)', 'area', oct(-540, 527, 15)],
      ['mosque-yard', 'محوطهٔ دیواردار مسجد جامع', 'Walled ground of the congregational mosque', 'court', [[-300, 530], [-229, 626], [-363, 742], [-404, 604]]],
    ].map(([id, fa, en, kind, poly]) => ({ id, name: { fa, en }, kind, floor: 'g', built: false, poly })),
    { id: 'mosque', name: { fa: 'مسجد جامع (شاید نخست دارالاماره؛ دورهٔ اسلامی)', en: 'Congregational mosque, perhaps first the governor\'s residence' }, kind: 'building', floor: 'g', built: false, poly: [[-404, 536.1], [-326.3, 482.4], [-292.2, 531.7], [-369.9, 585.4]] },
  ],
  paths: [
    { id: 'city-edge', name: { fa: 'مرز شهر باستانی', en: 'Edge of the ancient city' }, kind: 'wall', floor: '*', line: [[488.6, -355.6], [597.5, -410.7], [614.7, -361.3], [590, -326.3], [658.7, -283.8], [745.1, -101.7], [834.7, 111.4], [671.7, 229.3], [469.6, 396.1], [174, 632.2], [-245.1, 976.9], [-338.3, 945.1], [-444.6, 797.4], [-607.6, 576.7], [-706.5, 423.8], [-819.8, 269.1], [-613.4, -8], [-522.4, -19.2], [-290.6, -448], [-199.6, -536.5], [2.3, -622.4], [89.6, -593.8], [172.1, -476.1], [165, -409.5], [243.5, -344.3], [304.7, -335.5], [488.6, -355.6]] },
    ...streets,
    { id: 'city-wall', name: { fa: 'باروی شهر (بازسازی؛ امروز پشته و خندق)', en: 'City wall (reconstruction; a bank and ditch today)' }, kind: 'wall', floor: '*', h: 10, width: 4.6, line: WALL.map((p) => xz(...p).map(r1)) },
    { id: 'river', name: { fa: 'رود شاپور', en: 'Shapur river' }, kind: 'water', floor: '*', line: [...WEST, ...line(COURSE.map((p) => [p[0], p[1]])), ...line(THREAD.slice(4).filter((p) => p[0] < 1450))] },
    { id: 'spring-stream', name: { fa: 'جوی چشمه', en: 'Spring stream' }, kind: 'water', floor: '*', line: line(STREAM) },
    { id: 'road', name: { fa: 'جادهٔ کازرون', en: 'Kazerun road' }, kind: 'street', floor: '*', line: [[1000.2, 614.3], [907, 317.2], [809.8, 28.9], ...line([...HIGHWAY].reverse()), [544, -600]] },
    { id: 'gorge-road', name: { fa: 'جادهٔ تنگ چوگان', en: 'Gorge road' }, kind: 'street', floor: '*', line: line(ROAD.filter((p) => p[0] < 1450)) },
    { id: 'relief-path', name: { fa: 'راه نقش‌برجسته‌ها', en: 'Path to the reliefs' }, kind: 'path', floor: '*', line: line(PATH_N) },
    { id: 'weir-line', name: { fa: 'آب‌بند', en: 'Weir' }, kind: 'path', floor: '*', line: line([...WEIR, ...CAUSEWAY.slice(1)]) },
    { id: 'pipe', name: { fa: 'لولهٔ آب روی رود', en: 'Water pipe over the river' }, kind: 'wall', floor: '*', line: line(PIPE) },
    ...TRACKS.map((L, i) => ({ id: 'field-track-' + i, name: { fa: 'راه خاکی', en: 'Field track' }, kind: 'path', floor: '*', line: L })),
    { id: 'ditch-se', name: { fa: 'خندق جنوب شرقی (دو رشته)', en: 'SE ditch (two in line)' }, kind: 'path', floor: '*', line: [[790, 132], [700, 190], [600, 268], [450, 385], [330, 482], [200, 580], [80, 668], [-60, 775], [-200, 880], [-290, 945]] },
    { id: 'ditch-sw', name: { fa: 'خندق جنوب غربی', en: 'SW ditch' }, kind: 'path', floor: '*', line: [[-290, 945], [-400, 800], [-520, 650], [-640, 480], [-700, 370], [-790, 245]] },
    { id: 'track-river', name: { fa: 'راه کنار رود', en: 'River track' }, kind: 'path', floor: '*', line: [[590.1, -328.9], [514.3, -341.6], [457.1, -345.7], [416, -298.8], [334.3, -290.1], [212.4, -333.4], [134.5, -398.2]] },
    { id: 'path-palace', name: { fa: 'راه بازدید کاخ', en: 'Visitors\' path to the palace' }, kind: 'path', floor: '*', line: [[420.6, -293.9], [423.2, -261.4], [435.1, -212], [450.7, -172]] },
  ],
  labels: [],
  sources: ['OpenStreetMap contributors, ODbL 1.0', 'Published plan of the palace (f266) and site plan (b061), see SOURCES.md', 'Satellite picture z18'],
};
