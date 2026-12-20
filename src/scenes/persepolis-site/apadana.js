// The Apadana (part 3) as parts of the site's registry (src/parts.js has the contract; persepolis-site/parts.js
// appends these). Each part: its names, what it covers, its place (the box as built, site frame), what it needs, its
// sources and its cost as measured alone. See PLAN.md "Part 3: the Apadana" for every measurement and its source.
//
//   apadana-platform    the platform, its retaining walls, the gravelled top, the walls' lines as kerbed beds
//   apadana-east-stair  the east stairway with its reliefs and today's shelter roof over it
//   apadana-north-stair the north stairway, its reliefs weathered and broken
//   apadana-columns     every column base, the thirteen standing columns and the short shaft, the fallen pieces
//   apadana-ground      today's paths, boardwalks, rope rails, signs and the floodlights
import { apadanaPlatform } from './apadana-platform.js';
import { apadanaStair } from './apadana-stair.js';
import { apadanaColumns } from './apadana-column.js';
import { apadanaGround } from './apadana-ground.js';

const PLAN = 'src/scenes/persepolis-site/PLAN.md#part-3-the-apadana';
const MEASURED = '2026-12-20';
const cost = (ms) => ({ ms, how: 'alone (solo), framed to fit, shown minus hidden, day, 1280x800 dpr 2, preview machine', date: MEASURED });

export const APADANA_PARTS = [
  {
    meta: { id: 'apadana-platform', fa: 'صفهٔ آپادانا', en: 'The Apadana platform',
      about: { fa: 'سکوی آپادانا ۲٫۶ متر بالاتر از حیاط‌های شمال و شرق: دیوارهای سنگی، روی شنی، و جای دیوارهای خشتی تالار و برج‌ها با لبه‌های سنگی امروز.',
        en: 'The platform 2.6 m over the courtyards north and east: its stone walls, the gravelled top, and today\'s kerbed beds where the hall\'s and the towers\' mud-brick walls stood.' },
      place: { centre: [81.3, 1.6, 100.8], size: [157.8, 4.1, 149.4] }, needs: [],
      sources: [PLAN, 'src/scenes/persepolis-site/apadana-platform.js (header)'],
      cost: cost(0.5) },
    build: () => apadanaPlatform(),
  },
  {
    meta: { id: 'apadana-east-stair', fa: 'پلکان شرقی آپادانا', en: 'The Apadana\'s east stairway',
      about: { fa: 'پلکان شرقی با چهار رشته پله‌ی ۳۱ تایی، نقش برجستهٔ هیئت‌های باج‌آور، نگهبانان و نبرد شیر و گاو، و سایبان فلزی امروز بر فراز آن.',
        en: 'The east stairway, four flights of 31 steps, its reliefs of the tribute delegations, the guards and the lion and bull, and today\'s steel shelter roof over it.' },
      place: { centre: [146.4, 5.4, 75.5], size: [47.9, 11.3, 88.9] }, needs: ['apadana-platform'],
      sources: [PLAN, 'src/scenes/persepolis-site/apadana-stair.js (header)', 'src/scenes/persepolis-site/apadana-relief.js (header)'],
      cost: cost(0.5) },
    build: () => apadanaStair('east'),
  },
  {
    meta: { id: 'apadana-north-stair', fa: 'پلکان شمالی آپادانا', en: 'The Apadana\'s north stairway',
      about: { fa: 'پلکان شمالی، همانند پلکان شرقی، با نقش‌های فرسوده و شکسته پس از قرن‌ها در برابر باد و باران.',
        en: 'The north stairway, the twin of the east one, its reliefs worn and broken after centuries in the open.' },
      place: { centre: [65.9, 2.1, 39.5], size: [81.3, 5, 42.4] }, needs: ['apadana-platform'],
      sources: [PLAN, 'src/scenes/persepolis-site/apadana-stair.js (header)'],
      cost: cost(0.4) },
    build: () => apadanaStair('north'),
  },
  {
    meta: { id: 'apadana-columns', fa: 'ستون‌های آپادانا', en: 'The Apadana\'s columns',
      about: { fa: 'همهٔ پایه‌ستون‌های تالار و سه ایوان، سیزده ستون ایستاده و یک ستون کوتاه چنان که امروز هستند، و تکه‌های افتاده.',
        en: 'Every column base of the hall and its three porticoes, the thirteen standing columns and the short shaft as they are today, and the fallen pieces.' },
      place: { centre: [88, 11.7, 86.6], size: [120.9, 19.4, 103.8] }, needs: ['apadana-platform'],
      sources: [PLAN, 'src/scenes/persepolis-site/apadana-column.js (header)'],
      cost: cost(0.9) },
    build: () => apadanaColumns(),
  },
  {
    meta: { id: 'apadana-ground', fa: 'زمین و نرده‌های آپادانا', en: 'The Apadana\'s walks, rails and lights',
      about: { fa: 'راهروهای چوبی روی صفه، نرده‌های جلوی پلکان‌ها، تابلوها، و نورافکن‌هایی که شب ستون‌ها و نقش‌ها را روشن می‌کنند.',
        en: 'The timber walks on the platform, the rails before the stairways, the signs, and the floodlights that light the columns and reliefs at night.' },
      place: { centre: [97, 2.1, 77.2], size: [147.4, 4.3, 118] }, needs: ['apadana-platform'],
      sources: [PLAN, 'src/scenes/persepolis-site/apadana-ground.js (header)'],
      cost: cost(0.3) },
    build: () => apadanaGround(),
  },
];
