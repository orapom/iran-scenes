// The site map of the Saadabad complex (src/lib/sitemap/README.md): the whole park from gate to gate, true north up,
// every building, road, path, pool and the river from OpenStreetMap (layout.js; ODbL), the White Palace from its solved
// plan (white-palace/plan.js) floor by floor. Rooms are drawn only where a photo fixes their place (the hall behind the
// three arched windows) or their plan is solved (white-palace/rooms/plan.js); the others are named in one area each floor.
// Update the `built` flags every pass, in the same commit as the scene.
import { BOUNDARY, BUILDINGS, PATHS, RIVER, POOLS, POINTS, ORIGIN } from './layout.js';
import { DATUM } from './dem.js';
import { toSite, FLOOR_Y, UPPER, OUTLINE, XC, XR, ZN, ZC, ZC0, ZC1, GZ, GX0, XB, LOG, PORCH_BACK, PORCH_HALF, EAST_STAIR, GARDEN_STAIR, LOG_AXIS } from './white-palace/plan.js';
import { AREA } from './white-palace/levels.js';
import { ANNEX } from './white-palace/walls.js';
import { POOL } from './white-palace/garden-pool.js';
import { BOOTS } from './boots-statue.js';
import * as GP from './green-palace/plan.js';
import * as GR from './green-palace/rooms/plan.js';
import * as GL from './green-palace/rooms/lower/plan.js';
import { H as HALL, HX, ALC, V as VEST, ST, LAND_X, LAND_Y, GAL_X, GAL_Y, GREAT, RECEP, OFFICE, WAIT, GMS, COR, LOB, AX, UP, FAM, CER, DIN, RST, QBR } from './white-palace/rooms/plan.js';

const r2 = (p) => p.map((v) => +v.toFixed(2)), L = (pts) => pts.map(([x, z]) => r2(toSite(x, z)));   // from the palace's frame
const rect = (x0, x1, z0, z1) => L([[x0, z0], [x1, z0], [x1, z1], [x0, z1]]);
const ring = (x, z, r, n = 20) => L(Array.from({ length: n }, (_, i) => [x + Math.cos((i / n) * 6.2832) * r, z + Math.sin((i / n) * 6.2832) * r]));
const face = (bearing) => (-bearing * Math.PI) / 180;           // the yaw that looks to a compass bearing
const go = (x, z, bearing, pitch = 0.05) => { const [a, b] = toSite(x, z); return { pos: [+a.toFixed(2), null, +b.toFixed(2)], yaw: face(bearing), pitch }; };
const fly = (x, y, z, bearing, pitch) => { const [a, b] = toSite(x, z); return { pos: [+a.toFixed(2), +(y + FLOOR_Y).toFixed(2), +b.toFixed(2)], yaw: face(bearing), pitch, fly: true }; };

