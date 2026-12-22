// The site map: both shrines with their courts and gates, the plaza with its long roofs and gardens, the grounds and streets around, north up.
// Outlines: OpenStreetMap (through plan-data.js); what it lacks is by eye from the satellite picture. Inside the Husayn shrine (a floor of its own, 1.75 m
// below the plaza): the roofed court, the tarma, the gold iwan, three gate passages, the riwaqs and the tomb chamber are built;
// al-Madhbah's room and the seven other gates are not.
import { ABBAS, ABBAS_DOME, BUILDINGS, HUSAYN, HUSAYN_DOME, ORIGIN, PLAZA, STREETS } from './plan.js';
import { HALLS, uv } from './plaza-plan.js';
import { ROOMS, TOMB } from './husayn-inside/rooms.js';
import { BLK, FLOOR, OUT, outlineOf, toWorld, UC, way } from './husayn-inside/plan.js';
import { pairs, unpack } from './city/mesh.js';
import { OPEN, SHEDS, SLABS, YARDS } from './city/town-data.js';

const STREET_EN = {"شارع المخيم الحسيني": "Al-Mukhayyam Street", "شارع السدرة": "Al-Sidra Street", "شارع الحسين - باب القبلة": "Al-Husayn Street", "شارع صاحب الزمان": "Sahib al-Zaman Street", "شارع الحوراء": "Al-Hawra Street", "باب الخان": "Bab al-Khan", "سوق باب السلالمه": "Bab al-Salalma market", "شارع الأمام علي": "Imam Ali Street", "شارع أبن الحمزة": "Ibn Hamza Street", "سوق العلاوي": "Al-Alawi market", "شارع العباس- باب القبلة": "Al-Abbas Street", "شارع الحسين": "Al-Husayn Street", "شارع العباس": "Al-Abbas Street", "عگد شير فضة": "Aqd Shir Fidda", "شارع الشهداء": "Al-Shuhada Street", "شارع النجارين": "Al-Najjarin Street", "شارع باب الفرات": "Bab al-Furat Street", "شارع الجمهورية": "Al-Jumhuriyya Street"};
const CAMP = () => [[-412.9, 249.1], [-411.0, 240.8], [-404.1, 242.3], [-394.8, 201.5], [-392.7, 192.4], [-391.9, 188.8], [-391.8, 188.5], [-391.7, 188.2], [-391.6, 188.0], [-391.4, 187.9], [-391.3, 187.8], [-391.1, 187.5], [-390.9, 187.4], [-390.6, 187.3], [-390.4, 187.3], [-390.2, 187.3], [-389.9, 187.3], [-389.7, 187.3], [-377.4, 190.1], [-365.9, 192.8], [-348.4, 196.6], [-347.9, 196.9], [-347.5, 197.1], [-347.1, 197.5], [-346.8, 197.8], [-346.5, 198.2], [-346.3, 198.6], [-346.1, 199.1], [-345.9, 199.6], [-345.8, 200.0], [-345.8, 200.5], [-345.8, 201.0], [-345.9, 201.5], [-348.3, 212.0], [-350.5, 221.8], [-359.5, 261.1], [-366.4, 259.6]];      // OSM way 1161247061
const mid = (p) => [0, 1].map((i) => p.reduce((s, q) => s + q[i], 0) / p.length);
const disc = ([x, z], r, n = 24) => Array.from({ length: n }, (_, i) => [x + r * Math.cos((i / n) * 6.2832), z + r * Math.sin((i / n) * 6.2832)]);
// stand at a, look at b (yaw 0 looks along -z, + turns left)
const see = (a, b, y = 1.6, up = 0) => ({ pos: [a[0], y, a[1]], yaw: Math.atan2(a[0] - b[0], a[1] - b[1]), pitch: up, ...(y > 5 ? { fly: true } : {}) });
const strip = (u0, u1, d0, d1) => [uv(u0, d0), uv(u1, d0), uv(u1, d1), uv(u0, d1)];
const near = (p, r = 1e9) => { const c = mid(p); return Math.hypot(c[0], c[1]) < r; };

