// The site map of the shrine of Imam Ali, Najaf (src/lib/sitemap/README.md): the courtyard, the four sides of rooms, the
// shrine in it with its riwaqs and tomb chamber, the mosque on its west, floor by floor, and what lies round it. All in
// the scene's own metres from plan.js (its sources: PLAN.md); the outlines not built yet are read from the CAD plan
// p01 and the satellite image. `built` is true only for what stands in the scene: update it every pass.
import { COURT, ARC_D, BLOCK, RAWDA, RIWAQ, FRONT, PLATFORM, SIDE, MOSQUE, GATES, MINARET, DOME, CLOCK, IWAN, TURN, sideBays, sideFrame, gateRun } from './plan.js';
import { ENTRIES } from './entries.js';
// the plan of the northern halls and of Sahn Fatimah as their parts have it (north-halls.js HALLS, sahn-fatimah.js SF),
// kept in plan.js so that the map needs no three.js
import { HALLS, SF } from './plan.js';

const r2 = (v) => +v.toFixed(2), box = (x0, z0, x1, z1) => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]].map((p) => p.map(r2));
const disc = (x, z, r, n = 20) => Array.from({ length: n }, (_, k) => [r2(x + Math.cos(k / n * 6.2832) * r), r2(z + Math.sin(k / n * 6.2832) * r)]);
const walk = (x, z, yaw = 0, pitch = 0.05) => ({ pos: [r2(x), null, r2(z)], yaw, pitch }), fly = (x, y, z, yaw, pitch) => ({ pos: [x, y, z], yaw, pitch, fly: true });
const C = COURT, Q = ARC_D, W = Math.PI / 2;            // yaw 0 looks north (-z), +W west, -W east, PI south
// a piece of a side of the courtyard: run a..b along it, depth d0..d1 back from its face
const strip = (side, a, b, d0, d1) => { const f = sideFrame(side), at = (s, d) => [r2(f.o[0] + f.t[0] * s - f.n[0] * d), r2(f.o[1] + f.t[1] * s - f.n[1] * d)]; return [at(a, d0), at(b, d0), at(b, d1), at(a, d1)]; };
const YAW = { n: 0, s: Math.PI, e: -W, w: W }, SIDES = { n: ['شمالی', 'north'], s: ['جنوبی', 'south'], e: ['شرقی', 'east'], w: ['غربی', 'west'] };
const fa = (n) => String(n).replace(/\d/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[d]);

const rooms = [], upper = [];
for (const side of ['n', 'e', 's', 'w']) {
  const doors = Object.values(GATES).filter((g) => g.side === side && g.w < 6), f = sideFrame(side); let n = 0;
  sideBays(side).forEach((b) => {
    if (doors.some((g) => Math.abs(b.c - gateRun(g)) < b.w / 2)) return;
    const shallow = side === 'n' && Math.abs(b.c - gateRun(GATES.ulama)) < 9.3; n++; const a = b.c - b.w / 2 + 0.2, e = b.c + b.w / 2 - 0.2, x = f.o[0] + f.t[0] * b.c + f.n[0] * 2.2, z = f.o[1] + f.t[1] * b.c + f.n[1] * 2.2;
    rooms.push({ id: `room-${side}${n}`, name: { fa: `حجرهٔ ${SIDES[side][0]} ${fa(n)}`, en: `Room ${n}, ${SIDES[side][1]} side` }, kind: 'room', floor: 'g', poly: strip(side, a, e, 0.2, Q - 0.4), built: true, nolabel: true, part: 'imam-ali-shrine/arcades', goto: walk(x, z, YAW[side], 0.08) }); if (shallow) { rooms.pop(); rooms.push({ id: `niche-${side}${n}`, name: { fa: 'ایوانچهٔ کنار ایوان شمالی', en: 'Niche beside the northern iwan' }, kind: 'iwan', floor: 'g', poly: strip(side, a, e, 0.1, 2.3), built: true, nolabel: true, part: 'imam-ali-shrine/arcades', goto: walk(x, z, YAW[side], 0.08) }); }
    upper.push(...(shallow ? [] : [{ id: `upper-${side}${n}`, name: { fa: `غرفهٔ بالای ${SIDES[side][0]} ${fa(n)}`, en: `Upper room ${n}, ${SIDES[side][1]} side` }, kind: 'room', floor: 'u', poly: strip(side, a, e, 2.7, Q - 0.4), built: true, nolabel: true, part: 'imam-ali-shrine/arcades', goto: fly(r2(f.o[0] + f.t[0] * b.c - f.n[0] * 3.4), 7.6, r2(f.o[1] + f.t[1] * b.c - f.n[1] * 3.4), YAW[side], 0) }]),
      { id: `gallery-${side}${n}`, name: { fa: `ایوانچهٔ بالای ${SIDES[side][0]} ${fa(n)}`, en: `Upper gallery ${n}, ${SIDES[side][1]} side` }, kind: 'iwan', floor: 'u', poly: strip(side, a, e, 0.1, 2.3), built: true, nolabel: true, part: 'imam-ali-shrine/arcades', goto: fly(r2(x + f.n[0] * 6), 8.4, r2(z + f.n[1] * 6), YAW[side], -0.02) });
  });
}
const gate = (id, key, faN, en, note = {}) => { const g = GATES[key], f = sideFrame(g.side), s = gateRun(g), x = f.o[0] + f.t[0] * s, z = f.o[1] + f.t[1] * s; return { id, name: { fa: faN, en }, kind: 'gate', floor: 'g', poly: strip(g.side, s - g.w / 2, s + g.w / 2, 0, Q), built: true, part: g.w > 6 ? 'imam-ali-shrine/gates' : 'imam-ali-shrine/arcades', goto: walk(x + f.n[0] * 9, z + f.n[1] * 9, YAW[g.side], 0.3), ...note }; };