// the buildings' names, checked against the complex's own list (places/saadabad-palace/NOTES.md); OSM's where that agrees
const NAMES = {
  omidvar: ['موزهٔ برادران امیدوار', 'Omidvar Museum'], 'fine-arts': ['موزهٔ هنرهای زیبا (کاخ سیاه)', 'Fine Arts Museum (Black Palace)'], 'ahmad-shahi': ['کاخ احمدشاهی', 'Ahmad Shahi Palace'],
  'octagon-palace': ['کاخ هشت‌گوش', 'Octagonal palace'], 'green-palace': ['کاخ سبز (شهوند)', 'Green Palace'], 'water-museum': ['موزهٔ آب', 'Water Museum'], 'royal-cars': ['موزهٔ خودروهای سلطنتی', 'Royal Automobile Museum'],
  'mir-emad': ['موزهٔ خط و کتابت میرعماد', 'Mir Emad Calligraphy Museum'], military: ['موزهٔ نظامی', 'Military Museum'], 'royal-dishes': ['موزهٔ ظروف سلطنتی', 'Royal Dishes Museum'], kiosk: ['دکهٔ خوراکی', 'Refreshment kiosk'],
  'technical-bureau': ['دفتر فنی', 'Technical bureau'], library: ['کتابخانه', 'Library'], negarestan: ['کاخ نگارستان', 'Negarestan Palace'], abkar: ['موزهٔ مینیاتور آبکار', 'Abkar Miniature Museum'],
  weapons: ['موزهٔ سلاح‌های دربار', 'Royal Weapons Museum'], 'albums-documents': ['موزهٔ آلبوم‌ها و اسناد', 'Albums and Documents Museum'], behzad: ['موزهٔ بهزاد', 'Behzad Museum'], 'lasting-faces': ['چهره‌های ماندگار', 'Enduring Faces'],
  farshchian: ['موزهٔ فرشچیان', 'Farshchian Museum'], 'billiard-hall': ['سالن بیلیارد', 'Billiard hall'], costume: ['موزهٔ پوشاک سلطنتی', 'Royal Costume Museum'], kitchen: ['آشپزخانهٔ سلطنتی', 'Royal Kitchen'], 'attar-iwan': ['ایوان عطار (صحنهٔ روباز)', 'Attar iwan (open-air stage)'],
};
const at = (x, y, z) => { const [a, b] = toSite(x, z); return [+a.toFixed(2), +(y + FLOOR_Y).toFixed(2), +b.toFixed(2)]; };
const inn = (x, z, bearing, pitch = 0.05) => ({ pos: at(x, 1.6, z), yaw: face(bearing), pitch, level: 'in' });   // inside, on explore's level of the palace's rooms
const up = (x, z, b, pitch) => ({ pos: at(x, GAL_Y + 1.6, z), yaw: face(b), pitch, level: 'f1' });
const N = (fa, en) => ({ fa, en });
const E = EAST_STAIR, G = GARDEN_STAIR, eo = E.o0 + E.nU * E.treadU, go_ = G.o0 + G.nU * G.treadU;
const stairE = L([[E.start, ZC - 9.2], [eo, ZC - 9.2], [eo, ZC - 14], [eo + 6, ZC - 13.4], [eo + 6, ZC + 13.4], [eo, ZC + 14], [eo, ZC + 9.2], [E.start, ZC + 9.2]]);
const stairG = L([[LOG_AXIS - 9.2, GZ], [LOG_AXIS - 9.2, go_], [LOG_AXIS - 13.1, go_], [LOG_AXIS - 12.5, go_ + 5], [LOG_AXIS + 12.5, go_ + 5], [LOG_AXIS + 13.1, go_], [LOG_AXIS + 9.2, go_], [LOG_AXIS + 9.2, GZ]]);

