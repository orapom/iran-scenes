// The fortifications round the terrace (part 10) as parts of the site's registry (src/parts.js has the contract; persepolis-site/parts.js appends these): the north fortification with its bastion, the eastern one behind the Treasury with the
// garrison's houses. The plans: north-fort-plan.js, east-fort-plan.js; every measurement and its source: PLAN.md "Part 10".
import { groundAt } from './tomb-land.js';
import { northFort } from './north-fort.js';
import { eastFort } from './east-fort.js';
import { garrisonHouseInside } from './garrison-house-inside.js';
import { eastFortGround } from './east-fort-ground.js';

const PLAN = 'src/scenes/persepolis-site/PLAN.md#part-10-the-rest-of-the-terrace', DATE = '2026-12-23', src = (f) => [PLAN, `src/scenes/persepolis-site/${f} (header)`];
const cost = (ms) => ({ ms, how: 'in the whole scene from its own near view, shown minus hidden, day, 1280x800 dpr 1, preview machine under load: rough', date: DATE });
const P = (id, fa, en, aFa, aEn, centre, size, needs, file, ms, build) => ({ meta: { id, fa, en, about: { fa: aFa, en: aEn }, place: { centre, size }, needs, sources: src(file), cost: cost(ms) }, build });
export const FORT_PARTS = [
  P('fort-north', 'استحکامات شمالی', 'The north fortification', 'برج بزرگ با دو راهروی درونی و پلکان، و انبارهای پای دیوار شمالی: امروز پی کوتاه بازسازی‌شده؛ در حالت کامل دیوار و برج کنگره‌دار بر همهٔ لبهٔ شمالی.', 'The great bastion with its two inner corridors and stair, the stores along the north wall: restored low footings today; complete: the crenellated wall and bastion along the whole northern edge.', [150, 8, -110], [260, 20, 110], ['front'], 'north-fort.js', 0.5, (env) => northFort(env.era)),
  P('fort-east-ground', 'زمین استحکامات شرقی', 'The ground of the eastern fortification', 'کف خانه‌های پادگان در کنار کوچهٔ خزانه و پشت‌بام هموار برج‌های بازسازی‌شده تا دامنه.', 'The floor of the garrison\'s houses by the Treasury\'s street and the flat tops of the restored towers, out to the slope.', [340, 0, 125], [100, 9, 190], ['treasury-ground', 'tomb-land'], 'east-fort-ground.js', 0.3, (env) => eastFortGround(env.era, groundAt)),
  P('fort-east', 'استحکامات شرقی و خانه‌های پادگان', 'The eastern fortification and the garrison\'s houses', 'نمای غربی سه برج و دیوارهای میانشان، شش متر بالاتر از کوچه، و پی خانه‌های نگهبانان؛ در حالت کامل هفت برج و دیوار کنگره‌دار و خانه‌های سرپوشیده.', 'The western faces of three towers and the curtains between them, six metres over the street, and the footings of the guards\' houses; complete: seven towers, the crenellated wall, the houses roofed.', [340, 4, 125], [120, 18, 290], ['fort-east-ground'], 'east-fort.js', 0.5, (env) => eastFort(env.era)),
  P('fort-east-house-inside', 'درون خانه‌های نگهبانان (کامل)', 'Inside the guards\' houses as built', 'تنها در حالت کامل: خمرهٔ آب، کوزه‌های گردن‌باریک، قمقمه، سنگ آسیاب گرد، زره فلسی، دهنهٔ اسب و آبریزگاه، از یافته‌های خانهٔ کاوش‌شده.', 'Complete state only: the water vessel, narrow-necked pots, canteens, the round grinding slab, scale armour, bridles and the latrine, by the finds of the one house dug.', [366, 0, 213], [30, 3, 70], ['fort-east'], 'garrison-house-inside.js', 0.2, (env) => garrisonHouseInside(env.era)),
];
