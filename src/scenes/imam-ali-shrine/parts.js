// The parts of the Imam Ali shrine (src/parts.js has the contract): each wraps a part module of this folder as it is,
// with its names, what it covers, its box in the site frame (metres: +x east, +y up, -z north, the origin at the
// centre of the tomb chamber on the courtyard floor; measured from the built part), what it cannot stand without,
// where its facts are listed and its frame cost as last measured. The scene builds from this list, in this order.
import * as court from './court.js';
import * as arcades from './arcades.js';
import * as gates from './gates.js';
import * as clock from './clock.js';
import * as block from './block.js';
import * as sideHalls from './side-halls.js';
import * as mosque from './mosque.js';
import * as front from './front.js';
import * as dome from './dome.js';
import * as riwaq from './riwaq.js';
import * as rawda from './rawda.js';
import * as zarih from './zarih.js';
import * as city from './city.js';
import * as gateOuter from './gate-outer.js';
import * as northHalls from './north-halls.js';
import * as roofs from './roofs.js';
import * as fatimah from './sahn-fatimah.js';
import * as canopies from './canopies.js';
import * as lamps from './lamps.js';
import * as umbrellas from './umbrellas.js';
import * as furniture from './furniture.js';
import * as visitors from './visitors.js';
import * as pigeons from './pigeons.js';

const PLAN = 'src/scenes/imam-ali-shrine/PLAN.md';
const cost = (ms, date = '2026-12-22') => ({ ms, how: "in the whole scene's set view, shown minus hidden (median of 7 runs), day, 1280x800 dpr 2, a shared machine under load", date });
const wrap = (mod) => (env) => mod.build(env.ctx);

