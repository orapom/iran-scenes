// The parts of Persepolis as a whole site (src/parts.js has the contract): each wraps an existing part module as it
// is, with its names, what it covers, its place in the site frame (centre and size of its bounding box as built,
// measured 20 Dec 2026; metres: +x east, +y up, -z north; the origin on the stairway's top landing; y from the plain
// or the floor it stands on, not its buried footings; `frame`, if given, the box the viewer opens on), what it cannot stand without, where its facts are listed, and its frame
// cost as last measured. The scene (persepolis-site.js) builds from this list, in this order, and adds them in it.
//
// build(env) gets env = { M (the wall, top and step stone), groundMat (the terrace's earth), SUN (toward the sun),
// lamps: { defs, masts } (the floodlights and the mast lamps, already baked into the stone's night wash) }.
//
// cost: the frame time this part adds when shown alone in the viewer (?part=<id>&solo=1, framed to fit, day): the
// median frame with it shown minus with it hidden, 1280x800 at device pixel ratio 2, headless Chrome on the preview
// machine (slower than the M3 Pro budget; frame() is timed to 0.1 ms). Measure again with
// ~/p/iran-scenes-work/persepolis-site/cost-parts.mjs <port> <id>  (WHOLE for the whole scene at its default view).
import { Group, Mesh, SphereGeometry, CylinderGeometry, MeshBasicMaterial, MeshStandardMaterial } from 'three';
import { freshMats } from './complete-parapet.js';
import { torches, TORCH_POS } from './complete-light.js';
import { ST, toSite } from './frame.js';
import { lampU } from './stone.js';
import { terrace } from './terrace.js';
import { greatStairway } from './stair.js';
import { ground } from './ground.js';
import { trees } from './trees.js';
import { furniture } from './furniture.js';
import { town } from './town.js';
import { people } from './people.js';
import { peopleAsBuilt } from './people-asbuilt.js';
import { gate } from './gate.js';
import { APADANA_PARTS } from './apadana.js';
import { TACHARA_PARTS } from './tachara.js';
import { HUNDRED_PARTS } from './hundred.js';
import { HADISH_PARTS } from './hadish.js';
import { TRIPYLON_PARTS } from './tripylon.js';
import { TREASURY_PARTS } from './treasury.js';
import { TOMB_PARTS } from './tombs.js';
import { GARRISON_PARTS } from './garrison.js';
import { FORT_PARTS } from './fortress.js';
import { COURT_PARTS } from './courts.js';
import { AROUND_PARTS } from './around.js';
import { terraceSoil } from './terrace-soil.js';

const PLAN = 'src/scenes/persepolis-site/PLAN.md';
const MEASURED = '2026-12-20';
const cost = (ms) => ({ ms, how: 'alone (solo), framed to fit, shown minus hidden, day, 1280x800 dpr 2, preview machine', date: MEASURED });

const intact = (env) => env.era === 'complete';
const masonry = (env) => intact(env) ? (env.cutStone ??= freshMats()) : env.M;
const absent = (name) => { const g = new Group(); g.name = name; return g; };

