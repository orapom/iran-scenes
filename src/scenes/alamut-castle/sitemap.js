// The site map of Alamut Castle (src/lib/sitemap/README.md): the rock and the castle on it, north up: the land, the
// lower castle's courts and the upper castle in the complete state; the land and the ruin in today's (`era` on each area). What is built is in the scene's own metres,
// from plan.js; what the survey and the descriptions tell of and the scene has not built is `built: false`, at its place
// on the survey plan as fitted to the scene's (longer) crest; the mosque's place is not known, so it is not on the map.
// The fit to the earth and the sources: places/alamut-castle/NOTES.md, "Site map" and "Plan".
import { COURTS, STAIRS, POOL, GATEHOUSE, HALL, STORES, QUARTERS, UPGATE, WESTGATE, F } from './plan.js';
import { LINE, W } from './walkway.js';

const r1 = (v) => +v.toFixed(2);
const box = (x0, x1, z0, z1) => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]].map((p) => p.map(r1));
const circle = (x, z, r, n = 18) => Array.from({ length: n }, (_, k) => [r1(x + Math.cos(k / n * 2 * Math.PI) * r), r1(z + Math.sin(k / n * 2 * Math.PI) * r)]);
// a strip of width w along a line
function strip(L, w) {
  const a = [], b = [];
  L.forEach((p, i) => { const q = L[Math.max(0, i - 1)], s = L[Math.min(L.length - 1, i + 1)], l = Math.hypot(s[0] - q[0], s[1] - q[1]), nx = -(s[1] - q[1]) / l * w / 2, nz = (s[0] - q[0]) / l * w / 2; a.push([r1(p[0] + nx), r1(p[1] + nz)]); b.unshift([r1(p[0] - nx), r1(p[1] - nz)]); });
  return a.concat(b);
}
// a flying view from the south-east side of a spot, looking down at it
const air = (x, z, h, d = 34) => ({ pos: [x + d * 0.35, h + d * 0.55, z + d * 0.94], yaw: 0.36, pitch: -0.42, fly: true });
// on foot in one state of the place only; in the other the same click flies over the spot
const era = () => (typeof document === 'undefined' ? 'complete' : document.body.dataset.era || 'complete');
function foot(when, x, y, z, yaw, pitch = 0) {
  const on = { pos: [x, y + 1.62, z], yaw, pitch, fly: false }, off = air(x, z, 200), g = () => (era() === when ? on : off);
  return { get pos() { return g().pos; }, get yaw() { return g().yaw; }, get pitch() { return g().pitch; }, get fly() { return g().fly; } };
}
const W_ = Math.PI / 2, E_ = -W_, S_ = Math.PI, N_ = 0;   // looking along -x, +x, +z, -z
const c = (i) => box(...COURTS[i].slice(0, 4));
const spur = (t, d) => [r1(20 + 0.69 * t - 0.72 * d), r1(-668 + 0.72 * t + 0.69 * d)];
const PATH = [[29, -668.8], [31, -667.3], spur(16, 1), ...Array.from({ length: 11 }, (_, k) => { const t = 30 + k * 14; return spur(t, 4 + 5 * Math.sin(t * 0.035) + 1.5 * Math.sin(t * 0.13)); })];
const VISIT = [[22.8, -664.4], spur(22, -8), spur(38, 8), spur(56, -6), spur(76, 6), ...Array.from({ length: 5 }, (_, k) => { const t = 96 + k * 18; return spur(t, 2 + 4 * Math.sin(t * 0.03)); })];
// floor: land, lower and upper; the castle's own two belong to the complete state, 'today' is the ruin, lying on the same rock
const A = (id, fa, en, kind, floor, poly, goto, o) => ({ id, name: { fa, en }, kind, floor: floor === 'today' ? 'lower' : floor, ...(floor === 'land' ? {} : { era: floor === 'today' ? 'today' : 'complete' }), poly, built: !!goto, ...(goto ? { goto } : {}), ...o });
const P = (n) => ({ part: 'alamut-castle/' + n });
const cell = (STORES.x1 - STORES.x0 - 2 * STORES.th - 0.8 * (STORES.n - 1)) / STORES.n, cx = (i) => STORES.x0 + STORES.th + i * (cell + 0.8);
const STORE_NAMES = [['انبار نخست', 'First store'], ['انبار دوم', 'Second store'], ['انبار سوم', 'Third store'], ['انبار چهارم', 'Fourth store']];
const qm = (QUARTERS.x0 + QUARTERS.x1) / 2;

