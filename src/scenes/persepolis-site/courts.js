// The courts and the smaller things of the terrace (part 10) as parts of the site's registry (src/parts.js has the contract; persepolis-site/parts.js appends these). Measurements and sources: PLAN.md "Part 10".
import { groundAt } from './tomb-land.js';
import { courtThings } from './court-things.js';
import { griffinCapital } from './griffin-capital.js';
import { tacharaShelter } from './tachara-shelter.js';
import { cistern } from './cistern.js';

const PLAN = 'src/scenes/persepolis-site/PLAN.md#part-10-the-rest-of-the-terrace', DATE = '2026-12-23', src = (f) => [PLAN, `src/scenes/persepolis-site/${f} (header)`];
const cost = (ms) => ({ ms, how: 'in the whole scene from its own near view, shown minus hidden, day, 1280x800 dpr 1, preview machine under load: rough', date: DATE });
const P = (id, fa, en, aFa, aEn, centre, size, needs, file, ms, build) => ({ meta: { id, fa, en, about: { fa: aFa, en: aEn }, place: { centre, size }, needs, sources: src(file), cost: cost(ms) }, build });
export const COURT_PARTS = [
  P('court-things', 'سنگ‌ها، طناب‌ها و اتاقک‌های حیاط‌ها', 'The courts\' stones, ropes and huts', 'ردیف سنگ‌های یافته‌شده جلوی آپادانا، سنگ‌فرش کهنه، آبراه حیاط شرقی، رد دیوارها در شمال غربی، طناب‌ها، تابلوها و اتاقک نگهبانان؛ در حالت کامل راه سنگ‌فرش، آبراه و دو کوشک لبهٔ صفه.', 'The rows of found stones before the Apadana, old paving, the eastern court\'s drain, traces of walls in the north-west, ropes, boards, keepers\' huts; complete: the paved walk, the channel, the two porches at the terrace\'s edge.', [130, 3, 10], [290, 12, 300], ['front'], 'court-things.js', 0.4, (env) => courtThings(env.era)),
  P('court-griffin', 'سرستون شیردال (هما)', 'The griffin capital', 'سرستون دوسر شیردال با شاخ و بال کنار خیابان سپاهیان.', 'The double capital of horned, winged lion-griffins by the Army Road.', [103.8, 1.6, -42.7], [6, 3, 5], ['front'], 'griffin-capital.js', 0.2, (env) => griffinCapital(env.era)),
  P('court-tachara-shelter', 'سایبان نقش‌های تچر', 'The shelter over the Tachara\'s reliefs', 'تنها امروز: بام سبک روی پایه‌های فولادی بر نقش‌های جبههٔ جنوبی تچر.', 'Today only: a light roof on steel posts over the reliefs of the Tachara\'s southern front.', [94.5, 4.7, 202], [35, 5, 16], ['tachara-platform'], 'tachara-shelter.js', 0.1, (env) => tacharaShelter(env.era)),
  P('court-cistern', 'آب‌انبار کنده در کوه', 'The rock-cut cistern', 'چاه چهارگوش ۴٫۱۵ متری که در دامنهٔ کوه کنده‌اند تا آب باران را نگه دارد؛ امروز زیر شبکهٔ آهنی، در حالت کامل زیر الوار.', 'The square shaft, 4.15 m wide, cut in the mountain\'s foot to hold rain water; under an iron grating today, under planks as built.', [384.2, 5, 102.3], [18, 12, 18], ['tomb-land'], 'cistern.js', 0.1, (env) => cistern(env.era, groundAt)),
];
