// The parts of the Saadabad complex (src/parts.js has the contract), in the order they are built and added: the ground
// (pass 1), the White Palace outside, the boots and the first planting (pass 2). Each later part adds one row here and one
// file (or folder) of its own, with its `meta`.
//
// place: the part's bounding box as built, in the site frame (metres: +x east, +y up from DATUM 1670 m, -z north),
// measured with ?debug=1 (window.__sad.boxes()) on 22 Dec 2026. 
import * as terrain from './terrain.js';
import * as paths from './paths.js';
import * as footprints from './footprints.js';
import * as water from './water.js';
import * as boots from './boots-statue.js';
import * as lamps from './grounds/lamp-post.js';
import * as visitors from './grounds/visitors.js';
import * as wood from './grounds/wood.js';
import * as spruce from './grounds/spruce.js';
import * as wpWalls from './white-palace/walls.js';
import * as wpWindow from './white-palace/window.js';
import * as wpArchedWindow from './white-palace/arched-window.js';
import * as wpRail from './white-palace/rail.js';
import * as wpBasement from './white-palace/basement.js';
import * as wpCornice from './white-palace/cornice.js';
import * as wpRoof from './white-palace/roof.js';
import * as wpDoor from './white-palace/door.js';
import * as wpPorch from './white-palace/porch.js';
import * as wpLoggia from './white-palace/loggia.js';
import * as wpStair from './white-palace/stair.js';
import * as wpLanterns from './white-palace/lanterns.js';
import * as wpAnnex from './white-palace/annex.js';
import * as wpInterior from './white-palace/interior.js';
import * as wpForecourt from './white-palace/forecourt.js';
import * as wpGardenPool from './white-palace/garden-pool.js';

import * as greenPalace from './green-palace/index.js';
import * as greenInterior from './green-palace/interior.js';

const PLAN = 'src/scenes/saadabad-palace/PLAN.md';
const NOTES = 'places/saadabad-palace/NOTES.md';
// measured in the whole scene at the opening view: shown minus hidden (busy machine, +-0.4 ms)
const MS = {'terrain': 0.7, 'paths': 0, 'footprints': 0.1, 'water': 0.2, 'wp-walls': 0, 'wp-window': 0.2, 'wp-arched-window': 0, 'wp-rail': 0, 'wp-basement': 0, 'wp-cornice': 0, 'wp-roof': 0.3, 'wp-door': 0, 'wp-porch': 0, 'wp-loggia': 0.4, 'wp-stair': 0.1, 'wp-lanterns': 0.1, 'wp-annex': 0, 'wp-forecourt': 0.2, 'wp-pool': 0.2, 'boots-statue': 0.2, 'lamp-post': 0, 'visitors': 0, 'wood': 2.7};
const cost = (id) => ({ ms: MS[id] ?? null, how: 'opening view, 2560x1600, shown minus hidden (lower quartile of 16 frames)', date: '2026-12-22' });
const row = (mod, place, needs, extra = {}) => ({
  meta: { id: mod.meta.id.split('/')[1].replace(/^white-palace-/, 'wp-'), fa: mod.meta.name.fa, en: mod.meta.name.en, about: extra.about, place, needs,
    sources: [...mod.meta.sources, `${PLAN}#parts`], cost: cost(mod.meta.id.split('/')[1].replace(/^white-palace-/, 'wp-')), file: mod.meta },
  build: (env) => mod.build(env),
});

