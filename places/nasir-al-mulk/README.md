# «مسجد نصیرالملک» — Nasir al-Mulk Mosque

- **Persian / English:** «مسجد نصیرالملک» / Nasir al-Mulk Mosque  (as in `src/places.js`)
- **Province / country:** فارس / Fars, Iran; city of Shiraz (شیراز)
- **Scene:** `src/scenes/nasir-al-mulk.js`, parts in `src/scenes/nasir-al-mulk/`
- **Live:** https://orapom.github.io/iran-scenes/nasir-al-mulk/ 
- **State:** in progress (run 0, passes 1–7; ground floor, upper floors, three stairs and the roofs walkable; the well chamber, the small north-east yard, sourced inscriptions and the quarter's houses missing)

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
aisle and faces one whole window, a column beside it and the pools on the rugs in front (r10).

## How it is built
Every part is its own file in `src/scenes/nasir-al-mulk/` with `meta` and a standalone `build(ctx)`; the scene file places
them, sets the light and returns `explore`. The plan's numbers are in `layout.js` (+x the qibla, -z the court).

| Part | File(s) | How |
|---|---|---|
| column | `columns.js`; `sculta/gen-column.mjs` → `column.sculta` → `column-mesh.js` | sculta: twisted flutes, upright flutes, foot, teeth, palmettes as lofts, carved impost; instanced, every other shaft mirrored; beyond 9 m a thinned copy (`sculta/gen-column-far.mjs` → `column-far.sculta`) |
| hall shell | `hall.js`; `sculta/gen-hall.mjs` | sculta: walls with recesses and niches; vault mass cut by four-centred tunnels and a sail dome per bay |
| hall surfaces | `mat/vault.js` + `tex/vaults.js`; `mat/hall-wall.js` + `tex/qibla-wall.js` | each tiling laid by where a point is in its bay |
| windows | `windows.js`, `tex/window.js` | the glass drawn pane by pane; four designs in one atlas, which also colours the sun |
| light, beams | `light.js`, `beams.js` | sun through the glass, bounce map, lamps, outdoor light |
| rugs, lamps, floor | `rugs.js` + `tex/rugs.js`, `lamps.js`, `floor.js` | seven rugs, a runner; copper dishes; blue tiles |
| courtyard fronts | `front.js` (shared), `hall-facade.js`, `niche.js` | arches, pier strips, band, dado, coping |
| tile panels | `panel.js`, `mat/panel.js`; drawings `tex/panels.js`, `tex/wall-panels.js` (six designs), `tex/facade.js`, `tex/qibla-wall.js` with the kit `tex/arabesque.js` | each spandrel, strip, niche wall and square drawn at its true size |
| south iwan, lanterns | `south-iwan.js`, `turret.js` | pishtaq, five-sided recess, side niches |
| north front and iwan | `north-iwan.js` | two storeys, the cross-shaped chamber |
| star vault | `star-vault.js`, `facets.js`, `mat/facet-tile.js` | closed facets and five concave medallions |
| muqarnas | `muqarnas-plan.js` → `muqarnas.js`, `facets.js`, `mat/facet-tile.js` | one star-and-kite plan for all hoods; every other tier slopes from a lifted valley to a hanging point, the tiers between carry cut-tile rosettes; every facet its own bordered tile |
| east wing, brick vaults | `east-wing.js`, `bay-vault.js` | portico, hall with 7 columns |
| entrance | `entrance.js` | portal, vestibule, bay |
| stairs, upper rooms | `stair.js`, `upper-rooms.js`, `upper-gallery.js`, `mat/lattice.js`, `mat/plaster.js` | both ends of the north side (explore levels `u` west, `e` east) |
| north-east room, lobby, stair | `north-east.js` | walls from the plan, heights assumed |
| stair to the lanterns | `lantern-stair.js` | a spiral of 45 steps, in runs of less than a turn (explore levels `s1`–`s6`) |
| furnishings | `hall-furnishings.js`, `east-exhibits.js` | |
| courtyard, pool, plants | `courtyard.js`, `pool.js`, `plants/*.js` | |
| roofs, surroundings | `roof-cupolas.js`, `surroundings.js`, `quarter-data.js` | the quarter's true outlines (OpenStreetMap), heights assumed |
| site map | `sitemap.js` | |

## Parts (REVIEW-3 part B checklist)
| Part | File | Inside | Outside | Walkable | Status |
|---|---|---|---|---|---|
| Street front, entrance portal | `entrance.js`, `surroundings.js` | – | yes | yes, from the alley | built on the plan; no inscription; plain houses round it |
| Vestibule (hashti), entrance bay | `entrance.js` | yes | roof | yes | built; plain brick detail, no furnishing |
| Courtyard, pool, plants | `courtyard.js`, `pool.js`, `plants/` | – | yes | yes (not into the water) | built |
| North iwan: arch, cross-shaped chamber, muqarnas, star vault, mihrab niche | `north-iwan.js`, `muqarnas.js`, `star-vault.js` | yes | yes | yes | built; the real cell counts are not measured |
| North front, two open ground-floor rooms | `north-iwan.js` | yes (bare) | yes | yes | built |
| North front, upper rooms and galleries at both ends | `upper-gallery.js` | yes (assumed) | yes | yes, by their stairs | built plainly |
| Rooms on the roof: over the entrance, over the portico | `upper-rooms.js` | yes (assumed) | yes | yes | built plainly |
| South iwan, its niches | `south-iwan.js`, `niche.js` | yes | yes | yes | built; three of its four small doors shut |
| Lanterns (on the south iwan) | `turret.js` | open lantern | yes | the roof round them | built |
| Stair to the lanterns, south iwan's roof | `lantern-stair.js`, `south-iwan.js` | yes | yes | yes, up and down | built (steps estimated) |
| Winter (west) prayer hall | `hall.js` and its parts | yes | yes | yes (middle door) | built, with the mihrab's muqarnas, bookcases, chairs and book stands |
| East portico | `east-wing.js` | yes | yes | yes | built |
| East prayer hall | `east-wing.js` | yes | yes | yes (three doors) | built, with stands, plants, pendant lamps; side recesses missing |
| South door and its vestibule | `east-wing.js` | yes | plain wall | yes, out to the lane | built; its porch on the lane missing |
| North-east room and lobby | `north-east.js` | yes (assumed) | yes | yes | built plainly; the door to the yard shut |
| Stair by the entrance | `stair.js` | yes | yes | yes, up and down | built (steps estimated) |
| North-east stair | `north-east.js` | yes | yes | yes, up and down | built (steps estimated) |
| Small north-east yard, well chamber | – | no | no | no | missing (on the site map) |
| Roofs | `hall-facade.js`, `east-wing.js`, `south-iwan.js`, `roof-cupolas.js` | – | yes | west hall, east side, south iwan | the north front's and the entrance's roofs seen flying only |
| Site map | `sitemap.js` | – | – | – | current |

## Day and night
Day: a winter morning soon after sunrise (`?time=08:30`); the hall dim, the windows the brightest thing, the coloured
sun the only strong light inside; outside, the courtyard in low sun, the pool mirroring the iwans. Night: inside the
glass nearly black, the copper lamps lit, six small bulbs over each rim, brightest on the vaults over them, the columns and the middle aisle in a softer, nearly neutral light (no photo of the hall at night was found: the level is a judgement); outside the facades floodlit from below,
the lanterns lit red below, green under the roof and warm between (r28), the water darker.

## Eras
`today` only.

## Known gaps
- Not built (greyed on the site map): the small yard and its arcade in the north-east, the well chamber; also the south door's porch on the
  lane, and the shallow side recesses of the east hall.
- Muqarnas: a true star-and-kite plan with sloping cells, but the counts of tiers and cells are estimates, and r34's five-pointed
  stars round each rosette are simplified to one facet.
- Tile panels: in the right places, layouts and colours, six designs in several grounds, but drawn anew, not copies of the real panels. The
  lozenge nets and floral arches over the middle aisle are still generic. Only three colourings for the six side windows.
- No inscriptions: the bands carry scrollwork, the banna'i lozenges are plain (NOTES.md#inscriptions). No people.
- The three stairs' steps, the insides of the upper rooms and of the north-east room, the domes' crowns and the neighbours' heights are
  estimates; these rooms are evenly lit and bare. The houses round the mosque are plain blocks. The plan was read from a small
  published picture (±0.15 m).
- In r11 coloured light reaches the arches; here it stops at the capitals, as the sun stands at 16°, and below ~15° the east range as
  modelled shades the windows.

## Frame time
**Over the ~6 ms budget.** 22 Dec 2026, 2560x1600, a machine shared with other jobs (load 14–34), measured in turn with the pass-6 version: the best
frame at the opening view 7.2–9.7 ms by day (pass 6: 6.8–9.1) and 7.8–9.4 ms at night (pass 6: 7.1–8.6) in the calmer runs, of which 2–3 ms is the empty
frame; medians 11–14 ms. So no faster than before, perhaps a little slower, although the thinned far columns cut the triangles from 878 k to
652 k (163 draw calls): the cost lies in the pixels (the coloured sunlight and the vault tiling), not the triangles. That is the next saving. Phone:
not measured on a quiet machine in this pass.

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
