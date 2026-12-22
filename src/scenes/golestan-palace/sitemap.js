// The site map of Golestan Palace (src/lib/sitemap/README.md): the whole walled ground, every building and court, and the
// rooms of the main palace, Shams-ol-Emareh and the Karim Khani nook on their floors. Outlines: OpenStreetMap (ODbL)
// and the UNESCO nomination file's measured plans, through ./site/plan.js, in the scene's metres.
// Update the `built` flags every pass, in the same commit as the scene.
import { MAIN, KHALVAT, ARCADE, SHAMS, NORTH, FLOOR1, MAIN_LEN, PORTICO, PORT_OUT, POND, FOUNT, BEDS, MASSES } from './site/plan.js';

const oval = (x, z, a, b, n = 20) => Array.from({ length: n }, (_, k) => [+(x + Math.cos(k / n * 2 * Math.PI) * a).toFixed(2), +(z + Math.sin(k / n * 2 * Math.PI) * b).toFixed(2)]);
const rect = (xa, xb, za, zb) => [[xa, za], [xb, za], [xb, zb], [xa, zb]];
const A = (id, fa, en, kind, floor, poly, built, o = {}) => ({ id, name: { fa, en }, kind, floor, poly, built, ...o });
// a view from d metres in front of a place on a building's front, looking at it
const facing = (F, s, d, pitch = 0.18) => { const [x, z] = F.at(s, d); return { pos: [x, null, z], yaw: F.rot, pitch }; };
const flyTo = (x, y, z, yaw, pitch) => ({ pos: [x, y, z], yaw, pitch, fly: true });

