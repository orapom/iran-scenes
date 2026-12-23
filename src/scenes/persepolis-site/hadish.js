// The Hadish and the palaces D, G and H (part 6) as parts of the site's registry (src/parts.js has the contract; persepolis-site/parts.js appends these). Every part is built twice
// from one geometry, today and as built (env.era). The plan: hadish-plan.js; every measurement and its source: PLAN.md "Part 6: the Hadish and the palaces D, G, H".
import { hadishGround } from './hadish-ground.js';
import { hadishPlatform } from './hadish-platform.js';
import { hadishStair } from './hadish-stair.js';
import { hadishEastStair } from './hadish-eaststair.js';
import { hadishSouth } from './hadish-south.js';
import { hadishFrames } from './hadish-frames.js';
import { hadishColumns } from './hadish-columns.js';
import { hadishHall } from './hadish-hall.js';
import { hadishInside } from './hadish-inside.js';
import { palaceG } from './hadish-g.js';
import { palaceH } from './hadish-h.js';
import { palaceD } from './hadish-d.js';

const PLAN = 'src/scenes/persepolis-site/PLAN.md#part-6-the-hadish-and-the-palaces-d-g-h', DATE = '2026-12-22', src = (f) => [PLAN, `src/scenes/persepolis-site/${f} (header)`];
const cost = (ms) => ({ ms, how: 'in the whole scene from its own near view (the dearer of the two eras), shown minus hidden, median of 31, day, 1280x800 dpr 1, preview machine under very heavy other load (+-2 ms): measure again on a quiet one', date: DATE });
const whole = { centre: [153.5, 6, 240.2], size: [72, 12, 66] };
const P = (id, fa, en, aFa, aEn, centre, size, needs, file, ms, build, frame) => ({ meta: { id, fa, en, about: { fa: aFa, en: aEn }, place: { centre, size }, needs, ...(frame ? { frame } : {}), sources: src(file), cost: cost(ms) }, build: (env) => build(env.era) });

