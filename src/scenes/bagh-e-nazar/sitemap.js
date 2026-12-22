// The site map of the garden (src/lib/sitemap/README.md): its outline and the streets from OpenStreetMap (ODbL), the rest from the
// aerial view through layout.js. What stood only in 1891 is drawn as it stood when the page opens in that state; in today's it is a flat outline on
// the ground (the shared map is drawn once, when the page opens, so switching the state in the page does not redraw it).
import { BARE, BEDS, BUILDING, CROSS, DISCS, MANSION, MURAL, OUTLINE, PATHS, PLAY, PLAZA, POOL_OUTER, SPOOL, STATUE, PRINT } from './layout.js';
import { STREETS } from './streets.js';
import { arc } from './geom.js';

const HOUSE = [[MANSION.x - MANSION.w / 2, MANSION.z], [MANSION.x + MANSION.w / 2, MANSION.z], [MANSION.x + MANSION.w / 2, MANSION.z + MANSION.d], [MANSION.x - MANSION.w / 2, MANSION.z + MANSION.d]];
const rect = (x0, x1, z0, z1) => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]], b4 = (b) => rect(b.x0, b.x1, b.z0, b.z1);
const band = (line, w) => { const s = (k) => line.map((p, i) => { const a = line[Math.max(0, i - 1)], b = line[Math.min(line.length - 1, i + 1)], L = Math.hypot(b[0] - a[0], b[1] - a[1]); return [+(p[0] - (b[1] - a[1]) / L * k).toFixed(1), +(p[1] + (b[0] - a[0]) / L * k).toFixed(1)]; }); return [...s(w / 2), ...s(-w / 2).reverse()]; };
const A = (id, fa, en, kind, part, poly, pos, yaw, more = {}) => ({ id, name: { fa, en }, kind, floor: 'garden', built: true, ...(part ? { part: 'bagh-e-nazar/' + part } : {}), poly, goto: { pos: [pos[0], null, pos[1]], yaw, pitch: 0.05 }, ...more });
const N = { 'avenue-street': ['خیابان نارنج، تا خیابان شهر', 'Orange avenue, to the street', [0, -78], Math.PI], 'avenue-far': ['خیابان نارنج، تا ته باغ', 'Orange avenue, to the far end', [1.4, 20], Math.PI], 'cross-avenue': ['خیابان میانی', 'Cross avenue', [-40, 46.1], -Math.PI / 2], 'building-path': ['راه جلوی ساختمان', 'Path before the building', [44, -69], -Math.PI / 2] };
const old = { fill: '#b89a72' }, was = typeof document !== 'undefined' && document.body?.dataset.era === 'complete';

