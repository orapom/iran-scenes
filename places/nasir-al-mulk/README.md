# «مسجد نصیرالملک» — Nasir al-Mulk Mosque

- **Persian / English:** «مسجد نصیرالملک» / Nasir al-Mulk Mosque  (as in `src/places.js`)
- **Province / country:** فارس / Fars, Iran; city of Shiraz (شیراز)
- **Scene:** `src/scenes/nasir-al-mulk.js`, parts in `src/scenes/nasir-al-mulk/`
- **Live:** https://orapom.github.io/iran-scenes/nasir-al-mulk/ 
- **State:** in progress (run 0, passes 1–6; the ground floor and the north-west upper floor walkable; the other upper rooms, two stairs and the side rooms missing)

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
| column | `columns.js`; `sculta/gen-column.mjs` → `column.sculta` → `column-mesh.js` | sculta: twisted flutes, upright flutes, foot, teeth, palmettes as lofts, carved impost; instanced, every other shaft mirrored; the finest relief only near the eye |
| hall shell | `hall.js`; `sculta/gen-hall.mjs` | sculta: walls with recesses and niches; vault mass cut by four-centred tunnels and a sail dome per bay |
| hall surfaces | `mat/vault.js` + `tex/vaults.js`; `mat/hall-wall.js` + `tex/tile-wall.js` | each tiling laid by where a point is in its bay |
| windows | `windows.js`, `tex/window.js` | the glass drawn pane by pane; four designs in one atlas, which also colours the sun |
| light, beams | `light.js`, `beams.js` | sun through the glass, bounce map, lamps, outdoor light |
| rugs, lamps, floor | `rugs.js` + `tex/rugs.js`, `lamps.js`, `floor.js` | seven rugs, a runner; copper dishes; blue tiles |
| courtyard fronts | `front.js` (shared), `hall-facade.js`, `niche.js` | arches, pier strips, band, dado, coping |
| tile panels | `panel.js`, `mat/panel.js`; drawings `tex/panels.js`, `tex/facade.js`, `tex/qibla-wall.js` with the kit `tex/arabesque.js` | each spandrel, strip, niche wall and square drawn at its true size |
| south iwan, lanterns | `south-iwan.js`, `turret.js` | pishtaq, five-sided recess, side niches |
| north front and iwan | `north-iwan.js` | two storeys, the cross-shaped chamber |
| star vault | `star-vault.js`, `facets.js`, `mat/facet-tile.js` | closed facets and five concave medallions |
| muqarnas | `muqarnas-plan.js` → `sculta/gen-muqarnas.mjs` (arm, south, niche, portal, mihrab) → `muqarnas.js`, `facets.js`, `mat/facet-tile.js` | one star-and-kite plan, cut in sculta; every facet its own bordered tile |
| east wing, brick vaults | `east-wing.js`, `bay-vault.js` | portico, hall with 7 columns |
| entrance | `entrance.js` | portal, vestibule, bay |
| stair, upper rooms | `stair.js`, `upper-rooms.js`, `mat/lattice.js` | walkable on the north-west (explore level `u`) |
| furnishings | `hall-furnishings.js`, `east-exhibits.js` | |
| courtyard, pool, plants | `courtyard.js`, `pool.js`, `plants/*.js` | |
| roofs, surroundings | `roof-cupolas.js`, `surroundings.js`, `quarter-data.js` | the quarter's true outlines (OpenStreetMap), heights assumed |
| site map | `sitemap.js` | |

