// The Tripylon (the Central Palace; part 7) as parts of the site's registry (src/parts.js has the contract; persepolis-site/parts.js appends these). Every part is built twice from one
// geometry, today and as built (env.era). The plan: tripylon-plan.js; every measurement and its source: PLAN.md "Part 7: the Tripylon".
import { tripylonGround } from './tripylon-ground.js';
import { tripylonPlatform } from './tripylon-platform.js';
import { tripylonStair } from './tripylon-stair.js';
import { tripylonSouth } from './tripylon-south.js';
import { tripylonFrames } from './tripylon-frames.js';
import { tripylonColumns } from './tripylon-columns.js';
import { tripylonHall } from './tripylon-hall.js';
import { tripylonInside } from './tripylon-inside.js';
import { tripylonShelter } from './tripylon-shelter.js';

const PLAN = 'src/scenes/persepolis-site/PLAN.md#part-7-the-tripylon', DATE = '2026-12-22', src = (f) => [PLAN, `src/scenes/persepolis-site/${f} (header)`];
const cost = (ms) => ({ ms, how: 'in the whole scene from its own near view (the dearer of the two eras), shown minus hidden, median of 31, day, 1280x800 dpr 1, preview machine under heavy load: rough', date: DATE });
const P = (id, fa, en, aFa, aEn, centre, size, needs, file, ms, build, frame) => ({ meta: { id, fa, en, about: { fa: aFa, en: aEn }, place: { centre, size }, needs, ...(frame ? { frame } : {}), sources: src(file), cost: cost(ms) }, build: (env) => build(env.era) });
const whole = { centre: [172, 6, 145], size: [80, 14, 74] };

