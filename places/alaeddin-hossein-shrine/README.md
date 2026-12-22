# «امامزاده سید علاءالدین حسین (ع)» — Shrine of Sayyid Ala al-Din Husayn

- **Persian / English:** «امامزاده سید علاءالدین حسین (ع)» / Shrine of Sayyid Ala al-Din Husayn
- **Province / country:** Fars, Shiraz
- **Scene:** `src/scenes/alaeddin-hossein-shrine.js`, parts in `src/scenes/alaeddin-hossein-shrine/`
- **Live:** https://orapom.github.io/iran-scenes/alaeddin-hossein-shrine/
- **State:** in progress: the outside, and inside the tomb chamber, its rooms, the porticos and the south hall (see PARTS.md)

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
| minarets | `minaret.js`, `minarets.js` | lathe, muqarnas tiers, pierced balcony |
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
| mosque, clock tower, seminary | `buildings.js` | arched bays; clock tower from three photos |
| court, square, entrance | `court.js` | paving, cabins, canopy, fence, masts |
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
- Not built inside: the north hall, the mosque, the seminary, the clock tower, the upper galleries. Their doors are shut.
- The inside has no published plan: sizes are from photos (grade C); the corner rooms' outlines, the way the zarih faces and
  the side of the south hall that has the doors are deductions (grade D). See PLAN.md, "Inside".
- Grade D (envelope only): the halls' north and west walls, two walls of the mosque, the seminary, the building east of the mosque.
- The names in the pier strips, the side bands and the friezes inside are ornament, not letters: not read yet.
- The portal frames, fountain and fences of the outer square are missing.
- No plan of the building was found; no source tells of a basement.

## Frame time
Measured 22 Dec 2026 on a shared machine, load average 8-35, 1280x800 at DPR 2, so too high still: set view 6.7-7.9 ms by day,
7.4-7.9 at night (an empty frame alone takes 2.1-3.1); tomb chamber 8.7-9.6, south hall 8.1-9.3, portico 8.4-10.3; phone 4.7 in
the set view. The aim of 6 ms is not met in any of these, nor proven
out of reach. These were taken before the last changes (light, galleries' inner arches, ribs); afterwards the load was 100-200 and no
figure is worth keeping: measure again when it is calm. Building the opening view takes about 0.8 s, the
first frame comes after 1.6-1.9 s of page load (aim 1.5); the inside is built after the first frames, in about 0.5 s.

## History of the place
By the verse over its door the building dates from 923 AH (1517), under a Safavid governor of Fars; an inscription inside gives 943 AH for
the end of the work. An earthquake in 1280 AH broke the dome; it was rebuilt, taken down again about 1950, and replaced
in 1952 by the present one on a light iron frame. The great halls behind were begun in 1999. National heritage no. 307 (1937).
Sources and open questions: NOTES.md, "Dates".

## Files here
- `SOURCES.md`, `refs/` (git-ignored), `NOTES.md`, `PARTS.md`, `CHANGELOG.md`, `reviews/`, `briefs/`.