export const sitemap = {
  meta: { id: 'imam-ali-shrine/sitemap', name: { fa: 'نقشهٔ حرم امام علی', en: 'Site map of the Imam Ali shrine' }, kind: 'sitemap', place: 'imam-ali-shrine', made: 'code',
    sources: ['src/scenes/imam-ali-shrine/PLAN.md', 'places/imam-ali-shrine/SOURCES.md: p01 (CAD first-floor plan), b07 (aerial)', 'OpenStreetMap contributors, ODbL 1.0: ways 1058116519, 1058164337'] },
  origin: { lat: 31.995911, lon: 44.314583, alt: 53 },
  north: 360 - r2(TURN * 180 / Math.PI),
  floors: [{ id: 'g', name: { fa: 'همکف', en: 'Ground' }, z: 0 }, { id: 'u', name: { fa: 'طبقهٔ بالا', en: 'Upper floor' }, z: 6 }, { id: 'r', name: { fa: 'بام، گنبد و مناره‌ها', en: 'Roofs, dome, minarets' }, z: 12 }],
  startFloor: 'g', miniSpan: 120,
  areas: [
    // ---- the courtyard
    { id: 'sahn-e', name: { fa: 'صحن شرقی', en: 'East court' }, kind: 'court', floor: 'g', poly: box(PLATFORM.x1, C.z0, C.x1, C.z1), built: true, part: 'imam-ali-shrine/court', goto: walk(47.5, 5, W, 0.25) },
    { id: 'sahn-n', name: { fa: 'صحن شمالی', en: 'North court' }, kind: 'court', floor: 'g', poly: box(C.x0, C.z0, PLATFORM.x1, BLOCK.z0), built: true, part: 'imam-ali-shrine/court', goto: walk(27, -36, W * 0.8, 0.2) },
    { id: 'sahn-s', name: { fa: 'صحن جنوبی', en: 'South court' }, kind: 'court', floor: 'g', poly: box(C.x0, BLOCK.z1, PLATFORM.x1, C.z1), built: true, part: 'imam-ali-shrine/court', goto: walk(27, 36, W * 1.2, 0.2) },
    { id: 'platform', name: { fa: 'سکوی ایوان طلا', en: 'Platform of the gold iwan' }, kind: 'terrace', floor: 'g', poly: box(FRONT.x, -SIDE.in, PLATFORM.x1, SIDE.in), built: true, part: 'imam-ali-shrine/court', goto: walk(29, 3, W, 0.35), label: [27.5, 7] },
    ...[[-1, 'شمالی', 'North'], [1, 'جنوبی', 'South']].map(([s, f, e]) => ({ id: `side-hall-${e[0].toLowerCase()}`, name: { fa: `کفشداری ${f}`, en: `${e} side hall` }, kind: 'hall', floor: 'g', poly: box(SIDE.x0, Math.min(s * SIDE.in, s * SIDE.out), SIDE.x1, Math.max(s * SIDE.in, s * SIDE.out)), built: true, part: 'imam-ali-shrine/side-halls', goto: walk(25.2, s * 24, s < 0 ? Math.PI : 0, 0.05) })),
    // ---- the gates and the four sides
    gate('bab-saa', 'saa', 'باب الساعة (باب الرضا)', "Bab al-Sa'a (Clock Gate)"), gate('bab-muslim', 'muslim', 'باب مسلم بن عقیل', 'Bab Muslim ibn Aqil'), gate('bab-tusi', 'tusi', 'باب الطوسی', 'Bab al-Tusi'),
    gate('iwan-n', 'ulama', 'ایوان بزرگ شمالی', 'Great northern iwan', { kind: 'iwan' }), gate('bab-qibla', 'qibla', 'باب القبلة', 'Bab al-Qibla'), gate('bab-faraj', 'faraj', 'باب الفرج', 'Bab al-Faraj'),
    ...rooms, ...upper,
    // ---- the shrine: gold front, riwaqs, tomb chamber
    { id: 'gold-iwan', name: { fa: 'ایوان طلا', en: 'Gold iwan' }, kind: 'iwan', floor: 'g', poly: box(FRONT.back, -IWAN.w / 2, FRONT.x, IWAN.w / 2), built: true, part: 'imam-ali-shrine/front', goto: walk(25.5, 0, W, 0.6) },
    { id: 'riwaq-e', name: { fa: 'رواق شرقی', en: 'East riwaq' }, kind: 'hall', floor: 'g', poly: box(RAWDA.outer, RIWAQ.z0, RIWAQ.x1, RIWAQ.z1), built: true, part: 'imam-ali-shrine/riwaq', goto: walk(12.5, 11, 0, 0.15) },
    { id: 'riwaq-n', name: { fa: 'رواق شمالی', en: 'North riwaq' }, kind: 'hall', floor: 'g', poly: box(RIWAQ.x0, RIWAQ.z0, RAWDA.outer, -RAWDA.outer), built: true, part: 'imam-ali-shrine/riwaq', goto: walk(7, -12.6, W, 0.15) },
    { id: 'riwaq-s', name: { fa: 'رواق جنوبی', en: 'South riwaq' }, kind: 'hall', floor: 'g', poly: box(RIWAQ.x0, RAWDA.outer, RAWDA.outer, RIWAQ.z1), built: true, part: 'imam-ali-shrine/riwaq', goto: walk(7, 12.6, W, 0.15) },
    { id: 'riwaq-w', name: { fa: 'رواق غربی', en: 'West riwaq' }, kind: 'hall', floor: 'g', poly: box(RIWAQ.x0, -RAWDA.outer, -RAWDA.outer, RAWDA.outer), built: true, part: 'imam-ali-shrine/riwaq', goto: walk(-11.7, 8, 0, 0.15) },
    { id: 'rawda', name: { fa: 'حرم مطهر', en: 'Tomb chamber' }, kind: 'hall', floor: 'g', poly: box(-RAWDA.half, -RAWDA.half, RAWDA.half, RAWDA.half), built: true, part: 'imam-ali-shrine/rawda', goto: walk(5.4, 4.7, W * 0.62, 0.3), label: [0, 5] },
    { id: 'zarih', name: { fa: 'ضریح', en: 'Zarih' }, kind: 'area', floor: 'g', poly: box(-3.4, -2.8, 3.4, 2.8), built: true, part: 'imam-ali-shrine/zarih', fill: '#c9a040', goto: walk(4.9, 4.2, W * 0.55, 0.05) },
    ...[[-1, BLOCK.z0, RIWAQ.z0, 'شمالی', 'North'], [1, RIWAQ.z1, BLOCK.z1, 'جنوبی', 'South']].map(([s, a, b, f, e]) => ({ id: `shrine-iwan-${e[0].toLowerCase()}`, name: { fa: s > 0 ? 'ایوان میزاب طلا' : 'ایوان شمالی حرم', en: s > 0 ? 'Iwan of the Golden Spout' : `${e} iwan of the shrine` }, kind: 'iwan', floor: 'g', poly: box(-2.2, a, 2.4, b), built: true, part: 'imam-ali-shrine/block', goto: walk(0.1, s * 27, s < 0 ? Math.PI : 0, 0.25) })),
    ...ENTRIES.filter((x) => Math.abs(x) > 1).flatMap((x) => [[BLOCK.z0, RIWAQ.z0, -1], [RIWAQ.z1, BLOCK.z1, 1]].map(([a, b, s]) => ({ id: `entry-${s < 0 ? 'n' : 's'}${x < 0 ? 'w' : x > 10 ? 'corner' : 'e'}`, name: { fa: 'ورودی رواق', en: 'Way into the riwaq' }, kind: 'gate', floor: 'g', poly: box(x - 1.1, a, x + 1.1, b), built: true, nolabel: true, part: 'imam-ali-shrine/block', goto: walk(x, s * 25, s < 0 ? Math.PI : 0, 0.05) }))),
    { id: 'al-ras', name: { fa: 'مسجد الرأس', en: "Al-Ra's mosque" }, kind: 'building', floor: 'g', poly: box(MOSQUE.x0, MOSQUE.z0, MOSQUE.x1, MOSQUE.z1), built: true, part: 'imam-ali-shrine/mosque', goto: walk(-18.5, 0, W, 0.05) },
    // ---- the roofs, the dome, the minarets, the clock tower
    { id: 'roof', name: { fa: 'بام حرم', en: 'Roof of the shrine' }, kind: 'roof', floor: 'r', poly: box(MOSQUE.x0, BLOCK.z0, BLOCK.x1, BLOCK.z1), built: true, part: 'imam-ali-shrine/block', goto: fly(14, 22, 26, W * 0.6, -0.3), label: [-28, 0] },
    { id: 'dome', name: { fa: 'گنبد طلا', en: 'Gold dome' }, kind: 'tower', floor: 'r', poly: disc(0, 0, DOME.rMax, 32), built: true, part: 'imam-ali-shrine/dome', fill: '#d9ae4a', goto: fly(24, 27, 20, W * 0.55, -0.12) },
    ...[[-1, 'شمالی', 'North'], [1, 'جنوبی', 'South']].map(([s, f, e]) => ({ id: `minaret-${e[0].toLowerCase()}`, name: { fa: `منارهٔ ${f}`, en: `${e} minaret` }, kind: 'tower', floor: ['g', 'r'], poly: disc(MINARET.x, s * MINARET.z, 1.8), built: true, part: 'imam-ali-shrine/minaret', fill: '#d9ae4a', goto: fly(36, 24, s * 15, W, -0.05) })),
    { id: 'clock', name: { fa: 'برج ساعت', en: 'Clock tower' }, kind: 'tower', floor: 'r', poly: box(C.x1 + 0.6, GATES.saa.at - CLOCK.w / 2, C.x1 + 0.6 + CLOCK.w, GATES.saa.at + CLOCK.w / 2), built: true, part: 'imam-ali-shrine/clock-tower', goto: fly(38, 21, 7, -W * 0.7, 0) },
    // ---- round it, not built (p01, b07): the halls between the inner and the outer wall, Sahn Fatimah
    ...Object.entries(HALLS).map(([k, h]) => ({ id: `hall-${k}`, name: { fa: h.fa, en: h.en }, kind: k === 'link' || k === 'passage' ? 'gate' : 'hall', floor: 'g', poly: box(h.x[0], h.z[0], h.x[1], h.z[1]), built: true, nolabel: k === 'link', part: 'imam-ali-shrine/north-halls', goto: k === 'passage' ? walk(12.2, -53, 0, 0.05) : walk(k === 'domed' ? 0.2 : h.x[0] + 2, k === 'domed' ? -46.5 : (h.z[0] + h.z[1]) / 2 + (k === 'link' ? 0 : 2.2), k === 'domed' ? 0 : -W, 0.1) })),
    { id: 'north-offices', name: { fa: 'اتاق‌های اداری شمال‌غربی', en: 'North-western offices' }, kind: 'building', floor: ['g', 'u'], poly: box(-25.0, -57.0, -10.0, C.z0 - Q), built: false },
    { id: 'north-yards', name: { fa: 'حیاط‌های خدمات شمال‌شرقی', en: 'North-eastern service yards' }, kind: 'building', floor: 'g', poly: box(54.6, -66.8, 69, C.z0 - Q), built: false },
    { id: 'west-halls', name: { fa: 'تالارهای شمال‌غربی', en: 'North-western halls' }, kind: 'building', floor: ['g', 'u'], poly: box(-43.5, C.z0 - Q, C.x0 - Q, BLOCK.z0), built: false },
    { id: 'sahn-fatimah', name: { fa: 'صحن حضرت فاطمه (نمای بیرونی)', en: 'Sahn Fatimah (outside)' }, kind: 'court', floor: 'g', poly: box(SF.x0, -SF.z, SF.x1, SF.z), built: true, part: 'imam-ali-shrine/sahn-fatimah', goto: fly(-30, 40, 0, W, -0.35) },
    { id: 'sahn-fatimah-west', name: { fa: 'بخش غربی و درون صحن حضرت فاطمه', en: 'Sahn Fatimah: its western part and its rooms' }, kind: 'building', floor: ['g', 'u'], poly: box(-318, -SF.z, SF.x0, SF.z), built: false },
  ],
  sources: ['CAD first-floor plan (SOURCES.md p01)', 'OpenStreetMap contributors, ODbL 1.0', 'Aerial photo b07'],
};
