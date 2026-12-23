// The Tachara (part 4) as parts of the site's registry (src/parts.js has the contract; persepolis-site/parts.js appends these).
// Every part is built twice from one geometry, as it stands today and as built (env.era). The plan: tachara-plan.js; every
// measurement and its source: PLAN.md "Part 4: the Tachara".
//   tachara-ground    the court round it, today's rope, board cases and floodlights; as built, paving and braziers
//   tachara-platform  the platform's two courses, the floor, the walls' base course and the columns' bedding slabs
//   tachara-stair     the southern stair with its carved front, the later western stair
//   tachara-frames    the stone doorways, windows and niches with their carved jambs, the two antae
//   tachara-hall      as built only: walls, doors, columns, beams and roof
import { tacharaGround } from './tachara-ground.js';
import { tacharaPlatform } from './tachara-platform.js';
import { tacharaStair } from './tachara-stair.js';
import { tacharaFrames } from './tachara-frames.js';
import { tacharaHall } from './tachara-hall.js';
import { tacharaInside } from './tachara-inside.js';

const PLAN = 'src/scenes/persepolis-site/PLAN.md#part-4-the-tachara', DATE = '2026-12-22';
const cost = (ms) => ({ ms, how: 'alone (solo), framed to fit, shown minus hidden, day, 1280x800 dpr 2, preview machine under other load (+-1 ms)', date: DATE });
const src = (f) => [PLAN, `src/scenes/persepolis-site/${f} (header)`];
const whole = { centre: [86.6, 5.4, 182.5], size: [44, 10, 50] };

export const TACHARA_PARTS = [
  {
    meta: { id: 'tachara-ground', fa: 'زمین گرد تچر', en: 'The ground round the Tachara',
      about: { fa: 'حیاط شنی جنوب تچر و خاک و سبزهٔ گرد آن، طناب جلوی نقش‌ها، دو جعبهٔ شیشه‌ای راهنما و نورافکن‌ها؛ در حالت کامل حیاط سنگ‌فرش و منقل‌های مفرغی.',
        en: 'The gravelled court south of the Tachara, the earth and grass round it, the rope before the reliefs, two glass board cases, the floodlights; complete: a paved court and bronze braziers.' },
      place: { centre: [88.2, 3.7, 191.4], size: [80.5, 2.7, 91.4] }, needs: [], sources: src('tachara-ground.js'), cost: cost(0.3) },
    build: (env) => tacharaGround(env.era),
  },
  {
    meta: { id: 'tachara-platform', fa: 'صفهٔ تچر', en: 'The Tachara\'s platform',
      about: { fa: 'صفهٔ ۲٫۴ متری تچر: رج پایین از تخته‌سنگ‌های بزرگ صاف، رج بالای زبر و شکسته، ردیف سنگ‌های پای دیوارها و جای ستون‌ها؛ در حالت کامل هر دو رج صیقلی و کف با اندود سرخ.',
        en: 'The platform, 2.4 m high: the lower course of great smooth slabs, the rough broken upper course, the walls\' base stones and the columns\' bedding slabs; complete: both courses polished, the floor in red plaster.' },
      place: { centre: [85.7, 3.9, 181.2], size: [41.8, 3.3, 49] }, needs: ['tachara-ground'], frame: whole, sources: src('tachara-platform.js'), cost: cost(0.9) },
    build: (env) => tacharaPlatform(env.era),
  },
  {
    meta: { id: 'tachara-stair', fa: 'پلکان‌های تچر', en: 'The Tachara\'s stairs',
      about: { fa: 'پلکان دوسویهٔ جنوبی با هجده نگهبان بر نمای میانی، خدمتکارانی که خوراک بالا می‌برند، و نبرد شیر و گاو؛ و پلکان غربی که بعدها افزوده شد. نوشتهٔ فارسی باستان هر دو پلکان نشانه به نشانه از روی سنگ تراشیده شده؛ جای متن‌های بابلی و ایلامی هنوز ساده است.',
        en: 'The southern double stair: eighteen guards on its front, servants carrying food up the steps, the lion and bull; and the western stair added later. The Old Persian texts of both are cut sign by sign after the stones; the Babylonian and Elamite panels are still plain.' },
      place: { centre: [86.5, 4.2, 185.7], size: [41, 4.1, 42.5] }, needs: ['tachara-platform'], frame: whole, sources: src('tachara-stair.js'), cost: cost(0.1) },
    build: (env) => tacharaStair(env.era),
  },
  {
    meta: { id: 'tachara-frames', fa: 'درگاه‌ها و پنجره‌های تچر', en: 'The Tachara\'s doorways and windows',
      about: { fa: 'چارچوب‌های سنگی درگاه‌ها، پنجره‌ها و تاقچه‌ها که هنوز ایستاده‌اند، با گلویی شیاردار، و نقش شاه و همراهان، پهلوان و جانوران، نگهبانان و خدمتکاران بر دیوارهٔ درگاه‌ها؛ و دو جرز بلند ایوان؛ در حالت کامل همه سالم و صیقلی.',
        en: 'The stone doorways, windows and niches that still stand, with their fluted cornices and the reliefs on the jambs: the king and his attendants, the hero and the beasts, guards and servants; the portico\'s two tall antae; complete: all whole and polished.' },
      place: { centre: [86.8, 8.7, 185.7], size: [36.5, 7.6, 37.9] }, needs: ['tachara-platform', 'tachara-stair'], frame: whole, sources: src('tachara-frames.js'), cost: cost(1.4) },
    build: (env) => tacharaFrames(env.era),
  },
  {
    meta: { id: 'tachara-hall', fa: 'تالار تچر (کامل)', en: 'The Tachara\'s hall as built',
      about: { fa: 'تنها در حالت کامل: دیوارهای خشتی اندوده میان چارچوب‌های سنگی، دوازده ستون چوبی تالار و هشت ستون ایوان بر پایه‌های سنگی، تیرهای سدر، بام خاکی با جان‌پناه کنگره‌دار و چهار در چوبی. امروز از آن چیزی نمانده.',
        en: 'Complete state only: the plastered mud-brick walls between the stone frames, the hall\'s twelve and the portico\'s eight wooden columns on stone bases, the cedar beams, the earth roof with its stepped parapet, four wooden doors. Nothing of it stands today.' },
      place: { centre: [85.7, 9.6, 180.7], size: [41.3, 9.6, 47.6] }, needs: ['tachara-platform', 'tachara-frames'], frame: whole, sources: src('tachara-hall.js'), cost: cost(0.5) },
    build: (env) => tacharaHall(env.era),
  },
  {
    meta: { id: 'tachara-inside', fa: 'درون تچر (کامل)', en: 'Inside the Tachara as built',
      about: { fa: 'تنها در حالت کامل: تخت‌ها، میزها، ظرف‌های طاقچه‌ها، فرش و پرده، نوارهای رنگین؛ نوع هر چیز از یافته‌ها و نقش‌ها، جای آن گمان ما.',
        en: 'Complete state only: couches, tables, vessels in the niches, carpets and hangings, painted bands; each of a kind attested by finds or reliefs, its place our judgement.' },
      place: { centre: [86, 6, 182], size: [42, 7, 48] }, needs: ['tachara-hall'], sources: src('tachara-inside.js'), cost: cost(0.6) },
    build: (env) => tacharaInside(env.era),
  },
];
