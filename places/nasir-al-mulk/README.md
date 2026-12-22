# «مسجد نصیرالملک» — Nasir al-Mulk Mosque

- **Persian / English:** «مسجد نصیرالملک» / Nasir al-Mulk Mosque  (as in `src/places.js`)
- **Province / country:** فارس / Fars, Iran; city of Shiraz (شیراز)
- **Scene:** `src/scenes/nasir-al-mulk.js`, parts in `src/scenes/nasir-al-mulk/`
- **Live:** https://orapom.github.io/iran-scenes/nasir-al-mulk/ 
- **State:** in progress (run 0, passes 1–12; every room of the plan built and walkable, four inscriptions set from readable photos; the other inscriptions unread, several rooms assumed)

## What it is
The Nasir al-Mulk Mosque is a Qajar mosque in the old Gowd-e Arabān quarter of Shiraz, built from 1876 to 1888. It is
known as the "Pink Mosque" for the rose-pink of its tiles, and above all for its west prayer hall (shabestan): two rows
of spiral-fluted stone columns under tiled vaults, and on the courtyard side seven bays of wooden orosi windows filled
with coloured glass. On clear mornings the low sun comes through the glass and lays streaks of red, blue, yellow and
green across the rugs and up the columns. It is still a working mosque.

مسجد نصیرالملک مسجدی از دورهٔ قاجار در محلهٔ گود عربان شیراز است که ساخت آن از سال ۱۸۷۶ تا ۱۸۸۸ میلادی طول کشید. این
مسجد را به‌سبب رنگ صورتی کاشی‌هایش «مسجد صورتی» هم می‌نامند و بیش از همه به شبستان غربی‌اش شناخته می‌شود: دو ردیف ستون
سنگی با شیارهای مارپیچ زیر طاق‌های کاشی‌کاری‌شده، و در سوی حیاط هفت دهانه ارسی چوبی با شیشه‌های رنگی. در بامدادهای
صاف، آفتاب کم‌ارتفاع از میان شیشه‌ها می‌گذرد و نوارهایی سرخ، آبی، زرد و سبز بر فرش‌ها و ستون‌ها می‌اندازد. این مسجد
هنوز محل نماز است.

## The viewpoint and why
Inside the west prayer hall, in the west aisle near its north end, eye at 1.55 m, looking across both rows of columns to the
window wall and on to the tiled qibla wall (`CAM` in `nasir-al-mulk.js`). It is the classic morning view of the place (r04,
r07, r10, r11): columns, vaults, glowing windows and coloured pools in one frame. On a phone the camera stands in the middle
aisle and looks slantwise down the hall: one whole window, a column beside it, and past them arch after arch (r11).

## How it is built
Every part is its own file in `src/scenes/nasir-al-mulk/` with `meta` and a standalone `build(ctx)`; the scene file places
them, sets the light and returns `explore`. The plan's numbers are in `layout.js` (+x the qibla, -z the court).

