// The tombs on the mountain (part 9) as parts of the site's registry (src/parts.js has the contract; persepolis-site/parts.js appends these). Every part is built twice from one plan, today and as built
// (env.era). The plan: tomb-plan.js; every measurement and its source: PLAN.md "Part 9: the tombs on the mountain".
import { whole } from './slices.js';
import { Group } from 'three';
import { tombLand } from './tomb-land.js';
import { mountainRocks } from './mountain-rocks.js';
import { tombFace } from './tomb-face.js';
import { tombDoor } from './tomb-door.js';
import { tombCrypt } from './tomb-crypt.js';
import { tombCourt } from './tomb-court.js';
import { tombPlatform } from './tomb-platform.js';
import { tombQuarry } from './tomb-quarry.js';
import { tombFittings } from './tomb-fittings.js';

const PLAN = 'src/scenes/persepolis-site/PLAN.md#part-9-the-tombs-on-the-mountain', DATE = '2026-12-22', src = (...f) => [PLAN, ...f.map((q) => `src/scenes/persepolis-site/${q} (header)`)];
const cost = (ms) => ({ ms, how: 'in the whole scene from its own near view (the dearer of the two eras), shown minus hidden, median of 31, day, 1280x800 dpr 1, preview machine under heavy load: rough', date: DATE });
const P = (id, fa, en, aFa, aEn, centre, size, needs, file, ms, build, frame) => ({ meta: { id, fa, en, about: { fa: aFa, en: aEn }, place: { centre, size }, needs, ...(frame ? { frame } : {}), sources: src(...file), cost: cost(ms) }, build });
const both = (name, f, era) => { const g = new Group(); g.name = name; g.userData.of = {}; for (const id of ['N', 'S']) { const o = f(id, era); g.userData.of[id] = o; g.add(o); } return g; };