export const PARTS = [
  {
    meta: { id: 'stair', fa: 'پلکان بزرگ', en: 'The Great Stairway',
      about: { fa: 'پلکان دوطرفهٔ برگشتی در فرورفتگی دیوار: ۶۳ و ۴۸ پله در هر بال، پاگردها، جان‌پناه‌ها و کنگره‌ها، با پوشش چوبی امروز؛ در حالت کامل همهٔ پله‌ها سالم و تیز و جان‌پناه‌ها با همهٔ کنگره‌ها.',
        en: 'The double reversed stair in its niche: 63 and 48 steps a flight, the landings, parapets and merlons, with today\'s timber covers; complete: every step whole and sharp, the parapets whole with all their merlons.' },
      place: { centre: [0, -5.4, 0], size: [41, 12.8, 75] }, needs: ['front'],
      sources: [`${PLAN}#complete-west`, `${PLAN}#part-1-the-west-front-and-the-great-stairway-built`, 'src/scenes/persepolis-site/stair.js (header)'],
      cost: cost(1.0) },
    build: (env) => greatStairway(masonry(env), intact(env)),
  },
  {
    meta: { id: 'front', fa: 'دیوار و نمای غربی صفه', en: 'The terrace wall and west front',
      about: { fa: 'دیوار نگهبان صفه گرداگرد آن: سنگ‌چین تراشیدهٔ نمای غربی با رج‌ها و جای بست‌ها، و روی صفه با خاک و سنگ؛ در حالت کامل رج‌ها سالم و جان‌پناه کنگره‌دار بر سراسر لبه.',
        en: 'The terrace\'s retaining wall all round: the fitted masonry of the west front in its courses with the clamp sockets, and the terrace top; complete: whole courses and the crenellated parapet along the whole edge.' },
      place: { centre: [167, -3.5, 65], size: [454, 16.5, 536] }, needs: [],
      sources: [`${PLAN}#complete-west`, `${PLAN}#the-terrace`, `${PLAN}#part-1-the-west-front-and-the-great-stairway-built`, 'src/scenes/persepolis-site/terrace.js (header)'],
      cost: cost(1.4) },
    build: (env) => terrace(masonry(env), terraceSoil(intact(env)), intact(env)),
  },
  {
    meta: { id: 'ground', fa: 'زمین و کوه رحمت', en: 'The ground and Kuh-e Rahmat',
      about: { fa: 'دشت مرودشت پای صفه، میدان سنگ‌فرش و خیابان ورودی، شن و بوته‌ها، و کوه رحمت پشت صفه از داده‌های ارتفاعی.',
        en: 'The plain at the foot of the terrace, the paved plaza and the entrance walk, gravel and scrub, and Kuh-e Rahmat behind it from elevation data.' },
      place: { centre: [1175, 325, 0], size: [3250, 750, 2400] }, needs: [],
      sources: [`${PLAN}#pass-4-additions-part-1`, 'src/scenes/persepolis-site/ground.js (header)', 'src/scenes/persepolis-site/dem.js'],
      cost: cost(7.4) },
    build: (env) => ground(intact(env)),
  },
  {
    meta: { id: 'trees', fa: 'درختان', en: 'The trees',
      about: { fa: 'کاج‌های الدار دو سوی خیابان ورودی و دور میدان، چند سرو، و باغ‌ها و کشتزارهای دور در دشت.',
        en: 'The eldar pines along the entrance walk and round the plaza, a few cypresses, and the far plantations and orchards on the plain.' },
      place: { centre: [-816, -6, 333], size: [1983, 20, 2324] }, needs: ['ground'],
      sources: ['src/scenes/persepolis-site/trees.js (header)', 'src/scenes/persepolis-site/trees3d.js'],
      cost: cost(1.0) },
    build: (env) => intact(env) ? absent('trees') : trees(env.SUN),
  },
  {
    meta: { id: 'furniture', fa: 'سایبان، تابلوها و نیمکت‌ها', en: 'The visitors\' things on the plaza',
      about: { fa: 'سایبان فلزی کنار پای پلکان، تابلوهای راهنما، نیمکت‌ها، سطل‌ها، پایه‌ها و طناب پای دیوار، و لبهٔ سنگی سنگ‌فرش.',
        en: 'The steel shelter by the stair\'s foot, information boards, benches, bins, the posts and rope along the wall foot, the paving\'s kerb.' },
      place: { centre: [-85.5, -10.6, 28.8], size: [183, 3, 130] }, needs: ['ground'],
      sources: ['src/scenes/persepolis-site/furniture.js (header)'],
      cost: cost(0.0) },
    build: (env) => intact(env) ? absent('furniture') : furniture(env.M),
  },
  {
    meta: { id: 'town', fa: 'مرودشت و روستاها', en: 'The town and villages',
      about: { fa: 'شهر مرودشت در مه دور، ۹ تا ۱۳ کیلومتر در جنوب غربی، و روستاهای نزدیک‌تر میان باغ‌هایشان.',
        en: 'Marvdasht in the far haze, 9-13 km to the south-west, and the nearer villages among their orchards.' },
      place: { centre: [-5232, 75, 3684], size: [11594, 255, 11708] }, needs: ['ground'],
      sources: ['src/scenes/persepolis-site/town.js (header)'],
      cost: cost(0.0) },
    build: (env) => intact(env) ? absent('town') : town(),
  },
  {
    meta: { id: 'gate', fa: 'دروازهٔ ملل', en: 'The Gate of All Nations',
      about: { fa: 'دروازهٔ ملل بالای پلکان: گاوهای غربی، گاوهای بالدار با سر انسان در شرق، ستون‌ها، پی دیوارها و راه چوبی امروز؛ در حالت کامل تالار سرپوشیده با دیوارهای خشتی اندوده (اندود سفید آهکی بیرون و سرخ اخرایی درون، با پاشنه و شیب ملایم و لبه‌های سوده)، سقف چوبی، درها و منقل‌های آتش.',
        en: 'The gate above the stair: the bulls of the west doorway, the winged man-bulls of the east, the columns, the wall footings and today\'s boardwalk; complete: the roofed hall, its plastered mud-brick walls (lime-white outside, red ochre inside, a plinth, a gentle batter, worn arrises), timber ceiling, doors and braziers.' },
      place: { centre: [62.5, 8.2, -22.5], size: [133, 16.6, 103] }, needs: ['front'],
      frame: { centre: [36.3, 8.2, -13.9], size: [44, 16.6, 44] },   // the room and its doorways, not the avenue east
      sources: [`${PLAN}#complete-west`, `${PLAN}#parts-to-build-next-in-order`, 'src/scenes/persepolis-site/gate.js (header)'],
      cost: cost(0.7) },
    build: (env) => gate(env.M, intact(env)),
  },
  {
    meta: { id: 'asbuilt-people', fa: 'مردم تخت‌جمشید کامل', en: 'The people of Persepolis as built',
      about: { fa: 'تنها در حالت کامل: نگهبانان پارسی و مادی در کنار درگاه‌ها و پلکان‌ها، چند درباری و خدمتکار در تالارها، گروهی هدیه‌آور در حیاط آپادانا و کاتبان خزانه؛ جامه‌ها از نقش‌ها، جای آنان گمان ما. تخت شاه خالی است.',
        en: 'Complete state only: Persian and Median guards at doorways and stairs, a few courtiers and attendants in the halls, a delegation in the court before the Apadana, scribes in the Treasury; dress after the reliefs, places our judgement. The king\'s seat stands empty.' },
      place: { centre: [190, 4, 110], size: [330, 14, 330] }, needs: ['apadana-platform'],
      sources: ['places/persepolis-site/NOTES.md#paint-furniture-and-people'],
      cost: cost(0.6) },
    build: (env) => peopleAsBuilt(env.era),
  },
  {
    meta: { id: 'people', fa: 'دیدارکنندگان', en: 'The visitors',
      about: { fa: 'گروه‌های کوچک دیدارکننده در خیابان ورودی، میدان، پله‌ها و پاگردها؛ شب تنها چند نفر می‌مانند.',
        en: 'Small groups of visitors on the entrance walk, the plaza, the flights and the landings; by night only a few remain.' },
      place: { centre: [-42.6, -5, 16.4], size: [116.5, 13.6, 98.7] }, needs: ['stair', 'ground'],
      sources: ['src/scenes/persepolis-site/people.js (header)'],
      cost: cost(0.0) },
    build: (env) => { const g = new Group(); g.name = 'people'; const day = intact(env) ? new Group() : people(false), night = intact(env) ? new Group() : people(true); night.visible = false; g.add(day, night); g.userData = { day, night }; return g; },
  },
  {
    meta: { id: 'lamps', fa: 'چراغ‌ها', en: 'The floodlights and lamp masts',
      about: { fa: 'نورافکن‌های پای دیوار و پلکان و چراغ‌های سدیمی روی دیرک‌ها گرد میدان؛ نورشان شب روی سنگ و زمین می‌افتد. در حالت کامل نه نورافکن هست نه دیرک: مشعل‌های پراکنده در سبدهای مفرغی روی پاگردهای پلکان و پشت جان‌پناه لبهٔ صفه (با اطمینان کم).',
        en: 'The floodlights at the foot of the wall and the stair, and the sodium lamps on masts round the plaza; by night they light the stone and the ground. Complete: no floodlights or masts, sparse torches in bronze cressets on the stair\'s landings and behind the terrace parapet (low confidence).' },
      place: { centre: [-35.6, -5.7, 21.7], size: [124, 12.2, 242] }, needs: ['front', 'ground'],
      sources: ['src/scenes/persepolis-site.js (the floodlights)', `${PLAN}#complete-west`, 'src/scenes/persepolis-site/complete-light.js (header)'],
      cost: cost(0.2) },
    // the housings in the ground and the heads on the masts (the light itself is baked into the stone's night wash)
    build: ({ era, lamps: { defs, masts } }) => {
      if (era === 'complete') {
        // The scene reads this same list for explore obstacles after building lamps.
        // no masts or floodlights: the torches on the stair's landings and along the parapet (complete-light.js); their
        // poles are the walk's posts (the braziers belong to the gate, also in its isolated view)
        masts.length = 0; masts.push(...TORCH_POS.map(([x, , z]) => [x, z]));
        const t = torches(); t.name = 'lamps'; return t;
      }
      const g = new Group(), m = new MeshBasicMaterial({ color: 0xffc27a, fog: true }), s = new SphereGeometry(0.12, 10, 6), poleMat = new MeshStandardMaterial({ color: 0x45474a, roughness: 0.5, metalness: 0.5 });
      const pole = new CylinderGeometry(0.06, 0.1, 8, 6);
      defs.forEach(([p], i) => { const mast = i >= defs.length - masts.length, h = new Mesh(s, m); h.position.copy(toSite(...p)); if (mast) h.scale.setScalar(2.4); g.add(h);
        if (mast) { const st = new Mesh(pole, poleMat); st.position.copy(toSite(p[0], ST.yPlain + 4, p[2])); st.castShadow = true; g.add(st); } });
      g.name = 'lamps'; lampU.fixtures = m; return g;
    },
  },
];