// gates: OSM way -> names. A gate is seen from 11 m outside it
const GATE = {
  988126931: ['باب الشهدا', 'Bab al-Shuhada'], 988126935: ['باب الکرامه', 'Bab al-Karama'], 988126934: ['باب قاضی‌الحاجات', 'Bab Qadi al-Hajat'], 988126933: ['باب الرجا', 'Bab al-Raja'], 988126932: ['باب القبله', 'Bab al-Qibla (Husayn)'],
  988126930: ['باب السلام', 'Bab al-Salam'], 988126929: ['باب السدره', 'Bab al-Sidra'], 988126936: ['باب السلطانیه', 'Bab al-Sultaniyya'], 988126937: ['باب رأس‌الشریف', "Bab al-Ra's al-Sharif"], 988126928: ['باب الزینبیه', 'Bab al-Zaynabiyya'],
  1386064555: ['باب امام حسن', 'Bab al-Imam al-Hasan'], 1386064571: ['باب امام حسین', 'Bab al-Imam al-Husayn'], 1386064556: ['باب صاحب‌الزمان', 'Bab Sahib al-Zaman'], 1386609971: ['باب امام موسی کاظم', 'Bab al-Imam Musa al-Kazim'],
  1386064562: ['باب امام محمد جواد', 'Bab al-Imam Muhammad al-Jawad'], 1386064563: ['باب امام علی هادی', 'Bab al-Imam Ali al-Hadi'], 1386064564: ['باب الامیر', 'Bab al-Amir'], 1386064565: ['باب القبله', 'Bab al-Qibla (Abbas)'],
};
const edgeDist = (q, a, b) => { const d = [b[0] - a[0], b[1] - a[1]], t = Math.max(0, Math.min(1, ((q[0] - a[0]) * d[0] + (q[1] - a[1]) * d[1]) / (d[0] ** 2 + d[1] ** 2 || 1))); return Math.hypot(q[0] - a[0] - t * d[0], q[1] - a[1] - t * d[1]); };
const gates = (S, part) => S.gates.map((g) => {
  const c = mid(g.p), o = mid(S.p), far = g.p.reduce((a, b) => (Math.hypot(b[0] - o[0], b[1] - o[1]) > Math.hypot(a[0] - o[0], a[1] - o[1]) ? b : a));
  // the outer face: the middle of the corners lying close to the shrine's outline
  const rim = g.p.filter((q) => S.p.some((r, i) => edgeDist(q, r, S.p[(i + 1) % S.p.length]) < 2.6)), f = rim.length > 1 ? mid(rim) : far, L = Math.hypot(f[0] - c[0], f[1] - c[1]) || 1, a = [f[0] + (11 * (f[0] - c[0])) / L, f[1] + (11 * (f[1] - c[1])) / L];
  const [fa, en] = GATE[g.osm]; return { id: `gate-${g.osm}`, name: { fa, en }, kind: 'gate', floor: 'g', poly: g.p, built: true, part, h: 11.5, roof: 'flat', goto: see(a, c, 1.6, 0.18) };
});
const hc = mid(HUSAYN.p), ac = mid(ABBAS.p), mina = (S, h, part, who) => S.minarets.map((m, i) => ({ id: `minaret-${part[0]}${i}`, name: { fa: `منارهٔ ${i ? 'شرقی' : 'غربی'} ${who[0]}`, en: `${i ? 'East' : 'West'} minaret, ${who[1]}` }, kind: 'tower', floor: 'g', poly: disc(m.c, 2), built: true, nolabel: true, part: 'bayn-al-haramayn/minaret', h, roof: 'dome', fill: '#d9ae4a',
  goto: see(uv(part[0] === 'h' ? -60 : 55, 0), m.c, 1.6, 0.25) }));
const dome = (id, fa, en, D, u) => ({ id, name: { fa, en }, kind: 'tower', floor: 'r', poly: disc(D.c, D.r, 32), built: true, part: 'bayn-al-haramayn/dome', h: D.top - 10.5, roof: 'dome', fill: '#d9ae4a', goto: see(uv(u, 0), D.c, 32, -0.08) });
const NAMED = { 1386102847: ['تل زینبیه', 'Tall al-Zaynabiyya'], 1240133894: ['موزهٔ نفایس و نسخه‌های خطی', 'Museum of treasures and manuscripts'], 850615552: ['بازار سرپوشیده', 'Covered market'], 1386106077: ['ساختمان صحن عقیله', 'Main building of Sahn al-Aqila'] };
const OPEN_NAMES = [[[-90, 160], 'زمین صحن امام حسن', 'Ground of Sahn al-Imam al-Hasan'], [[196, -160], 'زمین صحن ام‌البنین', 'Ground of Sahn Umm al-Banin'], [[152, 90], 'پیش‌فضای باب القبلهٔ حرم حضرت عباس', 'Qibla forecourt, Abbas shrine'], [[-232, 165], 'پیش‌فضای باب القبلهٔ حرم امام حسین', 'Qibla forecourt, Husayn shrine'], [[-380, 100], 'صحن عقیله', 'Sahn al-Aqila']];
const open = [...OPEN, ...YARDS].map(pairs).map((p) => ({ p, c: mid(p) })), named = OPEN_NAMES.map(([at, fa, en], i) => { const o = open.reduce((a, b) => (Math.hypot(b.c[0] - at[0], b.c[1] - at[1]) < Math.hypot(a.c[0] - at[0], a.c[1] - at[1]) ? b : a)); return { id: `ground-${i}`, name: { fa, en }, kind: 'area', floor: 'g', poly: o.p, built: false, h: 0.1 }; });

