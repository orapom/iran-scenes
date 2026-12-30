// The parts of the shrine of Sayyid Ala al-Din Husayn (contract: src/parts.js): each wraps a part module of this
// folder, with its names, what it covers, its box in the scene's frame (metres, plan.js), what it needs, where its facts
// are listed and its frame cost as last measured. The scene builds from this list, in this order.
import * as pierHall from './pier-hall.js';
import * as nave from './nave.js';
import * as court from './court.js';
import * as front from './front.js';
import * as sides from './sides.js';
import * as minarets from './minarets.js';
import * as dome from './dome.js';
import * as hall from './hall.js';
import * as buildings from './buildings.js';
import * as roofline from './roofline.js';
import * as palms from './palms.js';
import * as visitors from './visitors.js';
import * as pigeons from './pigeons.js';
import * as city from './city.js';
import * as kilim from './kilim.js';
import * as porticos from './porticos.js';
import * as tomb from './tomb.js';
import * as innerDome from './inner-dome.js';
import * as zarih from './zarih.js';
import * as crystal from './crystal.js';
import * as furnish from './furnish.js';
import * as southHall from './south-hall.js';
import * as pilgrims from './pilgrims.js';
import * as stairs from './stairs.js';
import * as rooms from './rooms.js';
import * as seminary from './seminary.js';
import * as library from './library.js';
import * as observatory from './observatory.js';
import * as sideIwan from './side-iwan.js';
import * as square from './square.js';
import * as gate from './gate.js';
import * as roofPlant from './roof-plant.js';
import * as eastCourt from './east-court.js';
import * as eastYard from './east-yard.js';
import * as streets from './streets.js';
import * as carParks from './car-parks.js';
import * as backGrounds from './back-grounds.js';
import * as yardTrees from './yard-trees.js';
import * as traffic from './traffic.js';
import * as arcade from './arcade.js';
import * as lanes from './lanes.js';
import * as shops from './shops.js';
import * as courtThings from './court-things.js';
import * as teaHouse from './tea-house.js';

const PLAN = 'src/scenes/alaeddin-hossein-shrine/PLAN.md';
const cost = (ms) => ({ ms, how: "in the whole scene's set view, shown minus hidden, day, 1280x800 dpr 2, a shared machine under load", date: '2026-12-22' });
const part = (mod, id, about, place, needs, src, ms) => ({ meta: { id, fa: mod.meta.name.fa, en: mod.meta.name.en, about, place, needs, sources: src.map((s) => `${PLAN}#${s}`), cost: cost(ms) }, build: (env) => mod.build(env.ctx), slow: mod.build.ahead ? mod.build : null });   // slow: cut into slices (slices.js)

