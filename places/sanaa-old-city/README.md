# «شهر قدیم صنعا» — Old City of Sanaa

- **Persian / English:** «شهر قدیم صنعا» / Old City of Sanaa (as in `src/places.js`); city «صنعا» / Sanaa
- **Province / country:** outside Iran; Yemen (`YE` in `src/places.js`)
- **Scene:** `src/scenes/sanaa-old-city.js` (placeholder); no parts folder `src/scenes/sanaa-old-city/` yet
- **Live:** not yet (will be https://orapom.github.io/iran-scenes/sanaa-old-city/ once built)
- **State:** not started. Only the shared placeholder scene file exists, untracked in git; `built` is not set in
  `src/places.js`.

## What it is
The Old City of Sanaa, in the mountains of Yemen, has been lived in for more than 2,500 years. Inside its old clay walls stand over 100 mosques, 12 baths and about 6,500 houses, many of them tower houses of several storeys in brown brick with white gypsum bands and stained-glass half-moon windows (qamariya). It is a UNESCO World Heritage Site since 1986.

شهر قدیم صنعا در کوهستان یمن بیش از ۲۵۰۰ سال مسکونی بوده است. درون باروی گلی کهن آن بیش از ۱۰۰ مسجد، ۱۲ گرمابه و حدود ۶۵۰۰ خانه هست که بسیاری خانه‌های برجی چندطبقه از آجر قهوه‌ای با نوارهای سفید گچی و پنجره‌های نیم‌دایره شیشه رنگی (قمریه) هستند. این شهر از ۱۹۸۶ در فهرست میراث جهانی یونسکو است.

## The viewpoint and why
Not chosen yet. The brief (`briefs/2026-12-15-task.md`) asks for the classic viewpoint most photos use: tower houses of brown brick with white gypsum bands, stained-glass qamariya windows, minarets, a walled garden, mountains; every house different, the gypsum patterns exact; shown as most photos do, without war damage in view unless the viewpoint truly has it. No reference photos have been collected yet.

The placeholder camera (generic, not of the place): position (0, 2, 10), looking at (0, 4, −40), fov 42°.

## How it is built
Nothing of the place is built. What exists:

| Part | File(s) | How |
|---|---|---|
| placeholder | `src/scenes/sanaa-old-city.js` | one flat 400 × 400 m `PlaneGeometry`, `MeshStandardMaterial` `#8a7f6a`, roughness 1, under the shared sky; camera (0, 2, 10) looking at (0, 4, −40), fov 42°; empty `label`, `flock`, `update` and `applyColors`; no `eras` export |
| loader | `src/view.js` (`LOADERS`) | `'sanaa-old-city'` entry, in the working tree only, not committed |

Rules for the build (repo standards for villages and cities): the real layout from a plan or aerial view (in SOURCES.md); real plant species; night lighting from night photos; people from `src/lib/people.js` with the right wardrobe. The brief's method: at least 40 photos (most not from Commons, day and night, wide and close), measure proportions and colours from the best day and night photo before modelling, build, log and fix the 10 biggest differences, compare again; the sun and moon fully in frame on desktop and phone.

## Day and night
Only the shared sky over the flat placeholder. Planned (brief): coloured qamariya windows glowing.

## Eras
`today` only (one state; no `eras` export).

## Known gaps
Everything: viewpoint, houses, minarets, garden, mountains, night, the Persian `label`. No reference photos and no plan yet; `ref` in `src/places.js` is empty.

## Frame time
Not measured yet.

## History of the place
UNESCO says Sanaa has been lived in for more than 2,500 years ([UNESCO: Old City of Sana'a](https://whc.unesco.org/en/list/385), as quoted in `src/places.js`; [Wikipedia: Old City of Sanaa](https://en.wikipedia.org/wiki/Old_City_of_Sanaa)). The oldest partly standing structure is the Ghumdan Palace (Wikipedia). The Great Mosque, of the 7th century, is one of the oldest mosques in the world, and the Bab al-Yaman gate is more than 1,000 years old (same source). Over 100 mosques and 6,000 houses were founded before the 11th century, though many tower houses standing today are later rebuildings (`src/places.js`, after UNESCO). The city's clay walls stand 9–14 m high (Wikipedia). Its quarters were each built around a mosque, a bath and an endowed garden (maqshama) (same source). It was inscribed as a World Heritage Site in 1986 (same source).

## Files here
- `SOURCES.md`: every reference image (none yet), and the sources used for the history. `refs/`: the local copies
  (git-ignored; `node tools/fetch-refs.mjs sanaa-old-city`).
- `NOTES.md`: measured facts and proportions with their sources.
- `CHANGELOG.md`: one entry per round of work. `briefs/`: the task brief of 2026-12-15. `reviews/`: none yet.
