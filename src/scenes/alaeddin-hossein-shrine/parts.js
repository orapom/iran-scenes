// The parts of the shrine of Sayyid Ala al-Din Husayn (contract: src/parts.js): each wraps a part module of this
// folder, with its names, what it covers, its box in the scene's frame (metres, plan.js), what it needs, where its facts
// are listed and its frame cost as last measured. The scene builds from this list, in this order.
import * as court from './court.js';
import * as front from './front.js';
import * as sides from './sides.js';
import * as minarets from './minarets.js';
import * as dome from './dome.js';
import * as hall from './hall.js';
import * as buildings from './buildings.js';
import * as roofline from './roofline.js';
import * as palms from './palms.js';
import * as visitors from './visitors.js';
import * as pigeons from './pigeons.js';
import * as city from './city.js';

const PLAN = 'src/scenes/alaeddin-hossein-shrine/PLAN.md';
const cost = (ms) => ({ ms, how: "in the whole scene's set view, shown minus hidden, day, 1280x800 dpr 2, a shared machine under load", date: '2026-12-22' });
const part = (mod, id, about, place, needs, src, ms) => ({ meta: { id, fa: mod.meta.name.fa, en: mod.meta.name.en, about, place, needs, sources: src.map((s) => `${PLAN}#${s}`), cost: cost(ms) }, build: (env) => mod.build(env.ctx) });

export const PARTS = [
  part(court, 'court', { fa: 'کف صحن و میدان، دو کانکس ورودی، سایبان، نرده و نیمکت‌ها.', en: 'The paving of the court and the square, the two entrance cabins, the canopy, fence and benches.' }, { centre: [0, 4.5, 0], size: [440, 9.6, 440] }, [], ['the-square'], 0.2),
  part(front, 'front', { fa: 'نمای ۲۸ متری با ایوان بزرگ، غرفه‌های دوطبقه، کتیبه‌ها و در طلا.', en: 'The 28 m front with the great iwan, two storeys of arches, the inscription panels and the gold doors.' }, { centre: [0, 6.3, 9.5], size: [28, 12.7, 7.6] }, ['court'], ['the-front'], 0.3),
  part(sides, 'sides', { fa: 'نماهای شرقی و غربی با ایوان کوچک و ترنج‌های کاشی.', en: 'The east and west faces with their smaller iwans and tiled medallions.' }, { centre: [0, 6.4, 1.2], size: [29.6, 12.9, 21] }, ['court'], ['the-side-faces'], 0.6),
  part(minarets, 'minarets', { fa: 'دو گلدستهٔ کاشی‌کاری با مأذنهٔ طلایی.', en: 'The two tiled minarets with their gilded balconies.' }, { centre: [0, 15, 12], size: [33.2, 30, 5.1] }, ['court'], ['minarets'], 0.7),
  part(dome, 'dome', { fa: 'گنبد آجرکاشی، ساقه و پایهٔ هشت‌ضلعی.', en: 'The dome of glazed brick, its drum and eight-sided base.' }, { centre: [0, 23, 0], size: [12.5, 22, 12.5] }, ['hall'], ['the-dome'], 0.5),
  part(hall, 'hall', { fa: 'نمای بیرونی شبستان‌های بزرگ پشت حرم و بام‌ها.', en: 'The great halls behind the shrine from outside, and the roofs.' }, { centre: [0, 13, -39], size: [56, 26.3, 102] }, ['court'], ['the-halls'], 0.9),
  part(buildings, 'buildings', { fa: 'مسجد گوشهٔ صحن، برج ساعت و مدرسهٔ قدیمی.', en: "The court's corner mosque, the clock tower and the old seminary." }, { centre: [-4, 11.5, 8], size: [118, 23.1, 57] }, ['court'], ['round-the-court'], 0.2),
  part(roofline, 'roofline', { fa: 'نوشتهٔ سلام و ریسهٔ چراغ‌ها.', en: 'The greeting in red letters and the strings of lamps.' }, { centre: [0, 21, 6], size: [26, 19, 14] }, ['front', 'dome', 'minarets'], ['over-the-roof'], 0.2),
  part(palms, 'palms', { fa: 'نخل‌های گلدانی، سرو و کاج و گلدان‌ها.', en: 'Palms in tubs, cypresses, pines and urns.' }, { centre: [0, 5, 20], size: [120, 11, 180] }, ['court'], ['the-square'], 0.4),
  part(visitors, 'visitors', { fa: 'زائران صحن و میدان.', en: 'Visitors in the court and the square.' }, { centre: [2, 0.9, 6], size: [62, 1.8, 134] }, ['court'], ['the-square'], 0.6),
  part(pigeons, 'pigeons', { fa: 'کبوترهای بام و صحن.', en: 'Pigeons on the eaves and in the court.' }, { centre: [0, 18, 6], size: [60, 36, 60] }, [], ['over-the-roof'], 0.1),
  part(city, 'city', { fa: 'خانه‌های محله و کوه‌های دور شیراز.', en: "The quarter's houses and the far mountains." }, { centre: [0, 5, 0], size: [430, 11, 430] }, [], ['surroundings'], 0.4),
];
