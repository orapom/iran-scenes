// The site map of the garden (src/lib/sitemap/README.md): its outline and the streets from OpenStreetMap (ODbL), the rest from the
// aerial view through layout.js. One map for both states: each thing carries the state it
// belongs to (`era`), and the page shows those of the state it is in.
import { BARE, BEDS, BLOCKS, CROSS, DISCS, MANSION, MURAL, EARTH, JUT, OUTLINE, OUTLINE_1891, PATHS, PLAY, PLAZA, playAt, POOL_OUTER, SPOOL_PLAN, STATUE, corner, PRINT, YARDS, DRY, STRIP, wallX, PLANTERS, ROOM } from './layout.js';
import { COURTS, ROOFS, TANK } from './neighbours.js';
import { PLACE as BEASTS } from './beasts.js';
import { STREETS } from './streets.js';
import { arc } from './geom.js';

const HOUSE = [[-8.4, 0], [8.7, 0], [8.7, 11], [-8.4, 11]].map(([x, z]) => { const c = Math.cos(MANSION.turn), k = Math.sin(MANSION.turn); return [MANSION.x + x * c + z * k, MANSION.z - x * k + z * c]; });
const rect = (x0, x1, z0, z1) => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]], b4 = (b) => rect(b.x0, b.x1, b.z0, b.z1);
const cornerRect = (a, b, c, d) => [[a, c], [b, c], [b, d], [a, d]].map(([p, q]) => corner(p, q));
const band = (line, w) => { const s = (k) => line.map((p, i) => { const a = line[Math.max(0, i - 1)], b = line[Math.min(line.length - 1, i + 1)], L = Math.hypot(b[0] - a[0], b[1] - a[1]); return [+(p[0] - (b[1] - a[1]) / L * k).toFixed(1), +(p[1] + (b[0] - a[0]) / L * k).toFixed(1)]; }); return [...s(w / 2), ...s(-w / 2).reverse()]; };
const A = (id, fa, en, kind, part, poly, pos, yaw, more = {}) => ({ id, name: { fa, en }, kind, floor: 'garden', built: true, ...(part ? { part: 'bagh-e-nazar/' + part } : {}), poly, goto: { pos: [pos[0], null, pos[1]], yaw, pitch: 0.05 }, ...more });
const N = { 'avenue-street': ['خیابان نارنج، تا خیابان شهر', 'Orange avenue, to the street', [0, -78], Math.PI], 'avenue-far': ['خیابان نارنج، تا ته باغ', 'Orange avenue, to the far end', [1.4, 20], Math.PI], 'cross-avenue': ['خیابان میانی', 'Cross avenue', [-40, 50.1], -Math.PI / 2 - 0.16], 'building-path': ['راه جلوی ساختمان', 'Path before the building', [44, -71], -Math.PI / 2] };
const old = { fill: '#b89a72' }, BOTH = new Set(['garden', 'avenue-street', 'avenue-far', 'cross-avenue']), OLD = new Set(['beasts', 'mansion', 'mansion-inside', 'print-spot', 'platform', 'entrance-house', 'four-arches']);
const dated = (a) => (a.era || BOTH.has(a.id) || a.id.startsWith('wall-') ? a : { ...a, era: OLD.has(a.id) ? 'complete' : 'today' });

