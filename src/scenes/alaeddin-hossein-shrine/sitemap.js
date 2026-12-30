// The site map of the shrine of Sayyid Ala al-Din Husayn (src/lib/sitemap/README.md), north up, in the scene's metres;
// set on the earth by the shrine's outline in OpenStreetMap (NOTES.md "Site map"). Rooms of which only the envelope is known say so
// in their names («تنها پوسته» / "envelope only"); what is not built is on the map with `built: false`. Update the flags every pass, in the same commit.
import { TEA } from './tea-house-plan.js';
import { ANNEX } from './west-annex.js';
import { COOLERS, SIZE } from './water-coolers.js';
import { ALLEY, NAVE, PIERS, ROOMS, SOUTH, TOMB, ZARIH } from './inner-plan.js';
import { ROWS } from './shops-plan.js';
import { CORNER, LOW, RED, SHOPS } from './lanes-plan.js';
import { BASE, MASJED, NORTH_HALL, RANGE, STAIR } from './rooms-plan.js';
import { GATE } from './gate-plan.js';
import { GREAT_BED } from './court-things.js';
import { READ } from './library-reading.js';
import { LEND } from './library-lending.js';
import { BED, EAST_COURT, KIOSK, LONG, NORTH as BACK, PARK_E, PARK_E2, PARK_S, RUIN, SHEDS, STRIP, TERRACE, YARD } from './precinct-plan.js';
import { CLOCK, EAST, FRONT, HALL, MINARET, MOSQUE, NORTH, ORIGIN, PORTICO, SIDE, WEST, HALL_RIM } from './plan.js';

const box = (x0, x1, z0, z1) => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]], round = (x, z, r, n = 16) => Array.from({ length: n }, (_, i) => [x + Math.cos(i / n * 6.2832) * r, z + Math.sin(i / n * 6.2832) * r]);
const go = (x, z, yaw = 0, pitch = 0.12) => ({ pos: [x, null, z], yaw, pitch, level: 'g' }), E = -Math.PI / 2, W = Math.PI / 2, S = Math.PI, P = 'alaeddin-hossein-shrine/', H = HALL, F = FRONT, s = SIDE.x, b = CLOCK.base, T = TOMB, R = ROOMS;
const PH = (e) => [[PIERS.x0, PIERS.zs], [PIERS.x1, PIERS.zs], [PIERS.x1, PIERS.zn], [PIERS.in0, PIERS.zn], [PIERS.in0, PIERS.rows[2] - PIERS.hp], [PIERS.x0, PIERS.rows[2] - PIERS.hp]].map(([x, z]) => [e * x, z]);
const a = (id, fa, en, kind, floor, built, poly, o = {}) => ({ id, name: { fa, en }, kind, floor, built, poly, ...o });

