// The Apadana (part 3) as parts of the site's registry (src/parts.js has the contract; persepolis-site/parts.js
// appends these). Each part: its names, what it covers, its place (the box as built, site frame), what it needs, its
// sources and its cost as measured alone. See PLAN.md "Part 3: the Apadana" for every measurement and its source.
//
//   apadana-platform    the platform, its retaining walls, the gravelled top, the walls' lines as kerbed beds
//   apadana-east-stair  the east stairway with its reliefs and today's shelter roof over it
//   apadana-north-stair the north stairway, its reliefs weathered and broken
//   apadana-columns     every column base, the thirteen standing columns and the short shaft, the fallen pieces
//   apadana-ground      today's paths, boardwalks, rope rails, signs and the floodlights; as built, the braziers
//   apadana-hall        as built only: the walls, the towers, the doorways and doors, the timber ceiling, the roof
// Each build gets env.era ('today' | 'complete'): both states from one set of builders (PLAN.md "Complete Apadana").
import { apadanaPlatform } from './apadana-platform.js';
import { apadanaStair } from './apadana-stair.js';
import { apadanaColumns } from './apadana-column.js';
import { apadanaGround } from './apadana-ground.js';
import { apadanaHall } from './apadana-hall.js';
import { apadanaStores } from './apadana-stores.js';
import { apadanaInside } from './apadana-inside.js';
import { apadanaStoresInside } from './apadana-stores-inside.js';
import { apadanaTowerStair } from './apadana-tower-stair.js';

const PLAN = 'src/scenes/persepolis-site/PLAN.md#part-3-the-apadana';
const MEASURED = '2026-12-20';
const cost = (ms) => ({ ms, how: 'alone (solo), framed to fit, shown minus hidden, day, 1280x800 dpr 2, preview machine', date: MEASURED });