const faces = whole(function* (era) { const g = new Group(); g.name = 'tomb-face'; g.userData.of = {}; for (const id of ['N', 'S']) { const o = yield* tombFace.steps(id, era); g.userData.of[id] = o; g.add(o); yield; } return g; });
export const TOMB_PARTS = [
  P('tomb-land', 'دامنهٔ آرامگاه‌ها', 'The slope of the tombs', 'پای کوه رحمت پشت صفه و تا آرامگاه ناتمام، از داده‌های ارتفاعی: لایه‌های آهک، سنگ‌ریزه، بوته‌ها و راه‌های بازدید.',
    'The foot of Kuh-e Rahmat behind the terrace and on to the unfinished tomb, from elevation data: beds of limestone, scree, bushes, the visitors\' paths.', [390, 20, 330], [640, 90, 1000], ['ground', 'front'], ['tomb-land.js', 'tomb-dem.js'], 3.9, (env) => tombLand(env.era)),
  P('tomb-rocks', 'لایه‌ها و تخته‌سنگ‌های کوه رحمت', 'The ledges and boulders of the mountain', 'سنگ آهک شکستهٔ دامنه، چنان‌که از روی صفه دیده می‌شود: ردیف‌های تخته‌سنگ در راستای لایه‌ها و سنگ‌های فروافتاده زیر آنها.',
    'The slope\'s broken limestone as seen from the terrace: rows of slabs along the beds and the boulders fallen below them.', [430, 40, 150], [320, 90, 760], ['tomb-land'], ['mountain-rocks.js'], 0.8, (env) => mountainRocks(env.era)),
  P('tomb-face', 'نمای دو آرامگاه بر کوه', 'The faces of the two tombs', 'دو نمای صخره‌ای: پایین نمای کاخ با چهار ستون و سرستون گاو، بالا تخت شاه بر دوش سی مرد، شاه با کمان در برابر آتش و نماد بالدار؛ در حالت کامل سالم و با رنگ کم‌رنگ.',
    'Two faces cut in the rock: below, a palace front with four columns under double bulls; above, the throne borne by thirty men, the king with his bow before the fire, the winged symbol; complete: whole, thinly painted.', [400, 40, 210], [220, 22, 330], ['tomb-land'], ['tomb-face.js', 'tomb-atlas.js', 'tomb-figures.js'], 2.5, (env) => faces(env.era), { centre: [379.4, 39, -13], size: [22, 18, 22] }),
  P('tomb-door', 'درگاه آرامگاه‌ها', 'The tombs\' doorways', 'قاب سه‌لایه (در آرامگاه شمالی با گل‌های دوازده‌پر)، رخ‌بام شیاردار و درِ ساختگی بالای ورودی؛ امروز نردهٔ آهنی، در حالت کامل دو لنگهٔ سنگی.',
    'The triple frame (with twelve-petalled rosettes on the northern tomb), the fluted cornice, the sham door over the way in; today an iron grille, complete: two leaves of stone.', [400, 34, 210], [220, 5, 330], ['tomb-face'], ['tomb-door.js'], 0.4, (env) => both('tomb-door', tombDoor, env.era), { centre: [379.4, 34.5, -13], size: [4, 5, 4] }),
  P('tomb-crypt', 'اتاق‌های گور', 'The burial chambers', 'پشت هر درگاه دهلیزی با سقف گرد و گورهای کنده در سنگ: دو گور در آرامگاه شمالی، شش گور در سه اتاق در آرامگاه جنوبی؛ امروز با درپوش‌های جابه‌جاشده.',
    'Behind each doorway a vestibule under a rounded ceiling and graves cut in the rock: two in the northern tomb, six in three vaults in the southern; today with their lids thrown off.', [404, 33.5, 208], [220, 4, 330], ['tomb-door'], ['tomb-crypt.js'], 0.1, (env) => both('tomb-crypt', tombCrypt, env.era), { centre: [383, 33.6, -16], size: [8, 4, 8] }),
  P('tomb-court', 'حیاط و پلکان جلوی آرامگاه‌ها', 'The courts and stairs of the tombs', 'کف بریده در کوه در دو تراز، دیوارهٔ سنگی میان آن‌ها؛ امروز پلکان سنگی ۱۳۳۴ و پلکان فلزی بازدیدکنندگان هم هست، در روزگار باستان راهی به کف بالا نبود.',
    'The floors cut in the mountain on two levels, the step of rock between them; today the masonry stair of 1955 and the visitors\' steel flight too, in antiquity there was no way up.', [385, 29.5, 212], [240, 8, 340], ['tomb-face'], ['tomb-court.js'], 0.4, (env) => both('tomb-court', tombCourt, env.era), { centre: [366, 30, -5], size: [40, 8, 40] }),
  P('tomb-platform', 'سکوی پله‌ای و بناهای خشتی آرامگاه‌ها', 'The stepped platform and the tombs\' buildings', 'سکوی سنگی چهارپله جلوی آرامگاه شمالی با بنایی خشتی بر آن، و بنای خشتی جلوی آرامگاه جنوبی؛ امروز پی کوتاه، در حالت کامل دیوارهای اندوده.',
    'The four rough stone steps before the northern tomb with a mud-brick building on them, and the building before the southern tomb; today low footings, complete: plastered walls.', [400, 21, 220], [240, 20, 340], ['tomb-court'], ['tomb-platform.js'], 2.3, (env) => tombPlatform(env.era), { centre: [340, 21, 12], size: [40, 14, 55] }),
  P('tomb-quarry', 'آرامگاه ناتمام', 'The unfinished tomb', 'پانصد متر جنوب صفه: تنها بخشی از نقش بالایی کنده شده، شاه بی‌تاج و دو نگهبان طرح‌زده، و پیش آن معدن با بلوک‌های نیمه‌بریده؛ در هر دو حالت یکسان.',
    'Five hundred metres south of the terrace: only part of the upper register carved, the king without his crown and two guards roughed out, before it the quarry with its half-cut blocks; the same in both states.', [362, -5, 732], [40, 14, 40], ['tomb-land'], ['tomb-quarry.js'], 3.0, (env) => tombQuarry(env.era)),
  P('tomb-fittings', 'نرده‌ها و چراغ‌های آرامگاه‌ها', 'The rails and lights of the tombs', 'امروز نردهٔ شیشه‌ای و نورافکن‌ها؛ در حالت کامل منقل‌های مفرغی.', 'Today glass rails and floodlights; complete: bronze braziers.', [390, 30, 400], [240, 40, 800], ['tomb-court'], ['tomb-fittings.js'], 0.0, (env) => tombFittings(env.era), { centre: [366, 30, -5], size: [30, 10, 30] }),
];
