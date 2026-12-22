# «برج رادکان» — Radkan Tower

- **Persian / English:** «برج رادکان» (میل رادکان شرقی) / Radkan Tower (Mil-e Radkan East)
- **Province / country:** Razavi Khorasan, Iran; county of Chenaran
- **Scene:** `src/scenes/radkan-tower.js`, parts in `src/scenes/radkan-tower/`
- **Live:** https://orapom.github.io/iran-scenes/radkan-tower/
- **State:** built (first pass)

## What it is
A brick tomb tower of the 13th century, 25 m high, alone in the plain between Hezar Masjed and Binalud: a twelve-sided plinth, 36 half-columns, a band
with a damaged inscription and a conical roof. It has two doors, opposite each other, on the line of the winter sunrise and the summer sunset: on
cold clear mornings around the first day of winter the rising sun shines through both.

برج آجری رادکان از سدهٔ هفتم هجری، با بلندی ۲۵ متر، تنها در دشت میان هزارمسجد و بینالود ایستاده است: پایه‌ای دوازده‌ضلعی، ۳۶ نیم‌ستون، نواری با کتیبهٔ
آسیب‌دیده و گنبدی مخروطی دارد. دو در روبه‌روی هم درست در راستای طلوع اول زمستان و غروب اول تابستان‌اند و در بامدادهای صاف پیرامون شب یلدا
خورشید از هر دو در می‌تابد.

This is not the other Radkan tower (Mil-e Radkan West, Kordkuy, Golestan, 11th century).

## The viewpoint and why
Photo `c12`: outside the north-west door on the doors' axis, 37 m away, looking to 120 degrees, on 22 December at 06:49. The camera, doors and sun
stand where they really are; nothing is moved to make the picture. The eye is 1.3 m up, as of someone kneeling, because from a standing eye the
far door's head hides the sun's middle at that minute (NOTES.md, "The opening view"). Three moments are named in the time bar: winter solstice sunrise,
equinox morning (the sun on the cone's tip, its ray in the upper window) and summer solstice sunset.

## How it is built
| Part | File(s) in `src/scenes/radkan-tower/` | How |
|---|---|---|
| Sizes, frame | `frame.js` | measured, NOTES.md |
| Tower, outside and inside | `tower/` (one file a part, `tower/index.js` joins them) | code |
| Gravel yard | `land/yard.js`, `land/ground-maps.js` | gravel and dusty earth drawn by code; raked rings, path |
| Paved apron | `land/apron.js` | paving bricks, cobbles, kerb |
| Wall, fence, gates, crescent bench | `land/wall.js`, `fence.js`, `gate.js`, `crescent.js` | traced on the satellite view |
| Fields to 600 m, plain to 2 km | `land/plain.js`, `field-map.js`, `plan.js` | 82 fields traced by eye; beyond them strips made by rule |
| Valley and mountains to 125 km | `land/ranges.js`, `heights.js`, `dem.js` (made by `make-dem.py`) | SRTM 1 arc-second, with the earth's curve |
| Road, power line, ponds, farm | `land/road.js`, `ponds.js`, `farm.js` | satellite view, `o11` |
| Seven villages | `land/villages.js`, `card-tree.js` | OpenStreetMap outlines, houses set by rule |
| Trees, weeds, stones | `land/trees.js`, `weeds.js`, `stones.js` | branches and stalks by code; leaves by season |
| Visitors | `land/visitors.js` | `src/lib/people.js` |
| Sun, shadows, sky light, mist | `land/light.js`, `shade.js` | one shadow light, fitted to every height of the sun |
| Sun's star | `land/glare.js` | shown as far as rays from the eye to the sun's disc get past the tower |
| Glow of far towns | `land/town-glow.js` | night only |
| Season | `land/season.js` | from the clock's date: green, dry, leaves, snow line |
| Site map | `sitemap.js` | three floors: ground, stair, ledge |

## Day and night
At sunrise in the cold months a crowd of eighteen waits; by day a few visitors walk about; at night two people with a lamp. The night is dark (Bortle 4):
the tower a silhouette, Mashhad and Chenaran a weak glow in the south-east, a few village lights, no floodlight (photos with coloured light are from event
nights). The date brings green in April and May, dry fields in summer, bare trees and snow on the heights in winter.

## Eras
Today only.

## Known gaps
- The sky's colours near the low sun are the shared sky's: more salmon than the pale yellow of `c12`.
- No raised arms holding phones (the people library has only the phone held at the chest); hoods and wool hats are missing too.
- The beam of lit air inside the tower does not know the enclosure's wall: at the midsummer sunset it starts too low.
- Thin cracks of light show at a few openings inside the cone, seen from the ledge.
- The course of the stair, the form of the roadside gap and the houses of the villages are not from measurements.
- The farm, the ponds and the villages can be seen from the air, not walked to. No birds cross the view.

## Frame time
22 December 2026, headless Chrome at 2560 x 1600 on a busy machine (load 40 to 48): the graphics card's own time, least of 40 frames, 3.9 ms at
the opening view and 4.1 ms at night; whole frame 6.0 and 9.1 ms. To be measured again on a quiet machine. Start-up 1.0 to 1.1 s (tower 0.3 to 0.5, land 0.3).

## History of the place
**What the evidence says.** The date in the inscription is damaged and has been read as 602, 660 and 680 AH; by style it has also been put near 690. The
band is mostly Persian, in square Kufic, once glazed blue; in the repair of 1968 part of the name "Arghun" was read in it. Most historians take the tower for
the tomb of Amir Arghun Agha, who died at Radkan about 1274. A dig in the middle of the floor (2004 or 2005) found neither grave nor crypt. An inner
dome is lost but for its foot; photographs of the 19th century show broken doorways, since repaired.

**What is proposed.** A book of 2019 and a paper of 2025 read the date as 660 AH (1262) and link the tower with Nasir al-Din al-Tusi and the Maragha
observatory. No inscription names him.

**What can be checked.** The doors' line, 120 and 300 degrees, comes from the published plan. The sun does rise on it at the winter solstice and set
on it at the summer one, and photographs show it. But the doors are wide enough to let the rising sun through both from about 17 November to 26
January, so by themselves they mark the season, not the day.

Sources and calculations: NOTES.md; list of works: SOURCES.md.

## Files here
- `SOURCES.md`: every reference image. `refs/`: the local copies (git-ignored; `node tools/fetch-refs.mjs radkan-tower`).
- `NOTES.md`: measured facts and proportions with their sources.
- `CHANGELOG.md`: one entry per round of work. `reviews/`, `briefs/`: dated reviews, briefs and build logs.