// the White Palace, outside (white-palace/, pass 2)
const WHITE_PALACE = [
  row(wpWalls, { centre: [1, 8, -4], size: [57, 15, 60] }, ['wp-walls'], { about: { fa: 'دیوارهای سنگ سفید بالای زیرزمین، با لچکی‌های کم‌عمق میان پنجره‌ها و شیارهای زیر بام.', en: 'The white stone walls above the basement, with the flat strips between the windows and the grooves under the eave.' } }),
  row(wpWindow, { centre: [1, 7, -4], size: [55, 10, 57] }, ['wp-walls'], { about: { fa: 'پنجره‌های راست‌گوشهٔ دو طبقه با پرده‌های کشیده، و میله‌های طبقهٔ همکف.', en: 'The rectangular windows of both floors with drawn curtains, and the ground floor\'s bars.' } }),
  row(wpArchedWindow, { centre: [22, 11, 1], size: [6, 8, 14] }, ['wp-walls'], { about: { fa: 'سه پنجرهٔ بزرگ قوس‌دار بالای ایوان ورودی.', en: 'The three great arched windows over the entrance porch.' } }),
  row(wpRail, { centre: [4, 9, 5], size: [40, 1, 41] }, ['wp-walls'], { about: { fa: 'نرده‌های آهنی زیر پنجره‌های قوس‌دار و میان ستون‌های بالا.', en: 'The iron rails under the arched windows and between the upper columns.' } }),
  row(wpBasement, { centre: [-1, -2, -4], size: [54, 5, 58] }, ['wp-forecourt'], { about: { fa: 'طبقهٔ زیرزمین از سنگ خاکستری تراش‌دار با پنجره‌های توری و درهای خدماتی.', en: 'The basement storey of grey dressed ashlar with meshed windows and service doors.' } }),
  row(wpCornice, { centre: [1, 16, -4], size: [60, 1, 62] }, ['wp-walls'], { about: { fa: 'لبهٔ پهن و تختهٔ زیر بام، گرداگرد ساختمان در یک تراز.', en: 'The broad boarded eave, at one level all round.' } }),
  row(wpRoof, { centre: [1, 20, -4], size: [60, 7, 62] }, ['wp-walls'], { about: { fa: 'بام شیب‌دار ورق سبز، نورگیر تالار بالا و دودکش.', en: 'The green sheet hips, the upper hall\'s lantern and the chimney.' } }),
  row(wpDoor, { centre: [0, 7, 3], size: [33, 10, 38] }, ['wp-walls'], { about: { fa: 'درهای ایوان ورودی و ایوان باغ با حفاظ‌های آکاردئونی.', en: 'The doors of the porch and the loggia with their folding grilles.' } }),
  row(wpPorch, { centre: [18, 5, 0], size: [15, 6, 20] }, ['wp-walls'], { about: { fa: 'ایوان گود ورودی با چهار پایهٔ چهارگوش.', en: 'The deep entrance porch on four square piers.' } }),
  row(wpLoggia, { centre: [-8, 8, 16], size: [17, 13, 10] }, ['wp-walls'], { about: { fa: 'ایوان دوطبقهٔ رو به باغ با دوازده ستون گرد.', en: 'The two-storey garden loggia with twelve round columns.' } }),
  row(wpStair, { centre: [7, -1, 9], size: [63, 6, 65] }, ['wp-forecourt'], { about: { fa: 'پلکان ورودی با ۲۸ پله و پلکان باغ با ۲۴ پله، با دیوارهای کناری.', en: 'The entrance stair of 28 risers and the garden stair of 24, with their cheek walls.' } }),
  row(wpLanterns, { centre: [3, 9, 6], size: [43, 12, 42] }, ['wp-walls'], { about: { fa: 'فانوس‌های آهنی دیواری و آویز.', en: 'The wrought-iron wall and hanging lanterns.' } }),
  row(wpAnnex, { centre: [8, 3, -29], size: [12, 14, 8] }, ['wp-walls'], { about: { fa: 'ساختمان کوتاه ضلع شمالی با سایه‌بان فلزی.', en: 'The low block on the north side with its steel canopy.' } }),
  row(wpInterior, { centre: [4, 8, -8], size: [44, 14, 47] }, ['wp-walls'], { about: { fa: 'درون کاخ سفید: پیش‌ورودی، سرسرای اول، پلکان اصلی، تالار انتظار بزرگ، تالار پذیرایی کوچک، دفتر کار، اتاق انتظار کوچک، اتاق بازی و راهروی خدمات، با اثاث و چراغ‌هایشان؛ نزدیک که شوید بار می‌شود.', en: 'Inside the White Palace: the vestibule, the entrance hall, the main stair, the great waiting hall, the small reception hall, the office, the small waiting hall, the games room and the service corridor, furnished and lit; it loads as you come near.' } }),
  row(wpForecourt, { centre: [8, -1, 8], size: [114, 7, 110] }, [], { about: { fa: 'آسفالت جلوی کاخ، سنگ‌فرش پای پله‌ها و چمن باغ.', en: 'The asphalt forecourt, the paving at the foot of the stairs and the garden\'s lawn.' } }),
  row(wpGardenPool, { centre: [-16, -2, 37], size: [8, 1, 8] }, ['wp-forecourt'], { about: { fa: 'حوض گرد آبی جلوی ایوان باغ.', en: 'The round blue pool before the garden loggia.' } }),
];