export const sitemap = {
  meta: { id: 'golestan-palace/sitemap', name: { fa: 'نقشهٔ کاخ گلستان', en: 'Site map of Golestan Palace' }, kind: 'sitemap', place: 'golestan-palace', made: 'code',
    sources: ['OpenStreetMap (ODbL): ways 312398797-312398803, 1234651590, 479537169-479537174, 479546709-479546734, 312737849-312737854', 'UNESCO nomination file 1422, maps 2-4, 2-5, 2-8, 2-9, 2-10, 2-29', 'places/golestan-palace/NOTES.md#site-map'] },
  sources: ['places/golestan-palace/SOURCES.md'],
  origin: { lat: 35.679598, lon: 51.419337, alt: 1130 },
  north: NORTH,
  floors: [{ id: 'g', name: { fa: 'همکف', en: 'Ground floor' }, z: 0 }, { id: 'u', name: { fa: 'طبقهٔ بالا', en: 'Upper floor' }, z: FLOOR1 }, { id: 't', name: { fa: 'مهتابی و برج‌ها', en: 'Terraces and towers' }, z: 15.3 }],
  startFloor: 'g', miniSpan: 150,
  areas: [
    A('long-garden', 'باغ تخت مرمر', 'Garden of the Marble Throne', 'garden', 'g', rect(-30, 37, -56, 22), true, { part: 'golestan-palace/garden', goto: { pos: [0, null, 1.2], yaw: 0, pitch: 0.05 } }),
    A('long-pool', 'حوض بلند', 'Long pool', 'water', 'g', rect(-3.3, 3.3, -63.3, -2.7), true, { part: 'golestan-palace/long-pool', goto: { pos: [5, null, -32], yaw: 0.6, pitch: -0.1 } }),
    A('oval-basin', 'حوض بیضی', 'Oval basin', 'water', 'g', oval(0, -71.3, 6, 1.9), true, { part: 'golestan-palace/basin', goto: { pos: [0, null, -66], yaw: 0, pitch: 0.12 } }),
    A('marble-throne', 'عمارت تخت مرمر', 'Marble Throne building', 'building', ['g', 'u'], rect(-33, 28, -84.5, -74), true, { h: 12.8, part: 'golestan-palace/palace', goto: { pos: [0, null, -66], yaw: 0, pitch: 0.2 } }),
    A('mirror-iwan', 'ایوان تخت مرمر', 'Iwan of the Marble Throne', 'iwan', 'g', rect(-7, 7, -82.8, -74), true, { part: 'golestan-palace/hall', goto: flyTo(0, 5.2, -72.5, 0, -0.12) }),
    A('khalvat', 'خلوت کریمخانی', 'Karim Khani nook', 'iwan', 'g', KHALVAT.rect(0, 17.7, -7.6, 0), true, { part: 'golestan-palace/khalvat', goto: facing(KHALVAT, 6, 11), h: 10 }),
    A('khalvat-court', 'باغچهٔ خلوت', 'Garden of the nook', 'court', 'g', [[37.5, -72], [50, -72], [47, -90.5], [38.4, -89.2]], true, { part: 'golestan-palace/khalvat-court', goto: { pos: [49, null, -78], yaw: 1.5, pitch: 0.08 } }),
    A('tomb-room', 'نمازخانه و سالن پشت خلوت', 'Hall behind the nook', 'building', 'g', [[18.2, -84.5], [28.6, -84.5], [28.6, -89.6], [36.4, -89.6], [36.5, -103.7], [17.6, -103.4]], false, { h: 9 }),
    A('main-palace', 'کاخ اصلی', 'Main palace', 'building', ['g', 'u'], [...MAIN.rect(0, MAIN_LEN, 0, 0).slice(0, 1), MAIN.at(PORTICO[0], 0), MAIN.at(PORTICO[0], PORT_OUT), MAIN.at(PORTICO[1], PORT_OUT), MAIN.at(PORTICO[1], 0), MAIN.at(MAIN_LEN, 0), MAIN.at(MAIN_LEN, -21), MAIN.at(0, -36)], true, { part: 'golestan-palace/main-palace', goto: facing(MAIN, 30, 20), h: 13 }),
    A('entrance', 'سردر و سرسرا', 'Entrance and stair hall', 'stair', 'g', MAIN.rect(PORTICO[0], PORTICO[1], -16, PORT_OUT), true, { part: 'golestan-palace/main-stair', goto: { pos: [...MAIN.at(53.4, -1.5).slice(0, 1), null, MAIN.at(53.4, -1.5)[1]], yaw: MAIN.rot, pitch: 0.15 } }),
    A('special-museum', 'موزهٔ مخصوص', 'Special museum', 'room', 'g', MAIN.rect(20.5, 45, -20, -0.8), false), A('negarkhaneh', 'نگارخانه', 'Picture gallery', 'room', 'g', MAIN.rect(2, 20, -20, -0.8), false),
    A('howz-khaneh', 'حوضخانه', 'Pool room', 'room', 'g', MAIN.rect(61.5, 95, -16, -0.8), false),
    A('salam', 'تالار سلام', 'Salam Hall', 'hall', 'u', MAIN.rect(2, 45, -21.5, -0.8), true, { part: 'golestan-palace/salam-hall', goto: { pos: [...MAIN.at(41, -11.1).slice(0, 1), null, MAIN.at(41, -11.1)[1]], yaw: MAIN.rot + Math.PI / 2, pitch: 0.12, level: 'u' } }), A('ayineh', 'تالار آینه', 'Mirror Hall', 'hall', 'u', MAIN.rect(PORTICO[0] + 0.5, PORTICO[1] - 0.5, 0, PORT_OUT - 0.5), true, { part: 'golestan-palace/mirror-hall', goto: { pos: [...MAIN.at(57, 1).slice(0, 1), null, MAIN.at(57, 1)[1]], yaw: MAIN.rot + 1.7, pitch: 0.05, level: 'u' } }),
    A('sarsara', 'سرسرای بالا', 'Upper stair hall', 'room', 'u', MAIN.rect(PORTICO[0] + 0.5, PORTICO[1] - 0.5, -16, -0.5), true, { part: 'golestan-palace/main-stair', goto: { pos: [...MAIN.at(48.6, -3).slice(0, 1), null, MAIN.at(48.6, -3)[1]], yaw: MAIN.rot - 0.7, pitch: 0, level: 'u' } }),
    A('aaj', 'تالار عاج', 'Ivory Hall', 'hall', 'u', MAIN.rect(61.5, 86.5, -17, -0.8), false), A('zoruf', 'تالار ظروف', 'Hall of vessels', 'hall', 'u', MAIN.rect(66, 98, -28, -18), false),
    A('brelian', 'تالار برلیان', 'Hall of Brilliance', 'hall', 'u', MAIN.rect(96, 129, -17, -0.8), false),
    A('elizabeth', 'خوابگاه و عمارت شمالی', 'North lodging', 'building', 'g', MASSES.elizabeth.p, false, { h: 9 }),
    A('arcade', 'دیوار طاق‌نماها', 'Arcade wall', 'wall', 'g', ARCADE.rect(0, 90.6, -2.2, 0), true, { part: 'golestan-palace/arcade', goto: facing(ARCADE, 50, 9), h: 8.4 }),
    A('shams', 'شمس‌العماره', 'Shams-ol-Emareh', 'building', ['g', 'u'], SHAMS.rect(0, 40, -17.8, 0), true, { part: 'golestan-palace/shams-ol-emareh', goto: facing(SHAMS, 20, 24, 0.32), h: 11.3 }),
    A('shams-iwan', 'ایوان آینهٔ شمس‌العماره', 'Mirror iwan of Shams-ol-Emareh', 'iwan', 'g', SHAMS.rect(12.5, 27.5, -7.5, 0), true, { part: 'golestan-palace/shams-ol-emareh', goto: { ...facing(SHAMS, 20, 5, 0.02), pos: [SHAMS.at(20, 5)[0], 6.4, SHAMS.at(20, 5)[1]], fly: true } }),
    A('shams-hall', 'تالار بزرگ شمس‌العماره', 'Great hall of Shams-ol-Emareh', 'hall', 'g', SHAMS.rect(12.5, 27.5, -16.5, -8), false),
    A('shams-n', 'برج شمالی', 'North tower', 'tower', 't', SHAMS.rect(0.4, 12.8, -17.5, -8), true, { part: 'golestan-palace/shams-ol-emareh', goto: { pos: [SHAMS.at(20, 16)[0], 21, SHAMS.at(20, 16)[1]], yaw: SHAMS.rot, pitch: 0, fly: true }, h: 14 }), A('shams-s', 'برج جنوبی', 'South tower', 'tower', 't', SHAMS.rect(27.2, 39.6, -17.5, -8), true, { part: 'golestan-palace/shams-ol-emareh', goto: { pos: [SHAMS.at(20, 16)[0], 21, SHAMS.at(20, 16)[1]], yaw: SHAMS.rot, pitch: 0, fly: true }, h: 14 }), A('clock', 'برج ساعت', 'Clock tower', 'tower', 't', SHAMS.rect(18.7, 21.3, -17.4, -14.8), true, { part: 'golestan-palace/shams-ol-emareh', goto: { pos: [SHAMS.at(20, 16)[0], 21, SHAMS.at(20, 16)[1]], yaw: SHAMS.rot, pitch: 0, fly: true }, h: 7 }),
    A('babali', 'عمارت باب عالی', 'Bab-e Ali building', 'building', 'g', MASSES.babali.p, false, { h: 9.5 }),
    A('badgir', 'عمارت بادگیر', 'Building of the Wind-catchers', 'building', 'g', MASSES.badgir.p, false, { h: 10 }), A('chador', 'چادرخانه', 'Tent house', 'building', 'g', MASSES.chador.p, false, { h: 7 }), A('almas', 'تالار الماس', 'Diamond Hall', 'hall', 'g', MASSES.almas.p, false, { h: 6.5 }),
    A('abyaz', 'کاخ ابیض', 'White Palace', 'building', 'g', MASSES.abyaz.p, false, { h: 13 }),
    A('pond', 'حوض هشت‌گوش و جوی باغ', 'Eight-sided pool and channel', 'water', 'g', POND, true, { part: 'golestan-palace/grounds', goto: { pos: [97, null, -52], yaw: 0, pitch: 0.05 } }), A('round-basin', 'حوض گرد', 'Round basin', 'water', 'g', oval(FOUNT.x, FOUNT.z, FOUNT.r, FOUNT.r), true, { part: 'golestan-palace/grounds', goto: { pos: [163.2, null, 9.5], yaw: 0, pitch: 0 } }),
    ...Object.entries(BEDS).map(([k, p]) => A('bed-' + k, 'باغچه', 'Garden bed', 'garden', 'g', p, true, { nolabel: true, part: 'golestan-palace/grounds', goto: { pos: [p.reduce((s, q) => s + q[0], 0) / p.length, null, p.reduce((s, q) => s + q[1], 0) / p.length], yaw: 0, pitch: 0.05 } })),
    A('gate', 'دروازهٔ ورودی', 'Entrance gate', 'gate', 'g', rect(-36, -30, 18, 27), false, { h: 5 }),
  ],
  paths: [
    { id: 'walk-w', name: { fa: 'گذر باختری حوض', en: 'West walk' }, kind: 'path', floor: 'g', line: [[-7, 6], [-7, -68]] }, { id: 'walk-e', name: { fa: 'گذر خاوری حوض', en: 'East walk' }, kind: 'path', floor: 'g', line: [[7, 6], [7, -68], [40, -66], [64, -62], [64, -86], [88, -90]] },
    { id: 'walk-m', name: { fa: 'گذر میان باغ', en: 'Garden walk' }, kind: 'path', floor: 'g', line: [[118.4, -22.7], [157.1, -29.2], [202.8, -36.8], [230, -41]] }, { id: 'walk-c', name: { fa: 'گذر شمس‌العماره', en: 'Walk to Shams-ol-Emareh' }, kind: 'path', floor: 'g', line: [[122, 6.4], [154.4, 1.5], [171.5, -0.4], [232, -10]] },
    { id: 'walk-n', name: { fa: 'گذر جلوی کاخ اصلی', en: 'Walk before the main palace' }, kind: 'path', floor: 'g', line: [[88, -88], [98, -92], [166, -105], [221, -112], [232, -41], [232, -10], [234, 14]] },
    { id: 'street-e', name: { fa: 'خیابان ناصرخسرو', en: 'Naser Khosrow Street' }, kind: 'street', floor: 'g', line: [[272.2, -165.7], [275.3, -126.4], [279, -44.9], [281.7, 105]] }, { id: 'street-w', name: { fa: 'خیابان داور', en: 'Davar Street' }, kind: 'street', floor: 'g', line: [[-41.8, -110.8], [-41.7, -65.8], [-45.8, 39.5], [-54, 119.9]] },
  ],
};
