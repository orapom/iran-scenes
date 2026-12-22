# «بندر سیراف» — Siraf

- **Persian / English:** «بندر سیراف» / Siraf (as in `src/places.js`); city «کنگان» / Kangan
- **Province / country:** Bushehr («بوشهر»), Iran; county Kangan
- **Scene:** `src/scenes/siraf.js` (placeholder); no parts folder `src/scenes/siraf/` yet
- **Live:** not yet (will be https://orapom.github.io/iran-scenes/siraf/ once built)
- **State:** not started. Only the shared placeholder scene file exists, untracked in git; `built` is not set in
  `src/places.js`.

## What it is
Siraf, on the Persian Gulf coast about 220 km south-east of Bushehr, was a Sasanian port and in the 9th and 10th centuries Iran's leading port for trade with India, East Africa and China. It declined after the earthquake of 977. Its ruins, the rock-cut graves and cisterns on the slopes of the valley behind it, lie around the small modern town of Bandar Siraf (formerly Taheri).

سیراف در کرانه خلیج فارس، حدود ۲۲۰ کیلومتری جنوب خاوری بوشهر، بندری ساسانی بود و در سده‌های سوم و چهارم هجری بزرگ‌ترین بندر بازرگانی ایران با هند، خاور آفریقا و چین. پس از زمین‌لرزه سال ۹۷۷ میلادی رو به افول رفت. ویرانه‌های آن و گورهای سنگی و آب‌انبارهای کنده در دامنه دره پشت آن، گرداگرد شهر کوچک امروزی بندر سیراف (طاهری پیشین) است.

## The viewpoint and why
Not chosen yet. The brief (`briefs/2026-12-15-task.md`) asks for the classic viewpoint most photos use: the rock-cut graves and cisterns on the slope of the Lir valley, stone ruins, the modern village and the Persian Gulf below. The same camera for both states. No reference photos have been collected yet.

The placeholder camera (generic, not of the place): position (0, 2, 10), looking at (0, 4, −40), fov 42°.

## How it is built
Nothing of the place is built. What exists:

| Part | File(s) | How |
|---|---|---|
| placeholder | `src/scenes/siraf.js` | one flat 400 × 400 m `PlaneGeometry`, `MeshStandardMaterial` `#8a7f6a`, roughness 1, under the shared sky; camera (0, 2, 10) looking at (0, 4, −40), fov 42°; empty `label`, `flock`, `update` and `applyColors`; no `eras` export |
| loader | `src/view.js` (`LOADERS`) | `'siraf'` entry, in the working tree only, not committed |

Rules for the build (repo standards for historic sites and reconstructions): a measured plan in NOTES.md; real inscriptions only; people from `src/lib/people.js`; each era documented here and its evidence (excavation plans, published reconstructions) in SOURCES.md; the same camera for both eras. The brief's method: at least 40 photos (most not from Commons, day and night, wide and close), measure proportions and colours from the best day and night photo before modelling, build, log and fix the 10 biggest differences, compare again; the sun and moon fully in frame on desktop and phone.

## Day and night
Only the shared sky over the flat placeholder. Planned: the modern village's lights from night photos (today); oil lamps and moonlight only (complete).

## Eras
Planned: `today` / `complete`, same camera (the brief follows the shared eras brief).
- `today`: the ruins, rock-cut graves and cisterns, the modern village and the sea.
- `complete`: the 9th–10th-century port: multi-storey plastered stone houses with carved stucco, the congregational mosque by the shore, the bazaar and sewn-plank dhows in the bay. Evidence still to be collected and listed in SOURCES.md (the excavation reports and plans of the 1960s–70s, the studies named below).

## Known gaps
Everything, in both states: viewpoint, terrain of the valley, graves and cisterns, ruins, village, sea, night, the Persian `label`. No reference photos and no plan yet; `ref` in `src/places.js` is the Commons category `Siraf` (not yet looked through).

## Frame time
Not measured yet.

## History of the place
Siraf began as a Sasanian port; the congregational mosque was built over a Sasanian fort (`src/places.js`; [Persian Wikipedia: سیراف](https://fa.wikipedia.org/wiki/%D8%B3%DB%8C%D8%B1%D8%A7%D9%81)), and a 2020 study suggests a first phase as early as the 2nd century BC (site work's log). Excavations in the 1960s and 1970s found ivory from East Africa, stone from India and lapis from Afghanistan ([Wikipedia: Bandar Siraf](https://en.wikipedia.org/wiki/Bandar_Siraf)). The congregational mosque, one of the earliest in Iran, was a large rectangular building with a central courtyard on a raised podium, built in two phases (same source; the mosque is dated 803–825 in the site work's log). In the 9th century goods bound for China were shipped from Basra to Siraf and on via Oman and India; trade with China fell after a massacre of foreign merchants at Guangzhou in 878 (same source). The geographer Istakhri left the most detailed account of the town shortly before 950 (same source). An earthquake in 977 did serious damage, and the town declined under the Buyids and after them, though a great merchant still traded from Siraf as far as China in the early 12th century (same source). Over 16,000 finds from the excavations are in the British Museum (same source). The modern town, long called Taheri, took back the name Bandar Siraf in 2008 (same source).

## Files here
- `SOURCES.md`: every reference image (none yet), and the sources used for the history. `refs/`: the local copies
  (git-ignored; `node tools/fetch-refs.mjs siraf`).
- `NOTES.md`: measured facts and proportions with their sources.
- `CHANGELOG.md`: one entry per round of work. `briefs/`: the task brief of 2026-12-15. `reviews/`: none yet.
