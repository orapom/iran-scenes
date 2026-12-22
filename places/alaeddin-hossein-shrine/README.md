# «امامزاده سید علاءالدین حسین (ع)» — Shrine of Sayyid Ala al-Din Husayn

- **Persian / English:** «امامزاده سید علاءالدین حسین (ع)» / Shrine of Sayyid Ala al-Din Husayn
- **Province / country:** Fars, Shiraz
- **Scene:** `src/scenes/alaeddin-hossein-shrine.js`, parts in `src/scenes/alaeddin-hossein-shrine/`
- **Live:** https://orapom.github.io/iran-scenes/alaeddin-hossein-shrine/
- **State:** in progress: the outside, the tomb chamber, its rooms, porticos, south hall, galleries, seminary court, library and museum; three rooms as bare envelopes (see PARTS.md)

## What it is
The Astaneh, the second great shrine of Shiraz: the tomb of a son of the seventh Imam, a brother of the one buried at
Shah Cheragh, in the old quarter 370 m south of the Nasir al-Mulk Mosque. A two-storey tiled front between two tiled minarets,
a tall pear-shaped dome of glazed brick, a tomb chamber lined with green and clear mirror, and large new prayer halls behind.

آستانه، دومین زیارتگاه بزرگ شیراز: آرامگاه یکی از فرزندان امام موسی کاظم (ع) و برادر احمد بن موسی (شاهچراغ)، در بافت
کهن شهر، در جنوب مسجد نصیرالملک. نمای کاشی‌کاری دوطبقه میان دو گلدسته، گنبد بلند آجرکاشی، حرم آینه‌کاری سبز و سفید و
شبستان‌های بزرگ تازه در پشت آن.

## The viewpoint and why
From the square before the court, at the solved camera of photo bl07: front, dome and both minarets whole, the clock tower on the
left. The eye is 3.2 m up so that the entrance cabins hide less of the lower arches.

## How it is built
| Part | File(s) | How |
|---|---|---|
| plan, frame, sizes | `plan.js`, `PLAN.md` | OpenStreetMap outline, nine solved photos |
| front, iwan, porch | `front.js`, `facade.js`, `sheet-front.js` | one half built and mirrored; painted tile, raised brick lines |
| side faces | `sides.js`, `sheet-side.js` | the east face, mirrored for the west |
| minarets | `minaret.js`, `minarets.js`, `muqarnas.js` | lathe, rings of hollow cells, pierced balcony |
| upper galleries, stairs | `galleries.js`, `stairs.js` | c2018, c2017-1; the stairs are grade D |
| medallions of names | `medallions.js`, `letters/names.js` | read on c2017-1 |
| dome | `dome.js`, `sheets.js` | profile read off a photo; pattern set brick by brick |
| halls behind, roofs | `hall.js`, `sheet-brick.js` | bays, buttresses, windows cut in |
| **inside:** plan, materials | `inner-plan.js`, `inside.js`, `inner-kit.js` | sizes solved from the photos; light by place, worked out in the shader |
| mirror work, painted sheets | `mirror-sheets.js`, `inside-sheets.js`, `portico-sheets.js` | star nets, scrolls, lozenges drawn as cut glass over the library's mirror |
| tomb chamber, corner rooms | `tomb.js` | one side and one arm built and turned; rooms mirrored |
| dome from inside | `inner-dome.js` | sixteen panels, crossing ribs |
| zarih | `zarih.js`, `letters/paths-in.js` | grilles, gilt doors, sura al-Insan |
| chandeliers | `crystal.js` | bead sheets on turned shapes, candle arms |
| side porticos | `porticos.js`, `porticos-kit.js` | sun vaults, medallions, rope arches |
| south hall | `south-hall.js` | one bay, rib, capital and fan, repeated |
| curtain, furniture, people | `kilim.js`, `furnish.js`, `pilgrims.js` | shared people library |
| mosque | `mosque.js`, `buildings.js` | mh-05, ap-mosque-1, ap-mosque-2 |
| seminary, library, museum | `seminary.js`, `seminary-sheets.js`, `library.js` | the shrine's own film, mh-16 |
| rooms known only as envelopes | `rooms.js`, `room-kit.js`, `rooms-plan.js` | light by place in the shader, no lamps |
| clock tower | `clock-tower.js`, `board.js` | open arches with pierced screens, tiles, clocks, louvred room; four photos |
| entrance cabins, canopy | `cabins.js`, `cabin-sheets.js`, `canopy.js`, `canopy-curtains.js` | grilles, signs, panels, trusses, clear curtains |
| chandelier of the iwans, tubs, night light on the ground | `chandelier.js`, `tubs.js`, `night-pools.js` | bl09; bl07, bl08; nd15, c2018 |
| dome's brickwork, paving | `dome-sheet.js`, `paving-sheet.js` | drawn brick by brick after c2015-dome; irregular slabs |
| court, square, entrance | `court.js` | strips, fence, benches, masts |
| letters, strings of lamps | `roofline.js`, `letters/` | outlines shaped by `letters/bake.py` |
| planting | `palms.js` | own palms; trees from the grower in `src/scenes/pishkuh/trees.js` (it belongs in `src/lib/`) |
| visitors, pigeons | `visitors.js`, `pigeons.js` | shared libraries |
| quarter, mountains | `city.js`, `quarter-data.js` | mapped outlines, estimated heights |
| site map | `sitemap.js` | shared library |