// part 3: the Apadana's parts (apadana.js), after the gate
PARTS.push(...APADANA_PARTS);
// part 4: the Tachara's parts (tachara.js)
PARTS.push(...TACHARA_PARTS);
// part 5: the Hall of a Hundred Columns, the Army Road and the Unfinished Gate (hundred.js)
PARTS.push(...HUNDRED_PARTS);
// part 6: the Hadish and the palaces D, G and H (hadish.js)
PARTS.push(...HADISH_PARTS);
// part 7: the Tripylon, the Central Palace (tripylon.js)
PARTS.push(...TRIPYLON_PARTS);
// part 8: the Treasury and the Harem, with the museum (treasury.js)
PARTS.push(...TREASURY_PARTS);
// part 9: the tombs on the mountain (tombs.js)
PARTS.push(...TOMB_PARTS);
// part 10: the rest of the terrace: the garrison and the Hall of Thirty-two Columns (garrison.js)
PARTS.push(...GARRISON_PARTS);
// and the fortifications in the north and the east (fortress.js)
PARTS.push(...FORT_PARTS);
// the courts and the smaller things (courts.js)
PARTS.push(...COURT_PARTS);
// what lies round the terrace (around.js)
PARTS.push(...AROUND_PARTS);

// the whole scene (no ?part), for the list's footer: frame ms at the default view, day, measured as the parts' costs
export const WHOLE = { ms: 6.4, how: 'the default view, day, 1280x800 dpr 2, preview machine', date: MEASURED };
