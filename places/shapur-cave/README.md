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
| mouth, front hall, passage | `shell.js` | measured by comparing twenty photos with solved cameras through the surface (`gen/survey/`, NOTES.md "survey"); `gen/skin.py` makes the mesh, one picture of its relief and one of its colour, the latter by rule; smoothed fields and recesses `gen/dress.py`. The dome hall's rock: `gen/shell.py` |
| light in the cave | `light.js` | worked out once in Blender (`gen/bake.py`): daylight through the mouth with its bounces, and the floodlights; per point for rock and floor, from a grid of six-sided probes for all that stands inside; the sun's own beam live |
| rock, gravel, rubble surfaces | `rock.js` | three seamless textures made by rule (`gen/textures.py`) |
| four terraces, older floor | `floor.js`, `terraces.js` | `gen/floors.py`; walls and flights in code |
| dome hall | `hall.js` | travellers' sizes, our form |
| two cisterns; horseshoe basin | `cisterns.js`; `horseshoe.js` | code, after film stills and the published sizes (NOTES.md, "cisterns built") |
| the ground round them; their water | `pool-ground.js`; `cave-water.js` | a finer sheet laid into the floor; water that shows the walls below and mirrors those above |
| flowstone, columns, fallen stones | `flowstone.js`, `dripstone.js` | code; places partly guessed |
| statue | `statue.js`; stone near by `statue-skin.js`; its light `light.js` (`statueLit`) | shape measured from 14 photos (`blender/survey/`), its fine folds read from the tones of six (`blender/relief.py`), completed in Blender (`blender/build.py`) |
| feet and six broken pieces | `fragments.js` | Blender (`blender/fragments.py`) |
| rock bed with the sunken floor | `statue-bed.js` | code, outlines from plan pictures of solved photos |
| the vault's rock down to the crown | `pedestal.js` | code |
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
`today`: broken, on concrete legs, among the terraces, posts and panels of 1958. `complete` (about 270): whole, with the lost metal globe, standing on its first feet in the sunken floor of its rock bed, 0.27 m to his right of today's legs;
nothing of 1958. **Assumed there:** the floor (an even slope; the excavator's plate from before 1958 shows uneven rock and rubble), the statue's trousers, sword and globe (only the globe's size and the hole that held it
are measured), and that the west wall was already smoothed. Whether the globe touched the cut stump on the vault is open.

## Known gaps
- **Inferred, not measured:** the dome hall's form, the bays of the cisterns and of the way north, where the horseshoe basin and the flowstone stand in it, the ground between the stair's head and the
  terrace, the place of the second panel. Two survey plans (1997, 2020) were found on 28 Dec 2026; nothing is built after them yet.
- **Known to be wrong** (sources in NOTES.md, "Claims"): the dome hall is 40 to 52 m across with a slope of 45 degrees, ours smaller and shallower; the second mouth higher up is missing.
- **Not known:** whether the scaffold and clear screen announced for the statue in September 2026 stand yet.
- **Not built** (grey on the map): north passage, stalactite hall, pit hall with its flat place, the long cliff band W and E, the villages in detail.
- The mouth's outline rests on two pictures that differ by some metres; the statue's bearing is good to about 10 degrees.
- **The rock's surface:** in the front hall measured since 28 Dec 2026; the east side near the mouth, the walls' feet and the patch behind the crown follow the pattern of the measured rock, not a photo. The dome hall's rock and dripstone are still by rule.
- The rock round the written panels is soft, their small words are only partly readable; the terrace walls look drawn; the mouth is too even an arch; from below the mouth is a grey disc without depth; the hall's dripstone looks turned.
- The statue: what is measured, compared and guessed stands in NOTES.md, "the statue measured". Its back is modelled after one night photo and one dark one; folds under the arms and behind the hair are uncertain; the broken pieces are modelled by eye.
- Species of the shrubs not confirmed. No bats.

## Frame time
GPU time at 2560 x 1600 on an M3 Pro shared with other builders (load 16), least of 40 frames, 24 Dec 2026: opening view 8.5 ms, near the statue 7.9, before the ring 8.4; 270 9.6 and 7.5. Over the 6 ms budget; the version before measured
6.5, 5.1, 8.5, 8.8 and 6.9 in the same hour. Start-up 2.2-2.6 s, over the 1.5 s aim.

## Files here
- `SOURCES.md`, `NOTES.md`, `CHANGELOG.md`, `SCORES.csv`, `REVIEW-SPOTS.md` (fixed places to look from); `refs/` (git-ignored); `briefs/` (briefs and build log).
- `reviews/shots/shots.mjs`: the fixed pictures for scoring.
