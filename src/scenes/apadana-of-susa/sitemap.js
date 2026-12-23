// The site map of ancient Susa (src/lib/sitemap/README.md), north up, one map for both states (each area's `era`): the palace about 500 BC with
// every hall and court, and the site as visitors see it today. In the scene's own metres, from plan.js and OpenStreetMap.
import { NORTH, ORIGIN, TERRACE, COURTS, SMALL } from './plan.js';
import { FOOTWAYS } from './land.js';
import { BUILDINGS, RIVER, ROADS } from './osm-data.js';
import { CITADEL } from './city.js';
import { CITY, EAST_GATE as EG, KEEP } from './cityplan.js';
import { heightAt } from './land.js';
const era = () => (typeof document === 'undefined' ? 'complete' : document.body.dataset.era || new URLSearchParams(location.search).get('era') || 'today');
const box = (x0, z0, x1, z1) => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]], D = Math.PI / 180, mid = (P) => [0, 1].map((i) => P.reduce((s, p) => s + p[i], 0) / P.length);
const air = (x, z, h = 26, d = 40) => ({ pos: [x + d * 0.5, h, z - d], yaw: 153 * D, pitch: -24 * D, fly: true });
const foot = (x, z, yaw, pitch, y) => ({ pos: [x, y + 1.63, z], yaw: yaw * D, pitch: pitch * D, fly: false });
const A = (when, id, fa, en, kind, poly, goto, h, part, o) => ({ id, name: { fa, en }, kind, floor: 'g', era: when, poly, built: !!goto, ...(goto ? { goto } : {}), ...(h ? { h } : {}), ...(part ? { part: 'apadana-of-susa/' + part } : {}), ...o });
const C = (id, fa, en, kind, poly, x, z, yaw, h, part = 'palace', pitch = 3) => A('complete', id, fa, en, kind, poly, foot(x, z, yaw, pitch, 0), h, part, { base: 20 });
const T = (id, fa, en, kind, poly, x, z, yaw, h, part = 'remains', y = 0.1) => A('today', id, fa, en, kind, poly, foot(x, z, yaw, -3, y), h, part);
const line = (a, from = 0) => { const L = []; for (let k = from; k < a.length; k += 2) L.push([a[k], a[k + 1]]); return L; };
// the piece of land each map shows [x0, z0, x1, z1]: all its areas, and no more, so that the palace stays large on a phone
const LAND = { complete: [-470, -190, 610, 715], today: [-705, -190, 440, 470] };
const dense = (L) => L.flatMap((p, k) => { const q = L[k + 1]; if (!q) return [p]; const n = Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1]) / 14); return Array.from({ length: n }, (_, i) => [p[0] + (q[0] - p[0]) * i / n, p[1] + (q[1] - p[1]) * i / n]); });
const near = (L, w) => dense(L).filter(([x, z]) => x > LAND[w][0] + 4 && x < LAND[w][2] - 4 && z > LAND[w][1] + 4 && z < LAND[w][3] - 4);
const ap = [[-56.6, -55.5], [56.6, -55.5], [56.6, 53], [-56.6, 53]];
export const sitemap = {
  meta: { id: 'apadana-of-susa/sitemap', name: { fa: 'نقشهٔ شوش باستان', en: 'Site map of ancient Susa' }, kind: 'sitemap', place: 'apadana-of-susa', made: 'code', sources: ['places/apadana-of-susa/NOTES.md#plan'] },
  origin: ORIGIN, north: NORTH, miniSpan: 130,
  // the land of the state on screen: the mounds today, the levelled ground round the platform then
  get relief() { return { box: LAND[era()], fn: heightAt(era()) }; },
  floors: [{ id: 'g', name: { fa: 'محوطه', en: 'Ground' }, z: -20 }],
  areas: [
    // ---- about 500 BC
    A('complete', 'terrace', 'سکوی کاخ', 'Palace platform', 'terrace', TERRACE, foot(60, -120, 160, 3, 0), 13.6, 'terrace', { base: 6.4 }),
    C('apadana', 'آپادانا', 'Apadana', 'building', ap, 0, -78, 180, 21.2, 'palace', 10),
    C('hall', 'تالار سی‌وشش ستون', 'Hall of thirty-six columns', 'hall', box(-29, -29, 29, 29), 0, -24, 180, 21.2, 'column', 6),
    C('portico-n', 'ایوان شمالی', 'Northern portico', 'iwan', box(-35.5, -55.5, 35.5, -35), -30, -47.6, -90, 21.2, 'column', 5),
    C('portico-w', 'ایوان باختری', 'Western portico', 'iwan', box(-56.6, -35, -35, 32.5), -47.6, -30, 180, 21.2, 'column', 5),
    C('portico-e', 'ایوان خاوری', 'Eastern portico', 'iwan', box(35, -35, 56.6, 32.5), 47.6, -30, 180, 21.2, 'column', 5),
    C('court-east', 'حیاط خاوری و افریز شیران', 'East court, frieze of lions', 'court', box(COURTS.east[0], COURTS.east[1], COURTS.east[2], COURTS.east[3]), 45, 100, 0, 0.2),
    C('court-middle', 'حیاط میانی', 'Middle court', 'court', box(COURTS.middle[0], COURTS.middle[1], COURTS.middle[2], COURTS.middle[3]), -22, 119, 0, 0.2),
    C('court-west', 'حیاط باختری', 'West court', 'court', box(COURTS.west[0], COURTS.west[1], COURTS.west[2], COURTS.west[3]), -72, 94, 180, 0.2),
    C('court-small', 'حیاط کوچک شمال‌باختری', 'Small north-western court', 'court', box(...SMALL), -124.7, 122, 0, 0.2),
    C('residence-nw', 'اتاق‌های شمال‌باختری (تقسیم آن‌ها حدسی است)', 'North-western rooms (their division is inferred)', 'room', [[-142.5, 81.3], [-105.5, 81.3], [-105.5, 124.5], [-114.5, 124.5], [-114.5, 104], [-135, 104], [-135, 124.5], [-142.5, 124.5]], -119.5, 99.5, 0, 9),
    C('residence-w', 'اتاق‌های باختری', 'Western rooms', 'room', box(-105.5, 89.5, -86.5, 124.5), -92.3, 111.5, 20, 9),
    C('residence-m', 'اتاق‌های میان دو حیاط', 'Rooms between the courts', 'room', box(-57, 89.5, -38, 124.5), -51, 100, 0, 9),
    C('residence-e', 'اتاق‌های خاوری', 'Eastern rooms', 'room', box(-6, 89.5, 14, 124.5), 10.5, 110, 0, 9),
    C('king-front', 'تالار پیشین شاه', 'King\'s front hall', 'hall', box(-88, 127.5, -54.5, 138), -72, 129.4, 150, 12),
    C('king-back', 'تالار پسین شاه', 'King\'s inner hall', 'hall', box(-88, 141.5, -54.5, 150.2), -66, 143, 110, 12),
    C('rooms-south', 'اتاق‌ها و راهروهای جنوبی', 'Southern rooms and corridors', 'room', box(-46, 131.5, 14, 162.6), -22, 133.5, 180, 9),
    C('stores', 'انبارها', 'Stores', 'room', box(-140, 127.5, -100, 163.5), -119, 145.9, 90, 6.5, 'furniture'),
    C('wing-east', 'بال خاوری', 'Eastern wing', 'room', box(74, 71, 101, 139), 92.5, 88, 180, 9),
    C('gate', 'دروازهٔ داریوش', 'Gate of Darius', 'gate', box(158, 120, 186, 160), 162, 140, -90, 13, 'gate', 8),
    C('statue', 'پیکرهٔ داریوش', 'Statue of Darius', 'tower', box(155.6, 143.4, 157.4, 145.4), 152.4, 143.6, -98, 3, 'gate', 4),
    C('gate-court', 'میدان دروازه', 'Court before the Gate', 'court', box(101, 100, 157, 180), 124, 140, -90, 0.2, 'terrace'),
    C('gate-wall', 'دیوار بلند دروازه (بلندی آن حدسی است)', 'Long wall by the Gate (its height is inferred)', 'wall', box(170.8, 61.2, 173.2, 203.8), 160, 104, -60, 7),
    C('causeway', 'پل راه به شهر شاهی', 'Causeway to the Royal City', 'street', box(192, 135.2, 256, 144.8), 200, 140, -90, 1, 'terrace'),
    C('gardens-west', 'باغچه‌های باختری سکو (جای آن حدسی است)', 'Western garden plots (their place is inferred)', 'garden', box(-144, -140, -99, -46), -94, -60, 60, 0.6, 'gardens'),
    C('outer-gate', 'دروازهٔ بیرونی', 'Outer gate', 'gate', box(259.5, 159, 283.5, 186), 271.5, 152, 180, 9, 'gate'),
    A('complete', 'citadel', 'ارگ', 'Citadel', 'wall', CITADEL, air(-60, 330, 45, 60), 17, 'city'),
    A('complete', 'royal-city', 'شهر شاهی', 'Royal City', 'area', CITY, air(360, 180, 40, 60), 0, 'city'),
    A('complete', 'east-gate', 'دروازهٔ خاوری (شکل آن حدسی است)', 'East gate (its form is inferred)', 'gate', box(EG.x - 14, EG.z - 75, EG.x + 14, EG.z + 75), air(500, 412, 26, 60), 11, 'citygate'),
    A('complete', 'keep', 'دژ جنوبی (شکل آن حدسی است)', 'Southern keep (its form is inferred)', 'tower', box(KEEP.x - 30, KEEP.z - 24, KEEP.x + 30, KEEP.z + 24), { pos: [540, 45, 500], yaw: 180 * D, pitch: -7 * D, fly: true }, 13, 'citygate'),
    A('complete', 'throne', 'جای تخت شاه', 'The throne', 'tower', box(-2.2, 15, 2.2, 19), foot(0, 9.5, 180, 2, 0), 4, 'furniture', { base: 20 }),
    A('complete', 'old-city', 'سکوی بلند شهر کهن', 'High terrace of the older city', 'terrace', box(-118, 530, -46, 594), air(-82, 562, 42, 60), 0, 'land'),
    // ---- today
    T('t-hall', 'پایه‌ستون‌های تالار', 'Column bases of the hall', 'hall', box(-29, -29, 29, 29), 0, 4.4, 0, 1, 'remains', 0.47),
    T('t-porch-n', 'ایوان شمالی', 'Northern portico', 'iwan', box(-35.5, -55.5, 35.5, -35), -20, -47, -90, 0.5),
    T('t-bull', 'سرستون گاو', 'Bull capital', 'tower', box(31.5, -41.5, 36.5, -37.5), 33, -46, 187, 3),
    T('t-column', 'پایهٔ زنگی و ستون', 'Bell base and column', 'tower', box(10.7, -45.8, 14.7, -41.8), 8, -48, 220, 3),
    T('t-porch-w', 'ایوان باختری', 'Western portico', 'iwan', box(-56.6, -35, -35, 32.5), -47.5, -30, 180, 0.5),
    T('t-courts', 'حیاط‌ها و خانهٔ شاه', 'Courts and residence', 'building', box(-105.5, 81.3, 101, 168.7), -22, 119, 0, 1, 'stumps'),
    T('t-pit', 'گودال ژرف حیاط خاوری', 'Deep pit of the east court', 'area', box(38.5, 108, 74, 125), 47, 104, 180, 0, 'pitface'),
    T('t-gate', 'ویرانهٔ دروازهٔ داریوش', 'Remains of the Gate of Darius', 'gate', box(158, 120, 186, 160), 151, 140, -90, 1),
    A('today', 't-castle', 'قلعهٔ شوش', 'Castle of Susa', 'building', BUILDINGS.castle, air(-120, 280, 34, 46), 12, 'castle'),
    A('today', 't-museum', 'موزهٔ شوش', 'Museum of Susa', 'building', BUILDINGS.museum, air(-184, 236, 22, 34), 6, 'town'),
    A('today', 't-daniel', 'آرامگاه دانیال', 'Shrine of Daniel', 'building', BUILDINGS.daniel, air(-240, 340, 40, 40), 8, 'town'),
    A('today', 't-propylaeum', 'ویرانهٔ دروازهٔ بیرونی', 'Remains of the outer gate', 'building', BUILDINGS.propylaeum, air(268, 160, 24, 34), 1, 'stumps'),
    // ---- round the palace; without a goto: not in the scene yet
    A('today', 't-trench', 'خانه‌های کاوشگاه شهر شاهی', 'Royal City excavation: houses', 'area', [[281, 163], [342, 113], [377, 120], [368, 139], [330, 172], [297, 200], [289, 180]], foot(336, 152, 40, -6, -11), 1, 'royal-city-dig'),
    A('today', 't-trench-cut', 'گودال ژرف شهر شاهی', 'Deep cut of the Royal City', 'area', [[372, 139], [410, 153], [395, 166], [378, 150], [335, 190], [303, 226], [291, 227], [298, 202]], air(330, 200, 30, 40), 0, 'land'),
    A('today', 't-trench-n', 'گودال‌های شمالی شهر شاهی', 'Northern cuts of the Royal City', 'area', box(363, 60, 384, 116), air(374, 90, 26, 40), 0, 'land'),
    A('today', 't-edge', 'لبهٔ سکوی کاوش‌شده', 'Edge of the excavated platform', 'wall', [[-142, 21], [-55, 21], [-55, -51], [57, -51], [57, -47], [-51, -47], [-51, 25], [-142, 25]], air(-60, -40, 16, 34), 0, 'land'),
    A('today', 't-nw', 'آثار شمال‌باختری', 'North-western remains', 'building', box(-107, 61, -62, 73), foot(-76, 78, 60, -8, 0), 0.4, 'royal-city-dig'),
    A('today', 't-sw-wall', 'دیوار جنوب‌باختری', 'South-western wall', 'wall', box(-150, 200, -88, 205), foot(-118, 194, 200, -8, 0), 0.7, 'royal-city-dig'),
    A('today', 't-acropolis', 'گودال‌های کاوش ارگ', 'Excavation pits of the Acropolis', 'area', [[84, 332], [180, 330], [204, 392], [178, 428], [96, 420]], air(150, 380, 26, 50), 0, 'relief'),
    A('today', 't-shavur', 'کاخ شاوور', 'Shavur palace', 'building', BUILDINGS.shavurPalace),
  ],
  paths: [
    ...Object.keys(LAND).map((w) => ({ id: 'river-' + w, name: { fa: 'رود شاوور', en: 'Shavur river' }, kind: 'water', floor: 'g', era: w, line: near(line(RIVER), w), width: w === 'today' ? 22 : 34 })).filter((r) => r.line.length > 1),
    ...FOOTWAYS.map(([w, ...l], k) => ({ id: 't-way-' + k, name: { fa: 'راه شنی بازدید', en: 'Gravel way' }, kind: 'path', floor: 'g', era: 'today', line: line([w, ...l], 1), width: w })),
    { id: 't-walk', name: { fa: 'راه چوبی', en: 'Boardwalk' }, kind: 'path', floor: 'g', era: 'today', line: [[0, 6], [0, -25]], width: 1.6 },
    ...ROADS.filter((r) => r[0] >= 8).map((r, k) => ({ id: 'road-' + k, name: { fa: 'خیابان', en: 'Street' }, kind: 'street', floor: 'g', era: 'today', line: near(line(r, 1), 'today'), width: r[0] })).filter((r) => r.line.length > 1),
  ],
  sources: ['OpenStreetMap contributors, ODbL 1.0', 'World Heritage nomination file 1455 (plans)', 'satellite view (traced)'],
};