// the pieces of paving apart from the paths
const Y = { 'street-court-north': ['جلوخان سنگ‌فرش خیابان', 'Paved front by the street', 'court', 1], 'street-court-north-way': ['راه جلوخان', 'Way from the paved front', 'path'], 'street-court-south': ['ورودی دوم خیابان', 'Second opening to the street', 'court', 1], 'street-court-south-way': ['راه ورودی دوم', 'Way from the second opening', 'path'], 'pad-south-1': ['سکوی سنگ‌فرش', 'Paved pad', 'court'], 'pad-south-2': ['سکوی سنگ‌فرش', 'Paved pad', 'court'], 'path-south': ['راه کوتاه', 'Short path', 'path'], 'apron-north': ['پیش‌خوان سنگ‌فرش ساختمان', 'Paved apron of the building', 'court'], 'yard-wing': ['حیاط کوچک ساختمان', 'Small yard of the building', 'court'], 'yard-wash': ['حیاط آبخوری', 'Yard of the wash house', 'court'] };
// seen from the garden only: a click looks at it from the nearest place inside the wall
const out = (id, fa, en, kind, poly, h) => { const x = (poly[0][0] + poly[1][0]) / 2, z = (poly[0][1] + poly[2][1]) / 2, w = x < 0; return { id: 'out-' + id, name: { fa, en }, kind, floor: 'garden', built: true, part: 'bagh-e-nazar/neighbours', poly, h, nolabel: true, ...(kind === 'building' ? { roof: 'flat' } : {}), goto: { pos: [w ? -58 : 66, 13, z], yaw: w ? Math.PI / 2 : -Math.PI / 2, pitch: -0.35, fly: true } }; };
export const sitemap = {
  meta: { id: 'bagh-e-nazar/sitemap', name: { fa: 'نقشهٔ باغ نظر کازرون', en: 'Site map of the Nazar Garden, Kazerun' }, kind: 'sitemap', place: 'bagh-e-nazar', made: 'code', sources: ['OpenStreetMap (ODbL): way 153587431 and the streets in streets.js', 'src/scenes/bagh-e-nazar/layout.js', 'places/bagh-e-nazar/NOTES.md'] },
  origin: { lat: 29.617256, lon: 51.644833, alt: 830 }, north: 52, miniSpan: 90, startFloor: 'garden', floors: [{ id: 'garden', name: { fa: 'باغ', en: 'Garden' }, z: 0 }],
  areas: [
    A('garden', 'باغ نظر', 'Nazar Garden', 'garden', 'ground', OUTLINE, [-22, 6], 0.6, { label: [-38, -20], detail: { trees: 190, treeH: 6 }, era: 'today' }),
    A('garden-1891', 'باغ نظر', 'Nazar Garden', 'garden', 'ground', OUTLINE_1891, [-22, 6], 0.6, { label: [-38, -20], detail: { trees: 190, treeH: 6 }, era: 'complete' }),
    A('earth-yard', 'زمین خاکی کنار دیوار کوتاه', 'Bare yard by the low wall', 'area', 'ground', EARTH.yard, [62, 0], -Math.PI / 2, { nolabel: true }), A('earth-corner', 'گوشهٔ خاکی با درخت بزرگ', 'Bare corner with the big round tree', 'area', 'ground', EARTH.corner, [58, 114], Math.PI + 0.7, { nolabel: true }),
    ...DRY.filter((d) => d[4] > 0.7).map(([x, z, u, v], i) => A('dry-' + (i + 1), 'خاک نارنجی و چمن خشک', 'Orange-brown earth and dry grass', 'area', 'ground', arc(1, 0, 360, 20).slice(0, -1).map(([a, b]) => [Math.max(wallX(z + b * v) + 1.6, x + a * u), Math.min(139, z + b * v)]), [Math.max(-59, x) + 1, Math.min(134, z)], Math.PI / 2, { nolabel: true, era: 'today' })),
    A('wall-strip', 'نوار روشن کنار دیوار شمال غربی', 'Pale strip along the north-west wall', 'path', 'ground', [...[0, 0.37, 1].map((t) => STRIP.z0 + t * (STRIP.z1 - STRIP.z0)).map((z) => [wallX(z) + STRIP.off - STRIP.half, z]), ...[1, 0.37, 0].map((t) => STRIP.z0 + t * (STRIP.z1 - STRIP.z0)).map((z) => [wallX(z) + STRIP.off + STRIP.half, z])], [wallX(62) + 1.4, 62], Math.PI - 0.06, { nolabel: true, era: 'today' }),
    A('plaza', 'میدان حوض', 'Pool round', 'court', 'paving', arc(PLAZA.r, 0, 360, 40).slice(0, -1), [0, -9.6], Math.PI, { nolabel: true }),
    A('star-pool', 'حوض ستاره‌ای', 'Star pool', 'water', 'star-pool', POOL_OUTER, [0, -8.4], Math.PI, { h: 0.45 }),
    ...PATHS.filter((p) => N[p.id]).map((p) => A(p.id, N[p.id][0], N[p.id][1], 'path', 'paving', band(p.line, p.w), N[p.id][2], N[p.id][3])),
    ...BEDS.map((b) => A('bed-' + b.id, 'باغچه', 'Flower bed', 'garden', 'beds', [...arc(b.r0, b.a0, b.a1, 12), ...arc(b.r1, b.a1, b.a0, 12)], [0, -8.4], Math.PI, { nolabel: true, detail: { trees: false } })),
    ...DISCS.map(([x, z, r], i) => A('disc-' + (i + 1), 'سکوی گرد', 'Round pad', 'court', 'paving', arc(r, 0, 360, 20).slice(0, -1).map(([a, b]) => [a + x, b + z]), [x, z], 0, { nolabel: true })),
    // the service building, block by block; only one room is open, and what is in it is a guess
    A('service-middle', 'ساختمان خدماتی، بخش میانی', 'Service building, the long middle', 'building', 'service-blocks', b4(BLOCKS.middle), [31, -70.4], 0, { h: 4.6, roof: 'flat' }),
    A('service-north', 'ساختمان خدماتی، بخش شمالی', 'Service building, north block', 'building', 'service-blocks', b4(BLOCKS.north), [14.7, -70.4], 0, { h: 4.2, roof: 'flat', nolabel: true }),
    A('service-wing', 'ساختمان خدماتی، بخش عقب‌نشسته', 'Service building, the wing set back', 'building', 'service-blocks', b4(BLOCKS.wing), [54, -73.4], 0.6, { h: 4.2, roof: 'flat', nolabel: true }),
    A('wash-house', 'آبخوری و دستشویی', 'Wash house', 'building', 'wash-house', b4(BLOCKS.wash), [52.6, -74], -1.45, { h: 4.4, roof: 'flat' }),
    A('service-room', 'اتاق دفتر (درون آن حدسی است)', 'Office room (its inside is a guess)', 'room', 'service-room', b4(ROOM), [35.2, -76.4], 0.1, { h: 3.2, base: 0.3 }),
    { id: 'service-inside', name: { fa: 'اتاق‌های دیگر ساختمان (ناشناخته)', en: 'The other rooms (unknown)' }, kind: 'room', floor: 'garden', built: false, poly: rect(BLOCKS.middle.x0 + 0.5, ROOM.x0 - 0.3, BLOCKS.middle.z0 + 0.5, BLOCKS.middle.z1 - 0.4), h: 3, nolabel: true },
    A('service-entry', 'سکو و شیب‌راه ورودی', 'Platform and ramp', 'stair', 'service-entry', rect(34.1, 39.4, -75.2, -73.1), [36.6, -71], 0.1, { h: 0.3, nolabel: true }),
    A('statue-pool', 'استخر تندیس', 'Pool of the statue', 'water', 'statue-pool', SPOOL_PLAN, [85.6, -73.6], Math.PI + 0.13, { h: 0.4 }),
    A('statue', 'تندیس شاپور یکم', 'Statue of Shapur I', 'area', 'statue', cornerRect(STATUE.x - 1.35, STATUE.x + 0.95, STATUE.z - 1.2, STATUE.z + 1.2), [85.6, -73.6], Math.PI + 0.13, { h: 4.7, fill: '#b9ad93' }),
    A('mural', 'دیوار نقاشی', 'Painted wall', 'wall', 'mural', cornerRect(0, 0.5, MURAL.z0, MURAL.z1), [79, -73.8], Math.PI - 0.1, { h: 2.7, fill: '#1c78b0' }),
    A('playground', 'زمین بازی', 'Playground', 'court', 'playground', [[PLAY.x0, PLAY.z0], [PLAY.x1, PLAY.z0], [PLAY.x1, PLAY.z1], [PLAY.x0, PLAY.z1]].map((p) => playAt(...p)), [15, 96.6], Math.PI + 0.4),
    A('bare-field', 'زمین خالی، جای کوشک', 'Bare ground, where the mansion stood', 'area', 'ground', b4(BARE), [40, 100], Math.PI),
    A('mansion', 'کوشک (۱۲۷۰ خورشیدی، ویران‌شده)', 'Mansion (1891 state; pulled down)', 'building', 'mansion', HOUSE, [45, 99], Math.PI, { h: 8.4, roof: 'flat', ...old }),
    A('beasts', 'چارپایان باربر', 'Pack animals at rest', 'area', 'beasts', rect(BEASTS.x - 3.2, BEASTS.x + 3.2, BEASTS.z - 0.7, BEASTS.z + 0.7), [BEASTS.x - 0.4, BEASTS.z - 6], Math.PI, { nolabel: true, ...old }),
    { id: 'mansion-inside', name: { fa: 'درون کوشک (ناشناخته: هیچ منبعی نیست)', en: 'Inside the mansion (unknown: no source)' }, kind: 'room', floor: 'garden', built: false, poly: rect(MANSION.x - 8, MANSION.x + 8, MANSION.z + 1, MANSION.z + MANSION.d - 1), h: 3.6, nolabel: true },
    A('print-spot', 'جای احتمالی دوربین در عکس کوشک', 'Where the print was probably taken from', 'area', 'mansion', arc(1.6, 0, 360, 16).slice(0, -1).map(([a, b]) => [a + PRINT[0], b + PRINT[1]]), [PRINT[0], PRINT[1]], Math.PI + 0.071, { nolabel: true, ...old }),
    A('mansion-outline', 'جای کوشک (۱۲۷۰ خورشیدی، ویران‌شده)', 'Outline of the mansion (1891; pulled down)', 'area', 'mansion', HOUSE, [45, 99], Math.PI, { h: 0.12, nolabel: true, ...old }),
    A('platform', 'سکوی چهارراه (۱۲۷۰ خورشیدی)', 'Platform of the crossing (1891)', 'court', 'old-garden', rect(CROSS.x - 3.6, CROSS.x + 3.6, CROSS.z - 3.2, CROSS.z + 3.2), [2.3, 34], Math.PI, { ...old, nolabel: true }),
    ...YARDS.map((y) => { const [fa, en, kind, label] = Y[y.id]; return A(y.id, fa, en, kind, 'paving', b4(y), [(y.x0 + y.x1) / 2, (y.z0 + y.z1) / 2], y.z0 < -80 ? Math.PI : 0, label ? {} : { nolabel: true }); }),
    ...PLANTERS.map((p, i) => A('tree-bed-' + (i + 1), 'باغچهٔ گرد دور درخت', 'Ring bed round a tree', 'garden', 'planter', arc(p.R, 0, 360, 24).slice(0, -1).map(([a, b]) => [a + p.x, b + p.z]), [p.x - 3.7, p.z - 5.9], -2.58, { nolabel: true, detail: { trees: false } })),
    // outside the wall: seen from the air and over the wall, not to be entered
    ...Object.entries(COURTS).map(([id, c]) => out('court-' + id, 'حیاط همسایه، بیرون دیوار', 'Neighbouring yard, outside the wall', 'court', rect(...c), 0.1)),
    ...Object.entries(ROOFS).map(([id, c]) => out('house-' + id, id === 'shed' ? 'انبار دراز، بیرون دیوار' : 'ساختمان همسایه، بیرون دیوار', id === 'shed' ? 'Long shed, outside the wall' : 'Neighbouring building, outside the wall', 'building', rect(...c), c[4])),
    out('block-buff', 'ساختمان چهارطبقه پشت دیوار نقاشی', 'Four-storey block behind the painted wall', 'building', rect(88.8, 106.4, -36.7, -22.1), 13.5), out('block-red', 'ساختمان سرخ پشت دیوار نقاشی', 'Red block behind the painted wall', 'building', rect(76.7, 90.1, -22.8, -8.4), 13.5), out('block-pale', 'ساختمان سنگی آن سوی خیابان حافظ', 'Pale stone block across the side street', 'building', rect(130.6, 145.4, -32, -12), 14),
    out('tank', 'مخزن روباز، بیرون دیوار', 'Open-topped tank, outside the wall', 'building', rect(...TANK), 2.4),
    { id: 'entrance-house', name: { fa: 'ساختمان کنار ورودی (سفرنامه‌های ۱۸۱۶ تا ۱۸۹۶، جای تقریبی)', en: 'House by the entrance (travellers, 1816 to 1896; place approximate)' }, kind: 'building', floor: 'garden', built: false, poly: rect(-9, 9, -92, -82), h: 6 },
    { id: 'four-arches', name: { fa: 'کوشک چهارطاق میان باغ (دیده‌شده در ۱۸۵۰، شاید تا ۱۸۹۱ ویران)', en: 'Four-arched pavilion in the middle (seen in 1850, perhaps gone by 1891)' }, kind: 'building', floor: 'garden', built: false, nolabel: true, poly: rect(CROSS.x - 3.2, CROSS.x + 3.2, CROSS.z - 2.8, CROSS.z + 2.8), h: 5 },
    { id: 'cistern', name: { fa: 'آب‌انبار (ویران‌شده در ۱۳۵۴، جای تقریبی)', en: 'Cistern (pulled down 1975; place approximate)' }, kind: 'building', floor: 'garden', built: false, poly: rect(-22, -12, -89, -79), h: 4 },
  ].map(dated),
  paths: [
    ...PATHS.filter((p) => !N[p.id]).map((p) => ({ id: p.id, name: { fa: 'راه باغ', en: 'Garden path' }, kind: 'path', floor: 'garden', line: p.line, width: p.w })),
    ...OUTLINE.map((a, i) => ({ id: 'wall-' + (i + 1), name: a[0] === 101 ? { fa: 'لبهٔ کوتاه کنار خیابان حافظ', en: 'Low kerb wall to the side street' } : { fa: 'دیوار باغ', en: 'Garden wall' }, kind: 'wall', floor: 'garden', line: [a, OUTLINE[(i + 1) % OUTLINE.length]], h: a[0] === 101 ? 0.5 : 2.4, ...(JUT.includes(a) ? { era: 'today' } : {}) })), { id: 'wall-1891', name: { fa: 'دیوار باغ', en: 'Garden wall' }, kind: 'wall', floor: 'garden', line: [JUT[0], [71, -57]], h: 3.1, era: 'complete' },
    ...STREETS.map((s) => ({ id: 'osm-' + s.id, ...(s.fa ? { name: { fa: s.fa, en: s.en } } : {}), kind: 'street', floor: 'garden', line: s.line, width: s.w })),
  ].map(dated),
  labels: [], sources: ['OpenStreetMap contributors, ODbL 1.0 (outline, streets)', 'places/bagh-e-nazar/NOTES.md (plan from the aerial view)'],
};