## Day and night
By night the walls are dim, the upper galleries bright green, the great iwan white, the dome orange, the balconies red inside, the
greeting red: the night of c2018. The lines of small lamps round the arches are from bl15, a different night (there the dome is
white); they belong to the building, so they stay. Inside, the lamps burn day and night; only the windows change.

## Eras
`today` only.

## Known gaps
- **Envelope only (grade D):** the north hall, the mosque and the clock tower inside. No photo, film or plan of them was found in three searches,
  so they have their true size, floor, plain walls and ceiling, real doors and windows and daylight, and nothing else.
- **Placed by deduction (D):** the two stairs behind the front porch (only their lower doors are on a photo) and the roof hatch; library and museum
  (their look is from photos) in the seminary's east range.
- Not built: the seminary's cells (doors shut), the observatory and the tile workshop (it is not known where they stand).
- The inside has no published plan: sizes are from photos (grade C); the corner rooms' outlines, the way the zarih faces and
  the side of the south hall that has the doors are deductions (grade D). See PLAN.md, "Inside".
- Grade D outside: the halls' north and west walls, the mosque's east wall, three outer walls of the seminary, the building east of the mosque.
- 31 of the 42 medallions in the pier strips, the names in the front's panels, the side bands and the friezes inside are ornament, not letters: not read yet.
- The portal frames, fountain and fences of the outer square are missing.
- No plan of the building was found; no source tells of a basement.

## Frame time
22 Dec 2026, 2560x1600 (1280x800 at DPR 2), before the speed step, load average 11-13: set view 7.4 ms by day, 8.4 at night (an
empty frame alone takes about 2.3); tomb chamber 9.3, south hall 8.1; phone 6.5. The graphics chip's own least time: 4.5 day, 5.6 night, 5.5
tomb, 4.9 south hall. After it the load was 90-170, so its whole frame times say nothing; the chip's least times were 4.5 by day,
5.9 in the tomb, 4.7 in the south hall: no gain shown. The one calm comparison (load about 11) gave 7.7 ms with the engine's two dark lights
and 7.4 without. The aim of 6 ms is not met: measure again when it is calm.
Building the opening view takes about 0.85 s, the page 1.5-2.8 s when calm (aim 1.5). The inside is built a moment
after the opening view (built only on entry, it stopped the first step inside for 4-10 s).

After the rooms of pass 3 (22 Dec, 20:20; load 38-88, three runs in turn with the version before them; not a calm machine): chip's least time by day 6.5-8.0 ms
(before 4.6-6.9), by night 5.2-7.9 (before 6.3-7.5); whole frames 14-61 ms (before 10-79): the load hides any difference. 25,000 more
triangles and 27 more draw calls in the opening view. Page start 1.5-4.3 s (before 1.6-2.9). The inside is built a
part at a time: longest standstill 0.2-0.3 s at opening, 0.14-0.28 s on first going to explore.

After pass 3's second step (load 100-140, four runs in turn with the version before it): the chip's least time 4.8 ms by day (one run 6.1; before 4.4-4.6), 4.5-4.8
by night (before 4.6-4.8). Building the opening view was slower in single runs under load (court, dome and palms
together about 0.2 s more, before the tubs were made as copies and the paving's picture smaller); measure it when calm.

## History of the place
By the verse over its door the building dates from 923 AH (1517), under a Safavid governor of Fars; an inscription inside gives 943 AH for
the end of the work. An earthquake in 1280 AH broke the dome; it was rebuilt, taken down again about 1950, and replaced
in 1952 by the present one on a light iron frame. The great halls behind were begun in 1999. National heritage no. 307 (1937).
Sources and open questions: NOTES.md, "Dates".

## Files here
- `SOURCES.md`, `refs/` (git-ignored), `NOTES.md`, `PARTS.md`, `CHANGELOG.md`, `reviews/`, `briefs/`.