## Parts (REVIEW-3 part B checklist)
| Part | File | Inside | Outside | Walkable | Status |
|---|---|---|---|---|---|
| Street front, entrance portal | `entrance.js`, `surroundings.js` | – | yes | yes, from the alley | built on the plan; no inscription; plain houses round it |
| Vestibule (hashti), entrance bay | `entrance.js` | yes | roof | yes | built; plain brick detail, no furnishing |
| Courtyard, pool, plants | `courtyard.js`, `pool.js`, `plants/` | – | yes | yes (not into the water) | built; plants simple |
| North iwan: arch, cross-shaped chamber, muqarnas, star vault, mihrab niche | `north-iwan.js`, `muqarnas.js`, `star-vault.js` | yes | yes | yes | built; the real cell counts are not measured |
| North front, two open ground-floor rooms | `north-iwan.js` | yes (bare) | yes | yes | built |
| North front, north-west upper room and gallery; room over the entrance | `north-iwan.js`, `upper-rooms.js` | yes (their inside is assumed) | yes | yes, by the stair | built plainly |
| North front, north-east upper room and gallery; east upper room | `north-iwan.js`, `upper-rooms.js` | **no** | yes | no | missing inside |
| South iwan, its niches | `south-iwan.js`, `niche.js` | yes | yes | yes | built; doors shut |
| Lanterns (on the south iwan) | `turret.js` | open lantern | yes | no | built; stair missing |
| Winter (west) prayer hall | `hall.js` and its parts | yes | yes | yes (middle door) | built, with the mihrab's muqarnas, bookcases, chairs and book stands |
| East portico | `east-wing.js` | yes | yes | yes | built |
| East prayer hall | `east-wing.js` | yes | yes | yes (two doors) | built, with stands, plants, pendant lamps; side recesses missing |
| South door's vestibule (portico's south bay) | `east-wing.js` | yes | no | yes | built; its outer door is shut, the lane outside missing |
| Stair by the entrance | `stair.js` | yes | yes | yes, up and down | built (steps estimated) |
| Stairs north-east and to the lanterns | – | no | – | no | missing (on the site map) |
| Rooms north-east of the iwan, well chamber | – | no | massed | no | missing (on the site map) |
| Roofs | `hall-facade.js`, `east-wing.js`, `roof-cupolas.js` | – | yes | the west hall's roof | the others seen flying only |
| Site map | `sitemap.js` | – | – | – | current |

## Day and night
Day: a winter morning soon after sunrise (`?time=08:30`); the hall dim, the windows the brightest thing, the coloured
sun the only strong light inside; outside, the courtyard in low sun, the pool mirroring the iwans. Night: inside the
glass nearly black, the copper lamps lit, brightest on the vaults over them, the middle aisle in a softer warm light (no photo of the hall at night was found: the level is a judgement); outside the facades floodlit from below,
the turret lamps lit, the water darker.

## Eras
`today` only.

## Known gaps
- Not built (greyed on the site map): the north-east stair and upper rooms, the east upper room inside, the stair to the
  lanterns, the well chamber, the rooms north-east of the iwan. The lane outside the south door.
- Muqarnas: a true star-and-kite plan, but the counts of tiers and cells are estimates; its flat soffits are simpler than the
  slightly tilted ones of r34.
- Tile panels: in the right places, layouts and colours, but drawn anew, not copies of the real panels; the same vase panel
  comes back often. Vault tiles over the middle aisle are still generic. Only three colourings for the six side windows.
- No inscriptions: the bands carry scrollwork, the banna'i lozenges are plain (NOTES.md#inscriptions). No people.
- The stair's steps, the upper rooms' insides, the domes' crowns and the neighbours' heights are estimates; the houses round
  the mosque are plain blocks. The plan was read from a small published picture (±0.15 m).
- In r11 coloured light reaches the arches; here it stops at the capitals, as the sun stands at 16°, and below ~15° the east range as
  modelled shades the windows.

## Frame time
**Over the ~6 ms budget.** 22 Dec 2026, 2560x1600, a machine shared with other jobs. In the quietest minutes (load about 4)
the opening view took 7.5–10 ms by day and 6.4–10 ms at night, of which 2–3 ms is the empty frame; under heavy load 8–14 ms.
Phone view 3.6–3.8 ms. 878 k triangles, 144 draw calls; the twelve columns cost about 2 ms: a lighter far column is the next saving.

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