export const HADISH_PARTS = [
  P('hadish-ground', 'حیاط بالای هدیش', 'The Hadish\'s upper court', 'حیاط شنی میان ایوان هدیش و کاخ G، هم‌کف کاخ و بالاتر از حیاط‌های دو سو، با نرده‌های شیشه‌ای و نورافکن‌ها؛ در حالت کامل کف کوبیده و منقل‌های مفرغی.',
    'The gravelled court between the Hadish\'s portico and palace G, level with the palace and above the courts either side; glass rails and floodlights; complete: a trodden floor and bronze braziers.', [148.4, 1.3, 230.5], [113.1, 10.9, 103], [], 'hadish-ground.js', 0.0, hadishGround),
  P('hadish-platform', 'صفهٔ هدیش', 'The Hadish\'s platform', 'صفه‌ای از سنگ کوه با کف شکافتهٔ تالار، جای گرد سی‌وشش ستون، آبراهه و ردیف سنگ‌های پای دیوارها؛ در حالت کامل کف با اندود سرخ.',
    'The platform of living rock: the hall\'s cracked floor with the round seats of its thirty-six columns, the drain, the walls\' base stones; complete: a red plaster floor.', [151.7, 4.1, 235.6], [68.7, 4.4, 62.4], ['hadish-ground'], 'hadish-platform.js', 0.0, hadishPlatform, whole),
  P('hadish-stair', 'پلکان غربی هدیش', 'The Hadish\'s western stair', 'پلکان دوسویهٔ سی‌پله‌ای رو به حیاط تچر: نگهبانان، نماد بالدار با پیکرهٔ مرد میان دو ابوالهول، خدمتکاران، نخل‌ها و نبرد شیر و گاو. نوشته‌ها ساخته نشده و جایشان ساده است.',
    'The double stair of thirty steps toward the Tachara\'s court: guards, the winged symbol with its bearded figure between two sphinxes, servants, palms, the lion and bull. The texts are not carved: their panels are plain.', [113.5, 4.3, 211.1], [12.7, 4.2, 27.2], ['hadish-ground'], 'hadish-stair.js', 0.2, hadishStair),
  P('hadish-eaststair', 'پلکان شرقی هدیش', 'The Hadish\'s eastern stair', 'پلکان بزرگ چهاررشته‌ای رو به کاخ D: قاب میانی با چهار نگهبان، شیر و گاو درهم‌پیچیده در دو گوشه، صف خدمتکاران و نگهبانان.',
    'The grand stair of four flights toward palace D: the middle panel with its four guards, the twisted lion and bull in both corners, files of servants and guards.', [173, 4.3, 190.7], [10.7, 4.1, 18], ['hadish-ground'], 'hadish-eaststair.js', 3.0, hadishEastStair),
  P('hadish-south', 'ایوان جنوبی هدیش', 'The Hadish\'s southern balcony', 'بالکن بلند جنوبی، ۹٫۳ متر بالاتر از حرم‌سرا، با دو پلکان سنگی و دو رشته پلهٔ کنده در کوه، و پرتگاه سنگی زیر آن.',
    'The southern balcony, 9.35 m above the harem, its two stone stairs and the two flights cut in the rock, the dressed rock face below.', [164, 0.8, 273.7], [159.6, 11.1, 101.2], ['front'], 'hadish-south.js', 0.2, hadishSouth),
  P('hadish-frames', 'درگاه‌ها و پنجره‌های هدیش', 'The Hadish\'s doorways and windows', 'چارچوب‌های سنگی که هنوز ایستاده‌اند: شاه با چتر و همراهانش، نگهبانان، خدمتکاران با شیشهٔ عطر و بخوردان، مردی با بز کوهی؛ و دو جرز هفت‌متری ایوان؛ در حالت کامل هر چهل چارچوب.',
    'The stone frames that still stand: the king under his parasol with attendants, guards, servants with bottle and censer, a man leading an ibex; the portico\'s two seven-metre antae; complete: all forty frames.', [151.8, 9, 235.8], [63.5, 7.7, 57], ['hadish-platform'], 'hadish-frames.js', 2.3, hadishFrames, whole),
  P('hadish-columns', 'ستون‌های هدیش', 'The Hadish\'s columns', 'امروز چند ته‌ستون شکسته؛ در حالت کامل سی‌وشش ستون تالار، دوازده ستون ایوان، هشت ستون اتاق‌ها و چهار ستون دروازهٔ شرقی، با ته‌ستون زنگوله‌ای و سرستون گاو دوسر.',
    'Today a few broken bases; complete: the hall\'s thirty-six, the portico\'s twelve, the side rooms\' eight and the eastern gate\'s four columns, bell-based under double bulls.', [150.1, 9.2, 224.7], [67.2, 8.3, 66.4], ['hadish-platform'], 'hadish-columns.js', 2.1, hadishColumns, whole),
  P('hadish-hall', 'کاخ هدیش (کامل)', 'The Hadish as built', 'تنها در حالت کامل: دیوارهای خشتی اندوده، تالار و ایوان، دو سرای جانبی با اتاق‌ها، پلکان بام، سقف سدر، درها، دیوارهای تاقچه‌دار حیاط و دروازهٔ شرقی. امروز از آن تنها سنگ‌ها مانده.',
    'Complete state only: the plastered mud-brick walls, hall and portico, the two side apartments, the stair to the roof, cedar ceilings, doors, the court\'s niched walls and the eastern gate. Only its stones remain today.', [148.5, 11.3, 219.5], [84, 12.9, 90.8], ['hadish-frames', 'hadish-columns'], 'hadish-hall.js', 0.8, hadishHall),
  P('hadish-g', 'کاخ G', 'Palace G', 'بلندترین جای صفه: تپه‌ای از سنگ و خرده‌سنگ میان دیوارهای بازسازی‌شده. از خود کاخ چیزی نمانده؛ در حالت کامل تنها سکو و نمای جنوبی‌اش ساخته شده که سنگ‌هایش اکنون در کاخ H است.',
    'The highest place on the terrace: a hill of rock and chips between restored walls. Nothing of the palace itself remains; complete: only its platform and southern front, whose stones now stand at palace H.', [129.5, 5.5, 177.8], [61.9, 6.5, 54], [], 'hadish-g.js', 0.8, palaceG),
  P('hadish-h', 'کاخ H', 'Palace H', 'گوشهٔ جنوب غربی صفه: نمایی سرهم‌شده از سنگ‌های دو کاخ دیگر با نگهبانان و هدیه‌آوران، پی گرد ستون‌ها و پشته‌ای از سنگ. به نظر گزارش کاوش پس از آتش‌سوزی سرهم شده است، پس در حالت کامل نیست؛ آنچه پیش از آن اینجا بود ناشناخته است.',
    'The terrace\'s south-western corner: a front pieced together from two other palaces, guards and tribute-bearers, the round column slabs on a mound of rubble. The excavation report believes it was put together after the fire, so the complete state has only open ground here; what stood before it is unknown.', [100.6, 7.5, 238.2], [69.9, 10.4, 89.7], ['front'], 'hadish-h.js', 0.3, palaceH),
  P('hadish-d', 'کاخ D', 'Palace D', 'کم‌شناخته‌ترین کاخ، شرق هدیش: آستانه‌ای شکسته، دو ته‌ستون، پایهٔ یک مجسمه و پی بازسازی‌شدهٔ اتاق‌های زیرین؛ حالت کامل آن با اطمینان کم و به قیاس تچر است.',
    'The least known palace, east of the Hadish: a broken sill, two column bases, a statue\'s pedestal, the restored footings of its substructure; its complete state is low-confidence, by analogy with the Tachara.', [194.3, 6.4, 207.1], [69.1, 8.1, 80.1], ['front'], 'hadish-d.js', 0.3, palaceD),
  P('hadish-inside', 'درون هدیش (کامل)', 'Inside the Hadish as built', 'تنها در حالت کامل: جایگاه شاه با سایبان، فرش‌ها، پرده‌ها، تخت‌های دو سرای ستون‌دار، جنگ‌افزار نگهبان‌خانه‌ها، نوارهای رنگین دیوار و تیر؛ نوع هر چیز از یافته‌ها و نقش‌ها، جای آن گمان ما.',
    'Complete state only: the seat of state under its canopy, carpets, hangings, the couches of the two columned apartments, the guardrooms\' arms, painted bands on walls and beams; each of a kind attested by finds or reliefs, its place our judgement.', [153.5, 7.4, 237.3], [56, 8, 56], ['hadish-hall'], 'hadish-inside.js', 0.6, hadishInside),
];