export const PARTS = [
  { meta: { id: 'court', fa: 'کف صحن و سکو', en: 'Courtyard floor and platform',
    about: { fa: 'کف مرمر صحن، سکوی یک‌متری جلوی ایوان طلا با دیوارک و نردهٔ نقره و پله‌ها، و زمین بیرون رواق‌ها.', en: 'The marble courtyard, the 1 m platform before the gold iwan with its low wall, silver rail and steps, and the ground outside.' },
    place: { centre: [12, 0.9, 0], size: [300, 1.8, 300] }, frame: { centre: [12, 0.9, 0], size: [80, 2, 85] }, needs: [], sources: [`${PLAN}#the-courtyard`, `${PLAN}#the-platform`], cost: cost(0.1) }, build: wrap(court) },
  { meta: { id: 'arcades', fa: 'رواق‌های دوطبقهٔ صحن', en: 'The courtyard arcades',
    about: { fa: 'چهار ضلع دوطبقهٔ کاشی‌کاری صحن با ایوانچه‌ها، حجره‌های پشت آن‌ها و غرفه‌های طبقهٔ بالا.', en: 'The four tiled two-storey sides of the courtyard with their iwans, the rooms behind and the upper galleries.' },
    place: { centre: [13.2, 6.15, 0], size: [92.5, 12.3, 99.8] }, needs: ['court'], sources: [`${PLAN}#the-courtyard`, `${PLAN}#the-arcades`], cost: cost(0.5) }, build: wrap(arcades) },
  { meta: { id: 'gates', fa: 'درهای صحن', en: 'The courtyard gates',
    about: { fa: 'ایوان‌های بلند میان ضلع‌های شرقی، جنوبی و شمالی با مقرنس، پنجرهٔ چوبی و دالان.', en: "The great iwans in the middle of the east, south and north sides, with muqarnas hoods, wooden windows and passages." },
    place: { centre: [25, 6.5, 0], size: [62, 13, 100] }, needs: ['arcades'], sources: [`${PLAN}#gates`], cost: cost(0.1) }, build: wrap(gates) },
  { meta: { id: 'gate-outer', fa: 'سردرهای بیرونی', en: 'The gates from the street',
    about: { fa: 'سردر کاشی پنج در صحن از سوی خیابان، با پنجرهٔ چوبی و ازارهٔ سنگ سرخ.', en: 'The tiled portals of the five gates on the street side, with wooden windows and dark red marble below.' },
    place: { centre: [13, 6.3, -9], size: [100, 12, 121] }, needs: ['arcades', 'gates'], sources: [`${PLAN}#gates`], cost: cost(0.1) }, build: wrap(gateOuter) },
  { meta: { id: 'north-halls', fa: 'تالارهای شمالی', en: 'The northern halls',
    about: { fa: 'تالار گنبددار پشت ایوان شمالی، دو تالار ستون‌دار و دالان باب الطوسی، بر پایهٔ نقشه.', en: 'The domed hall behind the northern iwan, two halls of columns and the passage of Bab al-Tusi, after the plan.' },
    place: { centre: [12.7, 7, -45], size: [114.5, 15.5, 49] }, needs: ['gates'], sources: [`${PLAN}#the-northern-halls`], cost: cost(0.2) }, build: wrap(northHalls) },
  { meta: { id: 'clock', fa: 'برج ساعت', en: 'The clock tower',
    about: { fa: 'برج ساعت بالای باب الساعة: میلهٔ کاشی، ایوانک، چهار صفحهٔ ساعت و گنبدک طلا روی هشت ستون.', en: "The clock tower over Bab al-Sa'a: tiled shaft, gallery, four clock faces and a gilded cupola on eight columns." },
    place: { centre: [53.6, 19.3, 0], size: [5.6, 14, 5.6] }, needs: ['gates'], sources: [`${PLAN}#the-clock-tower`], cost: cost(0) }, build: wrap(clock) },
  { meta: { id: 'block', fa: 'بدنهٔ بیرونی حرم', en: 'The shrine block',
    about: { fa: 'نمای شمالی و جنوبی حرم با قاب‌های دوطبقه و ایوان بلند میانی، بال‌های شرقی، بام و کلاه‌فرنگی‌های آن.', en: 'The north and south faces with two storeys of arched panels and a great iwan each, the east wings, the roof and its kiosks.' },
    place: { centre: [-3.5, 7.5, 0], size: [42.6, 15, 41.6] }, needs: ['court'], sources: [`${PLAN}#the-shrine-block`], cost: cost(0.1) }, build: wrap(block) },
  { meta: { id: 'side-halls', fa: 'کفشداری‌های سکو', en: 'The side halls',
    about: { fa: 'دو تالار کاشی‌کاری دو سر سکو با پله‌های بالا رفتن به سکو و بام نرده‌دار.', en: 'The two tiled halls at the ends of the platform, with the steps up to it and their balustraded roofs.' },
    place: { centre: [24.3, 2.8, 0], size: [12.7, 5.6, 41.4] }, needs: ['court'], sources: [`${PLAN}#the-side-halls`], cost: cost(0.1) }, build: wrap(sideHalls) },
  { meta: { id: 'mosque', fa: 'مسجد الرأس', en: "Al-Ra's mosque",
    about: { fa: 'تالار مسجد الرأس در غرب حرم با بیست‌وچهار ستون.', en: "Al-Ra's mosque west of the shrine: a hall on twenty-four columns." },
    place: { centre: [-30.5, 6, 0], size: [28, 12.1, 41.2] }, needs: ['court'], sources: [`${PLAN}#al-ras-mosque`], cost: cost(0) }, build: (env) => mosque.buildOutside(env.ctx) },
  { meta: { id: 'mosque-in', fa: 'درون مسجد الرأس', en: "Al-Ra's mosque (inside)",
    about: { fa: 'تالار مسجد الرأس در غرب حرم با بیست‌وچهار ستون.', en: "Al-Ra's mosque west of the shrine: a hall on twenty-four columns." },
    place: { centre: [-30.5, 6, 0], size: [28, 12.1, 41.2] }, needs: ['mosque'], sources: [`${PLAN}#al-ras-mosque`], cost: cost(0) }, build: (env) => mosque.buildInside(env.ctx) },
  { meta: { id: 'roofs', fa: 'بام‌ها', en: 'The roofs',
    about: { fa: 'کانال‌های هوا، دستگاه‌های تهویه، نورگیرهای فیروزه‌ای و نردهٔ بام.', en: 'Air ducts, cooling units, turquoise skylight domes and rails on the roofs.' },
    place: { centre: [13, 13.5, 0], size: [103, 3.2, 100] }, needs: ['block', 'mosque', 'arcades'], sources: [`${PLAN}#the-roofs`], cost: cost(0.1) }, build: wrap(roofs) },
  { meta: { id: 'front', fa: 'ایوان طلا و مناره‌ها', en: 'The gold iwan and the minarets',
    about: { fa: 'نمای شرقی حرم: ایوان طلا با مقرنس نُه‌ردیفه، درهای نقره، و دو منارهٔ طلا.', en: 'The east front: the gold iwan with its nine-tier muqarnas, silver doors, and the two gold minarets.' },
    place: { centre: [21.2, 14.8, 0], size: [6.5, 29.7, 28.5] }, needs: ['court'], sources: [`${PLAN}#the-gold-iwan`, `${PLAN}#minarets`], cost: cost(0.8) }, build: wrap(front) },
  { meta: { id: 'dome', fa: 'گنبد طلا', en: 'The gold dome',
    about: { fa: 'گنبد پیازی طلا، کتیبهٔ لاجوردی پای آن، ساقهٔ دوازده‌پنجره و میلهٔ سر گنبد.', en: 'The gilded bulb, the blue band at its foot, the drum with twelve windows and the finial.' },
    place: { centre: [0, 22.1, 0], size: [17, 21, 17] }, needs: ['block'], sources: [`${PLAN}#the-dome`], cost: cost(0) }, build: wrap(dome) },
  { meta: { id: 'riwaq', fa: 'رواق‌های گرد حرم', en: 'The riwaqs',
    about: { fa: 'رواق‌های چهارسوی حرم از درون: ازارهٔ مرمر، آینه‌کاری دیوار و سقف، لوسترها.', en: 'The riwaqs round the tomb chamber inside: marble dado, mirror work on walls and ceilings, chandeliers.' },
    place: { centre: [0.85, 4.7, 0], size: [31.5, 9.5, 30.7] }, needs: [], sources: [`${PLAN}#the-riwaqs`], cost: cost(0.6) }, build: wrap(riwaq) },
  { meta: { id: 'rawda', fa: 'حرم مطهر (روضه)', en: 'The tomb chamber',
    about: { fa: 'حرم مطهر از درون: مربع ۱۳ متری، آینه‌کاری، گوشه‌سازی، ساقه و گنبد درونی، لوستر بزرگ.', en: 'The tomb chamber inside: a 13 m square, mirror work, the squinches, drum and inner dome, the great chandelier.' },
    place: { centre: [0, 11.75, 0], size: [16.5, 23.5, 16.5] }, needs: [], sources: [`${PLAN}#the-tomb-chamber`], cost: cost(0) }, build: wrap(rawda) },
  { meta: { id: 'zarih', fa: 'ضریح', en: 'The zarih',
    about: { fa: 'ضریح نقره و طلا (۱۹۴۲): ۶٫۳۵ در ۵٫۱۰ متر، ۴ متر بلند، هفده پنجرهٔ مشبک و تاج طلا.', en: 'The silver and gold zarih (1942): 6.35 x 5.10 m, 4 m high, seventeen grilled windows and the gold crown.' },
    place: { centre: [0, 2.05, 0], size: [7.36, 4.1, 6.15] }, needs: ['rawda'], sources: [`${PLAN}#the-zarih`], cost: cost(1) }, build: wrap(zarih) },
  { meta: { id: 'lamps', fa: 'چراغ‌ها', en: 'Lamps',
    about: { fa: 'نورافکن‌های لبهٔ بام رواق‌ها.', en: 'The floodlights along the coping of the arcades.' },
    place: { centre: [13, 12.4, 0], size: [76, 0.4, 83] }, needs: ['court'], sources: [`${PLAN}#night`], cost: cost(0.1) }, build: wrap(lamps) },
  { meta: { id: 'umbrellas', fa: 'چترهای صحن', en: 'The courtyard umbrellas',
    about: { fa: 'چترهای بزرگ تاشوی سایبان صحن، بسته.', en: 'The great folding shade umbrellas of the courtyard, closed.' },
    place: { centre: [14, 9.3, 0], size: [57, 18.6, 65] }, needs: ['court'], sources: [`${PLAN}#umbrellas`], cost: cost(0.2) }, build: wrap(umbrellas) },
  { meta: { id: 'furniture', fa: 'اثاث صحن', en: 'Courtyard furniture',
    about: { fa: 'نرده‌های فلزی، پنکه‌های پایه‌دار، چترهای کوچک بسته و قفسه‌های کتاب.', en: 'Steel barriers, standing fans, small folded parasols and low bookshelves.' },
    place: { centre: [14, 1.9, 0], size: [72, 3.9, 82] }, needs: ['court'], sources: ['places/imam-ali-shrine/SOURCES.md'], cost: cost(0.1) }, build: wrap(furniture) },
  { meta: { id: 'visitors', fa: 'زائران', en: 'Pilgrims',
    about: { fa: 'زائران در صحن و رواق‌ها، از کتابخانهٔ مردم.', en: 'Pilgrims in the courtyard and the riwaqs, from the shared people library.' },
    place: { centre: [12, 0.9, 0], size: [78, 1.8, 83] }, needs: ['court'], sources: ['src/lib/people/README.md'], cost: cost(0.4) }, build: wrap(visitors) },
  { meta: { id: 'pigeons', fa: 'کبوترها', en: 'Pigeons',
    about: { fa: 'کبوترهای حرم بر لبهٔ بام‌ها و در پرواز.', en: 'The shrine pigeons on the roof edges and in flight.' },
    place: { centre: [12, 18, 0], size: [78, 20, 83] }, needs: [], sources: ['src/lib/birds/README.md'], cost: cost(0.1) }, build: wrap(pigeons) },
  { meta: { id: 'sahn-fatimah', fa: 'صحن حضرت فاطمه', en: 'Sahn Fatimah (outside)',
    about: { fa: 'نمای بیرونی صحن حضرت فاطمه در غرب: سردر، حیاط گود با حوض، ایوانچه‌ها و بال‌های دوطبقه.', en: 'The new court on the west from outside: its front, the sunken court with its pool, arcades and two-storey wings.' },
    place: { centre: [-188, 9, 0], size: [194, 19, 143] }, needs: [], sources: [`${PLAN}#sahn-fatimah`], cost: cost(0.3) }, build: wrap(fatimah) },
  { meta: { id: 'canopies', fa: 'سایبان‌های خیابان', en: 'Tent roofs over the streets',
    about: { fa: 'سایبان‌های چادری بزرگ در شمال، شرق و جنوب صحن.', en: 'The great tent roofs north, east and south of the enclosure.' },
    place: { centre: [14, 7, -18], size: [187, 14.5, 192] }, needs: [], sources: [`${PLAN}#surroundings`], cost: cost(0.1) }, build: wrap(canopies) },
  { meta: { id: 'city', fa: 'شهر پیرامون', en: 'The city around',
    about: { fa: 'پس‌زمینهٔ شهر نجف پشت دیوارهای صحن.', en: 'The backdrop of Najaf over the courtyard walls.' },
    place: { centre: [0, 20, 0], size: [1600, 40, 1600] }, frame: { centre: [0, 15, 0], size: [400, 30, 400] }, needs: [], sources: [`${PLAN}#surroundings`], cost: cost(0.3) }, build: wrap(city) },
];