const palace = [
  { id: 'wp-forecourt', name: N('محوطهٔ جلوی کاخ', 'Forecourt'), kind: 'court', floor: 'g', built: true, part: 'saadabad-palace/white-palace-forecourt', poly: rect(17.8, 42, -30, 28), label: toSite(39.5, 6), goto: go(47, 12, 300, 0.12) },
  { id: 'wp-lawn', name: N('چمن باغ', 'Garden lawn'), kind: 'garden', floor: 'g', built: true, part: 'saadabad-palace/white-palace-forecourt', poly: L([[AREA.x0, 16], [XB, 16.5], [GX0, 32], [17, 32], [17, AREA.z1], [AREA.x0, AREA.z1]]), label: toSite(-24, 38), goto: go(-3, 46, 19.5, 0.1) },
  { id: 'wp-body', name: N('کاخ سفید (کاخ ملت)', 'White Palace (Mellat Palace)'), kind: 'building', floor: 'g', built: true, part: 'saadabad-palace/white-palace-walls', poly: L(OUTLINE), label: toSite(-2, -20), goto: go(47, 12, 300, 0.12) },
  { id: 'wp-east-stair', name: N('پلکان ورودی', 'Entrance stair'), kind: 'stair', floor: 'g', built: true, part: 'saadabad-palace/white-palace-stair', poly: stairE, goto: go(37.5, ZC, 289.5, 0.12) },
  { id: 'wp-porch', name: N('ایوان ورودی', 'Entrance porch'), kind: 'iwan', floor: 'g', built: true, part: 'saadabad-palace/white-palace-porch', poly: rect(PORCH_BACK, XC, ZC - PORCH_HALF, ZC + PORCH_HALF), goto: go(20, ZC, 289.5, 0.08) },
  { id: 'wp-garden-stair', name: N('پلکان باغ', 'Garden stair'), kind: 'stair', floor: 'g', built: true, part: 'saadabad-palace/white-palace-stair', poly: stairG, goto: go(LOG_AXIS, 36, 19.5, 0.12) },
  { id: 'wp-loggia', name: N('ایوان باغ، پایین', 'Garden loggia, lower'), kind: 'iwan', floor: 'g', built: true, part: 'saadabad-palace/white-palace-loggia', poly: rect(LOG.x0, LOG.x1, LOG.back, GZ), goto: go(LOG_AXIS + 1.5, 18, 210, 0.02) },
  { id: 'wp-pool', name: N('حوض گرد', 'Round pool'), kind: 'water', floor: 'g', built: true, part: 'saadabad-palace/white-palace-pool', poly: ring(POOL.x, POOL.z, POOL.r), goto: go(3, 45.5, 0, 0.05) },
  { id: 'wp-annex', name: N('بیرون‌زدگی شمالی (سرِ تالار پذیرایی)', 'North projection (the reception hall\'s end)'), kind: 'building', floor: 'g', built: true, part: 'saadabad-palace/white-palace-annex', poly: rect(ANNEX.x0, ANNEX.x1, ZN - ANNEX.d, ZN), goto: go(18, -36, 262, 0.12) },
  { id: 'boots', name: N('چکمه‌های برنزی', 'Bronze boots'), kind: 'area', floor: 'g', built: true, part: 'saadabad-palace/boots-statue', poly: ring(BOOTS.x, BOOTS.z, 1.1, 12), goto: go(33.5, 15, 320, 0.02) },
  { id: 'archer', name: N('تندیس کمانگیر', 'The archer statue'), kind: 'area', floor: 'g', built: false, poly: ring(48.6, -4.9, 2, 12) },
  // inside: the middle of the ground floor, the rooms round it, the games room and the service corridor are built; the south-east corner and the south corridor not (no photo)
  { id: 'wp-basement', name: N('زیرزمین: موزهٔ هنر ملل و اتاق‌های خدماتی', 'Basement: museum of nations\' art, service rooms'), kind: 'building', floor: 'b', built: false, poly: L(OUTLINE) },
  { id: 'wp-vestibule', name: N('پیش‌ورودی', 'Vestibule'), kind: 'room', floor: 'g', built: true, part: 'saadabad-palace/white-palace-vestibule', poly: rect(VEST.x0, PORCH_BACK, ZC - VEST.half, ZC + VEST.half), goto: inn(11.4, ZC - 1.5, 262, 0.05) },
  { id: 'wp-hall', name: N('سرسرای اول', 'Entrance hall'), kind: 'hall', floor: 'g', built: true, part: 'saadabad-palace/white-palace-hall', poly: rect(HALL.x0, HALL.x1, HALL.z0, HALL.z1), label: toSite(HX, ZC + 5.6), goto: inn(3.45, ZC, 289.5, 0.09) },
  { id: 'wp-alcove-n', name: N('ایوانچهٔ شمالی سرسرا', 'North alcove of the hall'), kind: 'room', floor: 'g', built: true, part: 'saadabad-palace/white-palace-hall', nolabel: true, poly: rect(HX - ALC.half, HX + ALC.half, HALL.z0 - ALC.wall - ALC.depth, HALL.z0), goto: inn(HX, HALL.z0 + 3, 19.5, 0.1) },
  { id: 'wp-alcove-s', name: N('ایوانچهٔ جنوبی سرسرا', 'South alcove of the hall'), kind: 'room', floor: 'g', built: true, part: 'saadabad-palace/white-palace-hall', nolabel: true, poly: rect(HX - ALC.half, HX + ALC.half, HALL.z1, HALL.z1 + ALC.wall + ALC.depth), goto: inn(HX, HALL.z1 - 3, 199.5, 0.1) },
  { id: 'wp-main-stair', name: N('پلکان اصلی', 'Main stair'), kind: 'stair', floor: 'g', built: true, part: 'saadabad-palace/white-palace-main-stair', poly: rect(ST.x0, HALL.x0, ZC - ST.half, ZC + ST.half), goto: { ...inn(LAND_X - 0.75, ZC - 1, 100, -0.12), pos: at(LAND_X - 0.75, LAND_Y + 1.6, ZC - 1) } },
  { id: 'wp-gallery', name: N('سر پلکان، طبقهٔ اول', 'Head of the main stair'), kind: 'hall', floor: 'f1', built: true, part: 'saadabad-palace/white-palace-main-stair', poly: rect(GAL_X, HALL.x0, ZC - ST.half, ZC + ST.half), goto: { pos: at(HALL.x0 - 0.9, GAL_Y + 1.6, ZC), yaw: face(289.5), pitch: -0.1, level: 'f1' } },
  { id: 'wp-great-waiting', name: N('تالار انتظار بزرگ', 'Great waiting hall'), kind: 'hall', floor: 'g', built: true, part: 'saadabad-palace/white-palace-great-waiting-hall', poly: rect(GREAT.x0, GREAT.x1, GREAT.z0, GREAT.z1), goto: inn(3.2, -16.9, 78, 0.03) },
  { id: 'wp-small-reception', name: N('تالار پذیرایی کوچک', 'Small reception hall'), kind: 'hall', floor: 'g', built: true, part: 'saadabad-palace/white-palace-small-reception-hall', poly: rect(RECEP.x0, RECEP.x1, RECEP.z0, RECEP.z1), goto: inn(AX + 0.1, -21.2, 19.5, 0.03) },
  { id: 'wp-office', name: N('دفتر کار', 'Office'), kind: 'room', floor: 'g', built: true, part: 'saadabad-palace/white-palace-office', poly: rect(OFFICE.x0, OFFICE.x1, OFFICE.z0, OFFICE.z1), goto: inn(-11.0, -17.5, 19.5, 0.05) },
  { id: 'wp-small-waiting', name: N('اتاق انتظار کوچک', 'Small waiting hall'), kind: 'room', floor: 'g', built: true, part: 'saadabad-palace/white-palace-small-waiting-hall', poly: rect(WAIT.x0, WAIT.x1, WAIT.z0, WAIT.z1), goto: inn(AX - 0.3, 9.0, 190, 0.06) },
  { id: 'wp-corridor', name: N('راهروی خدمات', 'Service corridor'), kind: 'room', floor: 'g', built: true, part: 'saadabad-palace/white-palace-service-corridor', poly: rect(COR.x0, COR.x1, COR.z0, COR.z1), goto: inn(-7.3, -15.58, 289.5, -0.04) },
  { id: 'wp-lift-lobby', name: N('سرسرای آسانسور', 'Lift lobby'), kind: 'room', floor: 'g', built: true, nolabel: true, part: 'saadabad-palace/white-palace-service-corridor', poly: rect(LOB.x0, LOB.x1, LOB.z0, LOB.z1), goto: inn(-16.2, -15.6, 289.5, 0) },
  { id: 'wp-games', name: N('اتاق بازی', 'Games room'), kind: 'room', floor: 'g', built: true, part: 'saadabad-palace/white-palace-games-room', poly: rect(GMS.x0, GMS.x1, GMS.z0, GMS.z1), goto: inn(-7.7, 6.9, 246, -0.03) },
  { id: 'wp-ceremonies', name: N('تالار تشریفات', 'Ceremonies hall'), kind: 'hall', floor: 'f1', built: true, part: 'saadabad-palace/white-palace-ceremonies-hall', poly: rect(CER.x0, CER.x1, CER.z0, CER.z1), goto: up(CER.x0 + 1.3, ZC, 109.5, 0.08) },
  { id: 'wp-queen', name: N('خوابگاه ملکه', "Queen's bedroom"), kind: 'room', floor: 'f1', built: true, part: 'saadabad-palace/white-palace-queens-bedroom', poly: rect(QBR.x0, QBR.x1, QBR.z0, QBR.z1), goto: up(-9.9, -17.3, 19.5 - 24, 0.04) },
  { id: 'wp-resting', name: N('اتاق استراحت نیمروزی', 'Resting room'), kind: 'room', floor: 'f1', built: true, part: 'saadabad-palace/white-palace-resting-room', poly: rect(RST.x0, RST.x1, RST.z0, RST.z1), goto: up(-8.6, 6.7, 199.5 + 14, 0.05) },
  { id: 'wp-dining', name: N('سفره‌خانهٔ رسمی', 'State dining hall'), kind: 'hall', floor: 'f1', built: true, part: 'saadabad-palace/white-palace-state-dining-hall', poly: rect(DIN.x0, DIN.x1, DIN.z0, DIN.z1), goto: up(13.3, DIN.axis, 289.5, 0.12) },
  { id: 'wp-upper-hall', name: N('سرسرای دوم، زیر نورگیر', 'Upper hall, under the lantern'), kind: 'hall', floor: 'f1', built: true, part: 'saadabad-palace/white-palace-upper-hall', poly: rect(UP.x0, UP.x1, UP.z0, UP.z1), goto: up(UP.x1 - 1.2, ZC, 289.5, 0.2) },
  { id: 'wp-family', name: N('نشیمن خانواده', 'Family sitting hall'), kind: 'hall', floor: 'f1', built: true, part: 'saadabad-palace/white-palace-family-hall', poly: rect(FAM.x0, FAM.x1, FAM.z0, FAM.z1), goto: up(AX, FAM.z0 + 0.9, 199.5, 0.08) },
  { id: 'wp-upper-rooms', name: N('اتاق موسیقی و خوابگاه شاه (هنوز ساخته نشده)', "Music room, king's bedroom (not built yet)"), kind: 'building', floor: 'f1', built: false, poly: L(OUTLINE), label: toSite(-14, -22) },
  { id: 'wp-loggia-upper', name: N('ایوان باغ، بالا', 'Garden loggia, upper'), kind: 'iwan', floor: 'f1', built: true, part: 'saadabad-palace/white-palace-loggia', poly: rect(LOG.x0, LOG.x1, LOG.back, GZ), goto: fly(LOG_AXIS + 6, UPPER + 3, GZ + 12, 5, -0.05) },
  { id: 'wp-roof', name: N('بام سبز و نورگیر', 'Green roof and lantern'), kind: 'roof', floor: 'roof', built: true, part: 'saadabad-palace/white-palace-roof', poly: L(OUTLINE), goto: fly(46, 34, 40, 315, -0.42) },
];
// the Green Palace: outside built in pass 7, its entrance hall in pass 8; the other rooms not yet (their plan is still to be solved, but for the mirror hall)
const gat = (x, y, z) => { const [a, b] = GP.toSite(x, z); return [a, GP.FLOOR_Y + y, b]; }, gface = (x, z, tx, tz) => { const [a, b] = GP.toSite(x, z), [c, d] = GP.toSite(tx, tz); return Math.atan2(-(c - a), -(d - b)); }, gpoly = (P) => P.map(([x, z]) => GP.toSite(x, z));
const grect = (x0, x1, z0, z1) => gpoly([[x0, z0], [x1, z0], [x1, z1], [x0, z1]]), PART = 'saadabad-palace/green-palace';
const gin = (x, y, z, tx, tz, pitch) => ({ pos: gat(x, y + 1.6, z), yaw: gface(x, z, tx, tz), pitch, level: 'gp' });
const green = [
  { id: 'gp-terrace', name: N('محوطهٔ کاخ سبز', 'Green Palace terrace'), kind: 'court', floor: 'g', built: true, nolabel: true, part: PART, poly: grect(GP.AREA.x0, GP.AREA.x1, GP.AREA.z0, GP.AREA.z1), goto: { pos: gat(28, 1.65, 16), yaw: gface(28, 16, 4, 0), pitch: 0.1 } },
  { id: 'green-palace', name: N('کاخ سبز (شهوند)، بیرون', 'Green Palace (Shahvand), outside'), kind: 'building', floor: 'g', built: true, part: PART, poly: gpoly(GP.OUTLINE), goto: { pos: gat(-5, 1.65, 29.4), yaw: gface(-5, 29.4, 1, 12), pitch: 0.12 } },
  { id: 'gp-portal', name: N('سردر و نقش‌برجسته‌ها', 'Portal and reliefs'), kind: 'gate', floor: 'g', built: true, nolabel: true, part: PART, poly: grect(-GP.XB, GP.XB, GP.ZB, GP.ZB + 1.7), goto: { pos: gat(3, 1.65, 19.5), yaw: gface(3, 19.5, 0, 12.6), pitch: 0.3 } },
  ...[[1, 'gp-loggia-sw', 'ایوان جنوب‌غربی', 'South-west loggia'], [-1, 'gp-loggia-ne', 'ایوان شمال‌شرقی', 'North-east loggia']].map(([m, id, fa, en]) => ({ id, name: N(fa, en), kind: 'iwan', floor: 'g', built: true, nolabel: true, part: PART, poly: gpoly([[m * GP.HL, GP.ZS], [m * GP.HL, GP.ZG], [m * GP.LOG.bay, GP.ZG], [m * GP.LOG.bay, GP.LOG.z], [m * GP.LOG.x, GP.LOG.z], [m * GP.LOG.x, GP.ZS]]), goto: { pos: gat(m * (m > 0 ? 24 : 19.5), 1.2, -19), yaw: gface(m * (m > 0 ? 24 : 19.5), -19, m * 12, -7), pitch: 0.2 } })),
  { id: 'gp-hall', name: N('سرسرای ورودی کاخ سبز', 'Green Palace: entrance hall'), kind: 'hall', floor: 'g', built: true, part: 'saadabad-palace/green-palace-entrance-hall', poly: grect(-GR.HALL.x, GR.HALL.x, GR.LAND.z0, GR.HALL.z1), goto: gin(0, GR.F + GR.HALL.y, 10.4, 0, 3, 0.3) },
  { id: 'gp-mirror-hall', name: N('تالار آینهٔ کاخ سبز', 'Green Palace: mirror hall'), kind: 'hall', floor: 'g', built: GR.MIRROR_OPEN, part: 'saadabad-palace/green-palace-mirror-hall', poly: grect(GR.MIR.x0, GR.MIR.x1, GR.MIR.z0, GR.MIR.z1), goto: gin(0.2, GR.F, 0.9, 0, -9, 0.06) },
  { id: 'gp-reception', name: N('اتاق پذیرایی کاخ سبز', 'Green Palace: reception room'), kind: 'room', floor: 'g', built: GR.RECEPTION_OPEN, part: 'saadabad-palace/green-palace-reception', poly: grect(GR.REC.x0, GR.REC.x1, GR.REC.z0, GR.REC.z1), goto: gin(6.6, GR.F, 5.2, 14, 6, 0.06) },
  { id: 'gp-khatam', name: N('اتاق خاتم کاخ سبز', 'Green Palace: khatam room'), kind: 'room', floor: 'g', built: GR.KHATAM_OPEN, part: 'saadabad-palace/green-palace-khatam-room', poly: grect(GR.KH.x0, GR.KH.x1, GR.KH.z0, GR.KH.z1), goto: gin(5.15, GR.F, 0.75, 7.0, -4, 0.06) },
  { id: 'gp-small-room', name: N('اتاق کوچک کاخ سبز', 'Green Palace: small dark-papered room'), kind: 'room', floor: 'g', built: GR.BEDROOM_OPEN, nolabel: true, part: 'saadabad-palace/green-palace-small-room', poly: grect(GR.SM.x0, GR.SM.x1, GR.SM.z0, GR.SM.z1), goto: gin(-3.5, GR.F, 3.7, -7, 6.0, 0.06) },
  { id: 'gp-bathroom', name: N('حمام کاخ سبز', 'Green Palace: bathroom'), kind: 'room', floor: 'g', built: false, nolabel: true, poly: grect(-7.3, -2.9, 7.0, 12.2) },
  { id: 'gp-bedroom', name: N('خوابگاه آینهٔ کاخ سبز', 'Green Palace: mirror bedroom'), kind: 'room', floor: 'g', built: GR.BEDROOM_OPEN, part: 'saadabad-palace/green-palace-bedroom', poly: grect(GR.BD.x0, GR.BD.x1, GR.BD.z0, GR.BD.z1), goto: gin(-8.0, GR.F, 5.74, -14, 5.7, 0.06) },
  { id: 'gp-dining', name: N('ناهارخوری کاخ سبز', 'Green Palace: dining room'), kind: 'room', floor: 'g', built: GR.DINING_OPEN, part: 'saadabad-palace/green-palace-dining-room', poly: grect(GR.DN.x0, GR.DN.x1, GR.DN.z0, GR.DN.z1), goto: gin(-5.0, GR.F, 1.0, -7.4, -4.5, 0.06) },
  // the lower floor (green-palace/rooms/lower/)
  ...[['gp-low-columns', 'تالار ستون‌دار، زیرزمین کاخ سبز', 'Green Palace: columned reception hall', 'hall', gpoly([[-GL.CH.x, GL.CH.z0], [GL.CH.x, GL.CH.z0], [GL.CH.x, GL.CH.z1], [1.42, GL.CH.z1], [1.42, 2.19], [GL.LB.x, 2.19], [GL.LB.x, 5.51], [-GL.LB.x, 5.51], [-GL.LB.x, 2.19], [-1.42, 2.19], [-1.42, GL.CH.z1], [-GL.CH.x, GL.CH.z1]]), 'columned-hall', [0, 3.3, 0, -9]],
    ['gp-low-red', 'ناهارخوری قرمز، زیرزمین کاخ سبز', 'Green Palace: red dining hall', 'hall', grect(GL.RD.x0, GL.RD.x1, GL.RD.z0, GL.RD.z1), 'red-hall', [-4.4, 4.1, -12, 5.6]],
    ['gp-low-flame', 'پلکان پارچه‌کوب', 'Flame-stitch stair', 'stair', gpoly([[2.08, 8.78], [GL.FL.x0, 8.78], [GL.FL.x0, GL.FL.foot], [GL.FL.c0, GL.FL.foot], [GL.FL.c0, GL.FL.z0], [GL.FL.c1, GL.FL.z0], [GL.FL.c1, GL.FL.foot], [GL.FL.x1, GL.FL.foot], [GL.FL.x1, GL.FL.z1], [2.08, 10.18]]), 'flame-stair', [3.68, 5.4, 3.68, 2.8]],
    ['gp-low-redstair', 'پلکان قرمز', 'Red stair', 'stair', grect(GL.RS.x0, -2.08, 8.78, GL.RS.zb), 'red-stair', [-5.9, 9.3, -4.8, 11.6]]].map(([id, fa, en, kind, poly, part, [x, z, tx, tz]]) => ({ id, name: N(fa, en), kind, floor: 'gpb', built: GL.LOWER_OPEN, nolabel: kind === 'stair', part: 'saadabad-palace/green-palace-' + part, poly, goto: { ...gin(x, GR.F + GL.LOW, z, tx, tz, 0.04), level: 'gpl' } })),
  ...[[1, 'gp-low-guest-sw'], [-1, 'gp-low-guest-ne']].map(([m, id]) => ({ id, name: N('خوابگاه مهمان، زیرزمین', 'Guest bedroom, lower floor (closed)'), kind: 'room', floor: 'gpb', built: false, nolabel: true, poly: grect(Math.min(m * 3.4, m * 9.6), Math.max(m * 3.4, m * 9.6), -10, 1.6) })),
  { id: 'gp-pool', name: N('حوض گرد', 'Round pool'), kind: 'water', floor: 'g', built: true, nolabel: true, part: PART, poly: Array.from({ length: 20 }, (_, i) => GP.toSite(GP.POOL.x + Math.cos(i * 0.31416) * GP.POOL.r, GP.POOL.z + Math.sin(i * 0.31416) * GP.POOL.r)), goto: { pos: gat(-7, 1.65, 30), yaw: gface(-7, 30, 0, 14), pitch: 0 } },
];
const others = BUILDINGS.filter((b) => b.key !== 'white-palace' && b.key !== 'green-palace').map((b) => { const n = NAMES[b.key]; return { id: b.key || `osm-${b.osm}`, name: n ? N(n[0], n[1]) : N('ساختمان بی‌نام در نقشه', 'Building without a name on the map'), kind: 'building', floor: 'g', built: false, nolabel: !n, poly: b.poly }; });
const pools = POOLS.filter((p) => p.osm !== 375114119).map((p) => ({ id: `pool-${p.osm}`, name: p.osm === 516653009 ? N('استخر بزرگ', 'Great pool') : N('حوض', 'Pool'), kind: 'water', floor: 'g', built: false, nolabel: true, poly: p.poly }));
const gates = POINTS.filter((p) => p.kind === 'gate').map((p) => { const [x, z] = p.at, north = z < 0, d = 4; return { id: north ? 'gate-darband' : 'gate-zafaraniyeh', name: north ? N('درِ دربند', 'Darband gate') : N('درِ زعفرانیه', 'Zafaraniyeh gate'), kind: 'gate', floor: 'g', built: false, poly: [[x - d, z - d], [x + d, z - d], [x + d, z + d], [x - d, z + d]] }; });
const KIND = { service: N('راه محوطه', 'Service road'), footway: N('پیاده‌رو', 'Footway'), path: N('راه خاکی', 'Path'), steps: N('پلکان', 'Steps') };

