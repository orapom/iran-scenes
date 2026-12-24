# «غار شاپور» — Shapur Cave

- **Persian / English:** «غار شاپور» / Shapur Cave
- **Province / country:** Fars, Iran
- **Scene:** `src/scenes/shapur-cave.js`, parts in `src/scenes/shapur-cave/`; what goes where, in numbers: `PLAN.md` there
- **State:** first version of the whole cave (23 Dec 2026): front hall, terraces, statue, dome hall, cisterns, stair and slope. Since the same day it stands in
  Bishapur's world: one walks here from the city and back. This address opens before the statue.

## What it is
A large limestone cave high above the Chogan gorge, about 4 km from ancient Bishapur. Near its mouth stands the colossal statue of the
Sasanian king Shapur I (3rd century AD), cut from a pillar of the cave's own rock. It fell at an unknown date and was set up again on
concrete legs in February 1958.

«غار شاپور» غاری آهکی و بزرگ بر فراز تنگ چوگان، در حدود چهار کیلومتری شهر باستانی بیشاپور است. نزدیک دهانهٔ آن تندیس بزرگ شاپور یکم ساسانی
ایستاده که از ستون سنگی خود غار تراشیده شده است. تندیس در زمانی نامعلوم افتاده بود و در بهمن ۱۳۳۶ روی دو پایهٔ بتنی دوباره برپا شد.

## The viewpoint and why
On the second terrace, 20 m before the statue, looking in: the picture nearly every visitor takes (`refs/st-hadi7.jpg`, `refs/cave-pan-gh.jpg`), near enough to see the
face, wide enough for the vault. The camera of `refs/mouth-looking-in.jpg`, from the first terrace, is among the fixed review spots (`REVIEW-SPOTS.md`).
Nothing of the sky is seen from here by design: turn round, or walk out to the mouth.

## How it is built
| Part | File(s) | How |
|---|---|---|
| the address; the cave's side | `src/scenes/shapur-cave.js`; `side.js` | what joins it to the city: `src/scenes/bishapur/world/` (see `places/bishapur/README.md`) |
| what one walks on and what stops one | `walk.js` | worked out from the parts, in the cave's own frame |
| mountain closed round the cliff; bank up to the mouth (270) | `collar.js`; `ramp.js` | smooth fill, assumed |
| mouth, front hall, passage | `shell.js` | `gen/shell.py`: one skin of rock fitted through 6 564 points measured from twelve photos (NOTES.md "survey"), beds and stains by rule (`gen/dress.py`) |
| light in the cave | `light.js` | worked out once in Blender (`gen/bake.py`): daylight through the mouth with its bounces, and the floodlights; per point for rock and floor, from a grid of six-sided probes for all that stands inside; the sun's own beam live |
| rock, gravel, rubble surfaces | `rock.js` | three seamless textures made by rule (`gen/textures.py`) |
| four terraces, older floor | `floor.js`, `terraces.js` | `gen/floors.py`; walls and flights in code |
| dome hall | `hall.js` | travellers' sizes, our form |
| cisterns, dry tank; flowstone | `cisterns.js`; `flowstone.js` | code |
| statue; feet and six broken pieces | `statue.js`; `fragments.js` | Blender, see `blender/` |
| pedestal, cut stump on the vault | `pedestal.js` | code |
| posts and chain | `ring.js` | code |
| written panels | `panels.js`, `panel-recess.js` (dressed rock), `panel-stone.js`, `crown.js`, `letters/` (drawings and packed text, `gen/panels.py`) | code |
| outer wall, mast, cabin, floodlights | `mouth.js` | code |
| cliff and slope; stair | `cliff.js`; `stair.js` | `gen/floors.py`; code on OSM's line |
| valley, river, villages, footpath | `land.js` | SRTM (`dem.js`), OSM (`osm.js`) |
| shrubs, boulders, tufts; visitors, pigeons | `plants.js`; `visitors.js` | code; shared libraries |
| site map | `sitemap.js` | |

## Day and night
By day the cave is lit through its mouth and the eye opens as one goes in; past the passage it is dark and one carries a light. In winter the low sun reaches the
terraces, as it does. By night two yellow-green floodlights stand at the statue's feet (`refs/pano-360.jpg`, `refs/night-startrail.jpg`), stars in the mouth.

## Eras
`today`: broken, on concrete legs, among the terraces, posts and panels of 1958. `complete` (about 270): whole, with the lost metal globe, on its pedestal standing free;
nothing of 1958. **Assumed there:** the floor (no record of it before 1958), the statue's trousers, sword and globe (only the globe's size and the hole that held it
are measured), and that the west wall was already smoothed. Whether the globe touched the cut stump on the vault is open.

## Known gaps
- **Inferred, not measured:** the dome hall's form, the bays of the cisterns and of the way north, where the flowstone stands, the ground between the stair's head and the
  terrace, the place of the second panel. No survey plan of the cave was found.
- **Not built** (grey on the map): north passage, stalactite hall, horseshoe pool, pit hall with its flat place, the long cliff band W and E, the villages in detail.
- The mouth's outline rests on two pictures that differ by some metres; the statue's bearing is good to about 10 degrees.
- **The rock's surface** is the weakest thing in every view: right shapes and colour zones, but no sharp ledges, strata or drip runs; the texture smears on slanting rock (reviews of 23 Dec 2026).
- The rock round the written panels is soft, their small words are only partly readable; the terrace walls look drawn; the mouth is too even an arch; from below the mouth is a grey disc without depth; the hall's dripstone looks turned.
- The statue's own faults: `reviews/2026-12-23-statue.md`. In the opening view it reads well as a figure; the face stays blank and too smooth.
- Species of the shrubs not confirmed. No bats.

## Frame time
GPU time at 2560 x 1600 on an M3 Pro shared with other builders (load 7-25), least / median of 40 frames, 23 Dec 2026: opening view 5.2 / 8.2 ms, before the ring 5.0 / 5.0; measured a little earlier the same morning: from the slope
5.5 / 6.5, complete 4.5 / 5.4. The least values are under the 6 ms budget; the medians need a quiet machine to judge. Start-up 1.4-1.8 s: at or just over the 1.5 s aim. About 1.1 million triangles in the opening view.

## Files here
- `SOURCES.md`, `NOTES.md`, `CHANGELOG.md`, `SCORES.csv`, `REVIEW-SPOTS.md` (fixed places to look from); `refs/` (git-ignored); `briefs/` (briefs and build log).
- `reviews/shots/shots.mjs`: the fixed pictures for scoring.