export const sitemap = {
  meta: { id: 'bagh-e-nazar/sitemap', name: { fa: 'نقشهٔ باغ نظر کازرون', en: 'Site map of the Nazar Garden, Kazerun' }, kind: 'sitemap', place: 'bagh-e-nazar', made: 'code', sources: ['OpenStreetMap (ODbL): way 153587431 and the streets in streets.js', 'src/scenes/bagh-e-nazar/layout.js', 'places/bagh-e-nazar/NOTES.md'] },
  origin: { lat: 29.617256, lon: 51.644833, alt: 830 }, north: 52, miniSpan: 90, startFloor: 'garden', floors: [{ id: 'garden', name: { fa: 'باغ', en: 'Garden' }, z: 0 }],
  areas: [
    A('garden', 'باغ نظر', 'Nazar Garden', 'garden', 'ground', OUTLINE, [-22, 6], 0.6, { label: [-38, -20], detail: { trees: 190, treeH: 6 } }),
    A('plaza', 'میدان حوض', 'Pool round', 'court', 'paving', arc(PLAZA.r, 0, 360, 40).slice(0, -1), [0, -9.6], Math.PI, { nolabel: true }),
    A('star-pool', 'حوض ستاره‌ای', 'Star pool', 'water', 'star-pool', POOL_OUTER, [0, -8.4], Math.PI, { h: 0.45 }),
    ...PATHS.filter((p) => N[p.id]).map((p) => A(p.id, N[p.id][0], N[p.id][1], 'path', 'paving', band(p.line, p.w), N[p.id][2], N[p.id][3])),
    ...BEDS.map((b) => A('bed-' + b.id, 'باغچه', 'Flower bed', 'garden', 'beds', [...arc(b.r0, b.a0, b.a1, 12), ...arc(b.r1, b.a1, b.a0, 12)], [0, -8.4], Math.PI, { nolabel: true, detail: { trees: false } })),
    ...DISCS.map(([x, z, r], i) => A('disc-' + (i + 1), 'سکوی گرد', 'Round pad', 'court', 'paving', arc(r, 0, 360, 20).slice(0, -1).map(([a, b]) => [a + x, b + z]), [x, z], 0, { nolabel: true })),
    A('service-building', 'ساختمان خدماتی (تنها بیرون، ساده‌شده)', 'Service building (outside only, simplified)', 'building', 'service-building', b4(BUILDING), [31, -69], 0, { h: 4.5, roof: 'flat' }),
    { id: 'service-inside', name: { fa: 'درون ساختمان خدماتی', en: 'Inside the service building' }, kind: 'room', floor: 'garden', built: false, poly: rect(BUILDING.x0 + 1, BUILDING.x1 - 1, BUILDING.z0 + 1, BUILDING.z1 - 3.4), h: 3, nolabel: true },
    A('statue-pool', 'استخر تندیس', 'Pool of the statue', 'water', 'statue-pool', b4(SPOOL), [75.4, -75.5], -Math.PI / 2, { h: 0.4 }),
    A('statue', 'تندیس شاپور یکم', 'Statue of Shapur I', 'area', 'statue', rect(STATUE.x - 1, STATUE.x + 1, STATUE.z - 1.3, STATUE.z + 1.3), [75.4, -75.5], -Math.PI / 2, { h: 4.7, fill: '#b9ad93' }),
    A('mural', 'دیوار نقاشی', 'Painted wall', 'wall', 'mural', rect(MURAL.x, MURAL.x + 0.6, MURAL.z0, MURAL.z1), [75.4, -72], -Math.PI / 2, { h: 2.7, fill: '#1c78b0' }),
    A('playground', 'زمین بازی', 'Playground', 'court', 'playground', b4(PLAY), [15, 96.6], Math.PI + 0.4),
    A('bare-field', 'زمین خالی، جای کوشک', 'Bare ground, where the mansion stood', 'area', 'ground', b4(BARE), [40, 100], Math.PI),
    ...(was ? [
      A('mansion', 'کوشک (۱۲۷۰ خورشیدی، ویران‌شده)', 'Mansion (1891 state; pulled down)', 'building', 'mansion', HOUSE, [45, 99], Math.PI, { h: 8.4, roof: 'flat', ...old }),
      { id: 'mansion-inside', name: { fa: 'درون کوشک', en: 'Inside the mansion' }, kind: 'room', floor: 'garden', built: false, poly: rect(MANSION.x - 8, MANSION.x + 8, MANSION.z + 1, MANSION.z + MANSION.d - 1), h: 3.6, nolabel: true },
      A('print-spot', 'جای احتمالی دوربین در عکس کوشک', 'Where the print was probably taken from', 'area', 'mansion', arc(1.6, 0, 360, 16).slice(0, -1).map(([a, b]) => [a + PRINT[0], b + PRINT[1]]), [PRINT[0], PRINT[1]], Math.PI + 0.071, { nolabel: true, ...old }),
    ] : [A('mansion', 'جای کوشک (۱۲۷۰ خورشیدی، ویران‌شده)', 'Outline of the mansion (1891; pulled down)', 'area', 'mansion', HOUSE, [45, 99], Math.PI, { h: 0.12, nolabel: true, ...old })]),
    A('platform', 'سکوی چهارراه (۱۲۷۰ خورشیدی)', 'Platform of the crossing (1891 state)', 'court', 'old-garden', rect(CROSS.x - 3.6, CROSS.x + 3.6, CROSS.z - 3.2, CROSS.z + 3.2), [2.3, 34], Math.PI, { ...old, nolabel: true }),
    { id: 'street-court-north', name: { fa: 'جلوخان سنگ‌فرش خیابان (از عکس هوایی)', en: 'Paved front by the street (from the aerial view)' }, kind: 'court', floor: 'garden', built: false, poly: rect(-17, -9, -90, -81) },
    { id: 'street-court-south', name: { fa: 'ورودی دوم خیابان (از عکس هوایی)', en: 'Second opening to the street (from the aerial view)' }, kind: 'court', floor: 'garden', built: false, poly: rect(58, 65, -91, -85) },
    { id: 'pad-south-1', name: { fa: 'سکوی سنگ‌فرش (از عکس هوایی)', en: 'Paved pad (from the aerial view)' }, kind: 'court', floor: 'garden', built: false, poly: rect(36.5, 41, -63, -58.5) },
    { id: 'pad-south-2', name: { fa: 'سکوی سنگ‌فرش (از عکس هوایی)', en: 'Paved pad (from the aerial view)' }, kind: 'court', floor: 'garden', built: false, poly: rect(37, 42.5, -40, -34) },
    { id: 'path-south', name: { fa: 'راه کوتاه (از عکس هوایی)', en: 'Short path (from the aerial view)' }, kind: 'path', floor: 'garden', built: false, poly: rect(37, 47, -26.5, -24) },
    { id: 'neighbour-yard', name: { fa: 'حیاط و ساختمان همسایه، بیرون دیوار', en: 'Neighbouring yard and buildings, outside the wall' }, kind: 'building', floor: 'garden', built: false, poly: rect(-91, -77, 20, 60), h: 3.5 },
    ...(was ? [
      { id: 'entrance-house', name: { fa: 'ساختمان کنار ورودی (سفرنامه‌های ۱۸۱۶ تا ۱۸۹۶، جای تقریبی)', en: 'House by the entrance (travellers, 1816 to 1896; place approximate)' }, kind: 'building', floor: 'garden', built: false, poly: rect(-9, 9, -92, -82), h: 6 },
      { id: 'four-arches', name: { fa: 'کوشک چهارطاق میان باغ (دیده‌شده در ۱۸۵۰، شاید تا ۱۸۹۱ ویران)', en: 'Four-arched pavilion in the middle (seen in 1850, perhaps gone by 1891)' }, kind: 'building', floor: 'garden', built: false, nolabel: true, poly: rect(CROSS.x - 3.2, CROSS.x + 3.2, CROSS.z - 2.8, CROSS.z + 2.8), h: 5 },
    ] : []),
    { id: 'cistern', name: { fa: 'آب‌انبار (ویران‌شده در ۱۳۵۴، جای تقریبی)', en: 'Cistern (pulled down 1975; place approximate)' }, kind: 'building', floor: 'garden', built: false, poly: rect(-22, -12, -89, -79), h: 4 },
  ],
  paths: [
    ...PATHS.filter((p) => !N[p.id]).map((p) => ({ id: p.id, name: { fa: 'راه باغ', en: 'Garden path' }, kind: 'path', floor: 'garden', line: p.line, width: p.w })),
    ...OUTLINE.map((a, i) => ({ id: 'wall-' + (i + 1), name: { fa: 'دیوار باغ', en: 'Garden wall' }, kind: 'wall', floor: 'garden', line: [a, OUTLINE[(i + 1) % OUTLINE.length]], h: 2.4 })),
    ...STREETS.map((s) => ({ id: 'osm-' + s.id, ...(s.fa ? { name: { fa: s.fa, en: s.en } } : {}), kind: 'street', floor: 'garden', line: s.line, width: s.w })),
  ],
  labels: [], sources: ['OpenStreetMap contributors, ODbL 1.0 (outline, streets)', 'places/bagh-e-nazar/NOTES.md (plan from the aerial view)'],
};
