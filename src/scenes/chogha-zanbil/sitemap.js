// The site map of Dur-Untash, from the same plan the scene is built from (plan.js, the temples' and palaces' plans), north up.
import { doorPaths } from './door-paths.js';
import { HUT } from './guard-hut.js';
import { OUTWORKS, RING, HOLLOW, TEMENOS, OUTER, RING_GATES, TEMENOS_GATES, OUTER_GATES, INNER, EDGE, WAYS, TRACK, SITES, PLAIN } from './plan.js';
import { place, frame } from './footing.js';
import { PIERS, STUBS, COURT_WALL } from './remains.js';
import { TEMPLES } from './temples.js';
import { PALACES, TOMBS } from './palaces.js';
import { STAGES, PLINTH, SIDES, sideFrame } from './ziggurat-measures.js';
import { ALTARS } from './courts.js';
import { CLIMB } from './ziggurat-complete.js';
import { ROOMS, CLOSED, D0, D1 } from './stage-rooms.js';

const sq = (h) => [[-h, -h], [h, -h], [h, h], [-h, h]], nm = (fa, en) => ({ fa, en });
const siteF = (k) => frame(SITES[k].at[0], SITES[k].at[1], SITES[k].rot), rect = (f, [a, b, c, d]) => [[a, b], [c, b], [c, d], [a, d]].map(([x, z]) => place(f, x, z));
const zsq = (h) => rect(sideFrame(), [-h, -h, h, h]);   // (the ziggurat's stages: not quite square)
const mid = (P) => [P.reduce((s, p) => s + p[0], 0) / P.length, P.reduce((s, p) => s + p[1], 0) / P.length];
// the way to look from p towards q, as a yaw (0 along -z, + to the left)
const look = (p, q) => Math.atan2(-(q[0] - p[0]), -(q[1] - p[1]));
const foot = (p, q, level = 'g') => ({ pos: [p[0], null, p[1]], yaw: look(p, q), pitch: 0.03, level });
const A = [];
const add = (id, name, kind, poly, o = {}) => A.push({ id, name, kind, floor: 'g', poly, built: true, ...o });