export const TRIPYLON_PARTS = [
  P('tripylon-ground', 'پیرامون کاخ سه‌دروازه', 'The ground round the Tripylon', 'حیاط شنی جلوی پلکان شمالی و راه سرازیر شرقی به کوچهٔ حرم‌سرا، با راه چوبی، طناب‌ها و نورافکن‌ها؛ در حالت کامل کف کوبیده و منقل‌های مفرغی.',
    'The gravelled court before the northern stairway and the way down along the east to the street by the harem; timber walk, ropes, floodlights; complete: trodden plaster and bronze braziers.', [182.5, 1.4, 138], [62.4, 7.7, 79.3], [], 'tripylon-ground.js', 0.3, tripylonGround),
  P('tripylon-platform', 'کف و پای دیوارهای کاخ سه‌دروازه', 'The Tripylon\'s floors and footings', 'کف ایوان‌ها، تالار و حیاط درونی، اتاق‌های غربی و دیوارهای کوتاه گلی بازسازی‌شده، سکوهای نشستن، دیوار سنگ‌چین لبهٔ شرقی و سنگ‌های شکسته؛ در حالت کامل کف با اندود سرخ.',
    'The floors of porticoes, hall and inner courtyard, the western rooms with their restored low clay walls, benches, the dry-stone wall of the eastern edge and broken stones; complete: a red plaster floor.', [172.1, 1, 149.9], [80, 7.7, 74], ['tripylon-ground'], 'tripylon-platform.js', 0.3, tripylonPlatform, whole),
  P('tripylon-stair', 'پلکان شمالی کاخ سه‌دروازه', 'The Tripylon\'s northern stairway', 'پلکان دوسویه با نقش بزرگان پارسی و مادی که گفت‌وگوکنان و گل‌به‌دست بالا می‌روند، نگهبانان دو سوی لوح خالی، ابوالهول‌ها، نبرد شیر و گاو و ردیف کنگره‌ها.',
    'The double stairway with its Persian and Median nobles going up talking and holding flowers, guards either side of a blank panel, sphinxes, the lion on the bull and the stepped merlons.', [174.9, 1.9, 119.7], [34.3, 4.3, 19.2], ['tripylon-ground'], 'tripylon-stair.js', 0.8, tripylonStair),
  P('tripylon-south', 'پلکان جنوبی کاخ سه‌دروازه', 'The Tripylon\'s southern stairway', 'شش پله از حیاط درونی به دهلیز جنوبی: نه نگهبان بر بیرون هر جان‌پناه و خدمتکارانی با خوراک و ظرف بر درون آن.',
    'Six steps from the inner courtyard to the southern vestibule: nine guards outside each parapet, servants with food and vessels inside.', [192.3, 3.4, 164.9], [4.3, 2, 4.9], ['tripylon-platform'], 'tripylon-south.js', 0.2, tripylonSouth),
  P('tripylon-frames', 'سه درگاه کاخ سه‌دروازه', 'The Tripylon\'s three doorways', 'سه درگاه بزرگ که نام کاخ از آن‌هاست: شاه با چتر و همراهانش زیر نماد بالدار؛ و در شرق شاه بر تخت و ولیعهد پشت سرش، بر دوش بیست‌وهشت نمایندهٔ ملت‌ها.',
    'The three great doorways that give the building its name: the king under his parasol below the winged symbol; in the east the king enthroned, the prince behind him, carried by twenty-eight bearers of the peoples.', [186, 7.3, 137.9], [20.2, 9.1, 24.6], ['tripylon-platform'], 'tripylon-frames.js', 0.8, tripylonFrames),
  P('tripylon-columns', 'ستون‌های کاخ سه‌دروازه', 'The Tripylon\'s columns', 'امروز ته‌ستون‌های شکسته و تکه‌ای از سرستون؛ در حالت کامل چهار ستون تالار، چهار ستون دو ایوان و چهار ستون کوچک‌تر حیاط، با سرستون گاو دوسر.',
    'Today broken bases and a piece of a capital; complete: the hall\'s four columns, the porticoes\' four and the courtyard\'s four smaller ones, under double bulls.', [184, 8.1, 143.6], [34, 10.8, 46.1], ['tripylon-platform'], 'tripylon-columns.js', 0.7, tripylonColumns),
  P('tripylon-hall', 'کاخ سه‌دروازه (کامل)', 'The Tripylon as built', 'تنها در حالت کامل: دیوارهای خشتی اندوده، تالار چهارستونی، دو ایوان میان برج‌ها، نگهبان‌خانه‌ها، حیاط درونی، دهلیز و اتاق‌های غربی، سقف سدر، درهای دولنگه و کنگره‌ها. بلندی‌ها حدسی‌اند.',
    'Complete state only: plastered mud-brick walls, the four-columned hall, two porticoes between towers, guardrooms, the inner courtyard, vestibule and western rooms, cedar ceilings, two-leaved doors, merlons. Its heights are a judgement.', [171.7, 9.8, 151.8], [77, 14.7, 70.3], ['tripylon-frames', 'tripylon-columns'], 'tripylon-hall.js', 0.6, tripylonHall, whole),
  P('tripylon-shelter', 'سایبان‌های کاخ سه‌دروازه', 'The Tripylon\'s shelters', 'تنها امروز: سقف فلزی سفید بر پلکان شمالی و سقف کوچک‌تری بر درگاه شرقی، که نقش‌ها را از باران و آفتاب نگه می‌دارند.',
    'Today only: the white steel roof over the northern stairway and a smaller one over the eastern doorway, keeping rain and sun off the carvings.', [179.6, 5.6, 128.1], [49.5, 11.8, 46.4], ['tripylon-ground'], 'tripylon-shelter.js', 0.3, tripylonShelter),
  P('tripylon-inside', 'درون کاخ سه‌دروازه (کامل)', 'Inside the Tripylon as built', 'تنها در حالت کامل: فرش، چهارپایه‌ها، عودسوزها، صندوق‌ها، پرده‌ها و نوارهای رنگین؛ نوع هر چیز از یافته‌ها و نقش‌ها، جای آن گمان ما.',
    'Complete state only: a carpet, stools, censers, chests, hangings and painted bands; each of a kind attested by finds or reliefs, its place our judgement.', [182.4, 7.7, 139.3], [30, 10, 40], ['tripylon-hall'], 'tripylon-inside.js', 0.6, tripylonInside),
];