const stores = (k, fa, en, aFa, aEn, c, size) => ({ meta: { id: 'apadana-stores-' + k, fa, en, about: { fa: aFa, en: aEn }, place: { centre: c, size }, needs: ['apadana-platform'], sources: ['src/scenes/persepolis-site/PLAN.md#part-10-the-rest-of-the-terrace', 'src/scenes/persepolis-site/apadana-stores.js (header)'], cost: { ms: 0.3, how: 'in the whole scene from its own near view, shown minus hidden, day, 1280x800 dpr 1, preview machine under load: rough', date: '2026-12-23' } }, build: (env) => apadanaStores(k, env.era) });
export const APADANA_PARTS = [
  {
    meta: { id: 'apadana-platform', fa: 'صفهٔ آپادانا', en: 'The Apadana platform',
      about: { fa: 'سکوی آپادانا ۲٫۶ متر بالاتر از حیاط‌های شمال و شرق: دیوارهای سنگی، روی شنی، و جای دیوارهای خشتی تالار و برج‌ها با لبه‌های سنگی امروز؛ در حالت کامل رج بالایی سالم و تیز، کف سنگ‌فرش، و زیر بام اندود خاکستری مایل به سبز.',
        en: 'The platform 2.6 m over the courtyards north and east: its stone walls, the gravelled top, and today\'s kerbed beds where the hall\'s and the towers\' mud-brick walls stood; complete: the top course whole and crisp, the floor paved in stone, greenish-grey plaster under the roof.' },
      place: { centre: [81.3, 1.6, 100.8], size: [157.8, 4.1, 149.4] }, needs: [],
      sources: [PLAN, 'src/scenes/persepolis-site/apadana-platform.js (header)'],
      cost: cost(0.5) },
    build: (env) => apadanaPlatform(env.era),
  },
  {
    meta: { id: 'apadana-east-stair', fa: 'پلکان شرقی آپادانا', en: 'The Apadana\'s east stairway',
      about: { fa: 'پلکان شرقی با چهار رشته پله‌ی ۳۱ تایی، نقش برجستهٔ هیئت‌های باج‌آور، نگهبانان و نبرد شیر و گاو، و سایبان فلزی امروز بر فراز آن؛ در حالت کامل همهٔ پیکرها و کنگره‌ها سالم، سنگ تازه و صیقلی، بی سایبان.',
        en: 'The east stairway, four flights of 31 steps, its reliefs of the tribute delegations, the guards and the lion and bull, and today\'s steel shelter roof over it; complete: every figure and merlon whole, the stone fresh and polished, no shelter.' },
      place: { centre: [146.4, 5.4, 75.5], size: [47.9, 11.3, 88.9] }, needs: ['apadana-platform'],
      sources: [PLAN, 'src/scenes/persepolis-site/apadana-stair.js (header)', 'src/scenes/persepolis-site/apadana-relief.js (header)'],
      cost: cost(0.5) },
    build: (env) => apadanaStair('east', env.era),
  },
  {
    meta: { id: 'apadana-north-stair', fa: 'پلکان شمالی آپادانا', en: 'The Apadana\'s north stairway',
      about: { fa: 'پلکان شمالی، همانند پلکان شرقی، با نقش‌های فرسوده و شکسته پس از قرن‌ها در برابر باد و باران؛ در حالت کامل به تازگی پلکان شرقی.',
        en: 'The north stairway, the twin of the east one, its reliefs worn and broken after centuries in the open; complete: as crisp as the east one.' },
      place: { centre: [65.9, 2.1, 39.5], size: [81.3, 5, 42.4] }, needs: ['apadana-platform'],
      sources: [PLAN, 'src/scenes/persepolis-site/apadana-stair.js (header)'],
      cost: cost(0.4) },
    build: (env) => apadanaStair('north', env.era),
  },
  {
    meta: { id: 'apadana-columns', fa: 'ستون‌های آپادانا', en: 'The Apadana\'s columns',
      about: { fa: 'همهٔ پایه‌ستون‌های تالار و سه ایوان، سیزده ستون ایستاده و یک ستون کوتاه چنان که امروز هستند، و تکه‌های افتاده؛ در حالت کامل هر ۷۲ ستون سالم با سرستون‌هایشان: گاو دوسر، و در ایوان شرقی شیر شاخدار.',
        en: 'Every column base of the hall and its three porticoes, the thirteen standing columns and the short shaft as they are today, and the fallen pieces; complete: all 72 columns whole with their capitals, double bulls (horned lion monsters on the east portico).' },
      place: { centre: [88, 11.7, 86.6], size: [120.9, 19.4, 103.8] }, needs: ['apadana-platform'],
      sources: [PLAN, 'src/scenes/persepolis-site/apadana-column.js (header)'],
      cost: cost(0.9) },
    build: (env) => apadanaColumns(env.era),
  },
  {
    meta: { id: 'apadana-ground', fa: 'زمین و نرده‌های آپادانا', en: 'The Apadana\'s walks, rails and lights',
      about: { fa: 'راهروهای چوبی روی صفه، نرده‌های جلوی پلکان‌ها، تابلوها، و نورافکن‌هایی که شب ستون‌ها و نقش‌ها را روشن می‌کنند؛ در حالت کامل هیچ‌کدام نیست و منقل‌های مفرغی روی پاگردها، در ایوان‌ها و در تالار می‌سوزند.',
        en: 'The timber walks on the platform, the rails before the stairways, the signs, and the floodlights that light the columns and reliefs at night; complete: none of these, bronze braziers on the landings, in the porticoes and in the hall.' },
      place: { centre: [97, 2.1, 77.2], size: [147.4, 4.3, 118] }, needs: ['apadana-platform'],
      sources: [PLAN, 'src/scenes/persepolis-site/apadana-ground.js (header)'],
      cost: cost(0.3) },
    build: (env) => apadanaGround(env.era),
  },
  {
    meta: { id: 'apadana-hall', fa: 'تالار آپادانا (کامل)', en: 'The Apadana hall as built',
      about: { fa: 'تنها در حالت کامل: دیوارهای خشتی ۵٫۳ متری با اندود خاکستری مایل به سبز، هفده پنجره و پنج طاقچه با قاب سنگی، چهار برج گوشه با نیم‌ستون‌های خشتی، درگاه‌ها با چارچوب سنگی و درهای چوبی، تیرهای سدر و بام گلی، جان‌پناه کنگره‌دار و کاشی لعابی. امروز از آن جز جای دیوارها چیزی نمانده.',
        en: 'Complete state only: the mud-brick walls 5.3 m thick in their greenish-grey plaster, seventeen windows and five niches in stone frames, the four corner towers with their half-round shafts, the doorways with stone frames and timber doors, the cedar beams and the earth roof, the stepped parapet and the glazed frieze. Today nothing of it stands but the walls\' lines.' },
      place: { centre: [81.3, 13.9, 100.8], size: [157.8, 27.7, 149.4] }, needs: ['apadana-platform', 'apadana-columns'],
      sources: [PLAN, 'src/scenes/persepolis-site/PLAN.md#complete-apadana', 'src/scenes/persepolis-site/apadana-hall.js (header)'],
      cost: { ms: 0, how: 'not yet measured alone; see PLAN.md "Complete Apadana"', date: '2026-12-22' } },
    build: (env) => apadanaHall(env.era),
  },
  stores('hall', 'پی دیوارهای تالار آپادانا', 'The footings of the Apadana\'s hall', 'تنها امروز: پی کوتاه چهار دیوار خشتی تالار با جای درگاه‌ها.', 'Today only: the low footings of the hall\'s four mud-brick walls, open at its doorways.', [88.3, 2.9, 97.8], [92, 1, 92]),
  stores('south', 'برج‌ها و انبارهای آپادانا', 'The Apadana\'s towers and storerooms', 'تنها امروز: پی اتاق‌ها و راهروهای دو برج شرقی و انبارهای جنوبی.', 'Today only: the footings of the two eastern towers\' rooms and corridors and of the southern storerooms.', [120, 2.9, 100], [92, 1, 120]),
  {
    meta: { id: 'apadana-inside', fa: 'درون آپادانا (کامل)', en: 'Inside the Apadana as built',
      about: { fa: 'تنها در حالت کامل: جایگاه شاه با سایبان، فرش‌های میانه، پرده‌های میان پنجره‌ها، نوارهای رنگین دیوار و تیر، صندوق‌ها و خمره‌ها؛ نوع هر چیز از یافته‌ها و نقش‌ها، جای آن گمان ما.',
        en: 'Complete state only: the seat of state under its canopy, carpets down the middle, hangings between the windows, painted bands on walls and beams, chests and jars; each of a kind attested by finds or reliefs, its place our judgement.' },
      place: { centre: [88, 11, 98], size: [88, 20, 88] }, needs: ['apadana-hall'], sources: [PLAN, 'places/persepolis-site/NOTES.md#paint-furniture-and-people'], cost: cost(0.6) },
    build: (env) => apadanaInside(env.era),
  },
  {
    meta: { id: 'apadana-stores-inside', fa: 'درون برج‌ها و انبارهای آپادانا (کامل)', en: 'Inside the Apadana\'s towers and stores as built',
      about: { fa: 'تنها در حالت کامل: اثاث زرکوب انباشته، دو سگ سنگی و خمرهٔ دهلیز برج جنوب شرقی، دیگ و استخوان راهروی نگهبانان، تیر چوبی، ته‌ستون و رنگ سبز انبارها، از یافته‌های کاوش؛ برج‌های دیگر به قیاس.',
        en: 'Complete state only: stacked furniture, the two stone mastiffs and the jar of the south-eastern tower\'s vestibule, the guards\' pots and bones in its passage, timber, column bases and green pigment in its stores, by the finds; the other towers by analogy.' },
      place: { centre: [88, 4, 98], size: [111, 4, 111] }, needs: ['apadana-hall'], sources: [PLAN, 'places/persepolis-site/NOTES.md#the-soldiers-quarters-the-towers-and-the-stores'], cost: cost(0.5) },
    build: (env) => apadanaStoresInside(env.era),
  },
  {
    meta: { id: 'apadana-tower-stair', fa: 'پلکان برج‌های جنوبی آپادانا (کامل)', en: 'The stair in the Apadana\'s southern towers as built',
      about: { fa: 'تنها در حالت کامل: پله‌های خشتی اندوده از راهروی نگهبانان تا پاگردی در شش متری و بازگشت به سوی غرب.', en: 'Complete state only: plastered mud-brick steps from the guards\' passage to a landing six metres up and back westward.' },
      place: { centre: [88, 7, 150], size: [111, 10, 10] }, needs: ['apadana-hall'], sources: [PLAN, 'places/persepolis-site/NOTES.md#the-soldiers-quarters-the-towers-and-the-stores'], cost: cost(0.1) },
    build: (env) => apadanaTowerStair(env.era),
  },
];