export const sitemap = {
  meta: { id: 'alaeddin-hossein-shrine/sitemap', name: { fa: 'نقشهٔ امامزاده سید علاءالدین حسین', en: 'Site map of the shrine of Sayyid Ala al-Din Husayn' }, kind: 'sitemap', place: 'alaeddin-hossein-shrine', made: 'code',
    sources: ['OpenStreetMap (ODbL): ways 974580100, 974580102, 1323468691, 1323468693 and the quarter', 'satellite picture with a metre grid (SOURCES.md)', 'src/scenes/alaeddin-hossein-shrine/PLAN.md'] },
  origin: ORIGIN, north: NORTH,
  floors: [{ id: 'g', name: { fa: 'همکف', en: 'Ground floor' }, z: 0 }, { id: 'u', name: { fa: 'غرفه‌های بالا', en: 'Upper galleries' }, z: 6.2 }, { id: 'r', name: { fa: 'بام', en: 'Roof' }, z: 12.1 }],
  startFloor: 'g', miniSpan: 120,
  areas: [
    a('court', 'صحن', 'The court', 'court', 'g', true, [[-34, FRONT.z], [28, FRONT.z], [28, 21], [10.4, 21], [10.4, 34.5], [-34, 34.5]], { part: P + 'court', label: [-22, 20], goto: go(-6, 29, -0.2, 0.22) }),
    a('east-court', 'صحن شرقی', 'The east court', 'court', 'g', true, EAST_COURT, { part: P + 'east-court', label: [36, -14], goto: go(33, 8, -0.35, 0.05) }),
    a('square', 'میدان آستانه', 'The Astaneh square', 'court', 'g', true, [[-32, 37.2], [44, 37.2], [44, 77.9], [-27.8, 77.9], [-26, 71]], { part: P + 'court', goto: go(-2, 72, 0, 0.12) }),
    a('street-front', 'پیاده‌رو و سنگ‌فرش خیابان', 'The street side: pavement and setts', 'court', 'g', true, [[-27.8, 77.9], [44, 77.9], [44, 97], [-14, 97], [-24, 83]], { part: P + 'court', nolabel: true, goto: go(-12, 90, 0, 0.15) }),
    ...GATE.frames.map(([x0, x1], i) => a(i ? 'portal-e' : 'portal-w', i ? 'سردر سنگی شرقی' : 'سردر سنگی غربی', i ? 'The east stone portal' : 'The west stone portal', 'gate', 'g', true, box(x0, x1, GATE.z - 0.45, GATE.z + 0.45), { h: 6.9, part: P + 'gate', nolabel: true, goto: go((x0 + x1) / 2, 87, 0, 0.3) })),
    a('great-bed', 'باغچهٔ بزرگ میدان', 'The great bed of the square', 'garden', 'g', true, GREAT_BED, { part: P + 'court-things', nolabel: true, goto: go(4.4, 62, -1.5, 0.05) }),
    a('tea-house', 'چای‌خانهٔ حضرت رضا (ع)', 'The tea house', 'building', 'g', true, Array.from({ length: 6 }, (_, i) => [TEA.x + Math.cos(TEA.a0 + i * Math.PI / 3) * TEA.r, TEA.z + Math.sin(TEA.a0 + i * Math.PI / 3) * TEA.r]), { h: 3.4, part: P + 'tea-house', goto: go(12.9, 52.2, E + 0.22, 0.08) }),
    a('fountain', 'سقاخانهٔ دو دست', 'The drinking fountain with two hands', 'water', 'g', true, box(-11.8, -8.2, GATE.z - 0.4, GATE.z + 0.4), { h: 3.1, part: P + 'gate', nolabel: true, goto: go(-10, 83.4, 0, 0) }),
    a('shrine', 'بنای حرم', 'The shrine', 'building', 'g', true, box(-s, s, H.z0, F.z), { h: 12.1, part: P + 'front', nolabel: true, goto: go(0, 27, 0, 0.25), solids: [{ kind: 'dome', at: [0, 0], r: 6.1, h: 19 }, { kind: 'minaret', at: [-MINARET.x, MINARET.z], r: 1.3, h: 30 }, { kind: 'minaret', at: [MINARET.x, MINARET.z], r: 1.3, h: 30 }] }),
    a('iwan', 'ایوان بزرگ', 'The great iwan', 'iwan', 'g', true, box(-F.iwan.hw, F.iwan.hw, F.iwan.back, F.z), { part: P + 'front', goto: go(0, 16, 0, 0.2) }),
    a('porch-w', 'رواق جلو (چپ)', 'The front porch, left', 'hall', 'g', true, box(-PORTICO.x1, -F.iwan.hw, PORTICO.z0, F.z - F.wall), { part: P + 'front', goto: go(-8.7, 9.8, E, 0.05) }),
    a('porch-e', 'رواق جلو (راست)', 'The front porch, right', 'hall', 'g', true, box(F.iwan.hw, PORTICO.x1, PORTICO.z0, F.z - F.wall), { part: P + 'front', goto: go(8.7, 9.8, W, 0.05) }),
    a('tomb', 'حرم مطهر (زیر گنبد)', 'The tomb chamber, under the dome', 'room', 'g', true, box(-T.h, T.h, -T.h, T.h), { h: 10.8, part: P + 'tomb', goto: go(-0.8, 3.2, 0, 0.14) }),
    a('arm-n', 'شاه‌نشین ضریح', 'The north arm, with the zarih', 'room', 'g', true, box(-T.arm, T.arm, T.n, -T.h), { part: P + 'tomb', nolabel: true, goto: go(0.9, -2.4, 0.1, 0.1) }),
    a('zarih', 'ضریح', 'The zarih', 'area', 'g', true, box(-ZARIH.w / 2, ZARIH.w / 2, ZARIH.z - ZARIH.d / 2, ZARIH.z + ZARIH.d / 2), { h: 3, part: P + 'zarih', goto: go(0.9, -2.4, 0.1, 0.0) }),
    a('arm-s', 'شاه‌نشین جنوبی و درگاه', 'The south arm and doorway', 'room', 'g', true, box(-T.arm, T.arm, T.h, T.s), { part: P + 'tomb', nolabel: true, goto: go(0, 4.6, 0, 0.1) }),
    a('arm-e', 'شاه‌نشین شرقی', 'The east arm', 'room', 'g', true, box(T.h, T.e, -T.arm, T.arm), { part: P + 'tomb', nolabel: true, goto: go(7.2, 0, W, 0.08) }),
    a('arm-w', 'شاه‌نشین غربی', 'The west arm', 'room', 'g', true, box(-T.e, -T.h, -T.arm, T.arm), { part: P + 'tomb', nolabel: true, goto: go(-7.2, 0, E, 0.08) }),
    ...[['ne', 'رواق شمال‌شرقی', 'The north-east room', 1, -1, R.nz], ['nw', 'رواق شمال‌غربی', 'The north-west room', -1, -1, R.nz]].map(([id, fa, en, x, z, far]) => a('room-' + id, fa, en, 'room', 'g', true, [[x * R.x0, z * R.near], [x * R.near, z * R.near], [x * R.near, z * 2.6], [x * R.x1, z * 2.6], [x * R.x1, far], [x * R.x0, far]], { part: P + 'tomb', nolabel: true, goto: go(x * 7.6, z * 5.4, x > 0 ? W : E, 0.05) })),
    a('portico-e', 'رواق کاشی شرقی', 'The tiled east portico', 'hall', 'g', true, box(ALLEY.x0, ALLEY.x1, ALLEY.z1, ALLEY.z0), { part: P + 'porticos', goto: go(11.0, 6.6, 0, 0.06) }),
    a('portico-w', 'رواق کاشی غربی', 'The tiled west portico', 'hall', 'g', true, box(-ALLEY.x1, -ALLEY.x0, ALLEY.z1, ALLEY.z0), { part: P + 'porticos', goto: go(-10.7, 6.8, 0, 0.06) }),
    a('side-iwan-e', 'ایوان شرقی', 'The east iwan', 'iwan', 'g', true, box(s - SIDE.iwan.d, s, SIDE.iwan.z - SIDE.iwan.hw, SIDE.iwan.z + SIDE.iwan.hw), { part: P + 'sides', goto: go(22, -0.4, W, 0.18) }),
    a('side-iwan-w', 'ایوان غربی', 'The west iwan', 'iwan', 'g', true, box(-s, -s + SIDE.iwan.d, SIDE.iwan.z - SIDE.iwan.hw, SIDE.iwan.z + SIDE.iwan.hw), { part: P + 'sides', goto: go(-22, -0.4, E, 0.18) }),
    a('halls', 'شبستان‌های بزرگ (بیرون)', 'The great prayer halls (outside)', 'building', 'g', true, HALL_RIM, { h: 12.4, part: P + 'hall', label: [0, -66], goto: go(34, -30, 1.1, 0.12) }),
    a('pier-hall-e', 'تالار آینهٔ شرقی، با ستون‌های چهارگوش', 'The eastern mirrored hall, on square piers', 'hall', 'g', true, PH(1), { part: P + 'pier-hall', goto: go(10.6, PIERS.ax, E, 0.16) }),
    a('pier-hall-w', 'تالار آینهٔ غربی (قرینهٔ شرقی، از دور دیده شده)', 'The western mirrored hall (twin of the eastern, seen only from afar)', 'hall', 'g', true, PH(-1), { part: P + 'pier-hall', goto: go(-10.6, PIERS.ax, W, 0.16) }),
    a('nave', 'رواق پشت ضریح (کنج‌ها حدسی)', 'The rooms north of the zarih (corners assumed)', 'hall', 'g', true, [[-9, NAVE.s[0]], [9, NAVE.s[0]], [9, -20.8], [NAVE.nx, -20.8], [NAVE.nx, NAVE.z1], [-NAVE.nx, NAVE.z1], [-NAVE.nx, -20.8], [-9, -20.8]], { part: P + 'nave', goto: go(0, -26, S, 0.12) }),
    a('hall-south', 'شبستان بزرگ، شبستان حضرت امام رضا (ع) (درون)', 'The great hall, named after Imam Reza, inside', 'hall', 'g', true, box(-SOUTH.x, SOUTH.x, SOUTH.z1, SOUTH.z0), { part: P + 'south-hall', label: [-12, -45], goto: go(19, -35.7, 1.05, 0.12) }),
    a('hall-north', 'شبستان شمالی، درون (بیشتر حدسی)', 'The north hall, inside (mostly assumed)', 'hall', 'g', true, [[NORTH_HALL.x0, NORTH_HALL.z0], [NORTH_HALL.x1, NORTH_HALL.z0], [NORTH_HALL.x1, NORTH_HALL.ze], [NORTH_HALL.cut, NORTH_HALL.z1], [NORTH_HALL.x0, NORTH_HALL.z1]], { part: P + 'rooms', label: [10, -72], goto: go(1.5, -60.2, 0.1, 0.1) }),
    a('mosque', 'مسجد', 'The mosque', 'building', 'g', true, box(MOSQUE.x0, MOSQUE.x1, MOSQUE.z0, MOSQUE.z1), { h: 6.4, part: P + 'buildings', goto: go(2, 29, E, 0.06) }),
    a('mosque-in', 'درون مسجد', 'The mosque, inside', 'hall', 'g', true, box(MASJED.x0, MASJED.x1, MASJED.z0, MASJED.z1), { part: P + 'rooms', nolabel: true, goto: go(12.6, 29, E, 0.12) }),
    a('clock', 'برج ساعت', 'The clock tower', 'tower', 'g', true, box(CLOCK.x0, CLOCK.x1, CLOCK.z0, CLOCK.z1), { h: 22.5, part: P + 'buildings', goto: go(-15, 45, 0.85, 0.3) }),
    a('clock-base', 'بنای پای برج', "The tower's base", 'building', 'g', true, box(b.x0, b.x1, b.z0, b.z1), { h: 5.4, nolabel: true, part: P + 'buildings', goto: go(-15, 45, 0.85, 0.1) }),
    a('west-annex', 'ساختمان آجری کنار برج (نما)', 'Brick building beside the tower (outside)', 'building', 'g', true, box(ANNEX.x0, ANNEX.x1, ANNEX.z0, ANNEX.z1), { h: ANNEX.h, nolabel: true, part: P + 'west-annex', goto: go(-32, 46, 0.25, 0.1) }),
    a('tower-in', 'درون برج ساعت (حدسی، بی‌عکس)', 'Inside the clock tower (assumed, no picture)', 'room', 'g', true, box(BASE.x0, BASE.x1, BASE.z0, BASE.z1), { part: P + 'rooms', nolabel: true, goto: go(-21.9, 29.9, 1.35, 0.1) }),
    ...COOLERS.map(([x, z], i) => a('cooler-' + i, 'آبسردکن', 'Water cooler', 'area', 'g', true, box(x - SIZE / 2, x + SIZE / 2, z - SIZE / 2, z + SIZE / 2), { part: P + 'east-court', nolabel: true, goto: go(x - 3.6, z, -W, 0.05) })),
    a('seminary', 'مدرسهٔ محمودیه', 'The Mahmudiyya seminary', 'building', 'g', true, box(WEST.x0, WEST.x1, WEST.z0, WEST.z1), { h: 5.6, part: P + 'seminary', label: [-48, 17], goto: go(-28, 14, 1.35, 0.08) }),
    a('seminary-lantern', 'کلاه‌فرنگی بام مدرسه', "The lantern on the seminary's roof", 'building', 'r', true, box(-41.6, -37.2, 8.4, 12.8), { h: 9.2, part: P + 'seminary-lantern', goto: go(-20, 18, 1.35, 0.16) }),
    a('seminary-garden', 'باغچهٔ مدرسه', "The seminary's garden", 'garden', 'g', true, box(WEST.court[0], WEST.court[1], WEST.court[2], WEST.court[3]), { part: P + 'seminary', goto: go(-49.6, 5, 0.5, 0.05) }),
    a('seminary-corner', 'گوشهٔ پخ حیاط با کاشی مربع', "The garden court's cut corner, with its square tile panel", 'area', 'g', true, [[WEST.court[1], WEST.court[3] - 1.7], [WEST.court[1], WEST.court[3]], [WEST.court[1] - 1.7, WEST.court[3]]], { part: P + 'seminary', nolabel: true, goto: go(-47.2, 6.2, -1.45, 0.3) }),
    a('seminary-corner-north', 'گوشهٔ پخ شمال شرقی، راه خروج', 'The north-east cut corner, the way out', 'area', 'g', true, [[WEST.court[1], WEST.court[2] + 1.7], [WEST.court[1], WEST.court[2]], [WEST.court[1] - 1.7, WEST.court[2]]], { part: P + 'seminary', nolabel: true, goto: go(-45.2, -10, -0.8, 0.3) }),
    a('seminary-ardabili', 'طاقنمای کاشی پیش حجرهٔ مقدس اردبیلی', "The tiled bay before Moghaddas Ardabili's room", 'area', 'g', true, box(-47, -42.9, -15.4, -14), { part: P + 'seminary', nolabel: true, goto: go(-46, -9.6, 0, 0.18) }),
    a('seminary-way', 'راهروی مدرسه (سه پله)', 'The way into the seminary (three steps)', 'hall', 'g', true, [[-34, -7.8], [-34, -5.6], [-39.5, -5.6], [-39.5, -12.32], [-41, -12.32], [-42.7, -14], [-42.9, -15.6], [-37.3, -15.6], [-37.3, -7.8]], { part: P + 'seminary', nolabel: true, goto: go(-31.5, -6.7, W, 0.03) }),
    a('seminary-cells', 'حجره‌های مدرسه', "The seminary's cells", 'room', 'g', false, box(-63, -56.9, -20, 24)),
    a('library', 'کتابخانه و نسخه‌های خطی', 'The library and its manuscripts', 'room', 'g', true, box(RANGE.x0, RANGE.x1, RANGE.lib[0], RANGE.lib[1]), { h: 5.2, part: P + 'library', goto: go(-35.6, 6.6, 0.35, 0) }),
    a('lending-room', 'میز امانت کتاب (جای آن حدسی)', 'The lending room (its place is a guess)', 'room', 'g', true, box(LEND.x0, LEND.x1, LEND.z0, LEND.z1), { h: 5.4, part: P + 'library', goto: go(-38.5, 21.4, -0.3, 0) }),
    a('reading-room', 'تالار مطالعه (جای آن حدسی)', 'The reading room (its place is a guess)', 'room', 'g', true, box(READ.x0, READ.x1, READ.z0, READ.z1), { h: 5, part: P + 'library', goto: go(-41.6, 22.2, 0.9, 0) }),
    a('museum', 'موزه', 'The museum', 'room', 'g', true, box(RANGE.x0, RANGE.x1, RANGE.mus[0], RANGE.mus[1]), { h: 5, part: P + 'library', goto: go(-36.4, -1.25, 0.12, 0) }),
    a('library-stair', 'پلهٔ کتابخانه', 'The stair to the library', 'stair', 'g', true, box(-34, -34 + RANGE.out, RANGE.land[1], RANGE.step[0]), { part: P + 'seminary', nolabel: true, goto: go(-31.4, 13.5, 0.4, 0.1) }),
    ...[[1, 'e', 'پلهٔ شرقی غرفه‌ها و بام', 'The east stair, to the galleries and the roof'], [-1, 'w', 'پلهٔ غربی غرفه‌ها', 'The west stair, to the galleries']].flatMap(([k, id, fa, en]) => ['g', 'u'].map((f) => a('stair-' + id + (f === 'u' ? '-u' : ''), fa, en, 'stair', f, true, box(Math.min(k * STAIR.x0, k * STAIR.x1), Math.max(k * STAIR.x0, k * STAIR.x1), STAIR.z0, STAIR.z1), { part: P + 'stairs', nolabel: true, goto: f === 'g' ? go(k * 4.5, 7.12, k > 0 ? E : W, 0.12) : { pos: [k * 4.6, 6.2, 7.0], yaw: k > 0 ? E : W, pitch: 0, level: 'u' } }))),
    a('east-building', 'ساختمان شرق مسجد', 'The building east of the mosque', 'building', 'g', false, box(EAST.x0, EAST.x1, EAST.z0, EAST.z1), { h: 6.2 }),
    // the precinct (precinct-plan.js): places by three satellite pictures
    a('east-bed', 'خیمهٔ فاطمیه', 'The Fatimiyya tent', 'area', 'g', true, round(BED.x, BED.z, BED.r), { part: P + 'east-court', goto: go(43.5, -24, -1.55, 0.02) }),
    a('east-terrace', 'سکوی آجری و خانهٔ سفید', 'The brick terrace and its white house', 'area', 'g', true, box(TERRACE.x0 + 3.2, TERRACE.x1, TERRACE.z0, TERRACE.z1), { part: P + 'east-court', goto: go(47, -34, -0.5, 0.03) }),
    a('terrace-house', 'خانهٔ سفید (تنها بیرون)', 'The white house (outside only)', 'building', 'g', false, box(...TERRACE.house), { h: 3.6, nolabel: true }),
    a('kiosk', 'غرفه‌های سایبان‌دار', 'The stalls under light roofs', 'building', 'g', true, box(KIOSK.red[0], KIOSK.blue[1], KIOSK.red[2], KIOSK.front[3]), { h: 3, part: P + 'east-court', nolabel: true, goto: go(51, 4, 0, 0.02) }),
    ...SHEDS.map((p, i) => a('shed-' + i, 'اتاق‌های کنار دیوار (تنها بیرون)', 'Rooms along the wall (outside only)', 'building', 'g', false, p, { h: 3, nolabel: true })),
    a('east-strip', 'محوطهٔ سنگ‌ها (کارگاه سنگ‌تراشی؟)', 'The yard of cut stone (the carving workshop?)', 'court', 'g', true, box(STRIP.x0, STRIP.x1, STRIP.z0, STRIP.z1), { part: P + 'east-yard', goto: go(50.6, -61, 0.1, 0) }),
    a('east-long', 'ساختمان بلند با بام آبی (تنها بیرون)', 'The long building with a blue roof (outside only)', 'building', 'g', false, LONG, { h: 4.8 }),
    a('north-ground', 'زمین شمال شبستان‌ها', 'The ground north of the halls', 'area', 'g', true, BACK.poly, { part: P + 'back-grounds', goto: go(30, -96, 1.35, 0.02) }),
    a('west-strip', 'باریکهٔ غرب شبستان‌ها', 'The strip west of the halls', 'court', 'g', true, [[-34, -21], [-25.8, -21], [-25.8, -88], [-36, -88], [-37.4, -57], [-37, -21]], { part: P + 'back-grounds', goto: go(-34, -24, 0, 0.03) }),
    a('parking-east', 'پارکینگ شیخ روزبهان', 'The Sheikh Ruzbehan car park', 'area', 'g', true, PARK_E.poly, { part: P + 'car-parks', goto: go(94.6, -36, 0, 0) }),
    a('parking-east-2', 'زمین‌های پارک جنوبی', 'The smaller parking grounds', 'area', 'g', true, PARK_E2.poly, { part: P + 'car-parks', nolabel: true, goto: go(88, -18, -0.7, 0) }),
    a('parking-south', 'پارکینگ سرپوشیدهٔ کنار میدان', 'The roofed car park beside the square', 'area', 'g', true, PARK_S.poly, { h: 4.4, part: P + 'car-parks', goto: go(44, 41, S, 0) }),
    a('old-domes', 'بنای کهنهٔ گنبددار (تنها بیرون)', 'The old domed building (outside only)', 'building', 'g', false, RUIN.poly, { h: 4.2 }),
    a('blue-yard', 'حیاط سرپوشیدهٔ کنار خیابان', 'The covered yard by the street', 'court', 'g', true, YARD, { part: P + 'streets', nolabel: true, goto: go(55.6, 20, S, 0.02) }),
    a('pavement-east', 'پیاده‌روی خیابان شیخ روزبهان', 'The pavement of Sheikh Ruzbehan street', 'area', 'g', true, [[64.4, 0], [71, 0], [79.4, -45], [79, -110], [75, -110], [75.6, -45], [74.4, -41]], { part: P + 'streets', nolabel: true, goto: go(73, -24, -0.2, 0.03) }),
    a('arcade', 'مجتمع خرید روبه‌روی میدان (تنها نمای شرقی و جنوبی)', 'The shopping building facing the square (its east and south fronts only)', 'building', 'g', false, [[-55.7, 48.6], [-58, 109.3], [-86, 108.6], [-81, 48.3]], { h: 9.4, part: P + 'arcade' }),
    ...ROWS.map((o) => a(`shops-${o.i}`, 'مغازه‌های روبه‌روی میدان (جای هر کدام حدسی)', 'Shops opposite the square (which stands where is assumed)', 'building', 'g', true, o.poly, { h: o.low ? 4.1 : 7.1, part: P + 'shops', nolabel: o.i !== 4, goto: go(o.p[0] + o.u[0] * o.l / 2 - o.n[0] * 7, o.p[1] + o.u[1] * o.l / 2 - o.n[1] * 7, S, 0.05) })),
    a('alamdar', 'کوچهٔ علمدار', 'Alamdar lane', 'street', 'g', true, [[-31.6, 113.5], [-58.4, 113.2], [-119.6, 112], [-119.6, 126.4], [-101, 128.9], [-62.4, 131.3], [-31.6, 131.6]], { part: P + 'lanes', goto: go(-40, 126, W, 0.04) }),
    a('hosseini-south', 'خیابان حسینی به سوی جنوب', 'Hosseini street going south', 'street', 'g', true, [[-31, 133.4], [-28.6, 167], [-28.4, 187], [-26.3, 206], [-3.9, 206], [-6.2, 188], [-8.6, 174], [-10.4, 146], [-10, 129]], { part: P + 'lanes', goto: go(-20, 126, S, 0.04) }),
    a('notary', 'دفتر اسناد رسمی (تنها بیرون)', "The notary's office (outside only)", 'building', 'g', true, CORNER, { h: 6.9, part: P + 'lanes', goto: go(-20, 127, W + 0.45, 0.1) }),
    a('pink-brick', 'بنای آجری صورتی (تنها بیرون)', 'The pink brick building (outside only)', 'building', 'g', true, RED, { h: 6.2, part: P + 'lanes', goto: go(-62, 124, W + 0.8, 0.12) }), a('lane-low', 'مغازه‌های کوتاه سر کوچه', 'Low shops at the head of the lane', 'building', 'g', true, LOW, { h: 3.9, part: P + 'lanes', nolabel: true, goto: go(-56, 124, S, 0.06) }),
    ...SHOPS.map((o, k) => a(`shops-south-${k}`, 'مغازه‌های خیابان حسینی (جای هر کدام حدسی)', 'Shops of Hosseini street (which stands where is assumed)', 'building', 'g', true, o.poly, { h: 7.1, part: P + 'lanes', nolabel: true, goto: go(-20, 126, S, 0.05) })),
    a('parking-under', 'پارکینگ زیرزمینی بین‌الحرمین (ورودی)', 'The underground car park of the arcade (its way in)', 'gate', 'g', false, box(-111, -104, 30, 37)),
    a('entrance', 'ورودی صحن', 'The way into the court', 'gate', 'g', true, box(-12.4, -4.6, 33.2, 37.2), { h: 3.3, part: P + 'court', goto: go(-8.4, 43, 0, 0.12) }),
    a('gallery-e', 'غرفه‌های شرقی', 'The east galleries', 'hall', 'u', true, box(3.46, 10.04, 8.7, 12.2), { part: P + 'front', goto: { pos: [4.8, 6.2, 10.3], yaw: E, pitch: 0.02, level: 'u' } }),
    a('gallery-w', 'غرفه‌های غربی', 'The west galleries', 'hall', 'u', true, box(-10.04, -3.46, 8.7, 12.2), { part: P + 'front', goto: { pos: [-4.8, 6.2, 10.3], yaw: W, pitch: 0.02, level: 'u' } }),
    a('hatch', 'دریچهٔ بام', 'The roof hatch', 'stair', 'r', true, box(STAIR.x0, STAIR.x1, STAIR.z0, STAIR.zm[0]), { part: P + 'stairs', nolabel: true, goto: { pos: [4.5, 12.1, 8.4], yaw: 0, pitch: 0.2, level: 'r' } }),
    a('roof', 'بام حرم', "The shrine's roof", 'roof', 'r', true, box(-s, s, H.z0, F.z), { roof: 'flat', part: P + 'hall', goto: { pos: [10, 12.1, 3], yaw: W, pitch: 0.25, level: 'r' } }),
    a('observatory', 'رصدخانه', 'The observatory', 'building', 'r', true, box(-24.3, -4.6, -60.5, -55), { h: 5.8, part: P + 'observatory', goto: { pos: [-15, 12.6, -46], yaw: 0.45, pitch: 0.12, level: 'r' } }),
    a('observatory-room', 'کلاس رصدخانه', "The observatory's lecture room", 'room', 'r', true, box(-13.1, -6.6, -60.2, -55.5), { part: P + 'observatory', nolabel: true, goto: { pos: [-12.2, 12.62, -56.3], yaw: -1.9, pitch: 0, level: 'r' } }),
    a('dome', 'گنبد', 'The dome', 'roof', 'r', true, round(0, 0, 6.1), { h: 19, roof: 'dome', fill: '#6aa7a4', part: P + 'dome', goto: { pos: [13, 24, 17], yaw: 0.65, pitch: 0, fly: true } }),
  ],
  paths: [
    { id: 'street-w', name: { fa: 'خیابان حسینی', en: 'Hosseini street' }, kind: 'street', floor: 'g', width: 9, line: [[-22.3, 109.2], [-28.9, 82.4], [-35.2, 68.4], [-43, 56.3], [-50.7, 45.9], [-67, 32.6], [-86.9, 22.7]] },
    { id: 'street-s', name: { fa: 'خیابان آستانه', en: 'Astaneh street' }, kind: 'street', floor: 'g', width: 14, line: [[-10.8, 114.5], [25.3, 112.6], [56, 114.8], [105.2, 123.5]] },
    { id: 'street-e', name: { fa: 'خیابان شیخ روزبهان', en: 'Sheikh Ruzbehan street' }, kind: 'street', floor: 'g', width: 12, line: [[57, 100], [59, 70], [60.8, 46], [64, 34], [68.8, 20], [73.9, 0], [78, -20], [82.3, -45], [83, -70], [82.4, -105.9]] },
  ],
  sources: ['OpenStreetMap contributors, ODbL 1.0'],
};
