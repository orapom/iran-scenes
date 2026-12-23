// The Hall of a Hundred Columns, its court, the Army Road and the Unfinished Gate (part 5) as parts of the site's registry (src/parts.js has the
// contract; persepolis-site/parts.js appends these). Every part is built twice from one geometry, today and as built (env.era). The plan:
// hundred-plan.js; every measurement and its source: PLAN.md "Part 5: the Hall of a Hundred Columns".
import { hundredGround } from './hundred-ground.js';
import { hundredWalls } from './hundred-walls.js';
import { hundredFrames } from './hundred-frames.js';
import { hundredColumns } from './hundred-columns.js';
import { hundredBulls } from './hundred-bulls.js';
import { hundredHall } from './hundred-hall.js';
import { hundredInside } from './hundred-inside.js';
import { hundredRoad } from './hundred-road.js';
import { unfinishedGate } from './hundred-gate.js';

const PLAN = 'src/scenes/persepolis-site/PLAN.md#part-5-the-hall-of-a-hundred-columns', DATE = '2026-12-22';
const cost = (ms) => ({ ms, how: 'in the whole scene from its own near view (the dearer of the two eras), shown minus hidden, median of 41, day, 1280x800 dpr 2, preview machine under very heavy other load (+-2 ms): measure again on a quiet one', date: DATE });
const src = (f) => [PLAN, `src/scenes/persepolis-site/${f} (header)`];
const hall = { centre: [225.4, 5, 72.3], size: [100, 14, 100] };

