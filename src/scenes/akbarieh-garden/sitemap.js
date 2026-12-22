// The site map of Akbarieh Garden (src/lib/sitemap/README.md): the walled garden, the mansion with its two floors, the
// buildings beside and behind it, the rear court with its horseshoe pool, the stables and the entrance court.
// Outlines: the nomination file's garden plan (figs. 2-281 / 2-285), given as pixels of its crop through layout.js px();
// what the scene has built is in the scene's metres. The frame against the earth: NOTES.md "Site map".
// Update the `built` flags every pass, in the same commit as the scene.
import { AXIS, CROSS, GATE, level, MID, NORTH, ORIGIN, PLOTS, px, REAR, rect, SQUARE, WALL, WEST } from './layout.js';
import { BASIN, BLOCK, DOME, FLOOR, fromHouse, FRONT as F, HALL, K, STAIR as S, TURN, VESTIBULE as V, WING } from './plan.js';
import { basinOutline, BASIN_Z, BEDS } from './court.js';
const P = (...list) => list.map(([X, Y]) => px(X, Y));
const area = (id, fa, en, kind, floor, built, poly, more) => ({ id, name: { fa, en }, kind, floor, built, poly, ...more });
const at = (x, z, yaw = 0, pitch = 0, lv) => ({ goto: { pos: [x, null, z], yaw, pitch, ...(lv && { level: lv }) } });
const turned = (cx, cz, a, list) => list.map(([x, z]) => [+(cx + x * Math.cos(a) + z * Math.sin(a)).toFixed(2), +(cz - x * Math.sin(a) + z * Math.cos(a)).toFixed(2)]);
const CROP = { pistachio: ['پسته', 'Pistachio'], apricot: ['زردآلو', 'Apricot'], plum: ['آلو', 'Plum'], jujube: ['عناب', 'Jujube'], barberry: ['زرشک', 'Barberry'] };
// the house: its rectangles, turned pieces and standing places, given in the units of plan.js
const near2 = ([x, z]) => [+x.toFixed(2), +z.toFixed(2)];
const house = (x0, x1, z0, z1) => rect(Math.min(x0, x1), Math.max(x0, x1), z0, z1).map(([x, z]) => near2(fromHouse(x, z)));
const inHouseAt = (x, z, ...more) => at(...near2(fromHouse(x, z)), ...more);
const FRONT_BACK = fromHouse(0, F - 14.85)[1];
const GARDEN = true;   // the garden beyond the court is built
const sides = [[-1, 'east', 'شرقی'], [1, 'west', 'غربی']];

