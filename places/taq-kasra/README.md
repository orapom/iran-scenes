# «ایوان مدائن» — Taq Kasra

- **Persian / English:** «ایوان مدائن» / Taq Kasra (as in `src/places.js`); city «تیسفون» / Ctesiphon
- **Province / country:** outside Iran; Iraq (`IQ` in `src/places.js`)
- **Scene:** `src/scenes/taq-kasra.js` (placeholder); no parts folder `src/scenes/taq-kasra/` yet
- **Live:** not yet (will be https://orapom.github.io/iran-scenes/taq-kasra/ once built)
- **State:** not started. Only the shared placeholder scene file exists, untracked in git; `built` is not set in
  `src/places.js`.

## What it is
Taq Kasra, the Iwan of Ctesiphon, is the great brick arch that is all that stands of the Sasanian royal palace at Ctesiphon, the capital of the Parthian and Sasanian empires, near today's Salman Pak south of Baghdad. Its vault, about 37 m high, 26 m across and 50 m deep, built without centring, is one of the largest brick vaults of antiquity. Most of the building fell in a flood in 1888, and part of the arch collapsed in 2019.

طاق کسری یا ایوان مدائن، طاق آجری بزرگی است که تنها بازمانده کاخ شاهی ساسانیان در تیسفون، پایتخت اشکانیان و ساسانیان، نزدیک سلمان‌پاک کنونی در جنوب بغداد است. طاق آن با حدود ۳۷ متر بلندی، ۲۶ متر دهانه و ۵۰ متر ژرفا، که بی‌قالب ساخته شده، از بزرگ‌ترین طاق‌های آجری جهان باستان است. بیشتر بنا در سیل ۱۸۸۸ فرو ریخت و بخشی از طاق در ۲۰۱۹ ریزش کرد.

## The viewpoint and why
Not chosen yet. The brief (`briefs/2026-12-15-task.md`) asks for the classic viewpoint most photos use, the same camera for both states; old photos from before 1888 are to be searched too. No reference photos have been collected yet.

The placeholder camera (generic, not of the place): position (0, 2, 10), looking at (0, 4, −40), fov 42°.

## How it is built
Nothing of the place is built. What exists:

| Part | File(s) | How |
|---|---|---|
| placeholder | `src/scenes/taq-kasra.js` | one flat 400 × 400 m `PlaneGeometry`, `MeshStandardMaterial` `#8a7f6a`, roughness 1, under the shared sky; camera (0, 2, 10) looking at (0, 4, −40), fov 42°; empty `label`, `flock`, `update` and `applyColors`; no `eras` export |
| loader | `src/view.js` (`LOADERS`) | `'taq-kasra'` entry, in the working tree only, not committed |

Rules for the build (repo standards for historic sites and reconstructions): a measured plan and elevation in NOTES.md; real inscriptions only; people from `src/lib/people.js`; each era documented here and its evidence in SOURCES.md; the same camera for both eras. The brief's method: at least 40 photos (most not from Commons, day and night, wide and close), measure proportions and colours from the best day and night photo before modelling, build, log and fix the 10 biggest differences, compare again; the sun and moon fully in frame on desktop and phone.

## Day and night
Only the shared sky over the flat placeholder. Planned: floodlighting from night photos (today, if photos show it); lamps and moonlight only (complete).

## Eras
Planned: `today` / `complete`, same camera (the brief follows the shared eras brief).
- `today`: the great parabolic brick vault with the surviving south wing, its blind arcades, cracks, repairs and recent collapses.
- `complete`: the Sasanian palace with both wings, stucco and colour, the curtain, and gardens toward the Tigris. Evidence (photos from before 1888, excavation plans, published reconstructions) still to be collected and listed in SOURCES.md.

## Known gaps
Everything, in both states: viewpoint, vault, wing, arcades, ground, the complete palace, night, the Persian `label`. No reference photos and no plan yet; `ref` in `src/places.js` is empty.

## Frame time
Not measured yet.

## History of the place
Ctesiphon was a royal capital of the Iranian empires for over eight hundred years, under the Parthians and the Sasanians, and grew into a great city merging with Seleucia across the Tigris ([Wikipedia: Ctesiphon](https://en.wikipedia.org/wiki/Ctesiphon)). The date of the Taq Kasra is not known: some credit it to Shapur I (242–272), others to Khosrow I after his campaign of 540 ([Wikipedia: Taq Kasra](https://en.wikipedia.org/wiki/Taq_Kasra); `src/places.js`). The bricks of the vault were laid leaning about 18° from the vertical against the back wall, so that it could be built without centring (Wikipedia: Taq Kasra). Ctesiphon fell to the Arabs in 637 and was empty by the end of the 8th century, when Baghdad took its place (Wikipedia: Ctesiphon). In the early 10th century the caliph al-Muktafi took bricks from the palace for a palace in Baghdad; the arch inspired a famous Arabic poem by al-Buhturi in the 9th century and a Persian one by Khaqani in the 12th (Wikipedia: Taq Kasra). A flood in 1888 destroyed the greater part of the building, and on 7 March 2019 a partial collapse damaged it again, two years after a restoration had been finished (same source).

## Files here
- `SOURCES.md`: every reference image (none yet), and the sources used for the history. `refs/`: the local copies
  (git-ignored; `node tools/fetch-refs.mjs taq-kasra`).
- `NOTES.md`: measured facts and proportions with their sources.
- `CHANGELOG.md`: one entry per round of work. `briefs/`: the task brief of 2026-12-15. `reviews/`: none yet.
