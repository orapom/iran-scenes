# «اورامان تخت» — Uraman Takht

- **Persian / English:** «اورامان تخت» / Uraman Takht (as in `src/places.js`); province «کردستان» / Kurdistan, city
  «سروآباد» / Sarvabad
- **Province / country:** Kurdistan, Iran
- **Scene:** `src/scenes/uraman-takht.js`, parts in `src/scenes/uraman-takht/`
- **Live:** not live yet (`built: true` is not set in `src/places.js`)
- **State:** in progress. A first build (two passes) exists in the working tree but was never committed; the fix passes
  and an outside review have not been done.

## What it is
Uraman Takht is the stepped village of Hawraman on the steep flank of the Takht mountain in Sarvabad county: some
thirty tiers of dry-stone houses whose flat roofs serve as the yards of the houses above, with small windows framed in
blue, green and turquoise, a deep valley of walnut orchards below and bare Zagros slopes and a limestone crag above.
It is part of the Cultural Landscape of Hawraman/Uramanat on the UNESCO World Heritage list.

اورامان تخت روستای پلکانی هورامان بر دامنهٔ تند کوه تخت در شهرستان سروآباد است: نزدیک به سی ردیف خانهٔ سنگی
خشکه‌چین که بام هر خانه حیاط خانهٔ بالایی است، با پنجره‌های کوچک با قاب‌های آبی، سبز و فیروزه‌ای، درّه‌ای ژرف با
باغ‌های گردو در پایین و دامنه‌های برهنهٔ زاگرس و صخره‌ای آهکی در بالا. این روستا بخشی از منظر فرهنگی هورامان/اورامانات
در فهرست میراث جهانی یونسکو است.

## The viewpoint and why
The camera stands on the approach road just past the near (east) end of the village, on the same slope, across the
side ravine and about level with the upper village (row 21), looking back along the rows: they run away to the left
toward the head of the valley and the slope climbs on the right to the crag. Vertical fov 44°. Wide screens aim 24°
right of straight along the contours and 4° down; tall screens (aspect < 0.8) 36° right and 1° up. Most photos are
taken from here: `refs/itto_064.jpg` (day), `refs/itto_044.jpg` (night), `refs/flickr_073.jpg` (telephoto from the same
side). The sun stands high on the left, a little behind the camera (`SUN_NDC = [-0.18, 0.8]`).

## How it is built
| Part | File(s) | How |
|---|---|---|
| lie of the land, terrain | `src/scenes/uraman-takht.js` | One height field in a slope frame (u along contours turned 62°, s up the slope) with a shallow bay; 2.2 m cells near the village up to 26 m far off; valley floor, terraced lower slopes, stepped village, steep mountain to the crag, limestone ledges; vertex colours for dry grass, soil, rock, orchards, lanes, snow. Cells outside both camera aims are dropped. |
| far ranges, clouds | `src/scenes/uraman-takht.js` | A sheet of peaks 3.6–9.1 km out with snow above ~1150–1450 m and a dip where sun and moon stand; the engine's clouds regrouped over the far valley. |
| village | `src/scenes/uraman-takht.js`, `src/scenes/uraman-takht/geo.js` | 30 rows of dry-stone boxes 5–14 m wide, 1–3 storeys, flat roofs, window bands, doors, balconies, chimneys, tanks; plus newer rendered houses by the road. Three merged meshes (walls, roofs, windows). |
| textures | `src/scenes/uraman-takht/textures.js` | Canvas textures: dry-stone wall, earth/cement roofs, ground top and limestone side, a 4×2 window atlas, glow sprite, mist noise. |
| trees | `src/scenes/uraman-takht/canopy.js`, `src/scenes/uraman-takht/trees3d.js` | Instanced crowns for village trees, orchards on the valley floor and scattered oak scrub; five near trees below the camera drawn leaf by leaf. Both adapted from Masuleh. |
| haze | `src/scenes/uraman-takht/mist.js` | Distance haze and drifting banks, adapted from Masuleh. |
| night lamps | `src/scenes/uraman-takht/lamps.js` | Street-lamp light baked per vertex at build; window glow and lamp points as additive sprites. Adapted from Masuleh. |

