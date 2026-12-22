# Notes: measured facts and proportions

Each fact with its source. Inscriptions: none recorded for this place. "Build log" means the logs in `briefs/`;
"docs" means `docs/scenes/alamut-castle.md` §4. Values marked *modelled* or *invented* are what the scene uses, not
measurements of the real castle.

| Fact | Value | Source |
|---|---|---|
| Position | lat 36.4445, lon 50.5861 | `src/places.js`; checked against [Wikipedia](https://en.wikipedia.org/wiki/Alamut_Castle) (36.44472, 50.58611), an open map database (36.44473, 50.58609) and an online gazetteer (36.44433, 50.58625) (docs §4) |
| Founding | about 860 (sources give c. 840, 860-61, 860, 865) | `src/places.js`; [IIS](https://www.iis.ac.uk/scholarly-contributions/alamut/) (860); [Wikipedia](https://en.wikipedia.org/wiki/Alamut_Castle) (c. 840, infobox 865) |
| Nizari Ismaili seat / fall | 1090 / 1256 | `src/places.js`; [IIS](https://www.iis.ac.uk/scholarly-contributions/alamut/) |
| Year shown in `complete` | 1200 | chosen date (brief and build logs, pass 3-4) |
| Rock length : height, classic village view | ~3 : 1 (680 : 230 px on `com/c09`) | build log 2026-12-15 (pass 1): measured from photo `com/c09` |
| Crest profile | high and knobbed over the first third, highest at 0.26 of the length, a notch at 0.45, falling to the east end | build logs pass 1-2: measured from photos `com/c11`, `com/c23`, `com/c09` |
| Bed dip | ~38° down to the east (pass 1 measured ~45° on the ribs) | build logs pass 1-2, measured from photos |
| Rock colours | sun: grey-mauve to pinkish beige `#a08a80`-`#b5a294`; shade: dark red-brown `#5a3f37` | build log 2026-12-15 (pass 1): sampled from photos |
| Crest width | 10-35 m recorded (28-35 m in the scene) | build logs pass 3-4, from an online gazetteer (https://irangazetteer.ucla.edu/catalogue/alamut) |
| Castle length | ~120 m core recorded (some give ~400 m for all the ridge works); ~210 m incl. outworks in the scene | build log pass 3, from the gazetteer |
| Crest over valley floor | ~180-200 m recorded; ~190 m in the scene | build log pass 3 |
| Plan (known) | upper castle on the high west/north part, lower castle along the ridge; rubble stone in gypsum mortar, brick, tile, 10 cm terracotta water pipes; two rock-cut chambers with a small pool on the upper castle's north-west front; rock-cut cisterns; storerooms; one approach from the east / north-east; a gate tunnel | build log pass 3 ("KNOWN"), from a gazetteer, an encyclopedia, a 1961 field survey and the 2001-07 excavations |
| Main entrance | through the east wall, with gatehouse remains | outside review 2026-12-16 (`reviews/2026-12-16-codex-codex-complete.md`), citing a field survey and plan in a book: https://readerslibrary.org/wp-content/uploads/The-Eagles-Nest.pdf#page=140 |
| Great drum tower (guide image) | height / diameter ~1.3-1.6 | build log pass 4: measured on guide image `owner/2.webp`; scene uses r 9.2 m, ~27 m over the rock (*invented in detail*) |
| Blocks beside the drum | 0.6-0.9 of the drum's height | build log pass 4: measured on `owner/2.webp` |
| Path width (guide image) | ~2 m | build log pass 4: from `owner/2.webp` |
| Ruin mass today | ~60-70 m long, 15-20 m high on the photo; ~86 m and 12-19 m in the scene (larger, kept) | build log pass 4: measured from photo `com/c33` |
| Scaffold bays today | ~2 m; scene poles every 1.8-2.9 m, 9-24 m tall | build log pass 4, from photos `com/c33`, `img/stan_image016` |
| Rubble stone size | ~0.6 × 0.33 m, lifts 3.1 m; brick 22-25 × 5.5 cm, 1.3 cm joints | `masonry.js`, from the surviving wall in `com/c33`, `img/stan_image016` and the period (docs §4) |
| Frame share, `complete` desktop 1280 × 800 | castle 77 % of the width (upper castle alone 55 %), 36 % of the height | build log 2026-12-16 (pass 4): measured on the render |
| Frame share, `today` | ruin with low walls ~70 % of the width | build log 2026-12-16 (pass 4) |
| Invented in `complete` | tower count and spacing (6 towers in code), heights, detached tower, gate form and place, walled stepped approach, parapets, hoardings | build logs pass 3-4; `complete.js` header |