// inside the Husayn shrine: boxes and views in the building's own axes (husayn-inside/plan.js)
const IN = 'husayn-in', ibox = (u0, u1, v0, v1) => [[u0, v0], [u1, v0], [u1, v1], [u0, v1]].map(([u, v]) => toWorld(u, v)), isee = (a, b, up = 0.06) => ({ ...see(toWorld(...a), toWorld(...b), FLOOR + 1.6, up), level: IN });
const room = (id, fa, en, kind, poly, built, go, more = {}) => ({ id, name: { fa, en }, kind, floor: IN, poly, built, h: 0.2, ...(go ? { goto: go } : {}), ...more });
const passage = (id, fa, en) => { const w = way(id), n = w.p.length, m = w.p[0]; return room('way-' + id, `دالان ${fa}`, `Passage of ${en}`, 'hall', outlineOf(id).map(([u, v]) => toWorld(u, v)), true, isee(w.p[n - 1], m, 0.05), { part: 'bayn-al-haramayn/inside-ways', h: 6.6 }); };
const insideHusayn = [
  room('husayn-court', 'صحن سرپوشیدهٔ حرم امام حسین', 'Roofed courtyard, Husayn shrine', 'court', ibox(OUT.u0, OUT.u1, OUT.v0, OUT.v1), true, isee([40, 38], [-20, 36]), { part: 'bayn-al-haramayn/inside-iwans', label: toWorld(18, 38) }),
  room('husayn-court-n', 'ضلع شمالی صحن', 'North side of the court', 'court', ibox(OUT.u0, OUT.u1, OUT.v0, BLK.v0), true, isee([36, -39.5], [-20, -38]), { part: 'bayn-al-haramayn/inside-ceiling' }),
  room('husayn-court-e', 'ضلع شرقی صحن', 'East side of the court', 'court', ibox(BLK.u1, OUT.u1, BLK.v0, BLK.v1), true, isee([33, 22], [32, -20]), { part: 'bayn-al-haramayn/inside-ceiling' }),
  room('husayn-court-w', 'ضلع غربی صحن', 'West side of the court', 'court', ibox(OUT.u0, BLK.u0, BLK.v0, BLK.v1), true, isee([-32.5, 22], [-32, -20]), { part: 'bayn-al-haramayn/inside-ceiling' }),
  room('husayn-tarma', 'طارمه', 'Tarma, the pillared hall', 'iwan', ibox(BLK.u0, BLK.u1, BLK.back, BLK.v1), true, isee([7.6, 23.6], [-8, 22], 0.1), { part: 'bayn-al-haramayn/inside-tarma', h: 8.3 }),
  room('husayn-gold-iwan', 'ایوان طلا', 'Gold iwan', 'iwan', ibox(UC - 3.3, UC + 3.3, BLK.back - 3.6, BLK.back), true, isee([UC, 32], [UC, 14], 0.14), { part: 'bayn-al-haramayn/inside-gold-iwan', h: 8 }),
  passage('bab-al-shuhada', 'باب الشهدا', 'Bab al-Shuhada'), passage('bab-al-karama', 'باب الکرامه', 'Bab al-Karama'), passage('qadi-al-hajat', 'باب قاضی‌الحاجات', 'Bab Qadi al-Hajat'),
  ...[['tomb', 'گنبدخانهٔ امام حسین', 'Tomb chamber of Imam Husayn', ROOMS.chamber, [-8.4, 0.6], [2, 0], 0.22, 'chamber'], ['riwaq-s', 'رواق جنوبی (حبیب بن مظاهر)', 'South riwaq (Habib)', ROOMS.south, [14.5, 10.2], [-4, 9.2], 0.05, 'riwaqs'], ['riwaq-w', 'رواق غربی (ابراهیم مجاب)', 'West riwaq (Ibrahim al-Mujab)', ROOMS.west, [-13.8, 5], [-13.8, -20], 0.05, 'riwaqs'], ['riwaq-e', 'رواق شرقی', 'East riwaq', ROOMS.east, [15.8, 4.5], [15.8, -20], 0.05, 'riwaqs'], ['riwaq-n', 'رواق شمالی', 'North riwaq', ROOMS.north, [11, -25.8], [-8, -25.8], 0.05, 'riwaqs'], ['hall-n', 'تالار شمالی (مسجد)', 'Hall north of the chamber (mosque)', ROOMS.hall, [9.5, -10.5], [-6, -19], 0.05, 'riwaqs']].map(([id, fa, en, r, a, b, up, part]) => room('husayn-' + id, fa, en, 'hall', ibox(r.u0, r.u1, r.v0, r.v1), true, isee(a, b, up), { part: 'bayn-al-haramayn/inside-' + part, h: 8 })),
  ...[['zarih', 'ضریح امام حسین', 'Zarih of Imam Husayn', [-2.47, 4.87, -2.52, 2.52], [0.3, 5.6], [0.3, 0], 0.2, 'zarih'], ['habib', 'ضریح حبیب بن مظاهر', 'Zarih of Habib ibn Muzahir', TOMB.habib, [-3.6, 9.5], [-7.2, 9.2], 0.1, 'habib'], ['martyrs', 'ضریح شهدای کربلا', 'Grille of the martyrs of Karbala', TOMB.martyrs, [9.2, 10.6], [9.2, 6.8], 0.05, 'martyrs'], ['mujab', 'ضریح سید ابراهیم مجاب', 'Zarih of Ibrahim al-Mujab', TOMB.mujab, [-13.8, -17.6], [-13.8, -22], 0.08, 'mujab']].map(([id, fa, en, r, a, b, up, part]) => room('husayn-t-' + id, fa, en, 'room', ibox(...r), true, isee(a, b, up), { part: 'bayn-al-haramayn/' + part, h: 3.3, fill: '#d9b85e' })),
  room('husayn-madhbah', 'مذبح', 'Al-Madhbah', 'room', ibox(-20.6, -17, 13.4, 17.6), false),      // its window on the tarma is built, the room not; place by hi09 (C)
];

