// The Treasury and the Harem (part 8) as parts of the site's registry (src/parts.js has the contract; persepolis-site/parts.js appends these). Every part is built twice from one plan, today
// and as built (env.era). The plan: treasury-plan.js; every measurement and its source: PLAN.md "Part 8: the Treasury and the Harem".
import { treasuryGround } from './treasury-ground.js';
import { treasuryWalls } from './treasury-walls.js';
import { treasuryColumns } from './treasury-columns.js';
import { treasuryRelief } from './treasury-relief.js';
import { treasuryFrames } from './treasury-frames.js';
import { treasuryMuseum } from './treasury-museum.js';
import { treasuryHall } from './treasury-hall.js';
import { haremInside } from './harem-rooms.js';
import { treasuryStores } from './treasury-stores.js';
import { streetRooms } from './street-rooms.js';

const PLAN = 'src/scenes/persepolis-site/PLAN.md#part-8-the-treasury-and-the-harem', DATE = '2026-12-22', src = (f) => [PLAN, `src/scenes/persepolis-site/${f} (header)`];
const cost = (ms) => ({ ms, how: 'in the whole scene from its own near view (the dearer of the two eras), shown minus hidden, median of 31, day, 1280x800 dpr 1, preview machine under heavy load: rough', date: DATE });
const P = (id, fa, en, aFa, aEn, centre, size, needs, file, ms, build, frame) => ({ meta: { id, fa, en, about: { fa: aFa, en: aEn }, place: { centre, size }, needs, ...(frame ? { frame } : {}), sources: src(file), cost: cost(ms) }, build });
const all = { centre: [228, 1.5, 205], size: [200, 12, 190] }, wing = { centre: [246, 1, 216], size: [60, 10, 90] };