export const sitemap = {
  meta: { id: 'alamut-castle/sitemap', name: { fa: 'نقشهٔ قلعهٔ الموت', en: 'Site map of Alamut Castle' }, kind: 'sitemap', place: 'alamut-castle', made: 'code', sources: ['places/alamut-castle/NOTES.md#plan', 'places/alamut-castle/NOTES.md#site-map'] },
  origin: { lat: 36.439743, lon: 50.581824, alt: 1965 },   // puts the middle of the great room on the castle's coordinates
  north: 45, miniSpan: 90, startFloor: 'lower',
  floors: [
    { id: 'land', name: { fa: 'کوه و دره', en: 'Rock and valley' }, z: 162.9 },   // the map is cut off just under the crest, so that the castle stands on its rock
    { id: 'lower', name: { fa: 'دژ پایین', en: 'Lower castle' }, z: 177 },
    { id: 'upper', name: { fa: 'دژ بالا', en: 'Upper castle' }, z: 187.6 },
  ],
  areas: [
    // ---- the land
    A('rock', 'صخرهٔ الموت', 'Rock of Alamut', 'hill', 'land', [[-215, -690], [-150, -694], [-60, -694], [20, -684], [40, -672], [24, -650], [-30, -640], [-120, -636], [-205, -646]], air(-90, -655, 170, 190), { label: [-90, -665], h: 14 }),
    A('spur', 'یال سبز، تنها راه', 'The spur, the one approach', 'hill', 'land', [spur(16, 26), spur(16, -26), spur(60, -30), spur(130, -26), spur(172, -14), spur(180, 2), spur(172, 18), spur(130, 28), spur(60, 30)], { pos: [spur(120, 4)[0], null, spur(120, 4)[1]], yaw: 0.72, pitch: 0.12 }, { label: spur(130, 12), h: 14 }),
    A('path', 'راه سنگی تا دروازه', 'Stone path to the gate', 'path', 'land', strip(PATH, 2.4), foot('complete', 34, 181, -665, 1.2, 0.1), { nolabel: true, era: 'complete', base: 14.1 }),
    A('outlook', 'برج دیده‌بانی یال', 'Watch tower on the spur', 'tower', 'land', circle(...spur(30, -19), 6.4), air(...spur(30, -19), 190), { era: 'complete', base: 14 }),
    A('channels', 'آبراهه‌های جبههٔ جنوبی', 'Water channels of the south face', 'water', 'land', strip([[-150, -642], [-100, -637], [-40, -640], [10, -648]], 3.6)),
    A('channel-cisterns', 'آب‌انبارهای بالای آبراهه', 'Cisterns above the channels', 'water', 'land', box(-84, -62, -648, -644)),
    A('rock-stairs', 'پله‌های کنده در صخره', 'Rock-cut stairs', 'stair', 'land', strip([[-128, -650], [-118, -641]], 2.4)),
    A('onion', 'دژ کوچک پشتهٔ جنوب‌خاوری', 'Small fort on the south-east ridge', 'building', 'land', [[56, -684], [104, -676], [112, -664], [70, -668]]),
    A('tunnel', 'نقب پشتهٔ جنوب‌خاوری', 'Tunnel through the south-east ridge', 'path', 'land', strip([[78, -688], [86, -658]], 2)),
    // ---- the lower castle
    A('gatehouse', 'دروازه‌خانه', 'Gatehouse', 'gate', 'lower', box(GATEHOUSE.x0, GATEHOUSE.x1, GATEHOUSE.z0, GATEHOUSE.z1), foot('complete', 22.6, F.gate, -669, W_), P('gatehouse')),
    A('guard-n', 'اتاق نگهبانان، شمال', 'North guard room', 'room', 'lower', box(15.6, 23.4, -673.4, -671.4), foot('complete', 17.2, F.gate, -672.4, E_), P('gatehouse')),
    A('guard-s', 'اتاق نگهبانان، جنوب', 'South guard room', 'room', 'lower', box(15.6, 23.4, -666.6, -664.6), foot('complete', 17.2, F.gate, -665.6, E_), P('gatehouse')),
    A('c1', 'حیاط دروازه', 'Gate court', 'court', 'lower', c(0), foot('complete', 12, F.c1, -664, 0.9), P('courts')),
    A('c2', 'حیاط خانه‌ها', 'Court of the quarters', 'court', 'lower', c(1), foot('complete', 1.5, F.c2, -664, 0.7), P('courts')),
    A('c3', 'حیاط انبارها', 'Court of the stores', 'court', 'lower', c(2), foot('complete', -17, F.c3, -663.5, 0.9), P('courts')),
    A('c4', 'حیاط پای دژ بالا', 'Court below the upper castle', 'court', 'lower', c(3), foot('complete', -36, F.c4, -676, 2.0), P('courts')),
    A('dwelling', 'اتاق نشیمن', 'Dwelling room', 'room', 'lower', box(QUARTERS.x0 + 0.9, qm - 0.35, QUARTERS.z0 + 0.9, QUARTERS.z1 - 0.9), foot('complete', -7.4, F.c2 + 0.12, -674.4, N_), P('quarters')),
    A('kitchen', 'آشپزخانه و تنور', 'Kitchen and oven', 'room', 'lower', box(qm + 0.35, QUARTERS.x1 - 0.9, QUARTERS.z0 + 0.9, QUARTERS.z1 - 0.9), foot('complete', -0.6, F.c2 + 0.12, -674.4, N_), P('quarters')),
    ...STORE_NAMES.map(([fa, en], i) => A('store' + (i + 1), fa, en, 'room', 'lower', box(cx(i), cx(i) + cell, STORES.z0 + STORES.th, STORES.z1 - STORES.th), foot('complete', cx(i) + cell / 2, F.c3 + 0.12, -673.4, N_), P('storerooms'))),
    A('domed-lower', 'آب‌انبار گنبددار', 'Domed cistern house', 'building', 'lower', box(-40.5, -31.5, -669.5, -662.5), air(-36, -666, 189), {}),
    A('tower-s', 'برج دیوار جنوبی', 'South wall tower', 'tower', 'lower', circle(-21, -656, 6.2), air(-21, -656, 192)),
    A('tower-gate', 'برج کنار دروازه', 'Tower by the gate', 'tower', 'lower', circle(10, -660, 5.6), air(10, -660, 193)),
    A('south-rooms', 'ردیف اتاق‌های دیوار جنوبی', 'Row of rooms along the south wall', 'room', 'lower', box(-58, -44, -663, -657)),
    A('mangers', 'آخورهای کنده در صخره', 'Mangers cut in the rock', 'room', 'lower', box(-9, 3, -663, -657.6)),
    A('east-cisterns', 'آب‌انبارهای کوچک خاوری', 'Small eastern cisterns', 'water', 'lower', box(5, 11, -680, -677.6)),
    A('gate-tunnel', 'دالان سنگی دروازه', 'Gate tunnel in the rock', 'gate', 'lower', box(24.8, 30.8, -676, -674)),
    A('tongue', 'زبانهٔ باختری و اتاق‌هایش', 'West tongue and its rooms', 'terrace', 'lower', box(-186, -152, -668, -659)),
    A('west-block', 'ساختمان باختری', 'West block', 'building', 'lower', box(-184, -166, -680.5, -669.5), air(-175, -675, 189)),
    A('tower-w', 'برج باختری', 'West tower', 'tower', 'lower', circle(-193, -668, 7.6), air(-193, -668, 195)),
    A('west-stair', 'پلهٔ باختری', 'West stair', 'stair', 'lower', box(-163.4, -150.2, -671.8, -669), foot('complete', -161.8, F.west + 1.2, -670.4, E_, 0.25), P('courts')),
    A('well-room', 'اتاق چاه در صخره', 'Well chamber in the rock', 'room', 'lower', circle(-205, -676, 3.4)),
    // ---- the upper castle
    A('upgate', 'دروازهٔ دژ بالا', 'Gateway of the upper castle', 'gate', 'upper', box(UPGATE.x0, UPGATE.x1, UPGATE.z0, UPGATE.z1), foot('complete', -57, F.up, -669, W_, 0.1), P('courts')),
    A('u1', 'حیاط نخست بالا', 'First upper court', 'court', 'upper', [[-79, -686.4], [-70.6, -686.4], [-70.6, -685.6], [-61.8, -685.6], [-61.8, -657.4], [-70.6, -657], [-70.6, -676.4], [-79, -676.4]], foot('complete', -68, F.u1, -663, 0.2), P('courts')),
    A('u2', 'حیاط میانی بالا', 'Middle upper court', 'court', 'upper', c(8), foot('complete', -81, F.u2, -680, W_), P('courts')),
    A('u3', 'ایوان جلوی تالار', 'Terrace before the hall', 'terrace', 'upper', [[-134.8, -687.8], [-92, -687.8], [-92, -678.6], [-95.6, -678.6], [-95.6, -684.6], [-112.8, -684.6], [-112.8, -673], [-134.8, -673]], foot('complete', -119, F.u3, -683, S_), P('courts')),
    A('u4', 'حیاط آب‌انبار', 'Cistern court', 'court', 'upper', [[-146.8, -686], [-134.8, -686], [-134.8, -657.5], [-146.8, -657.5]], foot('complete', -139, F.u4, -662, 0.3, -0.1), P('courts')),
    A('ante', 'پیش‌تالار', 'Anteroom', 'room', 'upper', box(-127.9, -112.9, -671.6, -668.8), foot('complete', -114.6, HALL.y, -670.2, W_), P('hall')),
    A('great-room', 'تالار بزرگ', 'Great room', 'hall', 'upper', box(-127.9, -112.9, -667.9, -658.4), foot('complete', -114.4, HALL.y, -663.1, W_, 0.05), P('hall')),
    A('library', 'کتابخانه', 'Library', 'room', 'upper', box(-133.1, -128.8, -671.6, -658.4), foot('complete', -130.6, HALL.y, -661, N_), P('hall')),
    A('cistern', 'آب‌انبار روباز و تاک', 'Open cistern and vine', 'water', 'upper', box(POOL.x0, POOL.x1, POOL.z0, POOL.z1), foot('complete', -139.4, F.u4, -666.6, N_, -0.25), P('cistern')),
    A('westgate', 'دروازهٔ باختری', 'West gateway', 'gate', 'upper', box(WESTGATE.x0, WESTGATE.x1, WESTGATE.z0, WESTGATE.z1), foot('complete', -145.4, F.u4, -670.4, W_), P('courts')),
    A('drum', 'برج بزرگ گرد', 'Great drum tower', 'tower', 'upper', circle(-100, -660.5, 9.2), air(-100, -660.5, 222, 44)),
    A('domed', 'ساختمان گنبددار', 'Domed block', 'building', 'upper', box(-87.5, -70.7, -674, -660), air(-79, -667, 210)),
    A('rear', 'ساختمان پشتی', 'Rear block', 'building', 'upper', box(-112, -96, -684.5, -673.5), air(-104, -679, 211)),
    A('tower-corner', 'برج گوشه', 'Corner tower', 'tower', 'upper', circle(-147, -659, 6.4), air(-147, -659, 207)),
    A('rock-rooms', 'اتاق‌های سنگی و حوضچه', 'Rock chambers and pool', 'room', 'upper', box(-146, -137, -692, -687)),
    // ---- the ruin today
    A('ruin', 'تودهٔ ویرانه و داربست', 'Ruin mass and scaffold', 'building', 'today', [[-146, -684], [-100, -688], [-66, -684], [-62, -668], [-70, -657], [-110, -654], [-146, -660]], air(-104, -662, 205, 70), { label: [-104, -678] }),
    A('walkway', 'راهرو چوبی بازدید', "Visitors' walkway", 'path', 'today', strip(LINE, W), foot('today', -84, 195.3, -671, W_, 0.05), P('walkway')),
    A('visit-path', 'راه بازدیدکنندگان', "Visitors' path", 'path', 'today', strip(VISIT, 1.8), { pos: [spur(96, 3)[0], null, spur(96, 3)[1]], yaw: 0.72, pitch: 0.15 }, { label: spur(120, 3), floor: 'land', base: 14.1 }),
    A('dig', 'اتاق‌های کاوش و سایبان', 'Excavated rooms and shelters', 'area', 'today', [[-60, -684], [10, -682], [14, -668], [6, -657], [-56, -657]], air(-24, -668, 188, 46), { label: [-24, -676] }),
    A('west-ruin', 'ویرانهٔ باختری', 'Western remains', 'area', 'today', [[-198, -676], [-152, -680], [-150, -658], [-172, -655], [-194, -658]], air(-172, -668, 188, 46)),
  ],
  paths: STAIRS.map(([xa, xb, z0, z1, ya], i) => ({ id: 'stair-' + i, name: { fa: 'پله', en: 'Steps' }, kind: 'stair', era: 'complete', floor: xa === -163.4 ? 'lower' : ya < 185 && i < 7 ? 'lower' : 'upper', line: [[xa, (z0 + z1) / 2], [xb, (z0 + z1) / 2]] })),
  sources: ['Measured ground plan of a 1960s field survey (places/alamut-castle/SOURCES.md, Other sources)', 'An online gazetteer of Iran'],
};