export const HUNDRED_PARTS = [
  {
    meta: { id: 'hundred-ground', fa: 'زمین تالار صدستون و حیاط', en: 'The ground of the Hundred Columns and its court',
      about: { fa: 'کف تالار، حیاط بزرگ شمالی و راه سنگی پای دیوار جنوبی: امروز شن و سبزه و راه چوبی و طناب‌ها؛ در حالت کامل کف کوبیده و منقل‌های مفرغی.',
        en: 'The hall\'s floor, the great northern court and the street below the southern edge: gravel, grass, the timber walk and ropes today; complete: trodden floors and bronze braziers.' },
      place: { centre: [222.1, 0.5, 18.5], size: [196.9, 6.5, 265.1] }, needs: ['front'], sources: src('hundred-ground.js'), cost: cost(0.4) },
    build: (env) => hundredGround(env.era),
  },
  {
    meta: { id: 'hundred-walls', fa: 'پی دیوارهای صدستون', en: 'The footings of the Hundred Columns',
      about: { fa: 'تنها امروز: پی کوتاه دیوارهای خشتی تالار، راهروها، نگهبان‌خانه‌ها و دو سوی حیاط، با تاقچه‌های سه‌پله‌ای بر نمای بیرون.',
        en: 'Today only: the low restored footings of the hall, its corridors, the guardrooms and the court\'s two sides, with their three-stepped niches.' },
      place: { centre: [210, 0.6, 29.1], size: [151.7, 1.7, 212.7] }, needs: ['hundred-ground'], frame: hall, sources: src('hundred-walls.js'), cost: cost(0.6) },
    build: (env) => hundredWalls(env.era),
  },
  {
    meta: { id: 'hundred-frames', fa: 'درگاه‌ها و پنجره‌های صدستون', en: 'The doorways and windows of the Hundred Columns',
      about: { fa: 'هشت درگاه سنگی نقش‌دار تالار: بار عام شاه بر پنج ردیف سرباز در شمال، شاه بر تخت بر دوش مردمان در جنوب، و پهلوان با شیر، گاو و دو هیولا در شرق و غرب؛ دو درگاه نگهبان‌خانه، هفت پنجره و بیست‌ونه تاقچه.',
        en: 'The hall\'s eight carved doorways: the king in audience over five rows of guards in the north, the throne borne by the nations in the south, the hero with lion, bull and two monsters in the east and west; the guardrooms\' two, seven windows, twenty-nine niches.' },
      place: { centre: [227.2, 6.1, 75.5], size: [97.8, 12.1, 100.8] }, needs: ['hundred-walls'], frame: hall, sources: src('hundred-frames.js'), cost: cost(1.0) },
    build: (env) => hundredFrames(env.era),
  },
  {
    meta: { id: 'hundred-columns', fa: 'ستون‌های صدستون', en: 'The hundred columns',
      about: { fa: 'صد ستون تالار و شانزده ستون ایوان: امروز ته‌ستون‌های زنگوله‌ای، تنه‌های شکسته، یک ستون دوباره برپا و سنگ‌های افتاده؛ در حالت کامل همه به بلندی ۱۲٫۹۶ متر با سرستون گاو دوسر.',
        en: 'The hall\'s hundred columns and the portico\'s sixteen: today bell bases, broken shafts, one column set up again and the fallen stones; complete: all 12.96 m high under their double bulls.' },
      place: { centre: [225.1, 6.3, 68.7], size: [94, 13, 112] }, needs: ['hundred-ground'], frame: hall, sources: src('hundred-columns.js'), cost: cost(0.7) },
    build: (env) => hundredColumns(env.era),
  },
  {
    meta: { id: 'hundred-bulls', fa: 'گاوهای نگهبان صدستون', en: 'The guardian bulls of the portico',
      about: { fa: 'دو گاو سنگی بزرگ در دو سوی دهانهٔ ایوان، رو به حیاط: امروز گاو غربی با سر و گاو شرقی تا سینه؛ در حالت کامل هر دو سالم.',
        en: 'Two great stone bulls at the portico\'s corners, facing the court: today the western with its head, the eastern to its breast; complete: both whole.' },
      place: { centre: [210.8, 3.4, 31.5], size: [59.6, 7.1, 28.2] }, needs: ['hundred-ground'], sources: src('hundred-bulls.js'), cost: cost(1.9) },
    build: (env) => hundredBulls(env.era),
  },
  {
    meta: { id: 'hundred-hall', fa: 'تالار صدستون (کامل)', en: 'The Hall of a Hundred Columns as built',
      about: { fa: 'تنها در حالت کامل: دیوارهای خشتی اندوده، سقف چوبی بر صد ستون، روزن‌های بالای تاقچه‌ها، راهروها و نگهبان‌خانه‌ها، پرده‌ها و جان‌پناه کنگره‌دار. امروز از آن تنها سنگ‌ها مانده.',
        en: 'Complete state only: the plastered mud-brick walls, the timber ceiling on the hundred columns, the openings over the niches, corridors and guardrooms, curtains, the stepped parapet. Only its stones remain today.' },
      place: { centre: [210, 7.5, 29.1], size: [151.6, 15.5, 212.6] }, needs: ['hundred-frames', 'hundred-columns'], frame: hall, sources: src('hundred-hall.js'), cost: cost(0.1) },
    build: (env) => hundredHall(env.era),
  },
  {
    meta: { id: 'hundred-road', fa: 'خیابان سپاهیان، دنباله و اتاق‌ها', en: 'The Army Road and its rooms',
      about: { fa: 'خیابان دیواردار از دروازهٔ ملل تا حیاط صدستون، با اتاق‌های باریک دو سویش: امروز پی‌های کوتاه و سایبان فلزی؛ در حالت کامل دیوارهای ۶ متری با کنگره.',
        en: 'The walled avenue from the Gate of All Nations to the court of the Hundred Columns, narrow rooms on both sides: low footings and a steel shelter today; complete: 6 m walls with merlons.' },
      place: { centre: [103.5, 2.8, -52], size: [141.3, 6.2, 93.1] }, needs: ['front'], sources: src('hundred-road.js'), cost: cost(0.0) },
    build: (env) => hundredRoad(env.era),
  },
  {
    meta: { id: 'hundred-gate', fa: 'دروازهٔ نیمه‌تمام', en: 'The Unfinished Gate',
      about: { fa: 'دروازه‌ای که هرگز تمام نشد: دو جرز از تخته‌سنگ‌های زبر با طرح خام دو جانور نگهبان، چهار پایه‌ستون که یکی نخستین استوانهٔ بی‌شیارش را دارد، و سرستون گاو دوسر؛ در هر دو حالت نیمه‌تمام.',
        en: 'The gate that was never finished: two jambs of rough blocks with the raw outline of guardian beasts, four bases, one with its first unfluted drum, and the double-bull capital; unfinished in both eras.' },
      place: { centre: [188, 3.2, -43], size: [64.7, 6.9, 56.5] }, needs: ['hundred-ground'], sources: src('hundred-gate.js'), cost: cost(0.0) },
    build: (env) => unfinishedGate(env.era),
  },
  {
    meta: { id: 'hundred-inside', fa: 'درون تالار صدستون (کامل)', en: 'Inside the Hall of a Hundred Columns as built',
      about: { fa: 'تنها در حالت کامل: جایگاه شاه، فرش‌ها، پرده‌ها، نوارهای رنگین، جنگ‌افزار نگهبان‌خانه‌ها؛ نوع هر چیز از یافته‌ها و نقش‌ها، جای آن گمان ما.',
        en: 'Complete state only: the seat of state, carpets, hangings, painted bands, the guardrooms\' arms; each of a kind attested by finds or reliefs, its place our judgement.' },
      place: { centre: [229, 6.5, 73], size: [110, 13, 110] }, needs: ['hundred-hall'], sources: src('hundred-inside.js'), cost: cost(0.6) },
    build: (env) => hundredInside(env.era),
  },
];
