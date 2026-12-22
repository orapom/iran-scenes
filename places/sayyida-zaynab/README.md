# «حرم حضرت زینب (س)» — Sayyida Zaynab Shrine

- **Persian / English:** «حرم حضرت زینب (س)» / Sayyida Zaynab Shrine (as in `src/places.js`); city «دمشق» / Damascus
- **Province / country:** outside Iran; Syria (`SY` in `src/places.js`)
- **Scene:** `src/scenes/sayyida-zaynab.js` (placeholder); no parts folder `src/scenes/sayyida-zaynab/` yet
- **Live:** not yet (will be https://orapom.github.io/iran-scenes/sayyida-zaynab/ once built)
- **State:** not started. Only the shared placeholder scene file exists, untracked in git; `built` is not set in
  `src/places.js`.

## What it is
The Sayyida Zaynab shrine, in the town of that name just south of Damascus, holds by Twelver Shia tradition the tomb of Zaynab, daughter of Ali and Fatima and granddaughter of the Prophet. The present building dates from 1990: a square courtyard, a gilded dome and two tall minarets, with tilework by Iranian craftsmen. Since the 1980s it has been a main destination for Shia pilgrims, Iranians among them.

حرم حضرت زینب در شهرک زینبیه، اندکی جنوب دمشق، بنا بر روایت شیعیان دوازده‌امامی آرامگاه زینب، دختر علی (ع) و فاطمه (س) و نوه پیامبر است. بنای کنونی از ۱۹۹۰ است: صحنی چهارگوش، گنبدی طلایی و دو مناره بلند، با کاشی‌کاری هنرمندان ایرانی. از دهه ۱۹۸۰ میلادی از مقصدهای اصلی زائران شیعه، از جمله ایرانیان، بوده است.

## The viewpoint and why
Not chosen yet. The brief (`briefs/2026-12-15-task.md`) asks for the classic viewpoint most photos use: gold dome, two tall tiled minarets, blue Persian tilework, marble courtyard. No reference photos have been collected yet.

The placeholder camera (generic, not of the place): position (0, 2, 10), looking at (0, 4, −40), fov 42°.

## How it is built
Nothing of the place is built. What exists:

| Part | File(s) | How |
|---|---|---|
| placeholder | `src/scenes/sayyida-zaynab.js` | one flat 400 × 400 m `PlaneGeometry`, `MeshStandardMaterial` `#8a7f6a`, roughness 1, under the shared sky; camera (0, 2, 10) looking at (0, 4, −40), fov 42°; empty `label`, `flock`, `update` and `applyColors`; no `eras` export |
| loader | `src/view.js` (`LOADERS`) | `'sayyida-zaynab'` entry, in the working tree only, not committed |

Rules for the build (brief and repo standards for holy sites): exact and respectful; visitors only as small, modest figures far off, from `src/lib/people.js`, with no faces; no holy person depicted; inscriptions only as verified text in a freely licensed font (each with its source in NOTES.md) or plain bands too small to read; no political banners or portraits; pigeons and birds from `src/lib/birds.js` presets; a measured plan in NOTES.md before modelling. The brief's method: at least 40 photos (most not from Commons, day and night, wide and close), measure proportions and colours from the best day and night photo before modelling, build, log and fix the 10 biggest differences, compare again; the sun and moon fully in frame on desktop and phone.

## Day and night
Only the shared sky over the flat placeholder. Planned (brief): real lighting from night photos, glowing gold, polished marble reflections.

## Eras
`today` only (one state; no `eras` export).

## Known gaps
Everything: viewpoint, dome, minarets, tilework, courtyard, visitors, night, the Persian `label`. No reference photos and no plan yet; `ref` in `src/places.js` is empty.

## Frame time
Not measured yet.

## History of the place
By tradition Zaynab was buried here about 682, but a tomb is recorded only from the 11th century; it was rebuilt in 1366 (`src/places.js`). Sunni and Isma'ili tradition place her tomb in Cairo instead ([Wikipedia: Sayyida Zaynab Mosque, Syria](https://en.wikipedia.org/wiki/Sayyida_Zaynab_Mosque,_Syria)). The same family has looked after the shrine since the 14th century (same source). The present building was put up in 1990: a large square courtyard with the domed shrine and two high minarets; Iranian craftsmen tiled the minarets and the courtyard walls and porches, the inside was faced with mirror and glass, and the dome was gilded (same source). An eastern prayer hall with its own small courtyard and, more recently, a north courtyard were added (same source). It is a centre of Shia religious study in Syria and a place of mass pilgrimage since the 1980s (same source; [Persian Wikipedia: حرم زینب](https://fa.wikipedia.org/wiki/%D8%AD%D8%B1%D9%85_%D8%B2%DB%8C%D9%86%D8%A8)).

## Files here
- `SOURCES.md`: every reference image (none yet), and the sources used for the history. `refs/`: the local copies
  (git-ignored; `node tools/fetch-refs.mjs sayyida-zaynab`).
- `NOTES.md`: measured facts and proportions with their sources.
- `CHANGELOG.md`: one entry per round of work. `briefs/`: the task brief of 2026-12-15. `reviews/`: none yet.