## Day and night
At night ~55 % of the windows are lit (warm, white and cool tones) with glow points, and street lamps (78 % sodium
orange, the rest newer white) light nearby walls, roofs and ground through baked light. The reference is the blue-hour
photo `refs/itto_044.jpg`: lamps and windows climbing the slope, snow on the far peaks, the crag dark against the sky.

## Eras
`today` only.

## Known gaps
The ten differences logged after pass 2 (worst first, none fixed yet; build log 2026-12-15):
1. Houses read as separate boxes with dark side gaps in too-regular rows; the real fronts are continuous stepped terraces.
2. Left valley wall and crag too smooth; crag brown, not pale grey.
3. Far peaks hazy and blobby, snow too white.
4. Orchards and oaks are uniform round blobs.
5. Lower-right slope too empty (real: terraces, walls, trees).
6. Near-tree foreground bottom left: five 3D trees were added but not checked against the photo.
7. Night: walls too evenly orange, too few white lamps, sky darker than the reference's blue hour.
8. Roofs of the lower village too pale.
9. No lanes or stairs between rows.

Also: the night frame cost is above the ~6 ms budget; the header comments of `lamps.js`, `canopy.js` and `trees3d.js`
still describe Masuleh; no outside review; the rows of `SOURCES.md` still lack page and image URLs (the build log's
download list gives them, see `docs/scenes/uraman-takht.md` section 7).

## Frame time
Last measured in a headless preview, pass 2 (2026-12-15): day 6.9 ms, night 8.6 ms, phone 4.0 ms; start-up ~1.6 s.
The first version measured 8.3 ms. The desktop resolution was not recorded; not yet measured on the M3 Pro at
2560×1600.

## History of the place
Uraman Takht lies in Uraman District of Sarvabad County, Kurdistan province, at about 1,500 m
([fa Wikipedia](https://fa.wikipedia.org/wiki/اورامان_تخت)). Its houses are built of stone, mostly dry-laid, in a
stepped layout, which is why it is also called «هزار ماسوله», "a thousand Masulehs"
([fa Wikipedia](https://fa.wikipedia.org/wiki/اورامان_تخت)). It is home to the Hawrami, an agropastoral Kurdish people
who have lived in the region since about 3000 BCE; human settlement in the area goes back to the Middle Palaeolithic
([Cultural Landscape of Uramanat, en Wikipedia](https://en.wikipedia.org/wiki/Cultural_Landscape_of_Uramanat)).
The villages of the region answer the scarcity of productive land with steep-slope agriculture
([same](https://en.wikipedia.org/wiki/Cultural_Landscape_of_Uramanat)). Twice a year, in mid-spring and mid-winter, the
village holds the three-day Pir Shalyar ceremony, said to have been held for nearly a thousand years
([fa Wikipedia](https://fa.wikipedia.org/wiki/اورامان_تخت)). The population was 2,754 in 2006, 2,761 in 2011 and 3,176
in 2016; once a village, it has since been raised to the status of a city ([en Wikipedia](https://en.wikipedia.org/wiki/Uraman_Takht)).
On 27 July 2021 the Cultural Landscape of Hawraman/Uramanat was inscribed on the World Heritage List at the 44th
session of the committee ([UNESCO 1647](https://whc.unesco.org/en/list/1647),
[en Wikipedia](https://en.wikipedia.org/wiki/Cultural_Landscape_of_Uramanat)). No source found dates the founding of the
village itself. Commons category: [Uraman_Takht](https://commons.wikimedia.org/wiki/Category:Uraman_Takht).

## Files here
- `SOURCES.md`: every reference image. `refs/`: the local copies (git-ignored; `node tools/fetch-refs.mjs uraman-takht`).
- `NOTES.md`: measured facts and proportions with their sources.
- `CHANGELOG.md`: one entry per round of work. `reviews/` (empty so far), `briefs/`: the task brief and build log.