add('guard-hut', nm('اتاقک نگهبانی و پرچم', 'Guards’ hut with the flag'), 'building', rect(frame(HUT.x, HUT.z, HUT.turn * 180 / Math.PI), [-3, -1.25, 3, 1.25]), { era: 'today', goto: foot([HUT.x + 8, HUT.z - 9], [HUT.x - 1, HUT.z]), h: 2.7 });
add('courts', nm('حیاط‌های گرد زیگورات', 'Courts round the ziggurat'), 'court', HOLLOW, { goto: foot([40, 63], [20, 40]), h: 0.1, base: -PLAIN * 0, label: [30, 64] });
add('ziggurat', nm('زیگورات', 'The ziggurat'), 'building', zsq(PLINTH.half), { goto: foot([0, 68], [0, 40]), h: 8, detail: { parts: [{ poly: zsq(PLINTH.half), base: 0, h: 1.3 }, ...STAGES.map((s) => ({ poly: zsq(s.half), base: s.y0, h: s.y1 - s.y0, roof: 'flat' }))] } });
for (const [k, deg] of Object.entries(SIDES)) { const f = sideFrame(deg), n = { SW: ['دروازهٔ جنوب‌باختری', 'South-west gate'], SE: ['دروازهٔ جنوب‌خاوری', 'South-east gate'], NE: ['دروازهٔ شمال‌خاوری', 'North-east gate'], NW: ['دروازهٔ شمال‌باختری', 'North-west gate'] }[k]; add(`gate-${k.toLowerCase()}`, nm(...n), 'gate', rect(f, [-10, 38.4, 10, 51.6]), { goto: foot(place(f, 5, 61.5), [0, 0]), h: 10 }); }
STAGES.slice(1).forEach((s, i) => add(`terrace-${i + 1}`, nm(['ایوان یکم', 'ایوان دوم', 'ایوان سوم', 'ایوان چهارم'][i], ['First terrace', 'Second terrace', 'Third terrace', 'Fourth terrace'][i]), 'terrace', zsq(STAGES[i].half), { floor: `t${i + 1}`, h: 0.2, goto: foot([i ? 0 : 14, i ? (STAGES[i].half + s.half) / 2 : 40], [40, i ? (STAGES[i].half + s.half) / 2 : 40], `t${i + 1}`), era: 'complete' }));
add('top-temple', nm('نیایشگاه بالای زیگورات', 'The temple on top'), 'hall', zsq(STAGES[4].half), { floor: 't4', h: 8, era: 'complete', goto: foot([-13, 0], [0, 0], 't4') });
for (const c of CLIMB) { const H = STAGES[c.i].half; add(`stair-${c.i}`, nm(['پلکان ایوان دوم', 'پلکان ایوان سوم', 'پلکان ایوان چهارم'][c.i - 1], `Stair to terrace ${c.i + 1}`), 'stair', rect(sideFrame(SIDES[c.side]), [c.s - 1.1, H - 5.4, c.s + 16.2, H - 3.2]), { floor: `t${c.i}`, era: 'complete', goto: foot(place(sideFrame(SIDES[c.side]), c.s, H + 2.5), [0, 0], `t${c.i}`) }); }
// the rooms inside the first stage: the outer row (built), the inner row walled up in antiquity (known from the plan only)
const ROOM = { store: ['انبار درون پایه', 'Storeroom in the first stage'], A: ['نیایشگاه الف اینشوشیناک', 'Temple A of Inshushinak'], vestibule: ['پیش‌درگاه نیایشگاه ب', 'Vestibule of temple B'], fore: ['پیش‌اتاق نیایشگاه ب', 'Fore-room of temple B'], B: ['نیایشگاه ب اینشوشیناک', 'Temple B of Inshushinak'], niche: ['پستوی نیایشگاه ب', 'Inner room of temple B'] };
const SPOT = {"SE0":[0.5,43],"SE1":[0.5,43.4],"SE2":[0.5,43],"SE3":[0.5,43.4],"SE4":[0.5,43],"SE5":[0.5,43],"SE6":[0.5,43],"SE7":[0.5,43],"SE8":[0.5,43],"SE9":[0.5,43],"NW0":[0.6,43.4],"NW1":[0.5,43.4],"NW2":[0.5,43.4],"NW3":[0.5,43],"NW4":[0.5,43.4],"NW5":[0.3,43.4],"NW6":[0.5,43],"SW0":[0.5,43],"SW1":[0.5,43.4],"SW2":[0.5,43.4],"SW3":[0.5,43],"SW4":[0.5,43],"NE0":[0.5,43.4],"NE1":[0.5,43.4],"NE2":[0.5,43.4],"NE3":[0.35,43.4],"NE4":[0.4,43],"NE5":[0.5,43.4]};   // where one can stand between the goods: [part of the length, distance from the centre]
for (const k of Object.keys(ROOMS)) { const f = sideFrame(SIDES[k]); ROOMS[k].forEach(([a, b, kind], i) => add(`room-${k.toLowerCase()}-${i}`, nm(...ROOM[kind]), 'room', rect(f, [a, D0, b, D1]), { h: 4, base: 1.3, era: 'complete', nolabel: kind !== 'A' && kind !== 'B', goto: foot(place(f, a + (b - a) * (SPOT[`${k}${i}`]?.[0] ?? 0.3), SPOT[`${k}${i}`]?.[1] ?? 43.6), place(f, (SPOT[`${k}${i}`]?.[0] ?? 0.3) > 0.5 ? a : b, 43)) }));
  (CLOSED[k] || []).forEach(([a, b], i) => add(`closed-${k.toLowerCase()}-${i}`, nm('اتاق تیغه‌شدهٔ ردیف درونی', 'Inner room, walled up in antiquity'), 'room', rect(f, [a, 36.4, b, 39.6]), { built: false, nolabel: true })); }