export const TREASURY_PARTS = [
  P('treasury-ground', 'زمین خزانه و حرم‌سرا', 'The ground of the Treasury and the harem', 'کف اتاق‌ها، حیاط‌ها و کوچه‌ها در گودی جنوب شرقی صفه، دیوار سنگی نگهدار غربی، کاج‌ها و سروهای کنار موزه، طناب‌ها و نورافکن‌ها؛ در حالت کامل کف سرخ خزانه و منقل‌های مفرغی.',
    'The floors, courts and streets in the low south-eastern part of the terrace, the stone wall holding the higher ground, the museum\'s pines and cypresses, ropes, floodlights; complete: the Treasury\'s red floors, bronze braziers.', [220.5, 5.2, 208.2], [314.1, 19, 238.6], ['front', 'hadish-south'], 'treasury-ground.js', 1.1, (env) => treasuryGround(env.era, env.SUN)),
  P('treasury-walls', 'پی دیوارهای خزانه و حرم‌سرا', 'The footings of the Treasury and the harem', 'تنها امروز: پی کوتاه دیوارهای خشتی با پوشش گرد کاهگلی: تالارها، انبارها و راهروهای خزانه، اتاق‌های خدمه و بال غربی حرم‌سرا.',
    'Today only: the low mud-brick footings under their rounded caps of straw-tempered earth: the Treasury\'s halls, stores and corridors, the harem\'s service rooms and west wing.', [226.8, -3.2, 207.3], [264.3, 2.8, 214.2], ['treasury-ground'], 'treasury-walls.js', 1.0, (env) => treasuryWalls(env.era), all),
  P('treasury-columns', 'ستون‌های خزانه و حرم‌سرا', 'The columns of the Treasury and the harem', 'بیش از سیصد پایه‌ستون سنگی گرد بر پاسنگ چهارگوش؛ در حالت کامل ستون‌های چوبی با اندود رنگین لوزی، آبی و سرخ و سفید.',
    'More than three hundred stone bases, a round torus on a square plinth; complete: wooden columns in a shell of plaster painted with blue, red and white lozenges.', [228.4, 0.7, 207.2], [246, 9.9, 201.4], ['treasury-ground'], 'treasury-columns.js', 0.5, (env) => treasuryColumns(env.era), all),
  P('treasury-relief', 'نقش بار عام خزانه', 'The Treasury\'s audience reliefs', 'شاه بر تخت، ولیعهد پشت سرش، دو عودسوز و مردی که با احترام خم شده؛ نقش شرقی هنوز سر جای خود زیر سرپناه است، نقش جنوبی در موزهٔ ملی؛ در حالت کامل هر دو در ایوان‌های حیاط شمالی.',
    'The king enthroned, the prince behind him, two censers, an officer bowing: the eastern relief still in its place under a shelter, the southern in the national museum; complete: both in the porticoes of the northern court.', [320, -1.4, 165.3], [19.1, 4.1, 21.4], ['treasury-ground'], 'treasury-relief.js', 2.4, (env) => treasuryRelief(env.era)),
  P('treasury-frames', 'درگاه‌ها و پنجره‌های حرم‌سرا', 'The harem\'s stone doorways and windows', 'چهار درگاه نقش‌دار تالار اصلی: شاه زیر چتر، شاه با مگس‌پران، پهلوان و شیر، پهلوان و هیولای شاخ‌دار؛ دو درگاه نگهبان‌خانه، چهار پنجره، دوازده تاقچه و دو جرز بلند ایوان.',
    'The main hall\'s four carved doorways: the king under the parasol, the king under the fly-whisk, the hero with a lion and with a horned monster; the guardrooms\' two, four windows, twelve niches, the portico\'s two tall antae.', [235.2, 0.7, 189.4], [28.1, 8, 33.2], ['treasury-ground'], 'treasury-frames.js', 1.6, (env) => treasuryFrames(env.era)),
  P('treasury-museum', 'موزهٔ تخت جمشید (بخش اصلی حرم‌سرا)', 'The museum, the harem\'s main wing', 'بخش اصلی حرم‌سرا که در دههٔ ۱۳۱۰ بر پی خود بازسازی شد و امروز موزه است: ایوان هشت‌ستونی با چوب سرخ، تالار دوازده‌ستونی، راهروها و ویترین‌ها؛ در حالت کامل اندود خاکستری و چوب سدر.',
    'The harem\'s main wing, rebuilt on its foundations in the 1930s, the museum today: the portico of eight columns with its red timber, the hall of twelve, corridors, show cases; complete: grey-green plaster and cedar.', [245.9, 0.9, 215.9], [66.1, 9.1, 93.4], ['treasury-frames'], 'treasury-museum.js', 0.7, (env) => treasuryMuseum(env.era), wing),
  P('treasury-hall', 'خزانه و حرم‌سرا (کامل)', 'The Treasury and the harem as built', 'تنها در حالت کامل: دیوارهای خشتی خزانه با جرزها و تاقچه‌های سه‌پله‌ای، تالار نودونه‌ستون و صدستون انبار، دو حیاط، شیب‌راه بام؛ اتاق‌های خدمه و بال غربی حرم‌سرا با اتاق‌های ستون‌دار و تاقچه‌دار.',
    'Complete state only: the Treasury\'s mud-brick walls with their piers and stepped niches, the store halls of ninety-nine and a hundred columns, two courts, the ramp to the roof; the harem\'s service rooms and its west wing of niched, columned apartments.', [228.1, 1.7, 204.7], [266.9, 13.1, 219.5], ['treasury-columns'], 'treasury-hall.js', 1.2, (env) => treasuryHall(env.era), all),
  P('treasury-inside', 'درون حرم‌سرا (کامل)', 'Inside the harem as built', 'تنها در حالت کامل: درهای دولنگهٔ چوبی با میخ‌های زرین بر آستانهٔ سنگی، پرده‌ها، فرش‌ها، تخت‌ها، میزها، چهارپایه‌ها، عودسوزها، صندوق‌ها و ظرف‌ها در اتاق‌های ستون‌دار؛ نوع هر چیز از مدرک هم‌زمان، جای آن گمان ما.',
    'Complete state only: two-leaved wooden doors with gold-headed nails on stone sills, curtains, carpets, couches, tables, stools, censers, chests and vessels in the columned rooms; each of a kind sourced from the age, its place our judgement.', [228.1, 1.7, 204.7], [266.9, 13.1, 219.5], ['treasury-hall'], 'harem-rooms.js', 1.0, (env) => haremInside(env.era), all),
  P('court-street-rooms', 'دو اتاق سر خیابان حرم‌سرا (کامل)', 'The two rooms closing the street by the harem', 'تنها در حالت کامل: انبار خمره‌ها و غله و اتاق اجاق‌دار که سر شمالی خیابان میان حرم‌سرا و خزانه را بسته بودند.', 'Complete state only: the store of jars and grain and the room with a hearth that closed the northern end of the street between the harem and the Treasury.', [236.7, -1.2, 131.5], [9, 5, 11.5], ['treasury-hall'], 'street-rooms.js', 0.2, (env) => streetRooms(env.era), all),
  P('treasury-stores', 'انبارهای خزانه (کامل)', 'The Treasury\'s stores as built', 'تنها در حالت کامل: قفسه‌های ظرف سنگی و پارچه، هاون‌های سنگ سبز، توده‌های لوح گلی در بایگانی، صندوق‌ها، خمره‌ها و جنگ‌افزار؛ نوع هر چیز از یافته‌ها و نقش‌ها، جای آن گمان ما.',
    'Complete state only: shelves of stone vessels and cloth, green stone mortars, the heaps of clay tablets in the archive, chests, jars and arms; each of a kind attested by finds or reliefs, its place our judgement.', [298, -1.6, 166], [120, 3, 150], ['treasury-hall'], 'treasury-stores.js', 0.6, (env) => treasuryStores(env.era)),
];