export const PARTS = [
  row(terrain, { centre: [0, 1100, -4500], size: [15000, 2470, 16500] }, [], {
    about: { fa: 'دامنهٔ البرز از داده‌های ارتفاعی کوپرنیکوس: محوطه و پیرامونش با شبکهٔ ۵ متری، کوه‌ها و شهر تا ۷ کیلومتر با شبکهٔ ۱۵۰ متری؛ جای ساختمان‌ها هموار و بستر رود کنده.',
      en: 'The Alborz foothills from the Copernicus elevation data: the complex and its surroundings on a 5 m mesh, the mountains and the city to 7 km on a 150 m mesh; building pads level, the river bed cut in.' } }),
  row(paths, { centre: [40, 40, -260], size: [1000, 130, 1500] }, ['terrain'], {
    about: { fa: 'خیابان‌های سرویس، پیاده‌روها، راه‌های خاکی و پلکان‌های محوطه از اوپن‌استریت‌مپ، روی زمین.',
      en: 'The service roads, footways, earth paths and steps of the complex from OpenStreetMap, laid on the ground.' } }),
  row(footprints, { centre: [40, 45, -250], size: [860, 110, 1130] }, ['terrain'], {
    about: { fa: 'جای هر ساختمان روی سکوی هموارش، صاف و بی‌حجم، تا خود ساختمان ساخته شود.',
      en: 'Where every building stands, marked flat on its level pad, until the building itself is built.' } }),
  row(water, { centre: [150, 30, -300], size: [400, 130, 1550] }, ['terrain'], {
    about: { fa: 'رود دربند در بسترش و حوض‌ها و فواره‌ها، گذر نخست.',
      en: 'The Darband river in its bed, and the pools and fountains, first pass.' } }),
  ...WHITE_PALACE,
  row(greenPalace, { centre: [-169, 77, -483], size: [62, 16, 62] }, ['terrain'], { about: { fa: 'بیرون کاخ سبز: دیوارهای سنگ خمسه با رگه‌های سبز، ازارهٔ مرمر سبز، سردر با قوس دالبری و دو نقش‌برجستهٔ مرمر، ایوان‌های گوشه، لبهٔ سیاه و بام سبز، محوطه و حوض گرد؛ نزدیک که شوید بار می‌شود.', en: 'The Green Palace outside: walls of green-veined Khamseh stone on a green marble dado, the portal with its cusped arch, two marble reliefs and lions, the corner loggias, the black eave and green roof, the terrace and round pool; it loads as you come near.' } }),
  row(greenInterior, { centre: [-169, 75, -483], size: [36, 8, 36] }, ['green-palace'], { about: { fa: 'درون کاخ سبز: سرسرای ورودی با پلکان، نردهٔ کنده‌کاری و ستون‌های مرمر، تالار آینه، اتاق پذیرایی، اتاق خاتم و خوابگاه آینه؛ نزدیک که شوید بار می‌شود.', en: 'The Green Palace inside, with its mirror hall and reception room: the entrance hall with its stair, carved balustrade and marble columns; loaded as you come near.' } }),
  row(boots, { centre: [24, -2, 20], size: [2, 3, 2] }, ['wp-forecourt'], { about: { fa: 'چکمه‌های برنزی کنار پلکان ورودی، بازماندهٔ تندیسی بزرگ.', en: 'The bronze boots by the entrance stair, all that is left of a great statue.' } }),
  row(lamps, { centre: [11, -1, 18], size: [81, 5, 85] }, ['wp-forecourt'], { about: { fa: 'چراغ‌های چدنی کنار کاخ سفید.', en: 'The cast-iron lamps by the White Palace.' } }),
  row(visitors, { centre: [13, 0, 18], size: [71, 6, 44] }, ['wp-forecourt'], { about: { fa: 'بازدیدکنندگان روز، از کتابخانهٔ مردم.', en: 'The day visitors, from the people library.' } }),
  row(spruce, { centre: [44, 5, 19], size: [10, 17, 10] }, ['wp-forecourt'], { about: { fa: 'کاج نوئل بزرگ جنوب‌شرقی محوطه، که شاخه‌هایش به قاب عکس می‌آید.', en: 'The great spruce south-east of the forecourt, whose branches hang into the photo.' } }),
  row(wood, { centre: [30, 60, -300], size: [930, 170, 1190] }, ['terrain'], { about: { fa: 'درختان چنار و سوزنی‌برگ باغ، کاشت نخست: تراکم از تصویر ماهواره‌ای.', en: 'The plane trees and conifers of the park, a first planting: the density from the satellite.' } }),
];
export const SOURCES = [PLAN, NOTES];