ALTARS.forEach(([x, z], i) => add(`altar-${i}`, nm('محراب گرد', 'Round altar'), 'area', Array.from({ length: 12 }, (_, k) => [x + 3.2 * Math.cos(k / 2 * 1.0472), z + 3.2 * Math.sin(k / 2 * 1.0472)]), { h: 2, goto: foot([x + 5.5, z], [x, z]), nolabel: true }));
add('platforms', nm('چهارده سکوی قربانی', 'The fourteen platforms'), 'area', [[62.8, -4.6], [76.6, -4.6], [76.6, 4.6], [62.8, 4.6]], { h: 0.3, goto: foot([78.4, 0], [60, 0]) });
for (const [id, plan, site, h, , fa, en] of TEMPLES) {
  const f = siteF(site), P = plan.outline ? plan.outline.map(([a, b]) => place(f, a, b)) : plan.outer.length === 1 ? rect(f, plan.outer[0]) : rect(f, plan.outer.reduce((b, o) => [Math.min(b[0], o[0]), Math.min(b[1], o[1]), Math.max(b[2], o[2]), Math.max(b[3], o[3])], [1e9, 1e9, -1e9, -1e9])), c = plan.rooms.find((r) => r.open && r.name) || plan.rooms[0], [x0, z0, x1, z1] = c.r, p = place(f, x0 + (x1 - x0) * 0.5, z0 + (z1 - z0) * 0.86), q = place(f, (x0 + x1) / 2, z0);
  add(id, nm(fa, en), 'building', P, { h, goto: !c.open && x1 - x0 > 1.6 * (z1 - z0) ? foot(place(f, x1 - 1.2, (z0 + z1) / 2), place(f, x0, (z0 + z1) / 2)) : foot(p, q) });
  plan.rooms.forEach((r, i) => { if (r.name) { const R = rect(f, r.r), m = mid(R), w = r.r, e = place(f, (w[0] + w[2]) / 2 + (r.open ? 1.6 : 0), w[1] + (w[3] - w[1]) * 0.75); add(`${id}-${i}`, nm(r.name.fa, r.name.en), r.open ? 'court' : 'room', R, { goto: foot(e, m), nolabel: !r.open }); } });
}
for (const [id, plan, h, , fa, en] of PALACES) {
  const f = siteF(id), b = plan.outer.reduce((q, o) => [Math.min(q[0], o[0]), Math.min(q[1], o[1]), Math.max(q[2], o[2]), Math.max(q[3], o[3])], [1e9, 1e9, -1e9, -1e9]), named = plan.rooms.filter((r) => r.name), c = (named[0] || plan.rooms[0]).r;
  add(id, nm(fa, en), 'building', rect(f, b), { h, goto: foot(place(f, (c[0] + c[2]) / 2, c[1] + (c[3] - c[1]) * 0.8), place(f, (c[0] + c[2]) / 2, c[1])) });
  named.forEach((r, i) => { const w = r.r; add(`${id}-${i}`, nm(r.name.fa, r.name.en), r.open ? 'court' : 'hall', rect(f, w), { goto: w[2] - w[0] > w[3] - w[1] && !r.open ? foot(place(f, w[2] - 1.2, (w[1] + w[3]) / 2), place(f, w[0], (w[1] + w[3]) / 2)) : foot(place(f, (w[0] + w[2]) / 2, w[3] - 1.2), place(f, (w[0] + w[2]) / 2, w[1])), nolabel: i > 0 }); });
}
{ const f = siteF('palace1'); TOMBS.forEach((t, i) => { const s = t.z0 + 0.5, L = t.short ? 6.4 : 11; add(`tomb-${i}`, nm(`آرامگاه ${['یکم', 'دوم', 'سوم', 'چهارم', 'پنجم'][i]}`, `Royal tomb ${i + 1}`), 'room', rect(f, [t.x - 2.1, s, t.x + 2.1, s + L]), { floor: 'tomb', h: 4, goto: foot(place(f, t.x, s + 1.2), place(f, t.x, s + L), 'tomb') }); }); }
{ const [x, z] = SITES.reservoir.at; add('reservoir', nm('آب‌انبار و تصفیه‌خانه', 'Reservoir and filter basin'), 'water', [[x - 12, z - 7], [x + 2.5, z - 7], [x + 2.5, z + 7], [x - 12, z + 7]], { goto: foot([x + 5, z], [x, z]), h: 1 }); }
const gateName = { ne: ['دروازهٔ حیاط شمال‌خاوری', 'Gate of the north-east court'], royal: ['دروازهٔ شاهی', 'The Royal Gate'], e: ['درگاه خاوری', 'East postern'], s: ['درگاه جنوبی', 'South doorway'], n: ['درگاه شمالی', 'North doorway'], 'temenos-ne': ['دروازهٔ شمال‌خاوری حصار', 'North-east gate of the temenos'], 'royal-passage': ['گذرگاه شاهی', 'The Royal Passage'], susa: ['دروازهٔ شوش', 'The Susa Gate'], 'royal-gateway': ['دروازهٔ بزرگ شهر', 'The Royal Gateway'] };
for (const g of [...RING_GATES, ...TEMENOS_GATES.filter((g) => !g.bare), ...OUTER_GATES]) { if (g.room) { add(g.id, g.id === 'bay' ? nm('دهانهٔ سکودار روبه‌روی پلکان', 'Open bay with a bench opposite the stair') : nm('اتاق سکودار دیوار گرد', 'Room with benches in the ring wall'), 'room', [[g.room[0], 73.5], [g.room[1], 73.5], [g.room[1], 76.2], [g.room[0], 76.2]], { h: 4, goto: foot([g.at[0], 74.6], [g.room[0], 75]), nolabel: true }); continue; } const [x, z] = g.at, r = g.w / 2 + (g.tower || 0), l = Math.hypot(x, z), side = g.id === 'n' ? -7 : 13, out = [x + x / l * side, z + z / l * side]; add(g.id, nm(...gateName[g.id]), 'gate', [[x - r, z - r], [x + r, z - r], [x + r, z + r], [x - r, z + r]].map(([a, b]) => [x + (a - x) * 0.8, z + (b - z) * 0.8]), { goto: foot(out, [x, z]), h: 7, nolabel: !g.tower }); }

