# «امامزاده سید علاءالدین حسین (ع)» — Shrine of Sayyid Ala al-Din Husayn

- **Persian / English:** «امامزاده سید علاءالدین حسین (ع)» / Shrine of Sayyid Ala al-Din Husayn
- **Province / country:** Fars, Shiraz
- **Scene:** `src/scenes/alaeddin-hossein-shrine.js`, parts in `src/scenes/alaeddin-hossein-shrine/`
- **Live:** https://orapom.github.io/iran-scenes/alaeddin-hossein-shrine/
- **State:** in progress: the outside whole, the inside not yet (see PARTS.md)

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
| mosque, clock tower, seminary | `buildings.js` | arched bays; clock tower from three photos |
| court, square, entrance | `court.js` | paving, cabins, canopy, fence, masts |
| letters, strings of lamps | `roofline.js`, `letters/` | outlines shaped by `letters/bake.py` |
| planting | `palms.js` | own palms; trees from the grower in `src/scenes/pishkuh/trees.js` (it belongs in `src/lib/`) |
| visitors, pigeons | `visitors.js`, `pigeons.js` | shared libraries |
| quarter, mountains | `city.js`, `quarter-data.js` | mapped outlines, estimated heights |
| site map | `sitemap.js` | shared library |

## Day and night
By night the front is floodlit white with lines of lamps, the upper galleries are green, the dome orange, the balconies
glow, the greeting is red: one night, that of c2018 and nd19, with bl15's lines of small lamps.

## Eras
`today` only.

## Known gaps
- Nothing inside is built yet: tomb chamber, halls, mosque. All doors are shut.
- Grade D (envelope only): the halls' north and west walls, three walls of the mosque, the seminary, the building east of the mosque.
- The names in the pier strips and the side bands are scrolls, not letters.
- The portal frames, fountain and fences of the outer square are missing.
- No plan of the building was found; no source tells of a basement.

## Frame time
Measured 22 Dec 2026 with `shot.mjs` on a shared machine under heavy load (load average 16-25), so these are too high and must be
measured again when it is calm: set view 1280x800 at DPR 2, day 8.0-10.7 ms, night 7.3-11.1 ms; phone 4-8 ms; about 165 draw calls,
390,000 triangles. Building the scene takes 0.86 s, start-up to the first frame 1.0-1.5 s.

## History of the place
By the verse over its door the building dates from 923 AH (1517), under a Safavid governor of Fars; an inscription inside gives 943 AH for
the end of the work. An earthquake in 1280 AH broke the dome; it was rebuilt, taken down again about 1950, and replaced
in 1952 by the present one on a light iron frame. The great halls behind were begun in 1999. National heritage no. 307 (1937).
Sources and open questions: NOTES.md, "Dates".

## Files here
- `SOURCES.md`, `refs/` (git-ignored), `NOTES.md`, `PARTS.md`, `CHANGELOG.md`, `reviews/`, `briefs/`.