| Part | File(s) | How |
|---|---|---|
| column | `columns.js`, `mat/column-stone.js`; `sculta/gen-column.mjs` → `column.sculta` → `column-mesh.js` | sculta: 20 twisted flutes that turn upright, a vase under each at the foot, 40 teeth, the bell and its eight palmettes as one lofted skin, a carved impost; instanced, every other shaft mirrored; beyond 9 m (the relief 5 m) a thinned copy (`sculta/gen-column-far.mjs` → `column-far.sculta`) |
| hall shell | `hall.js`; `sculta/gen-hall.mjs` | sculta: walls with recesses and niches; vault mass cut by four-centred tunnels and a sail dome per bay |
| hall surfaces | `mat/vault.js` + `tex/vaults.js` (`tex/band.js`, `tex/net.js`, `tex/dome-floral.js`, helpers `tex/vault-kit.js`); `mat/hall-wall.js` + `tex/qibla-wall.js` | each tiling laid by where a point is in its bay |
| windows | `windows.js`, `tex/window.js`, `tex/glass-leaf.js`; timber `window-frame.js` | the glass constructed pane by pane; three nets, seven colourings, one to a bay, in one atlas, which also colours the sun and, by night, the paving; the timber stands 5–7 cm proud |
| light, beams | `light.js`, `beams.js` | sun through the glass, bounce map, lamps, outdoor light |
| rugs, lamps, floor | `rugs.js` + `tex/rugs.js`, `lamps.js`, `floor.js` | seven rugs and a runner, each piece with its own edge, thickness and lie; copper dishes; blue tiles |
| inscriptions | `tex/gen-script.py` → `tex/script-data.js`, drawn by `tex/facade.js`; placed by `panel.js`, `front.js` | the sourced texts set as outlines of an open font (Amiri Bold), two storeys, white on cobalt: the wording is the building's, the hand is not |
| carved dado | `tex/dado.js` | the stone piers' niche and flower reliefs, as a bump drawing |
| courtyard fronts | `front.js` (shared), `hall-facade.js`, `niche.js` | arches, pier strips, band, dado, coping |
| tile panels | `panel.js`, `mat/panel.js`; drawings `tex/panels.js`, `tex/strips.js` (pier strips), `tex/iwan-panels.js` (the north iwan's great walls), `tex/portal-panels.js`, `tex/wall-panels.js` (six designs), `tex/facade.js`, `tex/qibla-wall.js` with the kit `tex/arabesque.js` | each spandrel, strip, niche wall and square drawn at its true size |
| south iwan, lanterns | `south-iwan.js`, `turret.js` | pishtaq, five-sided recess, side niches |
| north front and iwan | `north-iwan.js` | two storeys, the cross-shaped chamber |
| star vault | `star-vault.js`, `facets.js`, `mat/facet-tile.js` | closed facets and five concave medallions |
| ropes of cut brick, brick soffits | `ribbon.js`, `tex/rope.js` | strips with uvs that run along an arch or a pier |
| muqarnas | `muqarnas-plan.js` → `muqarnas.js`, `facets.js`, `mat/facet-tile.js` | one plan for all hoods: each tier one unbroken folded wall, feet over the niches below, a soffit with a rosette and six points under every foot, a half medallion at the crown; a closed surface; every facet its own bordered tile |
| east wing, brick vaults | `east-wing.js`, `bay-vault.js` | portico, hall with 7 columns |
| entrance | `entrance.js` (the bay) | |
| portal | `portal.js`, `tex/portal-panels.js`, `mat/carved.js` | measured on r30 |
| vestibule | `vestibule.js`, `tex/knot-mosaic.js`, `mat/checker.js` | after r32 |
| old street door | `portal-door.js` | boards, studded straps, forged cartouches |
| stairs, upper rooms | `stair.js`, `upper-rooms.js`, `upper-gallery.js`, `mat/lattice.js`, `mat/plaster.js` | both ends of the north side (explore levels `u` west, `e` east) |
| north-east room, lobby, stair | `north-east.js` | walls from the plan, heights assumed |
| stair to the lanterns | `lantern-stair.js` | a spiral of 45 steps, in runs of less than a turn (explore levels `s1`–`s6`) |
| east hall's recesses, south door's porch | `east-recesses.js`, `south-porch.js` | plan sizes; heights assumed |
| well chamber, small yard | `well-chamber.js`, `north-yard.js` | plan sizes; the rest assumed |
| furnishings | `hall-furnishings.js`, `east-exhibits.js` (+ `tex/boards.js`), `room-things.js` | |
| courtyard, pool, plants | `courtyard.js`, `pool.js`, `plants/*.js` | |
| roofs, surroundings | `roof-cupolas.js`, `surroundings.js`, `houses.js`, `quarter-data.js`, `mat/alley.js` | the quarter's true outlines (OpenStreetMap); heights, doors and windows made up |
| the city beyond | `quarter-far.js` | made-up houses, trees and ridges round the mapped quarter, so that no alley ends in nothing |
| street fittings | `street-fittings.js` | the portal's two floodlights on arms, cables, iron covers (r30) |
| people | `visitors.js` (shared library `src/lib/people.js`) | nine in the hall, fourteen in the court, lit by the scene's coloured sun |
| site map | `sitemap.js` | |

## Parts (REVIEW-3 part B checklist)
| Part | File | Inside | Outside | Walkable | Status |
|---|---|---|---|---|---|
| Street front, entrance portal | `portal.js`, `portal-door.js`, `surroundings.js` | – | yes | yes, from the alley | built, measured on r30; its inscription whole; the verses over the door unread |
| Vestibule (hashti), entrance bay | `vestibule.js`, `entrance.js` | yes | roof | yes | built after r32 |
| Courtyard, pool, plants | `courtyard.js`, `pool.js`, `plants/` | – | yes | yes (not into the water) | built |
| North iwan: arch, cross-shaped chamber, muqarnas, star vault, mihrab niche | `north-iwan.js`, `muqarnas.js`, `star-vault.js` | yes | yes | yes | built; the real cell counts are not measured |
| North front, two open ground-floor rooms | `north-iwan.js` | yes (bare) | yes | yes | built |
| North front, upper rooms and galleries at both ends | `upper-gallery.js` | yes (assumed) | yes | yes, by their stairs | built plainly |
| Rooms on the roof: over the entrance, over the portico | `upper-rooms.js`, `room-things.js` | yes (assumed) | yes | yes | built plainly, a few furnishings |
| South iwan, its niches | `south-iwan.js`, `niche.js`, `tex/south-tiles.js` | yes | yes | yes | built, its tiles after r38; tablets unread; three of its four small doors shut |
| Lanterns (on the south iwan) | `turret.js` | open lantern | yes | the roof round them | built |
| Stair to the lanterns, south iwan's roof | `lantern-stair.js`, `south-iwan.js` | yes | yes | yes, up and down | built (steps estimated) |
| Winter (west) prayer hall | `hall.js` and its parts | yes | yes | yes (middle door) | built, with the mihrab's muqarnas, bookcases, chairs and book stands |
| East portico | `east-wing.js` | yes | yes | yes | built |
| East prayer hall | `east-wing.js` | yes | yes | yes (three doors) | built, with stands, plants, pendant lamps |
| East hall's outer recesses and windows | `east-recesses.js` | yes | yes | yes | built on the plan; heights assumed |
| South door, vestibule, porch | `east-wing.js`, `south-porch.js` | yes | yes | yes, out to the lane | built on the plan; the porch's look assumed |
| North-east room and lobby | `north-east.js`, `room-things.js` | yes (assumed) | yes | yes, on to the yard | built plainly, a few furnishings |
| Stair by the entrance | `stair.js` | yes | yes | yes, up and down | built (steps estimated) |
| North-east stair | `north-east.js` | yes | yes | yes, up and down | built (steps estimated) |
| Small north-east yard, its two arcades | `north-yard.js` | yes | yes | yes, from the north-east room | built on the plan; heights and finish assumed |
| Well chamber | `well-chamber.js` | yes | yes | yes, from the east hall | built on the plan; wheel, heights and finish assumed |
| Houses of the quarter | `houses.js` | no (not the mosque) | yes | the alleys | true outlines, made-up fronts |
| Roofs | `hall-facade.js`, `east-wing.js`, `south-iwan.js`, `roof-cupolas.js` | – | yes | west hall, east side, south iwan | the north front's and the entrance's roofs seen flying only |
| Site map | `sitemap.js` | – | – | – | current |

## Day and night
Day: a winter morning soon after sunrise (`?time=08:30`); the hall dim, the windows the brightest thing, the coloured
sun the only strong light inside; outside, the courtyard in low sun, the pool mirroring the iwans. Night: inside, white
light from one lamp in each copper bowl thrown up onto the side aisles' arches and vaults, the middle aisle dark, the red rugs readable (r39); outside, the
windows glow and lay their colours over the paving (r27), the south iwan in patches of blue, green and yellow, the lanterns lit red below, green under
the roof and warm between (r28), the portal under two white floodlights (r30), the east hall by its pendant lamps, the rest of the court dark.

## Eras
`today` only.

## Known gaps
- Inscriptions: only four are set (portal, the vestibule's basmala, south iwan, part of the west front; NOTES.md#inscriptions). The rest of the bands carry a
  plain blossomed ground, the tablets are plain; the banna'i arches all follow the one in r39 that has no writing, though most real ones hold square Kufic,
  traced (NOTES.md#inscriptions) but not read. The letters are a printed naskh, not the building's thuluth.
- No photo was found of the well chamber, the small yard, the south porch, the east hall's recesses, the north-east room or the upper
  rooms: only their plan is measured. Heights, finishes and furnishings are assumed.
- Muqarnas: tiers and cells are estimated, not counted. Tile panels, vault nets and dado reliefs are drawn anew, not copies.
- The windows' seven colourings are read off by eye, not pane by pane. The people are few, with simple faces, and their shoes are
  only darkened. The light of the portico, the vestibule and the upper rooms is worked out from each one's opening by a rule of thumb (`light.js` `ROOMS`), not traced; the
  north-east lobby and back room and the stairs are still evenly lit.
- The quarter's houses have true outlines but made-up heights and fronts. The plan was read from a small published picture (±0.15 m).
- At night from the air the roofs are flat brown; the hall's domes hardly show.
- The frame time is over budget (below).

## Frame time
**Over the ~6 ms budget.** 22 Dec 2026, opening view, 2560x1600, headless, on a machine busy with other jobs (load 20–80). A whole frame, as measured
in every pass (the call and its wait), pass 12 and pass 11 in turn in the same minutes: best 9.6 ms by day and 7.8 at night, against 9.5 and 9.5; of that about 3
is the page without the scene; medians 15 to 35. So no measurable change. In pass 11, less disturbed: best 8.3 and 7.9, the GPU's own time 5.2 to 5.5 ms.
113 draw calls, 656 k triangles by day. No quiet machine was to be had. Phone: not measured.

## History of the place
The mosque was built in Shiraz between 1876 and 1888, in the Qajar period, by order of a local notable of the city,
and is still held by its family endowment (waqf). It stands in the Gowd-e Arabān quarter of the old city. Its builders used much rose-pink tilework, unusual for the time, which gave it its popular name, and set
coloured glass in the orosi windows of the west prayer hall; the hall's twelve spiral stone columns are often said to
stand for the twelve Imams. The east prayer hall with its portico, the courtyard with its long pool, the tall north iwan with its rose-pink muqarnas, the lower south iwan with its two turrets and the entrance from the street on the north complete the plan. Sources:
[Wikipedia (en)](https://en.wikipedia.org/wiki/Nasir_al-Mulk_Mosque),
[Wikipedia (fa)](https://fa.wikipedia.org/wiki/مسجد_نصیرالملک), Wikishia and Beytoote (SOURCES.md), the plan in an IUST journal paper (p01).

## Files here
- `SOURCES.md`: every reference image. `refs/`: the local copies (git-ignored; `node tools/fetch-refs.mjs nasir-al-mulk`).
- `NOTES.md`: measured facts and proportions with their sources.
- `CHANGELOG.md`: one entry per round of work. `reviews/`, `briefs/`: dated reviews, briefs and build logs.