export const sitemap = {
  meta: { id: 'akbarieh-garden/sitemap', name: { fa: 'نقشهٔ باغ اکبریه', en: 'Site map of Akbarieh Garden' }, kind: 'sitemap', place: 'akbarieh-garden', made: 'code',
    sources: ['The World Heritage nomination file, figs. 2-281, 2-285 and pp. 287-305', 'places/akbarieh-garden/refs/stewardship-plan.jpg (the plots)', 'OpenStreetMap contributors, ODbL 1.0: way 240605761', 'places/akbarieh-garden/NOTES.md#site-map'] },
  origin: ORIGIN,
  north: NORTH,
  miniSpan: 120,
  view: { az: 200, tilt: 52 },
  floors: [
    { id: 'g', name: { fa: 'همکف و باغ', en: 'Ground and garden' }, z: 0 },
    { id: 'upper', name: { fa: 'طبقهٔ بالا', en: 'Upper floor' }, z: +(FLOOR * K).toFixed(2) },
  ],
  relief: { box: [-62, -104, 96, 204], fn: (x, z) => (z > -4.5 ? level(z) : 0) },
  areas: [
    // ---- the court and the mansion's garden front
    area('court', 'حیاط جلوی عمارت', 'Forecourt', 'court', 'g', true, [[-33, -4.55], [-33, -19.5], ...[-1, 1].flatMap((s) => { const e = [[TURN.cx, F], TURN.end, WING.end, [WING.end[0], BLOCK.z1], [BLOCK.x1, BLOCK.z1]].map(([x, z]) => near2(fromHouse(s * x, z))); return s < 0 ? e.reverse() : e; }), [WEST.x0, WEST.front], [38, WEST.front], [38, -4.55]], { label: [15, -6.5], ...at(-9, -7, -0.6, 0.12) }),
    area('basin', 'حوض جلوی عمارت', 'Lobed basin', 'water', 'g', true, basinOutline().getPoints(4).map((p) => [+p.x.toFixed(2), +(BASIN_Z - p.y).toFixed(2)]), at(0, -6, 0, -0.1)),
    ...BEDS.map((b, i) => area('bed-' + i, 'باغچهٔ گل', 'Flower bed', 'garden', 'g', true, Array.from({ length: 14 }, (_, k) => [+(b.x + b.rx * Math.cos(k * Math.PI / 7)).toFixed(2), +(b.z + b.rz * Math.sin(k * Math.PI / 7)).toFixed(2)]), { nolabel: true, detail: { trees: false }, ...at(b.x, b.z + b.rz + 1.2, 0, -0.35) })),
    area('ceremonial', 'عمارت تشریفات', 'Ceremonial building', 'building', ['g', 'upper'], true, house(-8.3, 8.3, F - 14.85, F), { h: 8.3, label: near2(fromHouse(0, F - 12)), ...at(0, -20.4, 0, 0.3), solids: [{ kind: 'dome', at: near2(fromHouse(0, (DOME.z0 + DOME.z1) / 2)), r: 1.1, h: 1.1 }] }),
    area('landing', 'طاق ورودی', 'Entrance vault', 'iwan', 'g', true, house(-1.95, 1.95, S.back, F), inHouseAt(0, F - 1.2, 0, 0.1)),
    ...sides.flatMap(([s, en, fa]) => [
      area('stair-' + en, 'پلکان ' + fa, 'Stair, ' + en, 'stair', 'g', true, house(s * 1.95, s * 7.2, S.halfZ, F - 0.6), { nolabel: true, ...inHouseAt(s * 1.2, F - 1.4, s > 0 ? -1.57 : 1.57, 0.25) }),
      area('vestibule-' + en, 'هشتی ' + fa, 'Vestibule, ' + en, 'room', 'upper', true, house(s * V.x0, s * V.x1, V.z1, V.z0), inHouseAt(s * 5.8, V.z0 - 1, s > 0 ? 1.57 : -1.57, 0.15, 'upper')),
      area('wing-' + en, 'بال ' + fa, 'Wing, ' + en, 'building', ['g', 'upper'], true, turned(s * WING.at[0], WING.at[1], -s * WING.a, rect(-WING.w / 2, WING.w / 2, -WING.deep, 0)).map(([x, z]) => near2(fromHouse(x, z))), { h: +(WING.h * K).toFixed(1), ...at(s * 9.2, -17.6, -s * 0.7, 0.2) }),
      area('return-' + en, 'گوشهٔ شکستهٔ ' + fa, 'Angled bay, ' + en, 'building', ['g', 'upper'], true, turned(s * TURN.at[0], TURN.at[1], s * TURN.a, rect(-TURN.w / 2, TURN.w / 2, -2.2, 0)).map(([x, z]) => near2(fromHouse(x, z))), { h: 8.2, nolabel: true, ...at(s * 8.6, -20.9, s * 0.6, 0.2) }),
      area('end-' + en, 'بنای سر بال ' + fa, 'End block, ' + en, 'building', ['g', 'upper'], true, house(s * BLOCK.x0, s * BLOCK.x1, BLOCK.z0, BLOCK.z1), { h: +(BLOCK.h * K).toFixed(1), nolabel: true, ...at(s * 15.6, -12.4, 0, 0.2) }),
    ]),
    area('gallery', 'ایوان سراسری بالا', 'Upper gallery', 'iwan', 'upper', true, house(-7.65, 7.65, F - 2.65, F), { label: near2(fromHouse(0, F - 1.4)), ...inHouseAt(0, F - 1.5, 3.14, -0.05, 'upper') }),
    area('mirror-hall', 'تالار آینه', 'Mirror Hall', 'hall', 'upper', true, house(-HALL.x, HALL.x, HALL.z1, HALL.z0), inHouseAt(0, HALL.z0 - 1.2, 0, 0.15, 'upper')),
    area('dome-room', 'اتاق زیر نورگیر', 'Room under the lantern', 'room', 'upper', true, house(-DOME.x, DOME.x, DOME.z1, DOME.z0), inHouseAt(0, DOME.z0 - 0.7, 0, 0.7, 'upper')),
    area('basin-room', 'حوض‌خانه', 'Basin room', 'room', 'g', true, house(-BASIN.h, BASIN.h, BASIN.z1, BASIN.z0), inHouseAt(-1.2, BASIN.z1 + 0.5, 3.5, -0.2)),
    area('white-room', 'اتاق سفید پشت حوض‌خانه', 'White room behind it', 'room', 'g', true, house(-BASIN.h, BASIN.h, BASIN.a1, BASIN.a0), { nolabel: true, ...inHouseAt(0, BASIN.a1 + 1, 3.14, -0.05) }),
    // ---- the garden beyond the court
    area('avenue', 'خیابان کاج', 'Pine avenue', 'path', 'g', true, rect(-AXIS.hw, AXIS.hw, -4.55, MID.z0), { label: [0, 30], ...at(0, 34, 0, 0.12) }),
    area('avenue-north', 'خیابان کاج، نیمهٔ پایین', 'Pine avenue, lower half', 'path', 'g', GARDEN, rect(-AXIS.hw, AXIS.hw, MID.z1, GATE.z0), { label: [0, 140], ...at(0, 150, 0, 0.12) }),
    area('mid-basin', 'حوض میانهٔ باغ', 'Middle basin', 'water', 'g', GARDEN, rect(-MID.pool.hx, MID.pool.hx, MID.z - MID.pool.hz, MID.z + MID.pool.hz), at(0, MID.z + 5, 0, -0.05)),
    ...PLOTS.map((p) => area('plot-' + p.id, 'کرت ' + CROP[p.crop][0], CROP[p.crop][1] + ' plot', 'garden', 'g', GARDEN, rect(p.x[0], p.x[1], p.z[0], p.z[1]), { detail: { trees: Math.round((p.z[1] - p.z[0]) * 1.3), treeH: p.crop === 'barberry' ? 2 : 4.5 }, ...at((p.x[0] + p.x[1]) / 2, (p.z[0] + p.z[1]) / 2, 0, 0) })),
    ...CROSS.map((c, i) => area('cross-' + i, 'گذر عرضی', 'Cross walk', 'path', 'g', GARDEN, rect(WALL.east + 0.6, WALL.west - 0.6, c.z - c.hw, c.z + c.hw), { nolabel: true, ...at(12, c.z, 1.57, 0) })),
    area('north-gate', 'سردر شمالی', 'North gate', 'gate', 'g', GARDEN, rect(-GATE.w / 2, GATE.w / 2, GATE.z - 0.6, GATE.z + 1.4), { h: GATE.h, ...at(0, GATE.z - 9, 3.14, 0.15) }),
    area('corner-tower', 'برج گوشه', 'Corner tower', 'tower', 'g', GARDEN, Array.from({ length: 12 }, (_, k) => [+(WALL.east + 2.2 * Math.cos(k * Math.PI / 6)).toFixed(2), +(WALL.north + 2.2 * Math.sin(k * Math.PI / 6)).toFixed(2)]), { h: 4.5, ...at(WALL.east + 5, WALL.north - 6, 2.5, 0.1) }),
    // ---- not built yet: beside and behind the mansion
    area('east-range', 'ساختمان کوتاه شرقی', 'Low east range', 'building', 'g', true, rect(-33, -17.8, -25.5, -19.5), { h: 4, ...at(-24, -13, 0, 0.1) }),
    area('east-walk', 'گذر پای ساختمان‌های شرقی', 'Walk before the east range', 'path', 'g', false, P([1132, 600], [1140, 447], [1180, 455], [1160, 590], [1176, 595], [1176, 700], [1150, 735], [1130, 735])),
    area('old-quarter', 'ساختمان‌های کهن شرقی', 'Oldest range (the old living quarter)', 'building', 'g', false, P([1160, 590], [1178, 470], [1272, 490], [1262, 600], [1240, 602], [1240, 655], [1250, 662], [1245, 735], [1180, 735], [1176, 592]), { h: 5 }),
    area('stable', 'اصطبل', 'Stables', 'building', 'g', false, P([1272, 476], [1400, 508], [1452, 528], [1475, 555], [1490, 642], [1440, 652], [1320, 652], [1250, 660], [1240, 602], [1262, 600]), { h: 4.5 }),
    area('stable-yard', 'حیاط اصطبل', 'Stable yard', 'court', 'g', false, P([1276, 506], [1395, 526], [1448, 540], [1445, 625], [1264, 600])),
    area('rear-block-east', 'اتاق‌های پشت عمارت، شرق', 'Rooms behind, east', 'building', 'g', true, rect(-15.6, -4.6, -43.8, FRONT_BACK), { h: 4.6, ...at(-10, -47, 3.14, 0.1) }),
    area('rear-block-west', 'اتاق‌های پشت عمارت، غرب', 'Rooms behind, west', 'building', 'g', true, rect(5.2, 13.8, -43.2, FRONT_BACK), { h: 4.6, ...at(10, -47, 3.14, 0.1) }),
    area('terrace', 'ایوان روی طاق‌نماها', 'Terrace over the arcade', 'path', 'g', true, rect(WEST.x0, WEST.gate.x, WEST.back, WEST.front), { h: 3, ...at(36, -10.3, -0.35, 0.12) }),
    area('west-far', 'ساختمان غربی کنار عمارت', 'West block beside the mansion', 'building', 'g', true, rect(WEST.far.x0, WEST.far.x1, WEST.back - WEST.depth, WEST.back), { h: WEST.far.h, ...at(33, -9.3, 0, 0.25) }),
    area('museum-range', 'ساختمان دراز غربی، موزه‌ها', 'Long west range (the museums)', 'building', 'g', true, rect(WEST.near.x0, WEST.near.x1, WEST.back - WEST.depth, WEST.back), { h: WEST.near.h, ...at(66, -12.3, 0, 0.2) }),
    area('museum-rooms', 'درون موزه‌ها', 'Museum rooms', 'room', 'g', false, rect(WEST.near.x0 + 1, WEST.near.x1 - 1, WEST.back - WEST.depth + 0.8, WEST.back - 0.8), { nolabel: true }),
    area('entrance-court', 'میان‌سرای ورودی', 'Entrance court', 'court', 'g', true, rect(WEST.gate.x, WEST.portal.x, WEST.back, WEST.court.north), { label: [60, -12.8], ...at(64, -12.5, 1.45, 0.08) }),
    area('entrance-garden', 'باغچهٔ ورودی', 'Entrance garden', 'garden', 'g', true, [[49.2, 6.3], [48.6, -9.7], [67.3, -9.7], [79.4, 3.9], [79.4, 6.3]], { nolabel: true, detail: { trees: 8, treeH: 7 }, ...at(58, -11.8, 3.14, 0.1) }),
    area('west-gate', 'سردر غربی، ورودی امروز', 'West gate (today\'s entrance)', 'gate', 'g', true, rect(WEST.portal.x - 0.1, WEST.portal.x + 2.5, WEST.portal.z - 2.6, WEST.portal.z + 2.6), { h: 6, ...at(79, -2.3, -1.8, 0.15) }),
    ...[[WEST.back, WEST.portal.z - 2.6], [WEST.portal.z + 2.6, WEST.court.north]].map(([a, b], i) => area('entrance-rooms-' + i, 'اتاق‌های کنار ورودی', 'Rooms by the entrance', 'building', 'g', true, rect(WEST.portal.x, WEST.portal.x + 7, a, b), { h: 3.7, nolabel: i > 0, ...at(80, (a + b) / 2, -1.57, 0.1) })),
    area('rear-court', 'میان‌سرای پشت عمارت', 'Rear court', 'court', 'g', true, rect(REAR.x0, REAR.x1, REAR.south, REAR.north), { label: [-16, -77], ...at(12, -44.5, 0.35, -0.02) }),
    area('horseshoe', 'حوض نعل‌اسبی', 'Horseshoe pool', 'water', 'g', true, (({ x0, x1, z0, z1, ix0, ix1, iz0, iz1, gx0, gx1 }) => [[x0, z1], [x1, z1], [x1, z0], [gx1, z0], [gx1, iz0], [ix1, iz0], [ix1, iz1], [ix0, iz1], [ix0, iz0], [gx0, iz0], [gx0, z0], [x0, z0]])(REAR.pool), at(14.6, -47.5, 0.5, -0.12)),
    area('mulberries', 'سکوی توت‌ها', 'Mulberry island', 'garden', 'g', true, rect(REAR.pool.ix0, REAR.pool.ix1, REAR.pool.iz0, REAR.pool.iz1), { detail: { trees: 8, treeH: 6 }, ...at(1.2, -70, 3.14, 0.1) }),
    area('rear-bed-east', 'باغچهٔ شرقی', 'East garden bed', 'garden', 'g', true, REAR.beds[0], { detail: { trees: 8, treeH: 16 }, ...at(-18.5, -55, 1.57, 0.2) }),
    area('rear-bed-west', 'باغچهٔ غربی', 'West garden bed', 'garden', 'g', true, REAR.beds[1], { detail: { trees: 8, treeH: 16 }, ...at(18.6, -60, -1.57, 0.2) }),
    area('south-range', 'ساختمان‌های جنوبی', 'South range', 'building', 'g', true, rect(-20.6, 15.8, REAR.south - 9.2, REAR.south), { h: 4.8, ...at(-2, -75, 0, 0.1) }),
  ],
  paths: [
    { id: 'garden-wall-n', name: { fa: 'دیوار باغ', en: 'Garden wall' }, kind: 'wall', floor: 'g', h: WALL.h, width: WALL.t, line: [px(1125, 595), [WALL.east, WALL.north], [WALL.west, WALL.north], px(1045, 1037)] },
    { id: 'entrance-wall', name: { fa: 'دیوار میان‌سرای ورودی', en: 'Entrance court wall' }, kind: 'wall', floor: 'g', h: WALL.h, width: WALL.t, line: [[WEST.gate.x, WEST.gate.z1], [WEST.gate.x, WALL.south], [WALL.west, WALL.south]] },
    { id: 'entrance-wall-n', name: { fa: 'دیوار میان‌سرای ورودی', en: 'Entrance court wall' }, kind: 'wall', floor: 'g', h: WALL.h, width: WALL.t, line: [[WALL.west, WEST.court.north], [WEST.portal.x, WEST.court.north]] },
    ...[-1, 1].map((s) => ({ id: 'stream-' + (s < 0 ? 'east' : 'west'), name: { fa: 'جوی آب', en: 'Water channel' }, kind: 'water', floor: 'g', width: 0.5, line: [[s * AXIS.stream, 0], [s * AXIS.stream, GATE.z0]] })),
  ],
  sources: ['OpenStreetMap contributors, ODbL 1.0'],
};
