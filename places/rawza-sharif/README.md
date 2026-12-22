# «روضهٔ شریف» — Blue Mosque (Rawza-e Sharif)

- **Persian / English:** «روضهٔ شریف» / Blue Mosque (Rawza-e Sharif) (as in `src/places.js`); city «مزار شریف» / Mazar-i-Sharif
- **Province / country:** outside Iran; Afghanistan (`AF` in `src/places.js`)
- **Scene:** `src/scenes/rawza-sharif.js` (placeholder); no parts folder `src/scenes/rawza-sharif/` yet
- **Live:** not yet (will be https://orapom.github.io/iran-scenes/rawza-sharif/ once built)
- **State:** not started. Only the shared placeholder scene file exists, untracked in git; `built` is not set in
  `src/places.js`.

## What it is
The Rawza-e Sharif, or Blue Mosque, is the shrine and mosque in the middle of Mazar-i-Sharif, the city that takes its name from it ("the noble shrine"). A tradition places the tomb of Ali here. The present building, with its twin domes and deep blue and turquoise tilework, was raised by the Timurid ruler of Herat, Sultan Husayn Bayqara, in 1480–81, in the Persianate Timurid tradition. Its white marble yard is famous for flocks of white pigeons and for the Nowruz celebrations.

روضهٔ شریف یا مسجد کبود، زیارتگاه و مسجدی در میانه شهر مزار شریف است و شهر نام خود را از آن گرفته است. بنا بر روایتی آرامگاه علی (ع) در این‌جاست. بنای کنونی با گنبدهای دوقلو و کاشی‌کاری کبود و فیروزه‌ای را سلطان حسین بایقرا، فرمانروای تیموری هرات، در سال‌های ۱۴۸۰ و ۱۴۸۱ میلادی در سنت معماری تیموری ایرانی ساخت. صحن مرمرین سفید آن به کبوترهای سفید و جشن نوروز شهره است.

## The viewpoint and why
Not chosen yet. The brief (`briefs/2026-12-15-task.md`) asks for the classic viewpoint most photos use: deeply coloured turquoise and blue tilework, twin domes, portals, the white marble yard and the flocks of white pigeons. No reference photos have been collected yet.

The placeholder camera (generic, not of the place): position (0, 2, 10), looking at (0, 4, −40), fov 42°.

## How it is built
Nothing of the place is built. What exists:

| Part | File(s) | How |
|---|---|---|
| placeholder | `src/scenes/rawza-sharif.js` | one flat 400 × 400 m `PlaneGeometry`, `MeshStandardMaterial` `#8a7f6a`, roughness 1, under the shared sky; camera (0, 2, 10) looking at (0, 4, −40), fov 42°; empty `label`, `flock`, `update` and `applyColors`; no `eras` export |
| loader | `src/view.js` (`LOADERS`) | `'rawza-sharif'` entry, in the working tree only, not committed |

Rules for the build (brief and repo standards for holy sites): exact and respectful; visitors only as small, modest figures far off, from `src/lib/people.js`, with no faces; no holy person depicted; inscriptions only as verified text in a freely licensed font (each with its source in NOTES.md) or plain bands too small to read; no political banners or portraits; pigeons and birds from `src/lib/birds.js` presets; a measured plan in NOTES.md before modelling. The brief's method: at least 40 photos (most not from Commons, day and night, wide and close), measure proportions and colours from the best day and night photo before modelling, build, log and fix the 10 biggest differences, compare again; the sun and moon fully in frame on desktop and phone.

## Day and night
Only the shared sky over the flat placeholder. Planned (brief): real lighting from night photos, polished marble reflections.

## Eras
`today` only (one state; no `eras` export).

## Known gaps
Everything: viewpoint, domes, portals, tilework, yard, pigeons, visitors, night, the Persian `label`. No reference photos and no plan yet; `ref` in `src/places.js` is empty.

## Frame time
Not measured yet.

## History of the place
The earliest surviving source placing Ali's burial in Balkh dates from the 12th century; most Shia hold that he is buried in Najaf ([Wikipedia: Mausoleum of Imam Ali](https://en.wikipedia.org/wiki/Mausoleum_of_Imam_Ali); [Persian Wikipedia: مسجد کبود (مزار شریف)](https://fa.wikipedia.org/wiki/%D9%85%D8%B3%D8%AC%D8%AF_%DA%A9%D8%A8%D9%88%D8%AF_(%D9%85%D8%B2%D8%A7%D8%B1_%D8%B4%D8%B1%DB%8C%D9%81))). The Seljuk sultan Sanjar built the first shrine here in 1136; it was destroyed in the Mongol invasion of 1220 (Wikipedia; `src/places.js`). In the 15th century the Timurid ruler Sultan Husayn Bayqara had it rebuilt, in 1480–81 according to the map's note, with his minister Ali-Shir Nava'i (`src/places.js`; Wikipedia). Later rulers repaired and endowed it, and a Shaybanid emir built a dome (Wikipedia). In the 1860s the Afghan emir Sher Ali Khan was buried there, and a renovation of the whole complex was planned in 1910 (same source). The shrine is the centre of the Nowruz celebrations of northern Afghanistan (Persian Wikipedia).

## Files here
- `SOURCES.md`: every reference image (none yet), and the sources used for the history. `refs/`: the local copies
  (git-ignored; `node tools/fetch-refs.mjs rawza-sharif`).
- `NOTES.md`: measured facts and proportions with their sources.
- `CHANGELOG.md`: one entry per round of work. `briefs/`: the task brief of 2026-12-15. `reviews/`: none yet.