// what is there and is not built yet: from the excavation plan, the satellite picture and the map
const box = (x0, z0, x1, z1) => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]], todo = (id, fa, en, kind, poly, era) => add(id, nm(fa, en), kind, poly, { built: false, ...(era && { era }) });
OUTWORKS.forEach(([x, a, b, t], i) => add(`outwork-${i}`, nm('دیوار بیرونی دروازهٔ شوش', 'Outer wall of the Susa gate'), 'area', box(x - t / 2, a, x + t / 2, b), { h: 3.6, goto: foot([x + (i ? 4 : -4), b + 2], [x, a]), nolabel: true }));
add('se-inner-wall', nm('دیوار مورب حیاط جنوب‌خاوری', 'Slanting wall across the south-east court'), 'area', [[55.8, -29], [57.6, -29], [67.8, 27], [66, 27]], { h: 1.2, goto: foot([72, 14], [62, 6]) });
STUBS.forEach(([x, z, w, d], i) => add(`ring-stub-${i}`, nm('جرز بیرونی دیوار گرد', 'Pier outside the ring wall'), 'area', box(x - w / 2, z - d / 2, x + w / 2, z + d / 2), { goto: foot([x, z + 9], [x, z]), h: 1, nolabel: true }));
add('west-court', nm('حیاط نیایشگاه باختری', 'Court of the western temple'), 'court', [...COURT_WALL, [-73, 98], [-73.5, 86], [-80, 86]], { goto: foot([-84, 93], [-80, 82]), h: 0.1, nolabel: true });
add('sw-block', nm('تودهٔ آجری حیاط جنوب‌باختری (کاربرد ناشناخته)', 'Block in the south-west court (use unknown)'), 'area', box(-22.6, 55.1, -18.4, 62.2), { goto: foot([-27, 66], [-20.5, 59]), h: 1 });
add('ravines', nm('آبکندهای پشت حصار شمال‌خاوری', 'Ravines behind the north-east wall'), 'area', [[-190, -178], [-165, -182], [-131, -188], [-100, -201], [-66, -204], [-18, -210], [-10, -230], [-60, -262], [-130, -275], [-180, -262], [-196, -215]], { goto: foot([-60, -186], [-100, -240]), h: 0.1 });
add('nw-bank', nm('پشتهٔ خاکی بیرون حصار شمال‌باختری', 'Bank outside the north-west wall'), 'area', [[-224, -133], [-232, -98], [-234, 20], [-238, 60], [-242, 160], [-250, 160], [-249, 110], [-246, 60], [-244, 14], [-242, -50], [-242, -118], [-232, -136]], { goto: foot([-255, -30], [-236, -10]), h: 1, eras: ['today'], nolabel: true });
add('channel', nm('آبکند درون حصار مقدس', 'Channel inside the temenos'), 'area', [[166, -18], [171, -16], [169, -2], [163, 10], [168, 22], [178, 25], [182, 45], [184, 60], [193, 66], [204, 75], [212, 90], [200, 90], [187, 85], [177, 70], [174, 50], [172, 39], [160, 37], [152, 24], [155, 10], [162, 0]], { goto: foot([196, 58], [178, 40]), eras: ['today'], nolabel: true });
todo('royal-channel', 'راه یا آبراه دوخطی کنار کاخ گورها (کاربرد ناشناخته)', 'Double-lined way or channel by the palace of the tombs (use unknown)', 'area', [[475, -298], [535, -298], [552, -300], [566, -288], [590, -313], [584, -290], [560, -272], [558, -210], [550, -210], [552, -270], [545, -290], [475, -290]]);
todo('city-gate-blocks', 'دو تودهٔ ستبر بر حصار بیرونی', 'Two thick blocks on the outer wall', 'building', [[700, -384], [718, -384], [712, -362], [698, -362]]);
add('nw-long', nm('گذر آجری حیاط شمال‌باختری (کاربرد آن گمان است)', 'Brick walk in the north-west court (its use is a guess)'), 'area', box(-64, 9.2, -60.3, 62), { h: 0.2, goto: foot([-62.1, 58], [-62.1, 10]) });
PIERS.forEach(([x, z, w, d], i) => add(`pier-${i}`, nm('پایهٔ خشتی بیرون دیوار گرد (کاربرد ناشناخته)', 'Mud-brick pier outside the ring wall (use unknown)'), 'area', box(x - w / 2, z - d / 2, x + w / 2, z + d / 2), { h: 1.1, goto: foot([x, z + d / 2 + 4], [x, z]), nolabel: true }));
add('sw-house', nm('بنای کوچک جنوب‌باختری (کاربرد ناشناخته)', 'Small building on the south-west (use unknown)'), 'building', box(-53.6, 93, -37, 98.8), { h: 2.7, goto: foot([-44, 104], [-45, 95]), nolabel: true });
todo('west-houses', 'دیوار خانه‌های باختر محوطه', 'House walls in the west of the quarter', 'area', box(-205, 20, -160, 45));
todo('north-remains', 'سازهٔ کوچک شمالی', 'Small structure in the north', 'area', box(-211, -67, -199, -57));
todo('sw-small', 'بازماندهٔ کوچک کنار نیایشگاه‌های شمالی', 'Small remains by the northern temples', 'area', box(-122, -146, -95, -122));
todo('ne-lines', 'خط‌های دیوار در شمال‌خاوری (شاید ترانشه)', 'Wall lines in the north-east (perhaps trenches)', 'area', box(145, -115, 165, -85));
todo('ziggurat-ne-block', 'تودهٔ بیرون‌زدهٔ پای نمای شمال‌خاوری', 'Projecting block at the foot of the north-east face', 'area', box(-16.8, -54.4, -4.4, -52.6));
todo('palace1-wall', 'دیوار ستبر شمال کاخ گورها', 'Thick wall north of the palace of the tombs', 'area', box(440, -320, 454, -305));
todo('palace3-wall', 'خط شکستهٔ دیوار کنار کاخ سوم', 'Broken line of wall by the third palace', 'area', box(578, -488, 618, -480));
todo('royal-gate-blocks', 'سه تودهٔ کوچک بیرون دروازهٔ شاهی', 'Three small blocks outside the Royal Gate', 'area', box(91, -9, 99, 11));
todo('south-walls', 'دو دیوار هم‌سو در جنوب (شاید ترانشه)', 'Two parallel walls in the south (perhaps trenches)', 'area', box(107, 151, 121, 158));
todo('p2-block', 'تودهٔ ساختمانی کنار کاخ دوم', 'Block by the second palace', 'area', box(482, -461, 492, -451));
todo('car-park', 'پارکینگ', 'Car park', 'area', [[264, -199], [316, -143], [327, -116], [288, -94]], 'today');
todo('ticket-office', 'گیشهٔ بلیت', 'Ticket office', 'building', box(274, -90, 282, -82), 'today');
todo('guard-compound', 'ساختمان‌های نگهبانی و پایگاه', 'Guards’ and site offices', 'building', box(212, 85, 255, 120), 'today');

