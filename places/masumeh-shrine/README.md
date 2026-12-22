# «حرم حضرت معصومه (س)» — Fatima Masumeh Shrine

- **Persian / English:** «حرم حضرت معصومه (س)» / Fatima Masumeh Shrine (as in `src/places.js`); city «قم» / Qom
- **Province / country:** Qom («قم»), Iran; county Qom
- **Scene:** `src/scenes/masumeh-shrine.js` (placeholder); no parts folder `src/scenes/masumeh-shrine/` yet
- **Live:** not yet (will be https://orapom.github.io/iran-scenes/masumeh-shrine/ once built)
- **State:** not started. Only the shared placeholder scene file exists, untracked in git; `built` is not set in
  `src/places.js`.

## What it is
The shrine of Fatima Masumeh in Qom is the tomb of Fatima, daughter of the seventh Shia Imam and sister of the eighth, who died in Qom in 816. It is one of the chief Shia pilgrimage sites of Iran and the heart of Qom, a centre of Shia learning. The complex has a burial chamber under a gold dome, three courtyards (among them the Atabaki courtyard with its mirror iwan) and three prayer halls, about 38,000 m² in all.

حرم حضرت معصومه در قم آرامگاه فاطمه، دختر امام هفتم و خواهر امام هشتم شیعیان است که در سال ۸۱۶ میلادی در قم درگذشت. این حرم از مهم‌ترین زیارتگاه‌های شیعیان ایران و کانون شهر قم، از مراکز دانش دینی شیعه، است. مجموعه حرم شامل آرامگاه زیر گنبد طلا، سه صحن (از جمله صحن اتابکی با ایوان آینه) و سه شبستان است و روی هم حدود ۳۸ هزار متر مربع وسعت دارد.

## The viewpoint and why
Not chosen yet. The brief (`briefs/2026-12-15-task.md`) asks for the classic viewpoint most photos use, showing the gold dome, the mirror iwan of the Atabaki courtyard, the tiled minarets and the pool. No reference photos have been collected yet.

The placeholder camera (generic, not of the place): position (0, 2, 10), looking at (0, 4, −40), fov 42°.

## How it is built
Nothing of the place is built. What exists:

| Part | File(s) | How |
|---|---|---|
| placeholder | `src/scenes/masumeh-shrine.js` | one flat 400 × 400 m `PlaneGeometry`, `MeshStandardMaterial` `#8a7f6a`, roughness 1, under the shared sky; camera (0, 2, 10) looking at (0, 4, −40), fov 42°; empty `label`, `flock`, `update` and `applyColors`; no `eras` export |
| loader | `src/view.js` (`LOADERS`) | `'masumeh-shrine'` entry, in the working tree only, not committed |

Rules for the build (brief and repo standards for holy sites): exact and respectful; visitors only as small, modest figures far off, from `src/lib/people.js`, with no faces; no holy person depicted; inscriptions only as verified text in a freely licensed font (each with its source in NOTES.md) or plain bands too small to read; no political banners or portraits; pigeons and birds from `src/lib/birds.js` presets; a measured plan in NOTES.md before modelling. The brief's method: at least 40 photos (most not from Commons, day and night, wide and close), measure proportions and colours from the best day and night photo before modelling, build, log and fix the 10 biggest differences, compare again; the sun and moon fully in frame on desktop and phone.

## Day and night
Only the shared sky over the flat placeholder. Planned (brief): real lighting from night photos, glowing gold, wet or polished marble reflections.

## Eras
`today` only (one state; no `eras` export).

## Known gaps
Everything: viewpoint, dome, iwan, minarets, courtyard and pool, visitors, night, the Persian `label`. No reference photos and no site plan yet; `ref` in `src/places.js` is empty.

## Frame time
Not measured yet.

## History of the place
Fatima Masumeh died in Qom in 816 (201 AH); a straw canopy was first raised over her grave, and in the mid-9th century a tower-like domed tomb of brick, stone and plaster was built ([Persian Wikipedia: حرم فاطمه معصومه](https://fa.wikipedia.org/wiki/%D8%AD%D8%B1%D9%85_%D9%81%D8%A7%D8%B7%D9%85%D9%87_%D9%85%D8%B9%D8%B5%D9%88%D9%85%D9%87); `src/places.js`). In 925 AH (1519) the dome was rebuilt for the Safavid princess Shah Begi Begum and faced with mosaic tile, and an iwan, two minarets and a courtyard were added (Persian Wikipedia). In 965 AH (1558) Shah Tahmasp set a brick screen with seven-colour tiles around the grave (same source). Several Safavid kings, among them Shah Safi and Shah Abbas II, and Qajar kings were later buried in the shrine (same source). In 1218 AH (1803) Fath-Ali Shah had the dome covered with about 12,000 gilded tiles, which lasted until a full restoration of the dome begun in 1380 SH (2001) (same source). The Atabaki courtyard was added in the Qajar period, in 1256 SH (1877) (same source). Today the shrine has three courtyards and three prayer halls over about 38,000 m² and draws millions of pilgrims a year ([Wikipedia: Fatima Masumeh Shrine](https://en.wikipedia.org/wiki/Fatima_Masumeh_Shrine)).

## Files here
- `SOURCES.md`: every reference image (none yet), and the sources used for the history. `refs/`: the local copies
  (git-ignored; `node tools/fetch-refs.mjs masumeh-shrine`).
- `NOTES.md`: measured facts and proportions with their sources.
- `CHANGELOG.md`: one entry per round of work. `briefs/`: the task brief of 2026-12-15. `reviews/`: none yet.