export const sitemap = {
  meta: { id: 'saadabad-palace/sitemap', name: { fa: 'نقشهٔ مجموعهٔ سعدآباد', en: 'Site map of the Saadabad complex' }, kind: 'sitemap', place: 'saadabad-palace', made: 'code',
    sources: ['src/scenes/saadabad-palace/layout.js (OpenStreetMap, ODbL)', 'places/saadabad-palace/NOTES.md#white-palace', 'places/saadabad-palace/refs/site-map'] },
  origin: { lat: ORIGIN.lat, lon: ORIGIN.lon, alt: DATUM }, north: 0, miniSpan: 150, startFloor: 'g',
  floors: [{ id: 'b', name: N('زیرزمین کاخ سفید', 'White Palace basement'), z: -2.8 }, { id: 'gpb', name: N('زیرزمین کاخ سبز', 'Green Palace lower floor'), z: GP.FLOOR_Y + GR.F + GL.LOW }, { id: 'g', name: N('باغ و همکف', 'Grounds and ground floor'), z: FLOOR_Y }, { id: 'f1', name: N('طبقهٔ اول کاخ سفید', 'White Palace first floor'), z: FLOOR_Y + GAL_Y }, { id: 'roof', name: N('بام', 'Roof'), z: FLOOR_Y + 15 }],
  areas: [
    { id: 'park', name: N('باغ سعدآباد', 'Saadabad park'), kind: 'park', floor: 'g', built: true, part: 'saadabad-palace/wood', nolabel: true, poly: BOUNDARY, goto: go(47, 12, 300, 0.12) },
    ...pools, ...others, ...gates, ...palace, ...green,
  ],
  paths: [
    ...RIVER.map((r) => ({ id: `river-${r.osm}`, name: N('رود دربند', 'Darband river'), kind: 'water', floor: 'g', line: r.pts })),
    ...PATHS.filter((p) => !p.tunnel).map((p) => ({ id: `osm-${p.osm}`, name: KIND[p.kind] || N('خیابان', 'Street'), kind: p.kind === 'steps' ? 'stair' : p.kind === 'path' || p.kind === 'footway' ? 'path' : 'street', floor: 'g', line: p.pts })),
  ],
  labels: [],
  sources: ['OpenStreetMap contributors, ODbL 1.0 (the outline, buildings, roads, paths, river, pools, gates)', 'the White Palace: OpenStreetMap\'s outline and six solved photographs (NOTES.md)'],
};