const shut = (l) => [...l, l[0]];
export const sitemap = {
  meta: { id: 'chogha-zanbil/sitemap', name: nm('نقشهٔ دورانتاش', 'Map of Dur-Untash'), kind: 'sitemap', place: 'chogha-zanbil', made: 'code', sources: ['NOTES.md#plan'] },
  origin: { lat: 32.008992, lon: 48.521627, alt: 80 }, north: 45, miniSpan: 190, startFloor: 'g',
  floors: [{ id: 'tomb', name: nm('آرامگاه‌ها', 'Tombs'), z: -5.6 }, { id: 'g', name: nm('زمین', 'Ground'), z: 0 }, { id: 't1', name: nm('ایوان یکم', 'Terrace 1'), z: 8 }, { id: 't2', name: nm('ایوان دوم', 'Terrace 2'), z: 19.55 }, { id: 't3', name: nm('ایوان سوم', 'Terrace 3'), z: 31.1 }, { id: 't4', name: nm('ایوان چهارم و نیایشگاه', 'Terrace 4 and the temple'), z: 42.65 }],
  areas: A,
  paths: [
    { id: 'ring', name: nm('دیوار گرد حیاط‌ها', 'Ring wall'), kind: 'wall', floor: 'g', line: RING, width: 2.2, h: 5 }, { id: 'temenos', name: nm('حصار محوطهٔ مقدس', 'Wall of the holy quarter'), kind: 'wall', floor: 'g', line: shut(TEMENOS), width: 4.4, h: 7 }, ...EDGE.map((line, i) => ({ id: `edge-${i}`, name: nm('خط کوتاه بیرون نیایشگاه‌های شمال‌باختری (کاربرد ناشناخته)', 'Low line outside the north-western temples (use unknown)'), kind: 'wall', floor: 'g', line, width: 0.9, h: 1 })), { id: 'inner', name: nm('دیوار باریک درون حصار', 'Thinner wall inside the temenos'), kind: 'wall', floor: 'g', line: INNER, width: 1.2, h: 3 }, { id: 'outer', name: nm('حصار بیرونی شهر', 'Outer wall of the city'), kind: 'wall', floor: 'g', line: shut(OUTER), width: 6, h: 7 },
    ...WAYS.map((w) => ({ id: w.id, name: w.id === 'procession' ? nm('راه تشریفات', 'Processional way') : nm('راه آجرفرش', 'Paved way'), kind: 'street', floor: 'g', line: w.line, width: w.w })), { id: 'track', name: nm('مسیر بازدید امروز', 'Visitors’ path today'), kind: 'path', floor: 'g', line: TRACK, width: 2, era: 'today' },
    ...doorPaths().map((line, i) => ({ id: `door-path-${i}`, name: nm('راه خاکی (حدسی)', 'Trodden path (inferred)'), kind: 'path', floor: 'g', line, width: 2, era: 'complete' })),
  ],
  sources: ['Excavation site plan over a satellite picture (SOURCES.md)', 'OpenStreetMap contributors, ODbL 1.0'],
};