export const sitemap = {
  meta: { id: 'bayn-al-haramayn/sitemap', name: { fa: 'نقشهٔ بین‌الحرمین', en: 'Site map of Bayn al-Haramayn' }, kind: 'sitemap', place: 'bayn-al-haramayn', made: 'code', sources: ['plan-data.js', 'city/make-town.py', 'plans/PLAN.md', 'NOTES.md'] },
  origin: { lat: ORIGIN.lat, lon: ORIGIN.lon, alt: 31 }, north: 0, startFloor: 'g', miniSpan: 180,
  floors: [{ id: 'husayn-in', name: { fa: 'درون حرم امام حسین', en: 'Inside the Husayn shrine' }, z: FLOOR }, { id: 'g', name: { fa: 'همکف', en: 'Ground' }, z: 0 }, { id: 'r', name: { fa: 'بام و گنبدها', en: 'Roofs and domes' }, z: 10.5 }],
  areas: [
    { id: 'plaza', name: { fa: 'بین‌الحرمین', en: 'Bayn al-Haramayn' }, kind: 'court', floor: 'g', poly: PLAZA.p, built: true, part: 'bayn-al-haramayn/ground', h: 0.1, label: uv(0, 0), goto: see([22, -2.4], [-174, 36.8], 1.6, 0.05) },
    { id: 'husayn', name: { fa: 'حرم امام حسین', en: 'Shrine of Imam Husayn' }, kind: 'building', floor: 'g', poly: HUSAYN.p, built: true, part: 'bayn-al-haramayn/shrine-shell', h: HUSAYN.wallH, roof: 'flat', label: [hc[0], hc[1] + 38], goto: see(uv(-72, 0), HUSAYN_DOME.c, 1.6, 0.12) },
    ...insideHusayn,
    { id: 'abbas', name: { fa: 'حرم حضرت عباس', en: 'Shrine of al-Abbas' }, kind: 'building', floor: 'g', poly: ABBAS.p, built: true, part: 'bayn-al-haramayn/facade', h: ABBAS.wallH, roof: 'flat', label: [ac[0], ac[1] + 34], goto: see(uv(58, 0), ABBAS_DOME.c, 1.6, 0.12) },
    { id: 'abbas-court', name: { fa: 'صحن سرپوشیدهٔ حرم حضرت عباس', en: 'Roofed courtyard, Abbas shrine' }, kind: 'court', floor: 'g', poly: ABBAS.court.p, built: false, h: 0.2, label: [ac[0], ac[1] - 34] },
    { id: 'abbas-tomb', name: { fa: 'ضریح و گنبدخانهٔ حضرت عباس', en: 'Tomb chamber of al-Abbas' }, kind: 'hall', floor: 'g', poly: disc(ABBAS_DOME.c, 8.5), built: false, h: 0.4 },
    ...gates(HUSAYN, 'bayn-al-haramayn/husayn-front'), ...gates(ABBAS, 'bayn-al-haramayn/facade'),
    dome('husayn-dome', 'گنبد حرم امام حسین', 'Dome of the Husayn shrine', HUSAYN_DOME, -80), dome('abbas-dome', 'گنبد حرم حضرت عباس', 'Dome of the Abbas shrine', ABBAS_DOME, 70),
    ...mina(HUSAYN, 32, 'husayn', ['حرم امام حسین', 'Husayn shrine']), ...mina(ABBAS, 37, 'abbas', ['حرم حضرت عباس', 'Abbas shrine']),
    ...HALLS.map((h, i) => ({ id: `long-roof-${i ? 's' : 'n'}`, name: { fa: `سایبان بلند ${i ? 'جنوبی' : 'شمالی'}`, en: `${i ? 'South' : 'North'} long roof` }, kind: 'terrace', floor: 'g', poly: strip(h.u0, h.u1, h.d - h.w / 2, h.d + h.w / 2), built: true, part: 'bayn-al-haramayn/canopy', h: h.top, roof: 'vault', goto: see(uv(20, h.d * 0.25), uv(-60, h.d), 1.6, 0.05) })),
    ...[[1, 'شمالی', 'North'], [-1, 'جنوبی', 'South']].map(([s, fa, en]) => ({ id: `garden-${en[0].toLowerCase()}`, name: { fa: `باغچهٔ نخل‌های ${fa}`, en: `${en} palm bed` }, kind: 'garden', floor: 'g', poly: strip(-84, 68, s * 18, s * 24.8), built: true, part: 'bayn-al-haramayn/palm', h: 0.3, detail: { trees: 14, treeH: 9, slim: true }, goto: see(uv(30, s * 13), uv(-60, s * 21), 1.6, 0.08) })),
    ...named,
    ...BUILDINGS.filter((b) => NAMED[b.osm]).map((b) => ({ id: `building-${b.osm}`, name: { fa: NAMED[b.osm][0], en: NAMED[b.osm][1] }, kind: 'building', floor: 'g', poly: b.p, built: false, h: b.h ?? (b.levels ? b.levels * 3.3 : 9), roof: 'flat' })),
    { id: 'camp', name: { fa: 'خیمه‌گاه', en: 'The Camp (al-Mukhayyam)' }, kind: 'building', floor: 'g', poly: CAMP(), built: false, h: 8, roof: 'flat' },
    ...SHEDS.map(pairs).map((p, i) => ({ id: `shed-${i}`, name: { fa: 'سالن بزرگ زائران (نام نامعلوم)', en: 'Large shed (use unknown)' }, kind: 'building', floor: 'g', poly: p, built: false, nolabel: true, h: 7.5, roof: 'flat' })),
    ...unpack(SLABS).map((s) => s.p).filter((p) => near(p, 420)).map((p, i) => ({ id: `block-${i}`, name: { fa: 'خانه‌ها و مغازه‌های شهر', en: 'Town houses and shops' }, kind: 'building', floor: 'g', poly: p, built: false, nolabel: true, h: 9, roof: 'flat' })),
  ],
  paths: STREETS.filter((s) => s.p.length > 1 && s.p.some(([x, z]) => Math.hypot(x, z) < 430)).map((s) => ({ id: `street-${s.osm}`, name: { fa: s.name || 'کوچه', en: STREET_EN[s.name] || 'Street' }, kind: 'street', floor: 'g', line: s.p, width: { secondary: 11, tertiary: 9, pedestrian: 8, residential: 6 }[s.kind] || 5 })),
  sources: ['OpenStreetMap contributors, ODbL 1.0', 'Esri World Imagery, 28 Sep 2024 (open grounds and sheds, by eye)'],
};