export const PARTS = [
  part(court, 'court', { fa: 'کف صحن و میدان، دو کانکس ورودی، سایبان، نرده و نیمکت‌ها.', en: 'The paving of the court and the square, the two entrance cabins, the canopy, fence and benches.' }, { centre: [0, 4.5, 0], size: [440, 9.6, 440] }, [], ['the-square'], 0.2),
  part(front, 'front', { fa: 'نمای ۲۸ متری با ایوان بزرگ، غرفه‌های دوطبقه، کتیبه‌ها و در طلا.', en: 'The 28 m front with the great iwan, two storeys of arches, the inscription panels and the gold doors.' }, { centre: [0, 6.3, 9.5], size: [28, 12.7, 7.6] }, ['court'], ['the-front'], 0.3),
  part(sides, 'sides', { fa: 'نماهای شرقی و غربی با ایوان کوچک و ترنج‌های کاشی.', en: 'The east and west faces with their smaller iwans and tiled medallions.' }, { centre: [0, 6.4, 1.2], size: [29.6, 12.9, 21] }, ['court'], ['the-side-faces'], 0.6),
  part(minarets, 'minarets', { fa: 'دو گلدستهٔ کاشی‌کاری با مأذنهٔ طلایی.', en: 'The two tiled minarets with their gilded balconies.' }, { centre: [0, 15, 12], size: [33.2, 30, 5.1] }, ['court'], ['minarets'], 0.7),
  part(dome, 'dome', { fa: 'گنبد آجرکاشی، ساقه و پایهٔ هشت‌ضلعی.', en: 'The dome of glazed brick, its drum and eight-sided base.' }, { centre: [0, 23, 0], size: [12.5, 22, 12.5] }, ['hall'], ['the-dome'], 0.5),
  part(hall, 'hall', { fa: 'نمای بیرونی شبستان‌های بزرگ پشت حرم و بام‌ها.', en: 'The great halls behind the shrine from outside, and the roofs.' }, { centre: [0, 13, -39], size: [56, 26.3, 102] }, ['court'], ['the-halls'], 0.9),
  part(buildings, 'buildings', { fa: 'مسجد گوشهٔ صحن با درهای چوبی مشبک، برج ساعت و ساختمان شرقی.', en: "The court's corner mosque with its latticed doors, the clock tower and the east building." }, { centre: [12, 12, 29], size: [86, 24, 16] }, ['court'], ['round-the-court'], 0.2),
  part(roofline, 'roofline', { fa: 'نوشتهٔ سلام و ریسهٔ چراغ‌ها.', en: 'The greeting in red letters and the strings of lamps.' }, { centre: [0, 21, 6], size: [26, 19, 14] }, ['front', 'dome', 'minarets'], ['over-the-roof'], 0.2),
  part(palms, 'palms', { fa: 'نخل‌های گلدانی، سرو و کاج و گلدان‌ها.', en: 'Palms in tubs, cypresses, pines and urns.' }, { centre: [0, 5, 20], size: [120, 11, 180] }, ['court'], ['the-square'], 0.4),
  part(visitors, 'visitors', { fa: 'زائران صحن و میدان.', en: 'Visitors in the court and the square.' }, { centre: [2, 0.9, 6], size: [62, 1.8, 134] }, ['court'], ['the-square'], 0.6),
  part(pigeons, 'pigeons', { fa: 'کبوترهای بام و صحن.', en: 'Pigeons on the eaves and in the court.' }, { centre: [0, 18, 6], size: [60, 36, 60] }, [], ['over-the-roof'], 0.1),
  part(square, 'square', { fa: 'موتورها، نرده‌های راهنما، پرچم‌ها، دوربین‌ها و سیم‌های میدان.', en: 'Motorcycles, barriers, flags, cameras and cables on the square.' }, { centre: [-1, 4.6, 40], size: [26, 9.4, 18] }, ['court'], ['the-square'], 0.2),
  part(gate, 'gate', { fa: 'دو سردر سنگی، سقاخانه و نردهٔ سفید رو به خیابان.', en: 'The two stone portals, the fountain arch and the white railing to the street.' }, { centre: [6, 3.5, 80], size: [68, 7, 6] }, ['court'], ['the-square'], 0.2),
  part(city, 'city', { fa: 'خانه‌های محله و کوه‌های دور شیراز.', en: "The quarter's houses and the far mountains." }, { centre: [0, 5, 0], size: [430, 11, 430] }, [], ['surroundings'], 0.4),
  // the inside, built a moment after the first frames (LATER)
  part(kilim, 'kilim', { fa: 'پردهٔ گلیم درگاه حرم.', en: 'The kilim curtain in the doorway of the tomb.' }, { centre: [0, 1.6, 5.4], size: [2.6, 3.1, 0.3] }, ['front'], ['inside'], 0.1),
  part(sideIwan, 'side-iwans', { fa: 'درون ایوان‌های شرقی و غربی و غرفه‌های بالای دو سو.', en: 'Inside the east and west iwans and the galleries beside them.' }, { centre: [0, 5.1, -0.4], size: [27.8, 10.2, 15.2] }, ['sides'], ['the-side-faces'], 0.2),
  part(porticos, 'porticos', { fa: 'رواق‌های کاشی دو سوی حرم با طاق خورشیدی و کفش‌داری.', en: 'The tiled porticos on both sides, with their sun vaults and the shoe desk.' }, { centre: [0, 2.8, -0.6], size: [26, 5.7, 17] }, ['front', 'sides'], ['inside'], 0.3),
  part(tomb, 'tomb', { fa: 'حرم آینه‌کاری با چهار شاه‌نشین و دو رواق کنار ضریح.', en: 'The mirrored tomb chamber with its four arms and the two rooms beside the zarih.' }, { centre: [0, 6, -0.6], size: [17.9, 12.3, 15.8] }, ['front'], ['inside'], 1.0),
  part(innerDome, 'inner-dome', { fa: 'گریو و گنبد درونی با پنجره‌های شبکه‌ای.', en: 'The inner drum and dome with their lattice windows.' }, { centre: [0, 14.9, 0], size: [7.9, 5.2, 7.9] }, ['tomb'], ['inside'], 0.2),
  part(zarih, 'zarih', { fa: 'ضریح طلا و نقره با کتیبهٔ سورهٔ انسان.', en: 'The gilt and silver zarih with its band of sura al-Insan.' }, { centre: [0, 1.7, -5.45], size: [4, 3.4, 3.2] }, ['tomb'], ['inside'], 0.3),
  part(crystal, 'crystal', { fa: 'لوستر بزرگ زیر گنبد، لوستر سبز ضریح و چراغ‌های رواق‌ها.', en: 'The great chandelier, the green one at the zarih, the lamps of the rooms.' }, { centre: [0, 9, -0.6], size: [16, 14, 14] }, ['tomb'], ['inside'], 0.3),
  part(furnish, 'furnish', { fa: 'پاراوان‌ها، قفسهٔ قرآن، رحل و لاله‌ها.', en: 'Partitions, bookcases, folding stands, candle glasses.' }, { centre: [0, 1.6, 0], size: [17.8, 3.5, 15.5] }, ['tomb'], ['inside'], 0.2),
  part(southHall, 'south-hall', { fa: 'شبستان بزرگ، بی‌ستون با طاق‌های آویختهٔ آینه‌کاری.', en: 'The great prayer hall: hanging mirror vaults without a column.' }, { centre: [0, 5.4, -45.2], size: [50, 10.9, 25] }, ['hall'], ['inside'], 1.5),
  part(pierHall, 'pier-hall', { fa: 'دو تالار آینه با ستون‌های چهارگوش و سقف نقاشی، در شرق و غرب رواق پشت ضریح.', en: 'The two mirrored halls with square piers and painted ceilings, east and west of the rooms north of the zarih.' }, { centre: [0, 4.7, -21], size: [48.8, 9.4, 23.6] }, ['hall'], ['inside'], 1.0),
  part(nave, 'nave', { fa: 'رواق پشت ضریح با لوستر بزرگ، میان دو تالار.', en: 'The rooms north of the zarih under a great lamp, between the two halls.' }, { centre: [0, 5.5, -20.5], size: [18.6, 11, 24.4] }, ['tomb'], ['inside'], 0.6),
  part(pilgrims, 'pilgrims', { fa: 'زائران و نمازگزاران درون حرم.', en: 'Pilgrims and people at prayer inside.' }, { centre: [0, 0.9, -40], size: [46, 1.8, 90] }, ['tomb'], ['inside'], 0.6),
  part(stairs, 'stairs', { fa: 'دو پلکان پشت رواق جلو تا غرفه‌ها، و پلهٔ شرقی تا بام.', en: 'The two stairs behind the front porch to the galleries, the east one on to the roof.' }, { centre: [0, 6, 6.5], size: [18.2, 12.2, 1.9] }, ['front'], ['the-other-rooms'], 0.1),
  part(rooms, 'rooms', { fa: 'درون مسجد، شبستان شمالی و پای برج ساعت، درون دو تای آخر حدسی است، بی‌عکس.', en: 'Inside the mosque, the north hall and the clock tower; what stands in the last two is assumed, on no picture.' }, { centre: [-1.3, 8.7, -26], size: [59, 17.4, 124] }, ['buildings', 'hall'], ['the-other-rooms'], 0.2),
  part(seminary, 'seminary', { fa: 'مدرسهٔ محمودیه با حیاط باغچه‌دار، حوض و طاق‌های کاشی.', en: 'The Mahmudiyya seminary: its garden court, pool and tiled arches.' }, { centre: [-48, 3.5, 2], size: [32, 8, 46] }, ['court'], ['the-other-rooms'], 0.2),
  part(library, 'library', { fa: 'کتابخانه، بخش نسخه‌های خطی و موزهٔ حرم.', en: 'The library, its manuscripts and the museum.' }, { centre: [-36.8, 3.5, 1.7], size: [4.8, 3.4, 14.1] }, ['seminary'], ['the-other-rooms'], 0.1),
  part(observatory, 'observatory', { fa: 'رصدخانه با گنبد فلزی بر بام شبستان شمالی.', en: "The observatory with its steel dome on the north hall's roof." }, { centre: [-14.2, 15.7, -57.8], size: [20.5, 6.4, 6.6] }, ['hall'], ['over-the-roof'], 0.1),
  part(roofPlant, 'roof-plant', { fa: 'سایبان‌ها، برج‌های خنک‌کن و کانال‌های بام.', en: 'Canopies, cooling towers and ducts on the roofs.' }, { centre: [-1, 13.9, -49], size: [44.6, 3, 59] }, ['hall'], ['over-the-roof'], 0.1),
  // the precinct round it (precinct-plan.js), built just after the first frames
  part(streets, 'streets', { fa: 'سواره‌رو، پیاده‌رو، جدول، چراغ‌ها، میدانچه و ایستگاه اتوبوس.', en: 'Roads, pavements, kerbs, lamps, the roundabout and the bus shelter.' }, { centre: [20, 5, 0], size: [340, 24, 280] }, ['court'], ['the-precinct'], 0.3),
  part(eastCourt, 'east-court', { fa: 'صحن شرقی با خیمهٔ فاطمیه، دو آبسردکن، دیوارهای کوتاه، سکوی آجری و نردهٔ خیابان.', en: 'The east court: the Fatimiyya tent, two water coolers, low walls, brick terrace and the wall to the street.' }, { centre: [50, 4.5, -42], size: [50, 10, 126] }, ['court'], ['the-precinct'], 0.3),
  part(eastYard, 'east-yard', { fa: 'محوطهٔ سنگ‌ها و ساختمان بلند با بام آبی کنار خیابان.', en: 'The yard of cut stone and the long blue-roofed building by the street.' }, { centre: [62, 2.6, -74], size: [30, 5.4, 64] }, ['east-court'], ['the-precinct'], 0.1),
  part(carParks, 'car-parks', { fa: 'پارکینگ شیخ روزبهان، پارکینگ سرپوشیدهٔ کنار میدان و بنای گنبددار کهنه.', en: 'The Sheikh Ruzbehan car park, the roofed one beside the square, and the old domed building.' }, { centre: [80, 4, -10], size: [90, 9, 190] }, ['streets'], ['the-precinct'], 0.2),
  part(backGrounds, 'back-grounds', { fa: 'زمین خاکی شمال شبستان‌ها و باریکهٔ غربی.', en: 'The bare ground north of the halls and the west strip.' }, { centre: [-10, 2.8, -72], size: [112, 6, 110] }, ['hall'], ['the-precinct'], 0.1),
  part(yardTrees, 'yard-trees', { fa: 'درختان صحن شرقی، خیابان‌ها و پارکینگ‌ها.', en: 'Trees of the east court, the streets and the car parks.' }, { centre: [30, 5, 0], size: [200, 11, 260] }, ['streets'], ['the-precinct'], 0.4),
  part(traffic, 'traffic', { fa: 'خودروهای پارک‌شده و گذری.', en: 'Parked and passing cars.' }, { centre: [30, 0.8, 0], size: [240, 1.6, 280] }, ['streets'], ['the-precinct'], 0.3),
  part(courtThings, 'court-things', { fa: 'صندوق‌های نذر، تابلوها و باغچهٔ بزرگ میدان.', en: "Offering boxes, boards and the square's great bed." }, { centre: [0, 2, 42], size: [56, 4, 72] }, ['court'], ['the-square'], 0.1),
  part(teaHouse, 'tea-house', { fa: 'چای‌خانهٔ حضرت رضا (ع): خیمهٔ شش‌گوش میدان با پیشخوان، سماورها و سینی‌های چای؛ شب روشن و باز، روز آرام.', en: 'The tea house: the six-sided tent on the square with its counter, urns and trays of tea; lit and open by night, quiet by day.' }, { centre: [18.55, 2.2, 50.9], size: [7.5, 4.4, 7.5] }, ['court'], ['the-square'], 0.1),
  part(arcade, 'arcade', { fa: 'نمای آجری مجتمع خرید روبه‌روی میدان، با کاج‌ها و پرچین.', en: 'The brick front of the shopping building facing the square, its pines and hedge.' }, { centre: [-52, 4.7, 79], size: [18, 11, 64] }, ['streets'], ['the-precinct'], 0.2),
  part(shops, 'shops', { fa: 'ردیف مغازه‌های دوطبقه در آن سوی خیابان آستانه.', en: 'The two-storey shop rows on the far side of Astaneh street.' }, { centre: [46, 4, 126], size: [205, 9, 30] }, ['streets'], ['the-precinct'], 0.2),
  part(lanes, 'lanes', { fa: 'خیابان حسینی به سوی جنوب با دو ردیف مغازه، و کوچهٔ علمدار کنار مجتمع خرید.', en: 'Hosseini street going south between shops, and Alamdar lane along the shopping building.' }, { centre: [-65, 5, 150], size: [125, 11, 125] }, ['streets'], ['the-precinct'], 0.2),
];
export const LATER = ['city', 'arcade', 'shops', 'lanes', 'court-things', 'tea-house', 'streets', 'traffic', 'east-court', 'east-yard', 'car-parks', 'back-grounds', 'yard-trees', 'side-iwans', 'gate', 'kilim', 'porticos', 'tomb', 'inner-dome', 'zarih', 'crystal', 'furnish', 'south-hall', 'pier-hall', 'nave', 'pilgrims', 'stairs', 'rooms', 'seminary', 'library', 'observatory', 'roof-plant'];
