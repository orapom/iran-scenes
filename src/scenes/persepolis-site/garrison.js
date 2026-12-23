// The garrison, the Hall of Thirty-two Columns and the rooms east of the Unfinished Gate (part 10) as parts of the site's registry (src/parts.js has the contract; persepolis-site/parts.js appends these). Every
// part is built twice from one plan, today and as built (env.era). The plan: garrison-plan.js; every measurement and its source: PLAN.md "Part 10: the rest of the terrace".
import { Group } from 'three';
import { garrisonGround } from './garrison-ground.js';
import { garrisonWalls } from './garrison-walls.js';
import { garrisonColumns } from './garrison-columns.js';
import { garrisonHall } from './garrison-hall.js';
import { garrisonInside } from './garrison-inside.js';

const PLAN = 'src/scenes/persepolis-site/PLAN.md#part-10-the-rest-of-the-terrace', DATE = '2026-12-23', src = (f) => [PLAN, `src/scenes/persepolis-site/${f} (header)`];
const cost = (ms) => ({ ms, how: 'in the whole scene from its own near view, shown minus hidden, day, 1280x800 dpr 1, preview machine under load: rough', date: DATE });
const P = (id, fa, en, aFa, aEn, centre, size, needs, file, ms, build) => ({ meta: { id, fa, en, about: { fa: aFa, en: aEn }, place: { centre, size }, needs, sources: src(file), cost: cost(ms) }, build });
const NAMES = { north: ['اتاق‌های شرق دروازهٔ نیمه‌تمام', 'the rooms east of the Unfinished Gate', [236, 2, -56], [56, 6, 62]], hall: ['دیوارهای تالار سی‌ودو ستون', 'the walls of the Hall of Thirty-two Columns', [252, 2, -20], [44, 7, 50]], garrison: ['ردیف اتاق‌های پادگان', 'the garrison\'s row of rooms', [281, 2, 50], [66, 6, 108]] };
export const GARRISON_PARTS = [
  P('garrison-ground', 'زمین پادگان و تالار سی‌ودو ستون', 'The ground of the garrison', 'کف اتاق‌ها، ویترین‌های جلوی ایوان، چالهٔ آبراه با شبکهٔ آهنی و طناب‌ها؛ در حالت کامل کف گلی اندوده و منقل‌ها.', 'The rooms\' floors, the show cases before the portico, the grated pit over the drain, ropes; complete: plastered mud floors and braziers.', [262, 0, 8], [110, 3, 200], ['hundred-ground'], 'garrison-ground.js', 0.4, (env) => garrisonGround(env.era)),
  P('garrison-columns', 'ستون‌های تالار سی‌ودو ستون', 'The columns of the Hall of Thirty-two Columns', 'سی‌ودو ته‌ستون گرد کوچک؛ در حالت کامل ستون‌های چوبی تالار و شانزده ستون ایوانش.', 'Thirty-two small round bases; complete: the hall\'s wooden columns and the portico\'s sixteen.', [247, 2.5, -17], [40, 6, 40], ['garrison-ground'], 'garrison-columns.js', 0.2, (env) => garrisonColumns(env.era)),
  ...Object.entries(NAMES).flatMap(([k, [fa, en, c, s]]) => [
    P('garrison-walls-' + k, `پی ${fa}`, `Footings: ${en}`, `تنها امروز: پی کوتاه خشتی ${fa}.`, `Today only: the low mud-brick footings of ${en}.`, c, s, ['garrison-ground'], 'garrison-walls.js', 0.3, (env) => garrisonWalls(k, env.era)),
    P('garrison-hall-' + k, `بنای کامل ${fa}`, `As built: ${en}`, `تنها در حالت کامل: دیوارهای اندوده، سقف چوبی و جان‌پناه ${fa}.`, `Complete state only: plastered walls, timber ceilings and parapets of ${en}.`, c, s, ['garrison-ground'], 'garrison-hall.js', 0.3, (env) => garrisonHall(k, env.era)),
  ]),
  P('garrison-inside', 'درون پادگان و تالار سی‌ودو ستون (کامل)', 'Inside the garrison and the Hall of Thirty-two Columns as built', 'تنها در حالت کامل: حصیر و روانداز، نیزه و زره فلسی، آسیاب دستی و اجاق، کیسه و خمره، نیمکت‌های گلی؛ نوع چیزها از یافته‌های خانهٔ نگهبانان، جایشان گمان ما.', 'Complete state only: mats and blankets, spears and scale armour, grinding slabs and hearths, sacks and jars, benches of mud brick; the kinds after the finds in the guards\' house, their places our judgement.', [262, 1, 8], [110, 3, 200], ['garrison-ground'], 'garrison-inside.js', 0.5, (env) => garrisonInside(env.era)),
];
void Group;
